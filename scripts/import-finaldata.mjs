import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const XLSX_PATH = path.resolve('docs/source-data/finaldata_formatted_unified_v5.xlsx');
const OUT_DIR = path.resolve('src/data/generated');
const OUT_FILE = path.join(OUT_DIR, 'observatory-data.ts');

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function parseSharedStrings(xml) {
  const strings = [];
  for (const siMatch of xml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
    const parts = [];
    for (const tMatch of siMatch[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)) {
      parts.push(decodeXmlEntities(tMatch[1]));
    }
    strings.push(parts.join(''));
  }
  return strings;
}

function colToIndex(colStr) {
  let idx = 0;
  for (let i = 0; i < colStr.length; i++) {
    idx = idx * 26 + (colStr.charCodeAt(i) - 64);
  }
  return idx - 1;
}

function parseSheetRows(xml, sharedStrings) {
  const rows = [];
  for (const rowMatch of xml.matchAll(/<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
    const rowIdx = parseInt(rowMatch[1], 10);
    const cells = [];
    for (const cMatch of rowMatch[2].matchAll(/<c\s+([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attrs = cMatch[1];
      const inner = cMatch[2];
      const refMatch = attrs.match(/r="([A-Z]+)\d+"/);
      const typeMatch = attrs.match(/t="([^"]+)"/);
      const colIdx = refMatch ? colToIndex(refMatch[1]) : cells.length;
      const cellType = typeMatch ? typeMatch[1] : 'n';

      let val = null;
      const vMatch = inner.match(/<v>([\s\S]*?)<\/v>/);
      const isMatch = inner.match(/<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>[\s\S]*?<\/is>/);
      if (cellType === 's' && vMatch) {
        val = sharedStrings[parseInt(vMatch[1], 10)] ?? '';
      } else if (cellType === 'inlineStr' && isMatch) {
        val = decodeXmlEntities(isMatch[1]);
      } else if (vMatch) {
        const raw = vMatch[1];
        val = cellType === 'str' ? decodeXmlEntities(raw) : Number.isNaN(Number(raw)) ? raw : Number(raw);
      }
      cells[colIdx] = val;
    }
    if (cells.some((c) => c !== null && c !== undefined && c !== '')) {
      rows.push({ rowIdx, cells });
    }
  }
  return rows;
}

function num(v) {
  if (v === null || v === undefined || v === '' || v === '_' || v === '-') return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

const YEARS = ['2022', '2023', '2024', '2025'];

function findYearRow(rows, year, startRow = 0) {
  return rows.find((r) => r.rowIdx >= startRow && String(r.cells[0] ?? '').trim() === year);
}

const CRIME_CATEGORY_MAP = {
  'Abuse of power': 'abuse_of_office',
  'Negligence in performing official duties': 'abuse_of_office',
  'Exploitation of office / obtaining a personal benefit / illicit trading': 'abuse_of_office',
  'Trading in influence': 'abuse_of_office',
  'Bribery': 'financial_corruption',
  'Embezzlement': 'financial_corruption',
  'Breach of trust': 'financial_corruption',
  'Illicit enrichment': 'financial_corruption',
  'Money laundering': 'financial_corruption',
  'Forgery / issuing false certifications / using a forged instrument': 'forgery',
  'Accepting nepotism, favoritism and cronyism': 'favoritism',
  'Failure to disclose conflict of interest': 'favoritism',
  'Obstruction of justice': 'other',
  'Lack of jurisdiction': 'other',
};

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pacc-xlsx-'));

try {
  const tmpZip = path.join(tmpDir, 'source.zip');
  fs.copyFileSync(XLSX_PATH, tmpZip);
  execSync(`powershell -NoProfile -Command "Expand-Archive -Path '${tmpZip}' -DestinationPath '${tmpDir}' -Force"`, {
    stdio: 'pipe',
  });

  const wbXml = fs.readFileSync(path.join(tmpDir, 'xl/workbook.xml'), 'utf8');
  const relsXml = fs.readFileSync(path.join(tmpDir, 'xl/_rels/workbook.xml.rels'), 'utf8');
  const ssXml = fs.readFileSync(path.join(tmpDir, 'xl/sharedStrings.xml'), 'utf8');
  const sharedStrings = parseSharedStrings(ssXml);

  const relMap = {};
  for (const m of relsXml.matchAll(/<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)) {
    relMap[m[1]] = m[2];
  }

  const sheetMap = {};
  for (const m of wbXml.matchAll(/<sheet[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)) {
    sheetMap[m[1]] = relMap[m[2]];
  }

  function getSheet(name) {
    const target = sheetMap[name];
    if (!target) throw new Error(`Sheet not found: ${name}`);
    const xmlPath = path.join(tmpDir, 'xl', target.replace(/^\/?xl\//, ''));
    return parseSheetRows(fs.readFileSync(xmlPath, 'utf8'), sharedStrings);
  }

  // 1. tab1.1: Legislation
  const tab11 = getSheet('tab1.1');
  const legislation = YEARS.map((year) => {
    const r = findYearRow(tab11, year);
    return {
      year,
      decreeLaw: num(r.cells[1]),
      presidentialDecree: num(r.cells[2]),
      councilRegulation: num(r.cells[3]),
      instructions: num(r.cells[4]),
      total: num(r.cells[5]),
    };
  });

  // 2. tab2.1.1: Complaints and Reports by submission source (individuals = male + female + jointly)
  const tab211 = getSheet('tab2.1.1');
  const complaintsBySource = YEARS.map((year) => {
    const r = findYearRow(tab211, year);
    const individuals = num(r.cells[1]) + num(r.cells[2]) + num(r.cells[3]);
    const institutions = num(r.cells[4]);
    const anonymous = num(r.cells[5]);
    const total = num(r.cells[6]);
    return { year, individuals, institutions, anonymous, total };
  });

  // 3. tab2.1.4: Complaints and Reports by receipt method
  const tab214 = getSheet('tab2.1.4');
  const complaintsByMethod = YEARS.map((year, idx) => {
    const col = idx + 1;
    const inPerson = num(tab214.find((r) => String(r.cells[5] ?? '').includes('In-person'))?.cells[col]);
    const officialBodies = num(tab214.find((r) => String(r.cells[5] ?? '').includes('Official bodies'))?.cells[col]);
    const monitoring = num(tab214.find((r) => String(r.cells[5] ?? '').includes('Monitoring'))?.cells[col]);
    const electronic = num(tab214.find((r) => String(r.cells[5] ?? '').includes('Electronic'))?.cells[col]);
    const total = num(tab214.find((r) => String(r.cells[5] ?? '').trim() === 'Total')?.cells[col]);
    return { year, inPerson, officialBodies, monitoring, electronic, total };
  });

  // 4. tab2.3: Completed Complaints and Reports (Table 12, rows >= 24)
  const tab23 = getSheet('tab2.3');
  const completedComplaints = YEARS.map((year) => {
    const r = findYearRow(tab23, year, 24);
    return {
      year,
      dismissal: num(r.cells[1]),
      lackOfJurisdiction: num(r.cells[2]),
      referralToAttorneyGeneral: num(r.cells[3]),
      total: num(r.cells[4]),
    };
  });

  // 5. tab2.2.2: Investigation Files by Crime Category (grouped into 5 categories)
  const tab222 = getSheet('tab2.2.2');
  const investigationByCrime = YEARS.map((year, idx) => {
    const col = idx + 1;
    const grouped = {
      abuse_of_office: 0,
      financial_corruption: 0,
      forgery: 0,
      favoritism: 0,
      other: 0,
    };
    let total = 0;
    for (const r of tab222) {
      const enLabel = String(r.cells[5] ?? '').trim();
      if (enLabel === 'Total') {
        total = num(r.cells[col]);
        continue;
      }
      const cat = CRIME_CATEGORY_MAP[enLabel];
      if (cat) {
        grouped[cat] += num(r.cells[col]);
      }
    }
    return { year, ...grouped, total };
  });

  // 6. tab2.2.1: Files referred from Commission to Prosecution (files row, Referral to Attorney General)
  const tab221 = getSheet('tab2.2.1');
  const commissionReferredFiles = YEARS.map((year) => {
    const r = findYearRow(tab221, year);
    return {
      year,
      referredToAttorneyGeneral: num(r.cells[5]),
      totalCompletedFiles: num(r.cells[6]),
    };
  });

  // 7. tab2.6: Files Received by Anti-Corruption Prosecution (total column of cases received only)
  const tab26 = getSheet('tab2.6');
  const prosecutionReceived = YEARS.map((year) => {
    const r = findYearRow(tab26, year);
    return {
      year,
      totalReceived: num(r.cells[5]),
    };
  });

  // 8. tab2.8.1+tab2.9: Cases Referred to Court, Completed at Prosecution, Defendants Referred
  const tab281 = getSheet('tab2.8.1+tab2.9');
  const prosecutionAndCourt = YEARS.map((year) => {
    const r = findYearRow(tab281, year);
    return {
      year,
      casesReferredToCourt: num(r.cells[1]),
      casesCompletedAtProsecution: num(r.cells[5]),
      defendantsReferredToCourt: num(r.cells[8]),
    };
  });

  // 9. tab2.11+tab2.10: Cases Adjudicated by Verdict & Convicted Persons
  const tab21110 = getSheet('tab2.11+tab2.10');
  const courtVerdicts = YEARS.map((year) => {
    const r = findYearRow(tab21110, year);
    const convictions = num(r.cells[1]);
    const total = num(r.cells[5]);
    const otherOutcomes = total - convictions;
    const convictedPersons = num(r.cells[6]);
    return { year, convictions, otherOutcomes, total, convictedPersons };
  });

  // 10. tab2.12: Criminal Funds Adjudicated by Currency (no conversion)
  const tab212 = getSheet('tab2.12');
  const criminalFunds = YEARS.map((year) => {
    const r = findYearRow(tab212, year);
    return {
      year,
      ils: num(r.cells[1]),
      jod: num(r.cells[2]),
      usd: num(r.cells[3]),
    };
  });

  // 11. tab2.18.1: Protection Requests Received (total only, no gender)
  const tab2181 = getSheet('tab2.18.1');
  const protectionRequests = YEARS.map((year) => {
    const r = findYearRow(tab2181, year);
    return { year, total: num(r.cells[3]) };
  });

  // 12. tab2.21.1: Obligees for Financial Disclosure Declarations (total only, no sector)
  const tab2211 = getSheet('tab2.21.1');
  const totalRow2211 = tab2211.find((r) => String(r.cells[5] ?? '').trim() === 'Total');
  const declarationObligees = YEARS.map((year, idx) => ({
    year,
    total: num(totalRow2211?.cells[idx + 1]),
  }));

  // 13. tab2.22: Financial Disclosure Declarations Distributed
  const tab222Decl = getSheet('tab2.22');
  const declarationsDistributed = YEARS.map((year) => {
    const r = findYearRow(tab222Decl, year);
    return {
      year,
      targetedEntities: num(r.cells[1]),
      declarationsDistributed: num(r.cells[2]),
    };
  });

  const payload = {
    years: YEARS,
    legislation,
    complaintsBySource,
    complaintsByMethod,
    completedComplaints,
    investigationByCrime,
    commissionReferredFiles,
    prosecutionReceived,
    prosecutionAndCourt,
    courtVerdicts,
    criminalFunds,
    protectionRequests,
    declarationObligees,
    declarationsDistributed,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tsContent = `// AUTO-GENERATED by scripts/import-finaldata.mjs from docs/source-data/finaldata_formatted_unified_v5.xlsx
// Do NOT edit manually. Contains only aggregated national yearly totals allowed by the publication policy.

export const OBSERVATORY_YEARS = ['2022', '2023', '2024', '2025'] as const;
export type ObservatoryYear = (typeof OBSERVATORY_YEARS)[number];

export const OBSERVATORY_DATA = ${JSON.stringify(payload, null, 2)} as const;
`;
  fs.writeFileSync(OUT_FILE, tsContent, 'utf8');
  console.log(`Generated ${path.relative(process.cwd(), OUT_FILE)} successfully.`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

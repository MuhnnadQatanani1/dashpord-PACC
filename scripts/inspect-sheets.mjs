import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const XLSX_PATH = path.resolve('docs/source-data/finaldata_formatted_unified_v5.xlsx');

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
    const siContent = siMatch[1];
    const parts = [];
    for (const tMatch of siContent.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)) {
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
    const rowContent = rowMatch[2];
    const cells = [];
    for (const cMatch of rowContent.matchAll(/<c\s+([^>]*)>([\s\S]*?)<\/c>/g)) {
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

const ALLOWED_SHEETS = [
  'tab1.1',
  'tab2.1.1',
  'tab2.1.4',
  'tab2.2.1',
  'tab2.2.2',
  'tab2.3',
  'tab2.6',
  'tab2.8.1+tab2.9',
  'tab2.11+tab2.10',
  'tab2.12',
  'tab2.18.1',
  'tab2.21.1',
  'tab2.22',
];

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

  const dump = {};
  for (const name of ALLOWED_SHEETS) {
    const target = sheetMap[name];
    if (!target) {
      console.error(`Missing sheet: ${name}`);
      continue;
    }
    const xmlPath = path.join(tmpDir, 'xl', target.replace(/^\/?xl\//, ''));
    const xml = fs.readFileSync(xmlPath, 'utf8');
    dump[name] = parseSheetRows(xml, sharedStrings);
  }

  fs.writeFileSync(path.join(tmpDir, 'dump.json'), JSON.stringify(dump, null, 2), 'utf8');
  // Print summary of each sheet's first 40 rows to stdout
  for (const [name, rows] of Object.entries(dump)) {
    console.log(`\n=== ${name} (${rows.length} rows) ===`);
    for (const r of rows.slice(0, 35)) {
      const compact = r.cells.map((c) => (c === null || c === undefined ? '' : String(c).replace(/\s+/g, ' ').trim()));
      console.log(`R${r.rowIdx}: ${JSON.stringify(compact)}`);
    }
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

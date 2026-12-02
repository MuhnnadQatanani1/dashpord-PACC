import fs from 'node:fs';
import path from 'node:path';

const DATA_FILE = path.resolve('src/data/generated/observatory-data.ts');
if (!fs.existsSync(DATA_FILE)) {
  console.error('Missing src/data/generated/observatory-data.ts. Run node scripts/import-finaldata.mjs first.');
  process.exit(1);
}

const raw = fs.readFileSync(DATA_FILE, 'utf8');
const match = raw.match(/export const OBSERVATORY_DATA = (\{[\s\S]*?\}) as const;/);
if (!match) {
  console.error('Could not parse OBSERVATORY_DATA from observatory-data.ts');
  process.exit(1);
}

const data = JSON.parse(match[1]);
const errors = [];

function checkSum(label, rows, sumFn, totalKey = 'total') {
  for (const r of rows) {
    const s = sumFn(r);
    if (s !== r[totalKey]) {
      errors.push(`${label} (${r.year}): sub-totals sum to ${s}, expected ${r[totalKey]}`);
    }
  }
}

checkSum(
  'legislation (tab1.1)',
  data.legislation,
  (r) => r.decreeLaw + r.presidentialDecree + r.councilRegulation + r.instructions,
);
checkSum(
  'complaintsBySource (tab2.1.1)',
  data.complaintsBySource,
  (r) => r.individuals + r.institutions + r.anonymous,
);
checkSum(
  'complaintsByMethod (tab2.1.4)',
  data.complaintsByMethod,
  (r) => r.inPerson + r.officialBodies + r.monitoring + r.electronic,
);
checkSum(
  'completedComplaints (tab2.3)',
  data.completedComplaints,
  (r) => r.dismissal + r.lackOfJurisdiction + r.referralToAttorneyGeneral,
);
checkSum(
  'investigationByCrime (tab2.2.2)',
  data.investigationByCrime,
  (r) => r.abuse_of_office + r.financial_corruption + r.forgery + r.favoritism + r.other,
);
checkSum(
  'courtVerdicts (tab2.11+tab2.10)',
  data.courtVerdicts,
  (r) => r.convictions + r.otherOutcomes,
);

// Check no restricted field names appear in generated data
const RESTRICTED_KEYS = [
  'governorate',
  'sector',
  'jobGrade',
  'gender',
  'male',
  'female',
  'duration',
  'detainee',
  'fugitive',
  'imprisonment',
];
for (const key of RESTRICTED_KEYS) {
  const re = new RegExp(`"${key}"`, 'i');
  if (re.test(raw)) {
    errors.push(`Restricted field "${key}" found in src/data/generated/observatory-data.ts`);
  }
}

// Check built client assets if present
const ASSETS_DIR = path.resolve('.output/public/assets');
const ALLOWLIST_PATH = path.resolve('scripts/restricted-allowlist.json');
const allowlist = fs.existsSync(ALLOWLIST_PATH)
  ? JSON.parse(fs.readFileSync(ALLOWLIST_PATH, 'utf8'))
  : {};
const RESTRICTED_CLIENT_TERMS = [
  'درجة وظيفية',
  'الدرجة الوظيفية',
  'مدة المعالجة',
  'نابلس',
  'جنين',
  'الخليل',
  'طولكرم',
  'قلقيلية',
  'بيت لحم',
];
if (fs.existsSync(ASSETS_DIR)) {
  for (const file of fs.readdirSync(ASSETS_DIR)) {
    if (!/\.(js|html)$/i.test(file)) continue;
    const isAllowed = Object.keys(allowlist).some((prefix) => file.startsWith(prefix));
    if (isAllowed) continue;
    const text = fs.readFileSync(path.join(ASSETS_DIR, file), 'utf8');
    for (const term of RESTRICTED_CLIENT_TERMS) {
      if (text.includes(term)) {
        errors.push(`Restricted term "${term}" found in client asset ${file}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('verify-data FAILED:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
} else {
  console.log('verify-data: OK (all sub-totals match totals, no restricted fields).');
}

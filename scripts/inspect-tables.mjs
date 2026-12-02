// Temporary inspection helper: prints sheet names and the first rows of each sheet.
import { openWorkbook, cleanCell } from './lib/xlsx-reader.mjs';

const file = process.argv[2] || 'docs/source-data/finaldata_formatted_unified_v5.xlsx';
const wb = openWorkbook(file);
console.log('SHEETS:', JSON.stringify(wb.sheetNames));
for (const name of process.argv.slice(3).length ? process.argv.slice(3) : wb.sheetNames) {
  console.log(`\n===== ${name} =====`);
  const rows = wb.sheet(name);
  console.log('row count', rows.length);
  rows.slice(0, 12).forEach((r, i) => {
    const cells = r.map((c, j) => `${j}:${cleanCell(c)}`).filter((s) => !s.endsWith(':'));
    if (cells.length) console.log(`  r${i + 1}: ${cells.join(' || ')}`);
  });
}

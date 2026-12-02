// Temporary inspection helper: dump full sheet with cell coordinates.
import { openWorkbook, cleanCell } from './lib/xlsx-reader.mjs';
const wb = openWorkbook('docs/source-data/finaldata_formatted_unified_v5.xlsx');
for (const name of process.argv.slice(2)) {
  console.log(`\n===== ${name} =====`);
  wb.sheet(name).forEach((row, i) => {
    const cells = row.map((c, j) => `${j}:${cleanCell(c)}`).filter((s) => !s.endsWith(':'));
    if (cells.length) console.log(`r${i + 1}: ${cells.join(' || ')}`);
  });
}

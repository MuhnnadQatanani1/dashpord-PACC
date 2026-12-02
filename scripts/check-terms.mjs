import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TARGET_DIRS = ['src', 'public'];
const TARGET_FILES = ['README.md'];

// Banned standalone variants (when not part of the official phrase)
const BANNED_PATTERNS = [
  { name: 'الحوكمة', regex: /الحوكمة/g },
  { name: 'الشكاوي (ياء)', regex: /الشكاوي/g },
  { name: 'اقرارات (بدون همزة)', regex: /اقرارات/g },
  { name: 'شكوى (مفرد)', regex: /شكوى/g },
  // "شكاوى" not followed by " والبلاغات"
  { name: 'شكاوى منفردة', regex: /شكاوى(?!\s+والبلاغات)/g },
  // "بلاغات" not preceded by "وال" or "الشكاوى و"
  { name: 'بلاغات منفردة', regex: /(?<!الشكاوى\s+و)(?<!الشكاوى\s+وال)بلاغات/g },
];

const IGNORE_FILES = new Set([
  path.normalize('src/i18n/terms.ts'),
]);

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'generated') continue;
      walk(full, results);
    } else if (/\.(ts|tsx|js|mjs|md|html|json|svg)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const files = [
  ...TARGET_DIRS.flatMap((d) => walk(path.join(ROOT, d))),
  ...TARGET_FILES.map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f)),
];

let violations = 0;

for (const file of files) {
  const rel = path.relative(ROOT, file);
  if (IGNORE_FILES.has(path.normalize(rel))) continue;

  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    for (const { name, regex } of BANNED_PATTERNS) {
      regex.lastIndex = 0;
      if (regex.test(line)) {
        console.error(`[check-terms] ${rel}:${idx + 1} -> ${name}: ${line.trim().slice(0, 120)}`);
        violations++;
      }
    }
  });
}

if (violations > 0) {
  console.error(`\nFound ${violations} terminology violation(s).`);
  process.exit(1);
} else {
  console.log('check-terms: OK (0 violations).');
}

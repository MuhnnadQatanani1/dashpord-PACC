// Minimal dependency-free OOXML (.xlsx) reader.
// Reads only the XML parts needed for this project's build-time import script.
// Uses only Node built-ins so no new dependencies are added to the app.
import { readFileSync } from 'node:fs';
import { inflateRawSync, inflateSync } from 'node:zlib';

const SIG_EOCD = 0x06054b50;
const SIG_CENTRAL = 0x02014b50;
const SIG_LOCAL = 0x04034b50;

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/** Extract a ZIP entry's decompressed contents. */
function extractEntry(buf, name) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) {
    if (buf.readUInt32LE(i) === SIG_EOCD) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('EOCD not found: invalid xlsx');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== SIG_CENTRAL) break;
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOff = buf.readUInt32LE(p + 42);
    const entryName = buf.toString('utf8', p + 46, p + 46 + nameLen);
    if (entryName === name) {
      const lNameLen = buf.readUInt16LE(localOff + 26);
      const lExtraLen = buf.readUInt16LE(localOff + 28);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      const raw = buf.subarray(dataStart, dataStart + compSize);
      const out = method === 8 ? inflateRawSync(raw) : method === 0 ? raw : inflateSync(raw);
      return out.toString('utf8');
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error(`ZIP entry not found: ${name}`);
}

function tagContents(xml, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'g');
  const out = [];
  let m;
  while ((m = re.exec(xml))) out.push(m[1]);
  return out;
}

function attr(s, name) {
  const m = new RegExp(`${name}="([^"]*)"`).exec(s);
  return m ? decodeEntities(m[1]) : undefined;
}

function colToIndex(ref) {
  let n = 0;
  for (const ch of ref) {
    if (ch < 'A' || ch > 'Z') break;
    n = n * 26 + (ch.charCodeAt(0) - 64);
  }
  return n - 1;
}

/** Open an xlsx file and return { sheetNames, sheet(name) -> rows: string[][] }. */
export function openWorkbook(filePath) {
  const buf = readFileSync(filePath);
  const entries = new Map();
  const listXml = extractEntry(buf, '[Content_Types].xml');
  void listXml;

  const workbookXml = extractEntry(buf, 'xl/workbook.xml');
  const relsXml = extractEntry(buf, 'xl/_rels/workbook.xml.rels');
  const rels = new Map();
  for (const m of relsXml.matchAll(/<Relationship\b([^>]*)\/>/g)) {
    const id = attr(m[1], 'Id');
    let target = attr(m[1], 'Target');
    if (target && !target.startsWith('xl/')) target = `xl/${target.replace(/^\//, '')}`;
    if (id && target) rels.set(id, target);
  }
  const sheetNames = [];
  const sheetPaths = new Map();
  for (const m of workbookXml.matchAll(/<sheet\b([^>]*)\/>/g)) {
    const name = attr(m[1], 'name');
    const rid = attr(m[1], 'r:id');
    const path = rels.get(rid);
    sheetNames.push(name);
    if (path) sheetPaths.set(name, path);
  }

  let shared = [];
  try {
    const ssXml = extractEntry(buf, 'xl/sharedStrings.xml');
    shared = tagContents(ssXml, 'si').map((si) =>
      tagContents(si, 't').map(decodeEntities).join(''),
    );
  } catch {
    shared = [];
  }

  function sheet(name) {
    if (!sheetPaths.has(name)) throw new Error(`Unknown sheet: ${name}`);
    if (entries.has(name)) return entries.get(name);
    const xml = extractEntry(buf, sheetPaths.get(name));
    const rows = [];
    for (const rm of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
      const rowNum = Number(attr(rm[1], 'r') || rows.length + 1);
      const cells = [];
      for (const cm of rm[2].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>|<c\b([^>]*)\/>/g)) {
        const head = cm[1] ?? cm[3] ?? '';
        const body = cm[2] ?? '';
        const ref = attr(head, 'r') || '';
        const idx = colToIndex(ref);
        const type = attr(head, 't');
        let value = '';
        if (type === 'inlineStr') {
          value = tagContents(body, 't').map(decodeEntities).join('');
        } else {
          const v = tagContents(body, 'v')[0];
          if (v !== undefined) {
            value = type === 's' ? (shared[Number(v)] ?? '') : decodeEntities(v);
          }
        }
        cells[idx] = value;
      }
      rows[rowNum - 1] = cells;
    }
    const result = rows.map((r) => (r ?? []).map((c) => c ?? ''));
    entries.set(name, result);
    return result;
  }

  return { sheetNames, sheet };
}

export function cleanCell(value) {
  return String(value ?? '')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' | ')
    .trim();
}

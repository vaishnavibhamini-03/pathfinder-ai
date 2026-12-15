import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

const SRC_DIR = 'src';
const EXTS = new Set(['.ts', '.tsx']);

function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...walk(full));
    } else if (EXTS.has(extname(full))) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(SRC_DIR);
let total = 0;

for (const file of files) {
  const content = readFileSync(file, 'utf8');
  if (!content.includes('<<<<<<<')) continue;

  const lines = content.split('\n');
  const output = [];
  let inConflict = false;
  let inOurs = false;
  let inTheirs = false;
  let oursLines = [];
  let theirsLines = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('<<<<<<<')) {
      inConflict = true; inOurs = true; inTheirs = false;
      oursLines = []; theirsLines = [];
    } else if (inConflict && trimmed === '=======') {
      inOurs = false; inTheirs = true;
    } else if (inConflict && trimmed.startsWith('>>>>>>>')) {
      inConflict = false; inOurs = false; inTheirs = false;
      // For non-translation files: keep whichever side is longer (more content)
      const ourContent = oursLines.join('').trim();
      const theirContent = theirsLines.join('').trim();
      // Keep ours if it has content, otherwise theirs
      if (ourContent.length >= theirContent.length) {
        for (const l of oursLines) output.push(l);
      } else {
        for (const l of theirsLines) output.push(l);
      }
      oursLines = []; theirsLines = [];
    } else if (inConflict && inOurs) {
      oursLines.push(line);
    } else if (inConflict && inTheirs) {
      theirsLines.push(line);
    } else {
      output.push(line);
    }
  }

  writeFileSync(file, output.join('\n'), 'utf8');
  console.log(`Fixed: ${file}`);
  total++;
}

console.log(`\nTotal files fixed: ${total}`);

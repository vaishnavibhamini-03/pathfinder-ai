import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walk(full));
    } else if (['.ts', '.tsx'].includes(extname(full))) {
      results.push(full);
    }
  }
  return results;
}

let bad = 0;
for (const f of walk('src')) {
  if (readFileSync(f, 'utf8').includes('<<<<<<<')) {
    console.log('CONFLICT:', f);
    bad++;
  }
}
console.log(bad === 0 ? 'ALL CLEAR - 0 conflict markers remaining' : `CONFLICTS REMAIN: ${bad} files`);

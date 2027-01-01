// scaffold-image-fields.mjs
// Adds empty alt:/caption:/credit: to every images: entry across works + texts.
// Plain strings get converted to dict form. Existing fields are left untouched.
import fs from 'fs';
import path from 'path';

function processFile(file) {
  const src = fs.readFileSync(file, 'utf8');

  const imgStart = src.search(/^images:/m);
  if (imgStart === -1) return 0;

  const headerEnd = src.indexOf('\n', imgStart);
  if (headerEnd === -1) return 0;

  // block ends at first non-indented line (next key, or --- terminator)
  let blockEnd = headerEnd + 1;
  while (blockEnd < src.length) {
    const lineEnd = src.indexOf('\n', blockEnd);
    const line = src.slice(blockEnd, lineEnd === -1 ? src.length : lineEnd);
    if (line === '' || line[0] !== ' ') break;
    if (lineEnd === -1) { blockEnd = src.length; break; }
    blockEnd = lineEnd + 1;
  }

  const block = src.slice(headerEnd + 1, blockEnd);
  const lines = block.split('\n').filter(l => l.length > 0);

  const entries = [];
  let cur = null;
  for (const line of lines) {
    if (line.startsWith('  - ')) {
      if (cur) entries.push(cur);
      cur = { first: line.slice(4), rest: [] };
    } else if (cur && line.startsWith('    ')) {
      cur.rest.push(line);
    }
  }
  if (cur) entries.push(cur);

  let changed = 0;
  const newEntries = entries.map(e => {
    if (e.first.startsWith('src:')) {
      const has = f => e.rest.some(l => l.trim().startsWith(f + ':'));
      const add = [];
      if (!has('alt'))     add.push('    alt:');
      if (!has('caption')) add.push('    caption:');
      if (!has('credit'))  add.push('    credit:');
      if (add.length) changed++;
      return ['  - ' + e.first, ...add, ...e.rest].join('\n');
    } else {
      changed++;
      return [
        '  - src: ' + e.first.trim(),
        '    alt:',
        '    caption:',
        '    credit:',
      ].join('\n');
    }
  });

  if (changed === 0) return 0;

  const newBlock = newEntries.join('\n') + '\n';
  const newSrc = src.slice(0, headerEnd + 1) + newBlock + src.slice(blockEnd);
  fs.writeFileSync(file, newSrc);
  return changed;
}

const dirs = ['src/works', 'src/texts'];
let totalFiles = 0, totalEntries = 0;
for (const dir of dirs) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const file = path.join(dir, f);
    const n = processFile(file);
    if (n) {
      console.log(`${file}: ${n} entry(ies) updated`);
      totalFiles++;
      totalEntries += n;
    }
  }
}
console.log(`\n${totalFiles} file(s), ${totalEntries} entry(ies) updated`);
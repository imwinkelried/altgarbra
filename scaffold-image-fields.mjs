// scaffold-image-fields.mjs
// Makes every image entry in src/works/*.md and src/texts/*.md uniform:
//   - src: <path>   (converts plain-string entries to dict form)
//   - alt:          (adds if missing, empty)
//   - caption:      (adds if missing, empty)
//   - credit:       (adds if missing, empty; keeps existing value)
// Order preserved: src → alt → caption → credit. Idempotent.
import fs from 'fs';
import path from 'path';

function processFile(file) {
  const original = fs.readFileSync(file, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const src = original.replace(/\r\n/g, '\n');

  const m = src.match(/^images:[ \t]*\n/m);
  if (!m) return { changed: 0 };
  const blockStart = m.index + m[0].length;

  let blockEnd = blockStart;
  while (blockEnd < src.length) {
    const nl = src.indexOf('\n', blockEnd);
    const line = src.slice(blockEnd, nl === -1 ? src.length : nl);
    if (line.length === 0 || line[0] !== ' ') break;
    if (nl === -1) { blockEnd = src.length; break; }
    blockEnd = nl + 1;
  }

  const block = src.slice(blockStart, blockEnd);
  const lines = block.split('\n');
  while (lines.length && lines[lines.length - 1] === '') lines.pop();

  const entries = [];
  let cur = null;
  for (const line of lines) {
    if (line.startsWith('  - ')) {
      if (cur) entries.push(cur);
      cur = { first: line.slice(4), rest: [] };
    } else if (cur) {
      cur.rest.push(line);
    }
  }
  if (cur) entries.push(cur);

  let changed = 0;
  const out = entries.map(e => {
    if (e.first.startsWith('src:')) {
      const has = k => e.rest.some(l => l.trimStart().startsWith(k + ':'));
      const missing = [];
      if (!has('alt'))     missing.push('alt:');
      if (!has('caption')) missing.push('caption:');
      if (!has('credit'))  missing.push('credit:');
      if (missing.length === 0) {
        return ['  - ' + e.first, ...e.rest].join('\n');
      }
      changed++;
      const creditIdx = e.rest.findIndex(l => l.trimStart().startsWith('credit:'));
      const newRest = [...e.rest];
      const inserts = missing.map(k => '    ' + k);
      if (creditIdx === -1) newRest.push(...inserts);
      else newRest.splice(creditIdx, 0, ...inserts);
      return ['  - ' + e.first, ...newRest].join('\n');
    } else {
      changed++;
      return [
        '  - src: ' + e.first,
        '    alt:',
        '    caption:',
        '    credit:',
      ].join('\n');
    }
  });

  if (changed === 0) return { changed: 0 };

  const newBlock = out.join('\n') + '\n';
  const newSrc = src.slice(0, blockStart) + newBlock + src.slice(blockEnd);
  const finalSrc = eol === '\r\n' ? newSrc.replace(/\n/g, '\r\n') : newSrc;
  fs.writeFileSync(file, finalSrc);
  return { changed };
}

const dirs = ['src/works', 'src/texts'];
let files = 0, entries = 0;
for (const dir of dirs) {
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const file = path.join(dir, f);
    const r = processFile(file);
    if (r.changed) {
      console.log(`${file}: ${r.changed} entr${r.changed === 1 ? 'y' : 'ies'} updated`);
      files++; entries += r.changed;
    }
  }
}
console.log(`\n${files} file(s), ${entries} entr${entries === 1 ? 'y' : 'ies'} updated`);
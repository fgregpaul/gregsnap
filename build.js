#!/usr/bin/env node
/* Builds index.html from src/. No dependencies: `node build.js`.
   - src/page.html  the page (head, body markup) with two holes: @@STYLE@@ and @@SCRIPT@@
   - src/style.css  goes into @@STYLE@@
   - src/build.txt  the JS files, in order; they are joined into one script inside the app's (() => { ... })() wrapper,
                    so every file shares one scope exactly as when everything lived in index.html.
   `node build.js --check` builds in memory and fails if index.html is out of date (nothing is written). */
const fs = require('fs'), path = require('path');
const R = (...p) => path.join(__dirname, ...p);
const read = p => fs.readFileSync(R(p), 'utf8');

const list = read('src/build.txt').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
const seen = new Set();
for (const f of list) {
  if (seen.has(f)) throw new Error(`build.txt lists ${f} twice`);
  seen.add(f);
  if (!fs.existsSync(R('src/js', f))) throw new Error(`build.txt lists src/js/${f}, which does not exist`);
}
for (const dir of ['core', 'games']) for (const f of fs.readdirSync(R('src/js', dir)))
  if (f.endsWith('.js') && !seen.has(`${dir}/${f}`)) throw new Error(`src/js/${dir}/${f} is not in src/build.txt`);

const js = list.map(f => { const t = read(path.join('src/js', f)); return t.endsWith('\n') ? t : t + '\n'; }).join('');
const page = read('src/page.html');
if (page.split('@@STYLE@@').length !== 2 || page.split('@@SCRIPT@@').length !== 2) throw new Error('src/page.html needs exactly one @@STYLE@@ and one @@SCRIPT@@');
const html = page.replace('@@STYLE@@', () => read('src/style.css')).replace('@@SCRIPT@@', () => js);

if (process.argv.includes('--check')) {
  const cur = fs.existsSync(R('index.html')) ? read('index.html') : '';
  if (cur !== html) { console.error('index.html is out of date: run `node build.js`'); process.exit(1); }
  console.log('index.html is up to date');
} else {
  fs.writeFileSync(R('index.html'), html);
  console.log(`index.html: ${list.length} files, ${(html.length / 1048576).toFixed(2)} MB`);
}

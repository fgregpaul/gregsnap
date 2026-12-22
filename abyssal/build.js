// node abyssal/build.js -> abyssal.html (--check: fail if abyssal.html is stale). No dependencies.
const fs = require('fs'), path = require('path');
const FILES = ['quality.js', 'math.js', 'shaders.js', 'world.js', 'main.js', 'game.js', 'boot.js', 'audio.js']; // order matters
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
// comments and spare spaces come out of the WGSL shaders; the JS is left readable
const wgsl = (s) => s.replace(/\/\/[^\n]*/g, '').replace(/\s+/g, ' ').replace(/ ?([{}()\[\];,:=+\-*\/<>&|!%@]) ?/g, '$1').trim();
const js = FILES.map((f) => read('src/' + f)).join('\n').replace(/\/\*wgsl\*\/`([^`]*)`/g, (_, w) => '`' + wgsl(w) + '`');
const out = read('template.html').replace('/*SCRIPT*/', () => `(async()=>{${js}\n})().catch(e=>{console.error(e);document.body.className='l e';document.getElementById('s').textContent=(e.cause?'':'Failed to start: ')+e.message});`);
const file = path.join(__dirname, '..', 'abyssal.html');
if (process.argv.includes('--check')) { if (fs.readFileSync(file, 'utf8') !== out) { console.error('abyssal.html is stale: run node abyssal/build.js'); process.exit(1); } console.log('abyssal.html is up to date'); }
else { fs.writeFileSync(file, out); console.log('abyssal.html: ' + (out.length / 1024).toFixed(0) + ' KB'); }

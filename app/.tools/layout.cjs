// Print where blocks of our own build end up at a given width, using a headless browser.
// usage: node layout.cjs <width>
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const dist = path.resolve(__dirname, '..', 'dist');
const width = Number(process.argv[2] || 390);
const probe = `<script>addEventListener('load',()=>document.fonts.ready.then(()=>{
  const rows=[...document.querySelectorAll('main section, main article, main aside, main header')].map(e=>{const r=e.getBoundingClientRect();const h=e.querySelector('h2,h3');return [e.tagName.toLowerCase()+'.'+e.className, Math.round(r.top+scrollY), Math.round(r.height), Math.round(r.width), h?h.textContent.slice(0,28):''].join(' | ')});
  const pre=document.createElement('pre');pre.id='probe';pre.textContent='WIDTH '+innerWidth+'\\n'+rows.filter((r)=>+r.split(' | ')[1]<12100).join('\\n');document.body.append(pre);
}))</script>`;
const page = path.join(dist, '__probe.html');
fs.writeFileSync(page, fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace('</body>', `${probe}</body>`));
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
if (!chrome) throw new Error('no browser found');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
const out = execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`, `--window-size=${width},12000`, '--virtual-time-budget=4000', '--allow-file-access-from-files', '--dump-dom', `file:///${page.replace(/\\/g, '/')}`], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
const m = out.match(/<pre id="probe">([\s\S]*?)<\/pre>/);
console.log(m ? m[1] : 'no probe output');
fs.rmSync(page);
fs.rmSync(profile, { recursive: true, force: true });

// Screenshots of pages of our own build, to look at them.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const dist = path.resolve(__dirname, '..', 'dist');
const lead = fs.readdirSync(path.join(dist, 'politik', 'ausland')).find((f) => f.startsWith('russen'));
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
const shots = [
  ['article', `politik/ausland/${lead}`, 1440, 3100, ''],
  ['section', 'politik/index.html', 1440, 2600, ''],
  ['menu', 'index.html', 800, 900, "setTimeout(()=>{document.querySelector('[data-drawer-open]').click();document.querySelector('.drawer [data-sub]').click()},50);"],
  ['more', 'index.html', 1440, 600, "setTimeout(()=>{const li=document.querySelectorAll('.main-nav>ul>li')[1];li.classList.add('open')},50);"],
];
for (const [name, file, w, h, extra] of shots) {
  const src = path.join(dist, file);
  const tmp = path.join(path.dirname(src), '__shot.html');
  const script = `<script>addEventListener('load',()=>{document.documentElement.classList.remove('consent-needed');${extra}});</script><style>.drawer{transition:none!important}</style>`;
  fs.writeFileSync(tmp, fs.readFileSync(src, 'utf8').replace('</body>', `${script}</body>`));
  execFileSync(chrome, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, `--window-size=${w},${h}`, '--virtual-time-budget=6000', `--screenshot=${path.join(__dirname, `own-${name}.png`)}`, `file:///${tmp.replace(/\\/g, '/')}`], { stdio: 'ignore' });
  fs.rmSync(tmp);
  console.log(name);
}
fs.rmSync(profile, { recursive: true, force: true });

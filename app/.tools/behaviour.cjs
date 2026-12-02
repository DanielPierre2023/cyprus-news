// Click through our own build in a headless browser and report what works.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const dist = path.resolve(__dirname, '..', 'dist');

const common = `
  const out=[]; const ok=(name,v)=>out.push((v?'OK   ':'FAIL ')+name);
  const $=(s)=>document.querySelector(s); const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
  const errors=[]; addEventListener('error',e=>errors.push(e.message));
`;
const tests = {
  'index.html': `
    ok('privacy window shown on first visit', getComputedStyle($('.consent')).display!=='none');
    $('.consent [data-modal=settings]').click(); ok('settings dialog opens', $('#dlg-settings').open);
    $('#dlg-settings [data-settings] button[type=submit]').click(); await wait(50);
    ok('saving settings closes the privacy window', getComputedStyle($('.consent')).display==='none' && !!localStorage.getItem('fo-consent'));
    $('[data-drawer-open]').click(); ok('menu drawer opens', $('.drawer').classList.contains('open'));
    $('.drawer [data-sub]').click(); ok('submenu unfolds', !$('.drawer .sub').hidden);
    $('.drawer [data-drawer-close]').click(); ok('menu drawer closes', !$('.drawer').classList.contains('open'));
    $('[data-more]').click(); ok('three-dot menu opens', $('.main-nav .more').classList.contains('open'));
    const c=$('[data-carousel]'); c.querySelector('[data-next]').click(); await wait(900);
    ok('carousel moves on', c.querySelector('.track').scrollLeft>0 && c.querySelectorAll('[data-dot]')[1].getAttribute('aria-current')==='true');
    c.querySelector('[data-dot="0"]').click(); await wait(900); ok('carousel dot goes back', c.querySelector('.track').scrollLeft<5);
    const w=$('[data-pages]'); w.querySelector('[data-next]').click(); ok('partner box pages', w.querySelectorAll('.pages ul')[1].inert===false);
    const hidden=document.querySelectorAll('.all-news li[hidden]').length; const more=$('[data-more-news]');
    if(more){more.click(); ok('more headlines load', document.querySelectorAll('.all-news li[hidden]').length<hidden);}
    $('[data-video]').click(); ok('video player starts', !!$('.player')); $('[data-stop]').click(); ok('video player closes', !$('.player'));
    $('.consent [data-modal=contentpass]').click(); ok('contentpass dialog opens', $('#dlg-contentpass').open);
    const links=[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>!/^(https?:|mailto:|#)/.test(h));
    out.push('LINKS '+JSON.stringify([...new Set(links)]));
  `,
  'rechner/zins/index.html': `
    $('[data-calc] button[type=submit]').click(); ok('interest calculator answers', /Endkapital/.test($('.result').textContent));
  `,
  'rechner/brutto-netto/index.html': `
    $('[data-calc] button[type=submit]').click(); ok('salary calculator answers', /Netto/.test($('.result').textContent));
  `,
  'spiele/sudoku/index.html': `
    ok('sudoku board drawn', document.querySelectorAll('.sudoku input').length===81);
    $('[data-sudoku-check]').click(); ok('sudoku check answers', $('.result').textContent.length>0);
  `,
  article: `
    localStorage.removeItem('fo-user');
    $('[data-open-comments]').click(); ok('comments open', !$('.c-panel').hidden);
    $('#ctext').value='Testkommentar'; $('[data-comment] button[type=submit]').click(); ok('posting asks for sign-in', $('#dlg-login').open);
    $('#dlg-login [name=name]').value='Test'; $('#dlg-login [name=email]').value='test@example.com'; $('#dlg-login button[type=submit]').click(); await wait(50);
    $('[data-comment] button[type=submit]').click(); ok('comment appears after sign-in', $('.c-list li p').textContent==='Testkommentar');
    localStorage.clear();
  `,
};
const lead = fs.readdirSync(path.join(dist, 'politik', 'ausland')).find((f) => f.startsWith('russen'));
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
let allLinks = [];
for (let [file, body] of Object.entries(tests)) {
  if (file === 'article') file = `politik/ausland/${lead}`;
  const src = path.join(dist, file);
  const tmp = path.join(path.dirname(src), '__test.html');
  const script = `<script>addEventListener('load',async()=>{${common}try{${body}}catch(e){out.push('FAIL crashed: '+e.message)}errors.forEach(e=>out.push('FAIL script error: '+e));const pre=document.createElement('pre');pre.id='probe';pre.textContent=out.join('\\n');document.body.append(pre);});</script>`;
  fs.writeFileSync(tmp, fs.readFileSync(src, 'utf8').replace('</body>', `${script}</body>`));
  const dom = execFileSync(chrome, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--window-size=1440,900', '--virtual-time-budget=8000', '--dump-dom', `file:///${tmp.replace(/\\/g, '/')}`], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
  fs.rmSync(tmp);
  const m = dom.match(/<pre id="probe">([\s\S]*?)<\/pre>/);
  const text = m ? m[1] : 'FAIL no result';
  console.log(`--- ${file}`);
  for (const line of text.split('\n')) {
    if (line.startsWith('LINKS ')) allLinks = JSON.parse(line.slice(6).replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    else console.log(line);
  }
}
fs.rmSync(profile, { recursive: true, force: true });

// every internal link of the whole site leads to a page that exists
const pages = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.html')) pages.push(p); });
walk(dist);
let checked = 0;
const broken = new Set();
for (const p of pages) {
  for (const m of fs.readFileSync(p, 'utf8').matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
    const h = m[1].split('#')[0];
    if (!h || /^(https?:|mailto:|data:)/.test(h)) continue;
    let target = path.resolve(path.dirname(p), h);
    if (h.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory())) target = path.join(target, 'index.html');
    checked += 1;
    if (!fs.existsSync(target)) broken.add(`${path.relative(dist, p)} -> ${h}`);
  }
}
console.log(`--- links: ${pages.length} pages, ${checked} references checked, ${broken.size} broken`);
[...broken].slice(0, 20).forEach((b) => console.log(b));

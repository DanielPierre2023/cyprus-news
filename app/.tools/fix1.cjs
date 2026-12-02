// One-off edit of the site sources after the first comparison.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const edit = (f, pairs) => {
  const p = path.join(root, f);
  let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  for (const [a, b] of pairs) {
    if (!s.includes(a)) throw new Error(`${f}: missing ${a.slice(0, 70)}`);
    s = s.split(a).join(b);
  }
  fs.writeFileSync(p, s);
};

edit('src/templates/blocks.mjs', [
  ['export function scoreStrip() {', 'export function scoreStrip(ctx) {'],
  ["<button type=\"button\" class=\"match\" data-match=\"${i}\"${live ? ' data-live' : ''} data-home", "<a class=\"match\" href=\"${ctx.url('static/sport-aktuell')}\" data-match=\"${i}\"${live ? ' data-live' : ''} data-home"],
  ["</span><span>${a[0]}</span></span>\n </button>`).join('')}</div>", "</span><span>${a[0]}</span></span>\n </a>`).join('')}</div>"],
  ['return `<section class="ticker box">\n <div class="ticker-head">', 'return `<section class="ticker-wrap"><div class="ticker box">\n <div class="ticker-head">'],
  ["<h3>${esc(title)}</h3></a></li>`).join('')}</ul>\n</section>`;", "<h3>${esc(title)}</h3></a></li>`).join('')}</ul>\n</div></section>`;"],
  ["`<span class=\"authors\">${s.au.map((a) => avatar(ctx, a)).join('')}</span>`", "`<span class=\"authors\">${s.au.map((a) => avatar(ctx, a)).join('')}<span class=\"sr-only\">${s.au.includes('70a20dfa') ? 'Thomas Sabin' : 'Autorenprofil'}</span></span>`"],
  ['const play = s.video && drawn ? `', 'const play = s.video ? `'],
  [`  return \`<article class="card story">
 \${media(ctx, s, { eager })}
 <div class="body">
  <header><p class="kicker">\${esc(s.kicker)}</p><h2><a href="\${ctx.story(s)}">\${s.plus ? plusMark : ''}\${esc(s.title)}</a></h2></header>
  \${s.teaser ? \`<p class="teaser">\${esc(s.teaser)}</p>\` : ''}
  \${meta(ctx, s)}
 </div>
</article>\`;`, `  return \`<div class="card story"><article>
 \${media(ctx, s, { eager })}
 <header><div class="kicker">\${esc(s.kicker)}</div><h2><a href="\${ctx.story(s)}">\${s.plus ? plusMark : ''}\${esc(s.title)}</a></h2>\${s.teaser ? \`<p class="teaser">\${esc(s.teaser)}</p>\` : ''}</header>
 \${meta(ctx, s)}
</article></div>\`;`],
  ['export const slot = () => \'<div class="card slot" aria-hidden="true"></div>\';', `// an advertising place that stays collapsed, as it does on the original
export function slot(ctx, [kicker, title, teaser]) {
  return \`<section class="slot"><div class="card slot-card"><article class="ad-hidden" inert>\${picture(ctx, { cat: 'deals', title, kicker })}<header><p class="kicker">\${kicker}</p><h2>\${title}</h2><p>\${teaser}</p></header></article></div></section>\`;
}`],
  ["<div class=\"dots\">${list.map((_, i) => `<button type=\"button\" data-dot=\"${i}\" aria-label=\"Folie ${i + 1} von ${list.length}\"${i ? '' : ' aria-current=\"true\"'}></button>`).join('')}</div>", '<div class="dots">${dotList(list.length)}</div><span class="sr-only">Folie 1 von ${list.length}</span>'],
  ["const slide = (ctx, s, tag = 'h3') =>", "const dotList = (n) => Array.from({ length: n }, (_, i) => `<i role=\"button\" tabindex=\"0\" data-dot=\"${i}\" aria-label=\"Folie ${i + 1} von ${n}\"${i ? '' : ' aria-current=\"true\"'}></i>`).join('');\n\nconst slide = (ctx, s, tag = 'h3') =>"],
  ["return `<a class=\"banner ${cls}\" href=\"${ctx.url(href)}\">${banner(ctx, id, alt)}</a>`;", "return `<aside class=\"banner-box ${cls}\" aria-label=\"${esc(alt)}\"><a class=\"banner\" href=\"${ctx.url(href)}\">${banner(ctx, id, alt)}</a></aside>`;"],
  ["${pages.map((p, i) => `<ul${i ? ' hidden' : ''}>${p.map(", "<div class=\"pages\">${pages.map((p, i) => `<ul${i ? ' inert' : ''}>${p.map("],
  ["</span></a></li>`).join('')}</ul>`).join('')}\n  ${foot", "</span></a></li>`).join('')}</ul>`).join('')}</div>\n  ${foot"],
  ["<div class=\"dots\">${pages.map((_, i) => `<button type=\"button\" data-dot=\"${i}\" aria-label=\"Folie ${i + 1} von ${pages.length}\"${i ? '' : ' aria-current=\"true\"'}></button>`).join('')}</div>", '<div class="dots">${dotList(pages.length)}</div><span class="sr-only">Folie 1 von ${pages.length}</span>'],
]);

const ads = `const group = (html) => \`<section class="group">\${html}</section>\`;

// collapsed adverts: kicker, headline, text
const ads = {
  solar: ['Shopping-Deal mit FOCUS online', '2000 Watt Solarleistung und Speicher zum Sparpreis', 'Kleines Kraftwerk bietet sein Quattro-XL-Set zum Black Friday für 1599 Euro statt 2189 Euro an. Zum Balkonkraftwerk gehören vier Solarmodule, die Anker SOLIX Solarbank 4 Pro mit rund fünf Kilowattstunden Speicherkapazität und ein Smart Meter.'],
  strom: ['Unsichtbarer Verbrauch', 'Darum zieht Ihr Zuhause Strom, obwohl niemand da ist', 'Router, Kühlschrank und Standby-Geräte laufen weiter, während Sie unterwegs sind. Ein Balkonkraftwerk kann diesen Bedarf tagsüber teilweise decken.'],
  fryer: ['Mehr Platz für Essen und Ihre Küche', 'Dieser Heißluftfitteusen-Testsieger löst zwei große Probleme', '8,6 Liter Garraum müssen nicht viel Arbeitsfläche kosten. Der Cosori Turbo Tower Compact stapelt zwei Garkammern übereinander und lässt beide Speisen gleichzeitig fertig werden.'],
  phone: ['Apple iPhone Duo', 'Das erste faltbare Smartphone von Apple', 'Erleben Sie das neue iPhone Duo in edlem Sternweiß schon eine ganze Woche vor dem offiziellen Verkaufsstart. Im presale-starken Bundle mit dem starken o2 Mobile Unlimited M Tarif.'],
  tech: ['Unglaubliche Preise dank Lagerräumung', 'Diese Technik-Angebote können schnell vergriffen sein', 'Die reduzierten Geräte werden nur verkauft, solange Bestände vorhanden sind. Nachschub ist nicht vorgesehen.'],
};

export function home(ctx) {`;

edit('src/templates/pages.mjs', [
  ['export function home(ctx) {', ads],
  ["const blackweekTop = bannerLink(ctx, '9238712c', 'x:cyberport', 'Anzeige: Black Week bei Cyberport', 'in-card');", "const blackweekTop = bannerLink(ctx, '9238712c', 'x:cyberport', 'Anzeige: Black Week bei Cyberport');"],
  ['${scoreStrip()}', '${scoreStrip(ctx)}'],
  [`\${card(ctx, lead0, { eager: true })}
\${cards(ctx, leadRest)}
<div class="ad-gap" aria-hidden="true"></div>
\${cards(ctx, data.second)}
\${slot()}
\${card(ctx, data.trump)}
\${carousel(ctx, { title: 'BLACK WEEK bei Cyberport', href: 'x:cyberport', list: data.blackweek, top: blackweekTop })}
\${cards(ctx, data.third)}
\${slot()}
\${cards(ctx, data.fourth)}
\${slot()}
\${cards(ctx, data.fifth)}
<article class="card promo">\${bannerLink(ctx, '14174366', 'focusplus', 'FOCUS+ Jahresabo: 99 € statt 233 €')}</article>
\${trio(ctx, { title: 'Das Beste von FOCUS+', list: data.bestPlus, plus: true })}
\${slot()}
\${cards(ctx, data.sixth)}
\${trio(ctx, { list: data.earth, top: bannerLink(ctx, 'dcccabd9', 'earth', 'FOCUS online Earth', 'in-card') })}
\${slot()}`, `\${group(card(ctx, lead0, { eager: true }) + cards(ctx, leadRest))}
<aside class="ad-gap" aria-label="Anzeige"></aside>
\${group(cards(ctx, data.second.slice(0, 2)))}
\${group(cards(ctx, data.second.slice(2)))}
\${slot(ctx, ads.solar)}
\${group(card(ctx, data.trump))}
\${blackweekTop}
\${carousel(ctx, { title: 'BLACK WEEK bei Cyberport', href: 'x:cyberport', list: data.blackweek })}
\${group(cards(ctx, data.third))}
\${slot(ctx, ads.strom)}
\${group(cards(ctx, data.fourth))}
\${slot(ctx, ads.fryer)}
\${group(cards(ctx, data.fifth))}
\${bannerLink(ctx, '14174366', 'focusplus', 'FOCUS+ Jahresabo: 99 € statt 233 €', 'promo')}
\${trio(ctx, { title: 'Das Beste von FOCUS+', list: data.bestPlus, plus: true })}
\${slot(ctx, ads.phone)}
\${group(cards(ctx, data.sixth))}
\${bannerLink(ctx, 'dcccabd9', 'earth', 'FOCUS online Earth', 'joined')}
\${trio(ctx, { list: data.earth })}
\${slot(ctx, ads.tech)}`],
  ['export function newsList(ctx, items) {', `export function liveScores(ctx) {
  return \`<div class="section-head">\${crumbs(ctx, [['Sport', 'sport'], ['Liveticker', 'static/sport-aktuell']])}<h1>Sport aktuell</h1></div>
\${scoreStrip(ctx)}
<section class="card tool"><p class="demo-note">Demo: Die Spielstände laufen in Ihrem Browser weiter und sind nicht echt.</p></section>\`;
}

export function newsList(ctx, items) {`],
]);

edit('build.mjs', [
  ["await emit('spiele/sudoku',", "await emit('static/sport-aktuell', P.liveScores, 'Sport aktuell - FOCUS online', 'section');\nawait emit('spiele/sudoku',"],
]);

edit('src/app.js', [
  [`    else if (d.match !== undefined) {
      toast(\`\${d.home} – \${d.away}: \${$('[data-g="0"]', t).textContent}:\${$('[data-g="1"]', t).textContent} · \${$('.m-time', t).textContent} (Demo-Spielstand)\`);
    } else if`, '    else if'],
  [`  /* clicks */
`, `  /* dots answer the keyboard too */
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('i[role=button]')) { e.preventDefault(); e.target.click(); }
  });

  /* clicks */
`],
  ["const t = e.target.closest('button, a');", "const t = e.target.closest('button, a, i[role=button]');"],
  ['pages.forEach((p, n) => { p.hidden = n !== index; });', 'pages.forEach((p, n) => { p.inert = n !== index; p.style.transform = `translateX(${-100 * index}%)`; });'],
]);

edit('src/styles.css', [
  ['main{width:var(--col);margin-left:var(--col-left);padding-top:28px;min-height:600px}', 'main{display:block;width:var(--col);margin:28px 0 0 var(--col-left);min-height:600px}\nmain>h1.sr-only{font-size:28px}\n.group,.ticker-wrap{display:flow-root}'],
  ['.scores{margin:-14px 0 24px;padding-top:0}', '.scores{margin:0 0 24px}'],
  ['.m-names{display:flex;justify-content:space-between;gap:6px;', '.m-names{display:flex;justify-content:space-between;gap:6px;padding:0 2px;'],
  ['.slot{height:16px;padding:0}\n.ad-gap{height:42px}', '.slot{display:flow-root}\n.slot-card{height:16px;padding:0}\n.ad-hidden{height:0;overflow:hidden}\n.ad-gap{display:block;height:42px}\n.banner-box{display:block;margin:0 0 var(--gap-card) -4px;width:var(--col);box-shadow:var(--shadow)}\n.banner-box.joined,.banner-box:has(+.carousel){margin-bottom:0}'],
  [`.story .media img{width:100%;height:410px;object-fit:cover}
.story .body{padding:8px var(--pad) 0}
.kicker{color:var(--red);font-weight:700;font-size:20px;line-height:26px;margin-bottom:8px}
.story h2{font-size:28px;line-height:36px;margin-bottom:8px}
.story h2 .plus{vertical-align:-2px}
.teaser{font-size:14px;line-height:22px;margin-bottom:8px;letter-spacing:-.1px}`, `.story{padding:0 var(--pad) 16px}
.story .media{margin:0 calc(-1 * var(--pad))}
.story .media img{width:100%;height:410px;object-fit:cover}
.story header{margin-top:8px}
.kicker{color:var(--red);font-weight:700;font-size:20px;line-height:26px;margin-bottom:8px}
.story h2{font-size:28px;line-height:36px}
.story h2 .plus{vertical-align:-2px}
.teaser{font-size:14px;line-height:22px;margin-top:8px;letter-spacing:-.1px}`],
  ['.meta{display:flex;align-items:center;justify-content:flex-end;min-height:20px;', '.meta{display:flex;align-items:center;justify-content:flex-end;margin-top:8px;min-height:20px;'],
  ['.m-info{display:flex;align-items:center;gap:4px;margin-left:auto}\n.m-info i{font-style:normal}', '.m-info{display:flex;align-items:center;gap:2px;margin-left:auto}\n.m-info i{font-style:normal;margin:0 2px}'],
  ['.play{position:absolute;display:grid;place-items:center;background:rgba(0,0,0,.65);color:#fff;', '.play{position:absolute;display:grid;place-items:center;background:var(--dark);opacity:.82;color:#fff;'],
  ['.play.badge{width:20px;height:20px;right:8px;bottom:8px}', '.play.badge{width:20px;height:20px;right:8px;bottom:7px}'],
  ['.ticker{padding:16px 16px 18px;margin-top:0;position:relative;top:0;height:auto;transform:none}\nmain>.ticker{margin-top:16px}', '.ticker{padding:16px 16px 18px;margin-top:16px}'],
  ['.dots button{width:12px;height:12px;border-radius:50%;background:var(--dot)}\n.dots button[aria-current=true]{background:var(--red)}', '.dots i{display:block;width:12px;height:12px;border-radius:50%;background:var(--dot);cursor:pointer}\n.dots i[aria-current=true]{background:var(--red)}'],
  ['.carousel .banner+.block-title{padding-top:16px}\n', ''],
  ['.in-card img{width:100%}\n.promo{padding-bottom:0}\n', '.banner img{display:block}\n'],
  ['.trio-row{display:flex;gap:16px;padding:0 var(--pad)}', '.trio-row{display:flex;gap:16px;padding:0 var(--pad);min-height:279px}\n.trio{padding-bottom:23px}'],
  ['.trio.has-top .trio-row{padding-top:24px}\n\n/* Two-column grid */', '.banner-box+.trio .trio-row{padding-top:24px}\n\n/* Two-column grid */'],
  ['.grid2 .story .body{display:flex;flex-direction:column;flex:1}', '.grid2 .story>article{display:flex;flex-direction:column;flex:1}'],
  ['.w-body{display:flex;flex-direction:column;flex:1}', '.w-body{display:flex;flex-direction:column;flex:1}\n.pages{display:flex;overflow:hidden;align-items:flex-start}\n.pages>ul{flex:0 0 100%;min-width:0;transition:transform .3s}'],
  ['  main,body.article-page main{width:auto;margin:0 20px;padding-top:14px}\n  .scores{margin:-14px -20px 16px}\n  main>.scores{margin-top:0}', '  main,body.article-page main{width:auto;margin:14px 20px 0}\n  .scores{margin:0 -20px 16px}'],
  ['  main>.ticker{margin-top:16px}\n  .box,.card,.all-news,.widgets,.grid2{width:auto;margin-left:0;margin-right:0}\n  .box,.card{margin-left:-20px;margin-right:-20px}\n  .ticker{padding:14px 20px 17px}', '  .box,.card,.all-news,.widgets,.grid2,.banner-box{width:auto;margin-left:0;margin-right:0}\n  .box,.card,.banner-box{margin-left:-20px;margin-right:-20px}\n  .ticker{padding:16px 20px 18px}'],
  ['  .story .body{padding:8px 20px 0}\n  .story .body header{padding-top:0}\n  .teaser{display:none}\n  .story h2{margin-bottom:8px}', '  .story{padding:0 20px 16px}\n  .story .media{margin:0 -20px}\n  .teaser{display:none}'],
  ['  .story .body,.ticker{padding-left:20px;padding-right:20px}\n', '  main>h1.sr-only{font-size:20px}\n'],
  ['  .ticker ul{height:44px}', '  .ticker-head{margin-bottom:2px}\n  .ticker ul{height:44px}'],
  ['  .trio.has-top .trio-row{padding-top:24px}\n', '  .trio-row{min-height:0}\n  .trio{padding-bottom:16px}\n'],
]);
console.log('edited');

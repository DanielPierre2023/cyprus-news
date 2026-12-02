// Compare text widths of the font with widths seen on the original, to find the letter spacing.
const fontkit = require('fontkit');
const path = require('path');
const dir = path.resolve(__dirname, '..', 'node_modules', '@fontsource');
const load = (fam, w) => fontkit.openSync(path.join(dir, fam, 'files', `${fam}-latin-${w}-normal.woff2`));
const samples = [
  ['inter-tight', 700, 28, 'Was haben wir Deutschen bloß den Palästinensern getan?', 768],
  ['inter-tight', 700, 28, 'Russen an der Front: „Monate ohne Essen, Munition, Medizin“', 818],
  ['inter-tight', 700, 28, 'Schweitzers Rentenreform trifft fast alle Generationen', 714],
  ['inter-tight', 700, 28, 'BLACK WEEK bei Cyberport', 366],
  ['inter-tight', 700, 28, 'Das erste faltbare Smartphone von Apple', 541],
  ['inter-tight', 400, 14, 'Alle paar Monate erscheint eine neue Studie, wonach kein Land in Europa so rassistisch und ausländerfeindlich sei wie Deutschland. Nur warum, um', 911],
  ['inter-tight', 400, 14, 'Politik', 39],
  ['inter-tight', 400, 14, 'Unterhaltung', 83],
  ['inter-tight', 400, 14, 'Gesundheit', 73],
  ['inter-tight', 400, 14, 'Immobilien', 71],
  ['inter-tight', 400, 14, 'Mehr anzeigen', 93],
  ['inter-tight', 700, 20, 'Marie-Luise Marjan muss', 0],
  ['inter-tight', 700, 20, 'Russen an der Front: „Monate ohne', 333],
  ['inter-tight', 700, 20, 'Gegen Leipzig: Topspiel in Freiburg', 330],
  ['inter-tight', 400, 16, 'Rybar, der in Wahrheit Michail Swintschuk heißt und dessen Telegram-Kanal 1,5 Millionen Follower hat,', 770],
  ['inter', 400, 16, 'Rybar, der in Wahrheit Michail Swintschuk heißt und dessen Telegram-Kanal 1,5 Millionen Follower hat,', 770],
  ['inter-tight', 400, 18, 'Startseite', 0],
];
for (const [fam, w, size, text, seen] of samples) {
  const f = load(fam, w);
  const run = f.layout(text);
  const width = (run.advanceWidth / f.unitsPerEm) * size;
  const ls = seen ? ((seen - width) / text.length).toFixed(3) : '-';
  console.log(`${fam} ${w} ${size}px seen ${seen} font ${width.toFixed(1)} spacing/char ${ls}px (${seen ? (ls / size).toFixed(4) : '-'}em) | ${text.slice(0, 30)}`);
}

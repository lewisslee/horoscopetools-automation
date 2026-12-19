const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const url = '/guides/mars-in-third-house/';
const fields = [
  ['Conversation topic', 'Name the specific question or message.', 'A disagreement about facts may be mistaken for a disagreement about tone.'],
  ['First response', 'Record the words or action you actually used.', 'An imagined reply may be mistaken for something you said.'],
  ['Intended meaning', 'Write what you meant to communicate.', 'Your intention may be treated as proof of what the listener understood.'],
  ['Listener feedback', 'Record the response you actually received, or leave it blank.', 'Silence may be misread as agreement.'],
  ['Clarification', 'Note a question or rephrasing that could check understanding.', 'Repeating the same point may look like resolving the misunderstanding.'],
  ['Chart context', 'Record the birth-time source, zodiac and Equal House setting.', 'Uncertain inputs may leave the house assignment uncertain.']
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const table = '<div class="scroll" role="region" tabindex="0" aria-label="Conversation worksheet"><table><thead><tr>' + fields.map(x => '<th scope="col">'+esc(x[0])+'</th>').join('') + '</tr></thead><tbody><tr>' + fields.map(() => '<td>&nbsp;</td>').join('') + '</tr></tbody></table></div>';
const rules = fields.map(x => '<h3>'+esc(x[0])+'</h3><p><strong>Fill in:</strong> '+esc(x[1])+' <strong>If it is wrong:</strong> '+esc(x[2])+'</p>').join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mars in the Third House: A Conversation Check | HoroscopeTools</title><meta name="description" content="Use a fillable conversation worksheet to separate intention, words and feedback when reflecting on natal Mars in the third house."><link rel="canonical" href="https://horoscopetools.com${url}"><style>body{margin:0;background:#fff8f3;color:#38291f;font:17px/1.7 system-ui,sans-serif}header,main,footer{max-width:940px;margin:auto;padding:24px}a{color:#85431f}h1,h2,h3{font-family:Georgia,serif;line-height:1.2}h1{font-size:clamp(2.2rem,6vw,4rem)}h2{margin-top:2em}.scroll{overflow-x:auto}.scroll:focus-visible{outline:3px solid #85431f}table{border-collapse:collapse;min-width:820px;width:100%}th,td{border:1px solid #806756;padding:10px;text-align:left}td{height:2em}img{max-width:100%;height:auto}footer{border-top:1px solid #d7c5b8}@media(max-width:680px){header,main,footer{padding:18px}}</style></head><body><header><nav aria-label="Main"><a href="/">Home</a> · <a href="/natal-chart">Birth chart</a> · <a href="/guides/3rd-house-astrology/">Third house</a></nav></header><main><h1>Mars in the Third House: A Conversation Check</h1><p><strong>In a natal chart, Mars in the third house is an astrological placement for reflecting on initiative in communication, learning and everyday exchanges.</strong></p><p>It does not establish what another person heard or predict an argument. Separate the message you intended from the words you used and the feedback you received.</p><p>HoroscopeTools uses Equal House for this chart and offers no house-system switch. A planet close to a boundary shifted by another system may fall in a different house.</p><figure><img src="/assets/mars-third-conversation.svg" alt="Conversation check: compare the message intended, the words used and the feedback received." width="720" height="150"><figcaption>Check the exchange before interpreting it.</figcaption></figure><h2>Conversation worksheet</h2><p>Copy the blank row into a document or spreadsheet. Use one row per exchange and leave unknown details blank.</p>${table}<h2>Fill each field</h2>${rules}<h2>Review the exchange</h2><ol><li>Write down the actual words before interpreting the conversation.</li><li>Compare your intention with any feedback you received.</li><li>Choose a clarification if the meaning remains uncertain.</li><li>Verify the chart inputs and house setting before using the placement for reflection.</li></ol></main><footer><nav aria-label="Site information"><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/contact/">Contact</a></nav></footer></body></html>`;
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="150" viewBox="0 0 720 150"><rect width="720" height="150" rx="16" fill="#f5e6d9"/><g fill="#fff" stroke="#85431f" stroke-width="2"><rect x="14" y="28" width="204" height="94" rx="12"/><rect x="258" y="28" width="204" height="94" rx="12"/><rect x="502" y="28" width="204" height="94" rx="12"/></g><g fill="#38291f" font-family="system-ui,sans-serif" font-size="18" text-anchor="middle"><text x="116" y="82">Intended meaning</text><text x="360" y="82">Words used</text><text x="604" y="82">Feedback</text></g><g fill="none" stroke="#85431f" stroke-width="3"><path d="M220 75h34l-7-7m7 7-7 7M464 75h34l-7-7m7 7-7 7"/></g></svg>';
const dest = path.join(root, 'site/guides/mars-in-third-house/index.html');
const asset = path.join(root, 'site/assets/mars-third-conversation.svg');
const sitemap = path.join(root, 'site/sitemap.xml');
let xml = fs.readFileSync(sitemap, 'utf8');
if (fs.existsSync(dest) || fs.existsSync(asset) || xml.includes('https://horoscopetools.com'+url) || !xml.includes('</urlset>')) throw Error('Existing target or invalid sitemap');
const links = [
  ['mars-sign', 'The <a href="'+url+'">Mars in the third house conversation worksheet</a> separates intended meaning from feedback.'],
  ['3rd-house-astrology', 'Use the <a href="'+url+'">Mars in the third house worksheet</a> to review the words and responses in an everyday exchange.']
].map(([slug, sentence]) => {
  const file = path.join(root, 'site/guides', slug, 'index.html');
  const before = fs.readFileSync(file, 'utf8');
  if (before.includes(url) || !before.includes('</main>')) throw Error('Invalid link source '+slug);
  return {slug, file, before, addition:'<p>'+sentence+'</p>'};
});
fs.mkdirSync(path.dirname(dest), {recursive:true});
fs.writeFileSync(dest, html); fs.writeFileSync(asset, svg);
const backup = path.join(root, 'ops/backups/20261219-mars-third');
fs.mkdirSync(backup, {recursive:true});
for (const {slug,file,before,addition} of links) {
  fs.writeFileSync(path.join(backup, slug+'-before.html'), before);
  const after = before.replace('</main>', addition+'</main>');
  if (after.replace(addition, '') !== before) throw Error('Unexpected body change');
  fs.writeFileSync(file, after);
}
fs.writeFileSync(sitemap, xml.replace('</urlset>', '  <url><loc>https://horoscopetools.com'+url+'</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>\n</urlset>'));
console.log('Prepared page, SVG, sitemap, and two contextual links.');

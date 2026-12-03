// Generates local placeholder images (SVG) for tours and destinations.
// Replace them with real photos later. Usage: node scripts/make-placeholders.mjs
import fs from 'fs';

const palettes = [
  ['#0f766e', '#5eead4', '#134e4a'], ['#b45309', '#fcd34d', '#78350f'], ['#1d4ed8', '#93c5fd', '#1e3a8a'],
  ['#9d174d', '#f9a8d4', '#831843'], ['#4d7c0f', '#bef264', '#365314'], ['#6d28d9', '#c4b5fd', '#4c1d95'],
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wrap = (s, n = 30) => s.split(' ').reduce((l, w) => {
  if (l.length && (l[l.length - 1] + ' ' + w).length <= n) l[l.length - 1] += ' ' + w; else l.push(w);
  return l;
}, []);

function svg(title, note, i) {
  const [a, b, c] = palettes[i % palettes.length];
  const lines = wrap(title);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="1200" height="800" fill="url(#g)"/>
<circle cx="${220 + (i % 4) * 240}" cy="170" r="70" fill="#fff" opacity=".35"/>
<path d="M0 620 L260 470 L430 580 L660 420 L900 600 L1060 510 L1200 590 V800 H0Z" fill="${c}" opacity=".55"/>
<path d="M0 710 L300 600 L560 690 L820 580 L1200 700 V800 H0Z" fill="${c}"/>
<g font-family="Montserrat,Arial,sans-serif" text-anchor="middle" fill="#fff">
${lines.map((l, k) => `<text x="600" y="${360 - (lines.length - 1) * 30 + k * 60}" font-size="48" font-weight="700">${esc(l)}</text>`).join('\n')}
<text x="600" y="${430 + (lines.length - 1) * 30}" font-size="24" letter-spacing="6" opacity=".85">${esc(note)}</text>
</g></svg>
`;
}
const out = (p, s) => fs.writeFileSync('public/images/' + p, s);
fs.mkdirSync('public/images/tours', { recursive: true });
fs.mkdirSync('public/images/destinations', { recursive: true });

out('placeholder.svg', svg('Voyra Tours', 'PHOTO COMING SOON', 0));

const file = 'src/data/seedTours.json';
const tours = JSON.parse(fs.readFileSync(file, 'utf8'));
// --destinations: only (re)draw destination images, leaving tour images and paths untouched.
const onlyDestinations = process.argv.includes('--destinations');
if (!onlyDestinations) tours.forEach((t, i) => {
  t.id = t.id.replace(/-\d{4}$/, ''); t.slug = t.id;
  const paths = [1, 2, 3].map((n) => {
    out(`tours/${t.id}-${n}.svg`, svg(t.title, `PHOTO ${n} COMING SOON`, i + n - 1));
    return `./images/tours/${t.id}-${n}.svg`;
  });
  t.heroImage = paths[0];
  t.galleryImages = paths;
});
if (!onlyDestinations) fs.writeFileSync(file, JSON.stringify(tours, null, 2));

const src = fs.readFileSync('src/utils/destinationDetector.ts', 'utf8');
const regions = [...src.matchAll(/id: '([a-z-]+)',\s*name: '([^']+)',/g)];
regions.push([null, 'multi-region', 'Multi-Region']);
regions.forEach(([, id, name], i) => out(`destinations/${id}.svg`, svg(name, 'PHOTO COMING SOON', i)));
console.log(tours.length, 'tours,', regions.length, 'destinations');

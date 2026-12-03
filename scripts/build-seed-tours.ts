// After running this, run scripts/make-placeholders.mjs to assign placeholder images.
// Converts the tour .docx files into src/data/seedTours.json using the same
// parser as the admin panel. Usage: npx tsx scripts/build-seed-tours.ts "<docx folder>"
import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import { parseVoyraTourDocument } from '../src/utils/docxTourParser';
import { sanitizeTourDestinations } from '../src/utils/destinationDetector';

const dir = process.argv[2];
if (!dir) throw new Error('Pass the folder containing the .docx tour files');
const DEFAULT_IMG = 'https://raw.githubusercontent.com/yamanozgur/voyratours/main/asset/default.jpg';

// Not published until the Word document is corrected; remove the id from this list afterwards.
const HIDDEN = new Set([
  '8-day-cappadocia-konya-pamukkale-efes-pirene-tour', // Day 6 missing, title and price match the 5-day tour
  '8-day-cappadocia-konya-antalya-pamukkale-efes-pergamon-troy-gallipoli-tour', // two "Day 5" headings
]);

const tours: any[] = [];
const docs = (fs.readdirSync(dir, { recursive: true }) as string[])
  .filter((x) => x.toLowerCase().endsWith('.docx') && !path.basename(x).startsWith('~'))
  .sort((a, b) => path.basename(a).localeCompare(path.basename(b), 'tr', { numeric: true }));
for (const rel of docs) {
  const f = path.basename(rel);
  const { value } = await mammoth.extractRawText({ path: path.join(dir, rel) });
  let t: any = parseVoyraTourDocument(value, f);
  const clean = f.replace(/\.[^/.]+$/, '').replace(/\s*-\s*/g, '-').replace(/[-_]/g, ' ').trim()
    .split(' ').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  if (!t.title || t.title.length > 110 || /your journey begins|day 1|number of guests/i.test(t.title)) {
    t.title = clean; t.titleTr = clean;
  }
  if (!t.heroImage) t.heroImage = DEFAULT_IMG;
  if (!t.galleryImages?.length) t.galleryImages = [DEFAULT_IMG];
  t.id = t.id.replace(/-d{4}$/, ''); t.slug = t.id;
  t = sanitizeTourDestinations(t);
  t.id = t.id.replace(/-\d{4}$/, ''); t.slug = t.id;
  if (HIDDEN.has(t.id)) continue;
  if (tours.some((x) => x.id === t.id)) { t.id = `${t.id}-${tours.length}`; t.slug = t.id; }
  tours.push(t);
  console.log(f, '->', t.id, '|', t.title, '|', t.durationDays + 'd', '€' + t.priceEUR, '| days:', t.itinerary?.length);
}
fs.writeFileSync('src/data/seedTours.json', JSON.stringify(tours, null, 2));

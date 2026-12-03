import { TourPackage, ItineraryDay } from '../types';
import { sanitizeTourDestinations } from './destinationDetector';

/**
 * Parser for the Voyra tour Word template. Sections, in order:
 *   (agent / guest form, ignored)
 *   Day N: Title (meals) ... paragraphs ... then ✈️ / 🚐 / 🛏️ lines
 *   Tour title line ("... from Istanbul | subtitle")
 *   Per Person (Double Occupancy) €.. / $..      Single Accommodation €.. / $..
 *   Important Information · Selected Accommodation (Hotel Options:)
 *   Optional Experiences in <place> · Included Services · Excluded Services · Travel Recommendations
 * Only content found in the document is published; nothing is invented.
 */
const DAY = /^day\s*\d+\s*[:\-–]\s*/i;
const MARKER = /^(✈|🚐|🚌|🚗|⛴|🚢|🛏|🏨)\uFE0F?\s*/u;
const SECTION = /^(per person\b|single accommodation|important information|selected accommodation|optional experiences|included services|excluded services|travel recommendations)/i;

const money = (lines: string[], symbol: '€' | '$') => {
  for (const l of lines) {
    const m = l.match(symbol === '€' ? /€\s*([\d.,]+)/ : /\$\s*([\d.,]+)/);
    if (m) return Number(m[1].replace(/[.,]/g, ''));
  }
  return 0;
};

/** Lines belonging to the section whose heading matches, up to the next heading. */
function section(lines: string[], heading: RegExp): string[] {
  const start = lines.findIndex((l) => heading.test(l));
  if (start === -1) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => SECTION.test(l));
  return end === -1 ? rest : rest.slice(0, end);
}

/** List items of a section: drops the intro sentence and glues "(note)" lines to the item above. */
function items(lines: string[]): string[] {
  const out: string[] = [];
  for (const l of lines) {
    if (/:$/.test(l) || /can be arranged before travel/i.test(l)) continue;
    if (l.startsWith('(') && out.length) out[out.length - 1] += ` ${l}`;
    else out.push(l);
  }
  return out;
}

function meals(heading: string): { en: string[]; tr: string[] } {
  const note = heading.match(/\(([^()]*includ[^()]*)\)\s*$/i)?.[1] || '';
  const found = ([['breakfast', 'Breakfast', 'Kahvaltı'], ['lunch', 'Lunch', 'Öğle Yemeği'], ['dinner', 'Dinner', 'Akşam Yemeği']] as const)
    .filter(([key]) => note.toLowerCase().includes(key));
  return { en: found.map((m) => m[1]), tr: found.map((m) => m[2]) };
}

export function parseVoyraTourDocument(rawText: string, fileName?: string): TourPackage {
  const lines = rawText.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);

  const firstDay = lines.findIndex((l) => DAY.test(l));
  const priceAt = lines.findIndex((l) => /^per person\b/i.test(l));
  if (firstDay === -1 || priceAt === -1) {
    throw new Error('Belge tur şablonuna uymuyor: "Day 1:" ve "Per Person" bölümleri bulunamadı.');
  }

  // The itinerary ends with the last transport / hotel line before the prices.
  // It is the last line before the prices that starts like "5-Day ..." (the subtitle after "|" can be very long).
  const findLast = (test: (l: string) => boolean) => {
    for (let i = priceAt - 1; i > firstDay; i--) if (test(lines[i])) return i;
    return -1;
  };
  let titleAt = findLast((l) => /^\d{1,2}\s*-?\s*days?\b[^|]{0,160}(\||$)/i.test(l));
  if (titleAt === -1) titleAt = findLast((l) => /^[^|]{0,160}\btour\b[^|]{0,100}\|/i.test(l));
  const itineraryLines = lines.slice(firstDay, titleAt === -1 ? priceAt : titleAt);

  const blocks: string[][] = [];
  for (const l of itineraryLines) {
    if (DAY.test(l)) blocks.push([l]);
    else blocks[blocks.length - 1]?.push(l);
  }

  let hasFlight = false;
  const itinerary: ItineraryDay[] = blocks.map(([heading, ...body], i) => {
    const title = heading.replace(DAY, '').replace(/\s*\([^()]*includ[^()]*\)\s*$/i, '').trim();
    const transport: string[] = [];
    let overnight = '';
    const text: string[] = [];
    for (const l of body) {
      const m = l.match(MARKER);
      if (!m) { text.push(l); continue; }
      const value = l.replace(MARKER, '').trim();
      if (/^(🛏|🏨)/u.test(m[1])) overnight = value;
      else { transport.push(value); if (m[1] === '✈') hasFlight = true; }
    }
    const meal = meals(heading);
    const description = text.join('\n\n');
    // Days are numbered by position, so a mistyped "Day 2" in the document cannot create duplicates.
    return {
      day: i + 1, title, titleTr: title, description, descriptionTr: description,
      meals: meal.en, mealsTr: meal.tr, highlights: transport, highlightsTr: transport, overnight, overnightTr: overnight,
    };
  });

  const days = itinerary.length;
  const fileTitle = (fileName || 'Tour').replace(/\.[^/.]+$/, '').trim();
  const [title, subtitle] = (titleAt === -1 ? fileTitle : lines[titleAt])
    .replace(/^(\d+)\s*-\s*day\b/i, '$1-Day')
    .split('|').map((p) => p.trim());
  const id = fileTitle.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const double = section(lines, /^per person\b/i);
  const single = section(lines, /^single accommodation/i);
  const priceEUR = money(double, '€');
  if (!priceEUR) throw new Error('Kişi başı € fiyatı bulunamadı ("Per Person" bölümünü kontrol edin).');

  const hotel = lines.find((l) => /^hotel options?\s*:/i.test(l))?.replace(/^hotel options?\s*:\s*/i, '') || '';
  const accommodation = section(lines, /^selected accommodation/i);

  const info: string[] = [...section(lines, /^important information/i), ...accommodation];
  lines.forEach((l, i) => {
    if (!/^optional experiences/i.test(l)) return;
    info.push('', `${l}:`, ...items(section(lines.slice(i), /^optional experiences/i)).map((x) => `• ${x}`));
  });
  const importantInfo = info.join('\n').trim();

  const included = items(section(lines, /^included services/i));
  const excluded = items(section(lines, /^excluded services/i));
  const recommendations = items(section(lines, /^travel recommendations/i));

  const route = itinerary.map((d) => `Day ${d.day}: ${d.title}`).join(' · ');
  const overview = `A ${days}-day tour from Istanbul. ${route}.`;
  const overviewTr = `İstanbul çıkışlı ${days} günlük tur. ${itinerary.map((d) => `${d.day}. gün: ${d.title}`).join(' · ')}.`;
  const highlights = itinerary.map((d) => d.title);

  return sanitizeTourDestinations({
    id, slug: id,
    title, titleTr: title,
    subtitle: subtitle || `${days} days from Istanbul`, subtitleTr: subtitle || `İstanbul çıkışlı ${days} gün`,
    destination: 'Turkey', destinationTr: 'Türkiye', region: 'multi-region',
    durationDays: days, durationNights: Math.max(days - 1, 0),
    priceEUR,
    priceUSD: money(double, '$') || undefined,
    priceSingleEUR: money(single, '€') || undefined,
    priceSingleUSD: money(single, '$') || undefined,
    rating: 0, reviewsCount: 0,
    groupType: 'Small Group', groupTypeTr: 'Küçük Grup',
    heroImage: './images/placeholder.svg', galleryImages: ['./images/placeholder.svg'],
    featured: true,
    overview, overviewTr,
    highlights, highlightsTr: highlights,
    included, includedTr: included,
    excluded, excludedTr: excluded,
    itinerary,
    hotelType: hotel || accommodation[0] || '', hotelTypeTr: hotel || accommodation[0] || '',
    departure: hasFlight ? 'From Istanbul (flights & transfers included)' : 'From Istanbul (road transfers included)',
    departureTr: hasFlight ? 'İstanbul çıkışlı (uçuş ve transfer dahil)' : 'İstanbul çıkışlı (karayolu transferi dahil)',
    importantInfo, importantInfoTr: importantInfo,
    travelRecommendations: recommendations, travelRecommendationsTr: recommendations,
  });
}

export function condenseTourOverview(text?: string): string {
  if (!text || typeof text !== 'string' || !text.trim()) return '';
  const cutMarkers = [
    'daily highlights:',
    'günlük tur akışı:',
    'günlük program akışı:',
    'daily itinerary:',
    'daily itinerary overview:',
    'optional experiences:',
    'opsiyonel deneyimler:',
    'travel tips:',
    'seyahat tavsiyeleri:',
  ];
  let clean = text;
  for (const marker of cutMarkers) {
    const idx = clean.toLowerCase().indexOf(marker);
    if (idx !== -1) {
      clean = clean.slice(0, idx);
    }
  }
  const paras = clean.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (paras.length > 0) {
    clean = paras[0];
  }
  return clean
    .replace(/^[#*•\-\d\.]+\s*/, '')
    .replace(/\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

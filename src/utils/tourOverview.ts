import { ItineraryDay } from '../types';

/**
 * Writes the two-paragraph "Tour Overview" from the content of the tour document.
 * It runs in the browser (admin .docx upload), needs no external service and only
 * mentions places, flights, hotels and services that appear in the document.
 */
type RegionId = 'istanbul' | 'cappadocia' | 'konya' | 'antalya' | 'kas' | 'fethiye' | 'pamukkale' | 'ephesus' | 'priene' | 'pergamon' | 'troy' | 'canakkale';

interface Region {
  en: string;
  tr: string;
  heading: RegExp;
  /** Sentence used when the day text names sights; %s is the list. */
  withSights: [string, string];
  /** Sentence used when the region only appears in a day title. */
  plain: [string, string];
}

const REGIONS: Record<RegionId, Region> = {
  istanbul: {
    en: 'Istanbul', tr: 'İstanbul', heading: /istanbul (old city|city|classic) tour|bosphorus/i,
    withSights: ['In Istanbul, the city that spans two continents, the programme takes in %s.', 'İki kıtayı birleştiren İstanbul’da programda %s yer alıyor.'],
    plain: ['There is also time to experience Istanbul, the city that spans two continents.', 'İki kıtayı birleştiren İstanbul’u yaşamak için de zamanınız oluyor.'],
  },
  cappadocia: {
    en: 'Cappadocia', tr: 'Kapadokya', heading: /cappadocia|kapadokya/i,
    withSights: ['In Cappadocia, a landscape of fairy chimneys and rock-carved valleys, you will discover %s.', 'Peri bacaları ve kayaya oyulmuş vadiler diyarı Kapadokya’da %s keşfedilecek duraklar arasında.'],
    plain: ['You will spend time among the fairy chimneys and rock-carved valleys of Cappadocia.', 'Kapadokya’nın peri bacaları ve kayaya oyulmuş vadileri arasında vakit geçireceksiniz.'],
  },
  konya: {
    en: 'Konya', tr: 'Konya', heading: /konya/i,
    withSights: ['Crossing the Anatolian plateau, the route reaches Konya, the city of Rumi, with %s.', 'Anadolu bozkırını aşan rota, Mevlana’nın şehri Konya’ya uğruyor; buradaki duraklar: %s.'],
    plain: ['The road across the Anatolian plateau passes through Konya, the city of the Sufi poet Rumi.', 'Anadolu bozkırını aşan yol, Mevlana’nın şehri Konya’dan geçiyor.'],
  },
  antalya: {
    en: 'Antalya', tr: 'Antalya', heading: /antalya/i,
    withSights: ['On the Mediterranean coast, Antalya adds %s to the journey.', 'Akdeniz kıyısındaki Antalya, yolculuğa %s ile renk katıyor.'],
    plain: ['The journey also reaches Antalya on the Mediterranean coast.', 'Yolculuk Akdeniz kıyısındaki Antalya’ya da uzanıyor.'],
  },
  kas: {
    en: 'Kaş', tr: 'Kaş', heading: /\bka[sş]\b/i,
    withSights: ['Around the harbour town of Kaş you will enjoy %s.', 'Liman kasabası Kaş çevresinde %s sizi bekliyor.'],
    plain: ['The route includes the relaxed harbour town of Kaş.', 'Rotada sakin liman kasabası Kaş da bulunuyor.'],
  },
  fethiye: {
    en: 'Fethiye', tr: 'Fethiye', heading: /fethiye/i,
    withSights: ['Along the Lycian coast, the Fethiye area brings %s.', 'Likya kıyısındaki Fethiye bölgesinde öne çıkanlar: %s.'],
    plain: ['The route continues along the Lycian coast to Fethiye.', 'Rota Likya kıyısı boyunca Fethiye’ye uzanıyor.'],
  },
  pamukkale: {
    en: 'Pamukkale', tr: 'Pamukkale', heading: /pamukkale/i,
    withSights: ['At Pamukkale the highlights are %s.', 'Pamukkale’de günün öne çıkanları %s.'],
    plain: ['The white travertine landscape of Pamukkale is also part of the route.', 'Pamukkale’nin beyaz traverten manzarası da rotanın parçası.'],
  },
  ephesus: {
    en: 'Ephesus', tr: 'Efes', heading: /ephesus|\befes\b/i,
    withSights: ['In and around ancient Ephesus you will visit %s.', 'Antik Efes ve çevresinde %s ziyaret ediliyor.'],
    plain: ['The ancient city of Ephesus is also part of the route.', 'Antik Efes kenti de rotanın parçası.'],
  },
  priene: {
    en: 'Priene–Miletus–Didyma', tr: 'Priene–Milet–Didim', heading: /priene|pirene|miletus|didyma|\bpmd\b/i,
    withSights: ['Among the ancient sites of the Aegean you will also see %s.', 'Ege’nin antik duraklarında ayrıca %s görülüyor.'],
    plain: ['The ancient sites of Priene, Miletus and Didyma add further depth.', 'Priene, Milet ve Didim antik kentleri rotaya derinlik katıyor.'],
  },
  pergamon: {
    en: 'Pergamon', tr: 'Bergama', heading: /pergam|bergama/i,
    withSights: ['At Pergamon, once the seat of a Hellenistic kingdom, you will see %s.', 'Bir zamanlar Helenistik bir krallığın merkezi olan Bergama’da %s gezilecek.'],
    plain: ['The route also climbs to ancient Pergamon.', 'Rota antik Bergama’ya da çıkıyor.'],
  },
  troy: {
    en: 'Troy', tr: 'Truva', heading: /\btroy\b|truva/i,
    withSights: ['At legendary Troy the visit covers %s.', 'Efsanevi Truva’da gezi %s duraklarını kapsıyor.'],
    plain: ['The legendary city of Troy is also on the itinerary.', 'Efsanevi Truva kenti de programda.'],
  },
  canakkale: {
    en: 'Gallipoli', tr: 'Gelibolu', heading: /gallipoli|gelibolu|[cç]anakkale/i,
    withSights: ['On the Gallipoli Peninsula, a place of remembrance, you will pay your respects at %s.', 'Anma yarımadası Gelibolu’da %s ziyaret ediliyor.'],
    plain: ['The route includes the battlefields and memorials of the Gallipoli Peninsula.', 'Gelibolu Yarımadası’nın muharebe alanları ve anıtları da rotada.'],
  },
};

const SIGHTS: [RegionId, RegExp, string, string][] = [
  ['istanbul', /hagia sophia/i, 'Hagia Sophia', 'Ayasofya'],
  ['istanbul', /blue mosque/i, 'the Blue Mosque', 'Sultanahmet Camii'],
  ['istanbul', /topkap/i, 'Topkapi Palace', 'Topkapı Sarayı'],
  ['istanbul', /grand bazaar/i, 'the Grand Bazaar', 'Kapalıçarşı'],
  ['istanbul', /bosphorus (cruise|tour|boat)/i, 'a Bosphorus cruise', 'Boğaz turu'],
  ['cappadocia', /g[öo]reme open[- ]air museum/i, 'the Göreme Open-Air Museum', 'Göreme Açık Hava Müzesi'],
  ['cappadocia', /(kaymakl[ıi]|derinkuyu) underground/i, 'an ancient underground city', 'antik yeraltı şehri'],
  ['cappadocia', /pa[sş]aba[gğ]/i, 'the fairy chimneys of Paşabağ', 'Paşabağ peri bacaları'],
  ['cappadocia', /u[cç]hisar/i, 'Uçhisar Castle', 'Uçhisar Kalesi'],
  ['cappadocia', /red valley/i, 'the Red Valley', 'Kızıl Vadi'],
  ['cappadocia', /avanos/i, 'the pottery town of Avanos', 'çömlekçilik kasabası Avanos'],
  ['konya', /mevlana museum/i, 'the Mevlana Museum', 'Mevlana Müzesi'],
  ['antalya', /kalei[cç]i/i, 'the old town of Kaleiçi', 'Kaleiçi'],
  ['antalya', /d[üu]den/i, 'Düden Waterfall', 'Düden Şelalesi'],
  ['antalya', /aspendos/i, 'the Roman theatre of Aspendos', 'Aspendos Tiyatrosu'],
  ['antalya', /\bperge\b/i, 'ancient Perge', 'Perge Antik Kenti'],
  ['kas', /kekova/i, 'the sunken city of Kekova', 'Kekova Batık Şehri'],
  ['kas', /kaputa[sş]/i, 'Kaputaş Beach', 'Kaputaş Plajı'],
  ['fethiye', /[öo]l[üu]deniz/i, 'the Ölüdeniz lagoon', 'Ölüdeniz'],
  ['fethiye', /saklikent|saklıkent/i, 'Saklıkent Gorge', 'Saklıkent Kanyonu'],
  ['fethiye', /kayak[öo]y/i, 'the abandoned village of Kayaköy', 'Kayaköy'],
  ['pamukkale', /travertine/i, 'the white travertine terraces', 'beyaz traverten terasları'],
  ['pamukkale', /hierapolis/i, 'the ancient city of Hierapolis', 'Hierapolis Antik Kenti'],
  ['ephesus', /library of celsus|celsus library/i, 'the Library of Celsus', 'Celsus Kütüphanesi'],
  ['ephesus', /house of (the )?virgin mary/i, 'the House of the Virgin Mary', 'Meryem Ana Evi'],
  ['ephesus', /temple of artemis/i, 'the Temple of Artemis', 'Artemis Tapınağı'],
  ['priene', /(city|ruins) of priene|priene ancient|ancient priene|priene, miletus/i, 'hillside Priene', 'yamaç kenti Priene'],
  ['priene', /miletus/i, 'the great theatre city of Miletus', 'büyük tiyatrosuyla Milet'],
  ['priene', /didyma/i, 'the Temple of Apollo at Didyma', 'Didim Apollon Tapınağı'],
  ['pergamon', /pergam(on|um) acropolis|acropolis of pergam|acropolis/i, 'the hilltop acropolis', 'tepedeki akropol'],
  ['pergamon', /asclep|asklep/i, 'the Asclepion healing centre', 'Asklepion şifa merkezi'],
  ['troy', /wooden horse|trojan horse/i, 'the Wooden Horse', 'Tahta At'],
  ['troy', /(ancient city|ruins) of troy|troy ancient/i, 'the excavated ancient city', 'antik kent kalıntıları'],
  ['troy', /troy museum|museum of troy/i, 'the Troy Museum', 'Truva Müzesi'],
  ['canakkale', /anzac cove/i, 'ANZAC Cove', 'Anzak Koyu'],
  ['canakkale', /lone pine/i, 'Lone Pine', 'Lone Pine Anıtı'],
  ['canakkale', /chunuk bair/i, 'Chunuk Bair', 'Conkbayırı'],
];

/** Sentences describing extras or free time are not part of the guided programme. */
const NOT_GUIDED = /optional|\bmay\b|recommend|at leisure|your own|marks the end|free day/i;

const list = (items: string[], and: string) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;

const PLACES_TR: Record<string, string> = { istanbul: 'İstanbul', cappadocia: 'Kapadokya', kusadasi: 'Kuşadası', 'eceabat/canakkale': 'Eceabat/Çanakkale', kas: 'Kaş', izmir: 'İzmir' };
const PLACES_EN: Record<string, string> = { kusadasi: 'Kuşadası', kas: 'Kaş' };
const plainKey = (s: string) => s.toLowerCase().replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ı/g, 'i').replace(/̇/g, '');

export function composeTourOverview(itinerary: ItineraryDay[], included: string[] = []): { overview: string; overviewTr: string } {
  const days = itinerary.length;
  const found = new Map<RegionId, { day: number; sights: number[] }>();
  const touch = (id: RegionId, day: number) => {
    if (!found.has(id)) found.set(id, { day, sights: [] });
    return found.get(id)!;
  };

  itinerary.forEach((d, i) => {
    const guided = d.description.split(/(?<=[.!?])\s+|\n+/).filter((s) => !NOT_GUIDED.test(s)).join(' ');
    (Object.keys(REGIONS) as RegionId[]).forEach((id) => {
      if (REGIONS[id].heading.test(d.title)) touch(id, i);
    });
    SIGHTS.forEach(([id, pattern], n) => {
      if (!pattern.test(`${d.title}. ${guided}`)) return;
      // "Acropolis" alone only counts on a Pergamon day.
      if (id === 'pergamon' && !/pergam|bergama/i.test(`${d.title} ${guided}`)) return;
      const entry = touch(id, i);
      if (!entry.sights.includes(n)) entry.sights.push(n);
    });
  });

  const regions = [...found.entries()].sort((a, b) => a[1].day - b[1].day);
  const perRegion = regions.length > 4 ? 2 : 3;
  const namesEn = regions.map(([id]) => REGIONS[id].en);
  const namesTr = regions.map(([id]) => REGIONS[id].tr);

  const first = [
    regions.length
      ? regions.length > 1
        ? `This ${days}-day journey from Istanbul brings together ${list(namesEn, 'and')} in one carefully paced route.`
        : `This ${days}-day journey from Istanbul is dedicated to ${namesEn[0]}.`
      : `This is a ${days}-day journey from Istanbul.`,
  ];
  const firstTr = [
    regions.length
      ? `İstanbul çıkışlı bu ${days} günlük yolculukta ${regions.length > 1 ? 'rotanın durakları' : 'rotanın merkezi'} ${list(namesTr, 've')}.`
      : `İstanbul çıkışlı ${days} günlük bir yolculuk.`,
  ];
  regions.forEach(([id, { sights }]) => {
    const picked = [...sights].sort((a, b) => a - b).slice(0, perRegion);
    const r = REGIONS[id];
    first.push(picked.length ? r.withSights[0].replace('%s', list(picked.map((n) => SIGHTS[n][2]), 'and')) : r.plain[0]);
    firstTr.push(picked.length ? r.withSights[1].replace('%s', list(picked.map((n) => SIGHTS[n][3]), 've')) : r.plain[1]);
  });

  const nights = new Map<string, number>();
  itinerary.forEach((d) => {
    const place = d.overnight?.match(/^hotel in\s+(.+)$/i)?.[1]?.trim();
    if (place) nights.set(place, (nights.get(place) || 0) + 1);
  });
  const stays = [...nights.entries()];
  const flights = itinerary
    .flatMap((d) => d.highlights || [])
    .map((h) => h.match(/^flight from\s+(.+?)\s+to\s+(.+)$/i))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => `${m[1]}–${m[2]}`);
  const has = (p: RegExp) => included.some((s) => p.test(s));

  const second: string[] = [];
  const secondTr: string[] = [];
  if (stays.length) {
    const en = stays.map(([p, n]) => `${PLACES_EN[plainKey(p)] || p} (${n} ${n === 1 ? 'night' : 'nights'})`);
    const tr = stays.map(([p, n]) => `${PLACES_TR[plainKey(p)] || p} (${n} gece)`);
    second.push(`Your overnight stays are in ${list(en, 'and')}.`);
    secondTr.push(`Konaklamalar: ${list(tr, 've')}.`);
  }
  if (flights.length) {
    second.push(`Domestic ${flights.length > 1 ? 'flights' : 'flight'} (${list(flights, 'and')}) ${flights.length > 1 ? 'keep' : 'keeps'} the long distances short and leave more time for sightseeing.`);
    const flightsTr = flights.map((f) => f.split('–').map((p) => PLACES_TR[plainKey(p)] || p).join('–'));
    secondTr.push(`Uzun mesafeler iç hat uçuşlarıyla (${list(flightsTr, 've')}) kısalıyor, geziye daha çok zaman kalıyor.`);
  } else {
    second.push('The journey is made overland, so you see the changing landscapes along the way.');
    secondTr.push('Yolculuk karayoluyla yapılıyor; değişen manzaraları yol boyunca izleyebiliyorsunuz.');
  }
  const services: [boolean, string, string][] = [
    [has(/accommodation/i), 'hotel accommodation', 'otel konaklaması'],
    [has(/transfer/i), 'the transfers listed in the programme', 'programdaki transferler'],
    [has(/professional.*guide|licensed.*guide/i), 'a professional licensed guide on the sightseeing tours', 'turlarda profesyonel lisanslı rehber'],
    [has(/entrance/i), 'entrance fees to the scheduled sights', 'programdaki ören yeri ve müze girişleri'],
    [has(/lunch/i), 'lunches during guided tours', 'rehberli turlardaki öğle yemekleri'],
  ];
  const on = services.filter(([ok]) => ok);
  if (on.length) {
    second.push(`The package includes ${list(on.map((s) => s[1]), 'and')}, so you can simply focus on the journey.`);
    secondTr.push(`Pakete ${list(on.map((s) => s[2]), 've')} dahil; size yalnızca yolculuğun tadını çıkarmak kalıyor.`);
  }

  return {
    overview: `${first.join(' ')}\n\n${second.join(' ')}`,
    overviewTr: `${firstTr.join(' ')}\n\n${secondTr.join(' ')}`,
  };
}

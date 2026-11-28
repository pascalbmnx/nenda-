import { getDestinationById } from './destinations.js';
import { OPERATORS } from './operators.js';
import { BUS_CATEGORIES } from './buses.js';

export const POPULAR_ROUTES = [
  { id: 'dar-arusha', from: 'dar', to: 'arusha', distanceKm: 635, durationMin: 570, baseFareTzs: 38000, frequency: '14 daily coaches' },
  { id: 'dar-dodoma', from: 'dar', to: 'dodoma', distanceKm: 452, durationMin: 420, baseFareTzs: 28000, frequency: '18 daily coaches' },
  { id: 'dar-mwanza', from: 'dar', to: 'mwanza', distanceKm: 1142, durationMin: 960, baseFareTzs: 62000, frequency: '10 daily coaches' },
  { id: 'dar-mbeya', from: 'dar', to: 'mbeya', distanceKm: 830, durationMin: 750, baseFareTzs: 46000, frequency: '12 daily coaches' },
  { id: 'dar-moshi', from: 'dar', to: 'moshi', distanceKm: 556, durationMin: 510, baseFareTzs: 35000, frequency: '12 daily coaches' },
  { id: 'dar-morogoro', from: 'dar', to: 'morogoro', distanceKm: 196, durationMin: 210, baseFareTzs: 14000, frequency: '24 daily coaches' },
  { id: 'dodoma-mwanza', from: 'dodoma', to: 'mwanza', distanceKm: 690, durationMin: 600, baseFareTzs: 42000, frequency: '9 daily coaches' },
  { id: 'arusha-mwanza', from: 'arusha', to: 'mwanza', distanceKm: 685, durationMin: 640, baseFareTzs: 48000, frequency: '6 daily coaches' },
  { id: 'dar-tanga', from: 'dar', to: 'tanga', distanceKm: 352, durationMin: 330, baseFareTzs: 21000, frequency: '11 daily coaches' },
  { id: 'dar-iringa', from: 'dar', to: 'iringa', distanceKm: 502, durationMin: 480, baseFareTzs: 32000, frequency: '10 daily coaches' },
  { id: 'dar-mtwara', from: 'dar', to: 'mtwara', distanceKm: 565, durationMin: 520, baseFareTzs: 34000, frequency: '7 daily coaches' },
  { id: 'dodoma-kigoma', from: 'dodoma', to: 'kigoma', distanceKm: 865, durationMin: 780, baseFareTzs: 58000, frequency: '5 daily coaches' }
];

const DEPARTURE_SLOTS = [
  { dep: '05:30', period: 'morning', operatorIdx: 0, catIdx: 0 },
  { dep: '06:15', period: 'morning', operatorIdx: 1, catIdx: 1 },
  { dep: '07:00', period: 'morning', operatorIdx: 2, catIdx: 1 },
  { dep: '08:30', period: 'morning', operatorIdx: 3, catIdx: 0 },
  { dep: '10:00', period: 'midday', operatorIdx: 4, catIdx: 2 },
  { dep: '13:15', period: 'afternoon', operatorIdx: 5, catIdx: 1 },
  { dep: '16:30', period: 'afternoon', operatorIdx: 6, catIdx: 2 },
  { dep: '20:30', period: 'night', operatorIdx: 7, catIdx: 0 }
];

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getRouteMetadata(fromId, toId) {
  const known = POPULAR_ROUTES.find(
    (r) => (r.from === fromId && r.to === toId) || (r.from === toId && r.to === fromId)
  );
  const fromCity = getDestinationById(fromId);
  const toCity = getDestinationById(toId);

  if (known) {
    return {
      from: fromCity,
      to: toCity,
      distanceKm: known.distanceKm,
      durationMin: known.durationMin,
      baseFareTzs: known.baseFareTzs
    };
  }

  const straightKm = haversineKm(fromCity.lat, fromCity.lng, toCity.lat, toCity.lng);
  const roadKm = Math.max(120, Math.round(straightKm * 1.28));
  const durationMin = Math.max(140, Math.round((roadKm / 66) * 60));
  const baseFareTzs = Math.round((roadKm * 58) / 1000) * 1000;

  return {
    from: fromCity,
    to: toCity,
    distanceKm: roadKm,
    durationMin,
    baseFareTzs
  };
}

function addMinutesToTime(hhmm, minutesToAdd) {
  const [hh, mm] = hhmm.split(':').map(Number);
  const total = hh * 60 + mm + minutesToAdd;
  const dayOffset = Math.floor(total / 1440);
  const wrapped = total % 1440;
  const outH = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const outM = String(wrapped % 60).padStart(2, '0');
  return {
    time: `${outH}:${outM}`,
    nextDay: dayOffset > 0 ? `+${dayOffset}d` : ''
  };
}

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function generateSchedulesForRoute(fromId, toId, dateStr, occupiedMap = {}) {
  if (!fromId || !toId || fromId === toId) return [];
  const meta = getRouteMetadata(fromId, toId);

  // Pair city hash to vary operator assignment realistically across corridors
  const corridorHash = (fromId.charCodeAt(0) + toId.charCodeAt(0)) % OPERATORS.length;

  return DEPARTURE_SLOTS.map((slot, index) => {
    const operator = OPERATORS[(slot.operatorIdx + corridorHash) % OPERATORS.length];
    const category = BUS_CATEGORIES[slot.catIdx];
    const scheduleDuration = meta.durationMin + (index % 3 === 0 ? -15 : index * 10);
    const arrival = addMinutesToTime(slot.dep, Math.max(110, scheduleDuration));
    const priceTzs = Math.round((meta.baseFareTzs * category.fareMultiplier) / 500) * 500;
    const scheduleId = `${fromId}-${toId}-${dateStr}-${slot.dep.replace(':', '')}-${operator.id}`;

    const totalSeats = category.rows * (category.layout === '2-1' ? 3 : 4);
    const persistedOccupied = occupiedMap[scheduleId] || [];
    // Deterministic baseline count (~30% occupied) plus local persisted seats
    let baselineCount = 0;
    let seed = 0;
    for (let i = 0; i < scheduleId.length; i++) seed = (seed * 31 + scheduleId.charCodeAt(i)) % 997;
    for (let r = 1; r <= category.rows; r++) {
      const cols = category.layout === '2-1' ? 3 : 4;
      for (let c = 0; c < cols; c++) {
        if ((seed + r * 17 + c * 29) % 10 < 3) baselineCount++;
      }
    }

    const availableSeats = Math.max(0, totalSeats - baselineCount - persistedOccupied.length);

    return {
      id: scheduleId,
      fromId,
      toId,
      fromCity: meta.from.city,
      toCity: meta.to.city,
      fromCode: meta.from.code,
      toCode: meta.to.code,
      fromTerminal: meta.from.terminal,
      toTerminal: meta.to.terminal,
      date: dateStr,
      departureTime: slot.dep,
      arrivalTime: arrival.time,
      arrivalDayBadge: arrival.nextDay,
      period: slot.period,
      durationMin: Math.max(110, scheduleDuration),
      distanceKm: meta.distanceKm,
      operatorId: operator.id,
      operatorName: operator.name,
      operatorShort: operator.shortName,
      operatorRating: operator.rating,
      categoryId: category.id,
      categoryName: category.name,
      layout: category.layout,
      amenities: category.amenities,
      image: category.image,
      priceTzs,
      totalSeats,
      availableSeats
    };
  });
}

export const TESTIMONIALS = [
  {
    name: 'Neema Mwakalinga',
    role: 'Procurement Lead',
    organization: 'Mbeya AgriSupply Ltd',
    route: 'Dar es Salaam to Mbeya',
    quote: 'Previously our field staff queued at Magufuli Terminal before dawn to secure front seats. With NENDA, we select our exact VIP seats and download boarding passes in under two minutes.'
  },
  {
    name: 'Baraka Msangi',
    role: 'Regional Coordinator',
    organization: 'Kilimanjaro Highland Tours',
    route: 'Arusha to Dodoma',
    quote: 'Having Mbezi, Nanenane, and Arusha terminal details clearly paired with offline QR boarding passes makes coordinating multi-passenger trips effortless even on weak rural data.'
  },
  {
    name: 'Asha Juma',
    role: 'Medical Officer',
    organization: 'Bugando Outreach Clinic',
    route: 'Mwanza to Shinyanga',
    quote: 'Switching between Swahili and English takes one tap, and the interactive seat cabin map ensures I always pick a quiet window seat on morning departures.'
  }
];

export const TRAVEL_TIPS = [
  {
    title: 'Arrive 35 Minutes Before Boarding',
    titleSw: 'Fika Dakika 35 Kabla ya Kuondoka',
    body: 'Major hubs like Magufuli Terminal (Mbezi Luis) and Nanenane Dodoma require luggage tagging and manifest verification prior to gate closure.',
    bodySw: 'Vituo vikuu kama Magufuli (Mbezi Luis) na Nanenane Dodoma huhitaji ukaguzi wa mizigo na tiketi kabla ya basi kuondoka.'
  },
  {
    title: 'Keep Your Digital Pass Offline-Ready',
    titleSw: 'Hifadhi Tiketi Yako Bila Mtandao',
    body: 'Your NENDA boarding pass and QR code are stored locally in IndexedDB so you can present them at the boarding bay even without mobile data.',
    bodySw: 'Tiketi yako ya NENDA na msimbo wa QR huhifadhiwa moja kwa moja kwenye kifaa chako ili uitumie hata bila intaneti.'
  },
  {
    title: 'Pack Light Cabin Essentials',
    titleSw: 'Beba Vifaa Muhimu Ndani ya Basi',
    body: 'For overnight coaches to Mwanza, Kigoma, or Mbeya, keep a light fleece, ID card, and USB-C cable in your carry-on.',
    bodySw: 'Kwa safari ndefu za Mwanza, Kigoma au Mbeya, beba sweta nyepesi, kitambulisho na waya wa kuchajia simu.'
  }
];

export const FAQS = [
  {
    q: 'Are payments and seat bookings on NENDA real-world transactions?',
    qSw: 'Je, malipo na tiketi kwenye NENDA ni miamala halisi?',
    a: 'No. This application is a complete frontend demonstration running locally in your browser via LocalStorage and IndexedDB. All payment options (M-Pesa, Airtel Money, Mixx by Yas, HaloPesa, Cash at Terminal) operate in a clearly labeled simulation mode.',
    aSw: 'Hapana. Programu hii ni mfumo kamili wa majaribio unaofanya kazi ndani ya kivinjari chako pekee kwa kutumia LocalStorage na IndexedDB.'
  },
  {
    q: 'Can I access my digital boarding pass without internet?',
    qSw: 'Je, ninaweza kuona tiketi yangu bila intaneti?',
    a: 'Yes. NENDA pairs a Service Worker cache with IndexedDB ticket storage, allowing you to open, inspect, print, or export your saved PDF boarding passes offline.',
    aSw: 'Ndiyo. NENDA inatumia Service Worker na IndexedDB kuhifadhi tiketi zako ili uweze kuzifungua au kuzichapisha hata ukiwa nje ya mtandao.'
  },
  {
    q: 'How does seat availability stay updated?',
    qSw: 'Upatikanaji wa viti unasasishwaje?',
    a: 'When you complete a simulated booking, your selected seat numbers are saved locally for that specific coach departure so they appear occupied if you reopen the same trip.',
    aSw: 'Ukikamilisha uhifadhi wa majaribio, namba za viti ulivyochagua huhifadhiwa kwenye kivinjari na kuonekana vimechukuliwa kwenye safari hiyo.'
  },
  {
    q: 'Is the route tracking map live GPS?',
    qSw: 'Je, ramani ya kufuatilia safari inatumia GPS halisi?',
    a: 'No. The Leaflet & OpenStreetMap tracking screen runs a configurable local route simulation so you can preview how highway telemetry, ETA, and 8-stage progress operate.',
    aSw: 'Hapana. Ramani ya Leaflet & OpenStreetMap inaonyesha majaribio ya mwendo wa safari ili kuonyesha namna hatua nane na muda wa kufika vinavyofanya kazi.'
  }
];

export const BUS_CATEGORIES = [
  {
    id: 'vip-2-1',
    name: 'Executive VIP 2+1',
    nameSw: 'Daraja la VIP 2+1',
    layout: '2-1',
    rows: 10,
    fareMultiplier: 1.32,
    premiumRows: 3,
    amenities: ['wifi', 'ac', 'usb', 'recliner', 'snacks', 'restroom'],
    image: '/src/assets/images/bus_vip_interior_1795850008429.jpg',
    description: 'Wide leather captain seats in a 2+1 cabin layout with extra legroom and refreshments.'
  },
  {
    id: 'luxury-2-2',
    name: 'Luxury Coach 2+2',
    nameSw: 'Basi la Kifahari 2+2',
    layout: '2-2',
    rows: 11,
    fareMultiplier: 1.08,
    premiumRows: 2,
    amenities: ['wifi', 'ac', 'usb', 'recliner', 'entertainment'],
    image: '/src/assets/images/hero_tanzania_coach_1795850006430.jpg',
    description: 'Climate-controlled long-distance coach with reclining cushioned seats and USB-C ports.'
  },
  {
    id: 'semi-luxury-2-2',
    name: 'Semi-Luxury 2+2',
    nameSw: 'Basi la Kawaida 2+2',
    layout: '2-2',
    rows: 12,
    fareMultiplier: 0.92,
    premiumRows: 1,
    amenities: ['ac', 'usb', 'recliner'],
    image: '/src/assets/images/hero_tanzania_coach_1795850006430.jpg',
    description: 'Reliable, high-value intercity seating with overhead luggage racks and air conditioning.'
  }
];

export const AMENITIES = {
  wifi: { id: 'wifi', label: 'Onboard Wi-Fi', labelSw: 'Intaneti (Wi-Fi)' },
  ac: { id: 'ac', label: 'Climate AC', labelSw: 'Kiyoyozi (AC)' },
  usb: { id: 'usb', label: 'USB-C Power', labelSw: 'Chaji ya USB' },
  recliner: { id: 'recliner', label: 'Deep Recline', labelSw: 'Viti Vinavyolala' },
  snacks: { id: 'snacks', label: 'Refreshments', labelSw: 'Viburudisho' },
  restroom: { id: 'restroom', label: 'Onboard WC', labelSw: 'Choo Ndani' },
  entertainment: { id: 'entertainment', label: 'Media Screen', labelSw: 'Skrini ya Burudani' }
};

export function getCategoryById(id) {
  return BUS_CATEGORIES.find((c) => c.id === id) || BUS_CATEGORIES[1];
}

export function generateSeatMapForSchedule(schedule, persistedOccupiedSeats = []) {
  const category = getCategoryById(schedule.categoryId);
  const rows = [];
  const cols = category.layout === '2-1' ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];

  // Deterministic pseudo-random seed based on schedule ID so each coach has realistic baseline occupancy
  let seed = 0;
  for (let i = 0; i < schedule.id.length; i++) {
    seed = (seed * 31 + schedule.id.charCodeAt(i)) % 997;
  }

  for (let r = 1; r <= category.rows; r++) {
    const rowSeats = [];
    const isPremiumRow = r <= category.premiumRows;
    for (let c = 0; c < cols.length; c++) {
      const seatNumber = `${r}${cols[c]}`;
      const hash = (seed + r * 17 + c * 29) % 10;
      const baseOccupied = hash < 3; // ~30% deterministic baseline occupancy
      const isOccupied = baseOccupied || persistedOccupiedSeats.includes(seatNumber);
      const seatPrice = isPremiumRow
        ? Math.round((schedule.priceTzs * 1.12) / 500) * 500
        : schedule.priceTzs;

      rowSeats.push({
        id: seatNumber,
        row: r,
        col: cols[c],
        isPremium: isPremiumRow,
        isOccupied,
        priceTzs: seatPrice
      });
    }
    rows.push({
      rowNumber: r,
      layout: category.layout,
      seats: rowSeats
    });
  }

  return rows;
}

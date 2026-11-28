export const OPERATORS = [
  {
    id: 'tahmeed',
    name: 'Tahmeed Coach',
    shortName: 'Tahmeed',
    rating: 4.8,
    reviewsCount: 1420,
    fleetSize: 48,
    accentColor: '#1E40AF',
    badgeText: 'TC',
    headquarters: 'Dar es Salaam',
    summary: 'Flagship executive fleet operating 2+1 VIP and luxury coastal-to-northern corridors.',
    onTimeRate: '96%'
  },
  {
    id: 'shabiby',
    name: 'Shabiby Line',
    shortName: 'Shabiby',
    rating: 4.9,
    reviewsCount: 1985,
    fleetSize: 64,
    accentColor: '#4338CA',
    badgeText: 'SL',
    headquarters: 'Dodoma',
    summary: 'Renowned central-corridor operator serving Dar es Salaam, Dodoma, Singida, and Mwanza.',
    onTimeRate: '97%'
  },
  {
    id: 'dar-express',
    name: 'Dar Express',
    shortName: 'Dar Express',
    rating: 4.7,
    reviewsCount: 1180,
    fleetSize: 36,
    accentColor: '#0F172A',
    badgeText: 'DE',
    headquarters: 'Arusha',
    summary: 'Daily express coaches linking Dar es Salaam, Moshi, and Arusha with punctual departures.',
    onTimeRate: '95%'
  },
  {
    id: 'kilimanjaro',
    name: 'Kilimanjaro Express',
    shortName: 'Kilimanjaro',
    rating: 4.8,
    reviewsCount: 1640,
    fleetSize: 42,
    accentColor: '#2563EB',
    badgeText: 'KE',
    headquarters: 'Moshi',
    summary: 'Executive northern circuit coaches equipped with reclining lounge seating and Wi-Fi.',
    onTimeRate: '96%'
  },
  {
    id: 'abood',
    name: 'Abood Bus Service',
    shortName: 'Abood',
    rating: 4.6,
    reviewsCount: 2210,
    fleetSize: 75,
    accentColor: '#1D4ED8',
    badgeText: 'AB',
    headquarters: 'Morogoro',
    summary: 'Frequent regional departures connecting Morogoro, Dar es Salaam, Iringa, and Mbeya.',
    onTimeRate: '94%'
  },
  {
    id: 'ester-luxury',
    name: 'Ester Luxury Coach',
    shortName: 'Ester Luxury',
    rating: 4.8,
    reviewsCount: 930,
    fleetSize: 28,
    accentColor: '#3730A3',
    badgeText: 'EL',
    headquarters: 'Dodoma',
    summary: 'Modern long-distance VIP and Luxury coaches serving Mwanza, Tabora, and Kigoma.',
    onTimeRate: '95%'
  },
  {
    id: 'bm-coach',
    name: 'BM Coach',
    shortName: 'BM Coach',
    rating: 4.7,
    reviewsCount: 1105,
    fleetSize: 34,
    accentColor: '#0284C7',
    badgeText: 'BM',
    headquarters: 'Dar es Salaam',
    summary: 'Comfortable highland coaches across Morogoro, Iringa, Mbeya, and Songea.',
    onTimeRate: '94%'
  },
  {
    id: 'katarama',
    name: 'Katarama Express',
    shortName: 'Katarama',
    rating: 4.6,
    reviewsCount: 780,
    fleetSize: 26,
    accentColor: '#1E3A8A',
    badgeText: 'KT',
    headquarters: 'Mtwara',
    summary: 'Reliable southern coastal and lake express coaches serving Lindi, Mtwara, and Bukoba.',
    onTimeRate: '93%'
  }
];

export function getOperatorById(id) {
  return OPERATORS.find((op) => op.id === id) || OPERATORS[0];
}

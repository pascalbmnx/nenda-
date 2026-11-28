import { getDestinationById } from '../data/destinations.js';

export const JOURNEY_STAGES = [
  { id: 'confirmed', label: 'Booking Confirmed', labelSw: 'Tiketi Imethibitishwa', pct: 12 },
  { id: 'payment', label: 'Payment Status (Sim)', labelSw: 'Hali ya Malipo (Majaribio)', pct: 25 },
  { id: 'ready', label: 'Ready for Boarding', labelSw: 'Tayari Kupanda', pct: 38 },
  { id: 'boarding', label: 'Boarding', labelSw: 'Abiria Wanapanda', pct: 50 },
  { id: 'departed', label: 'Departed', labelSw: 'Basi Limeondoka', pct: 64 },
  { id: 'on-road', label: 'On the Road', labelSw: 'Safarini Barabarani', pct: 78 },
  { id: 'near', label: 'Near Destination', labelSw: 'Karibu Kufika', pct: 92 },
  { id: 'completed', label: 'Completed', labelSw: 'Safari Imekamilika', pct: 100 }
];

// Intermediate highway waypoints across Tanzania for realistic route curves
const CORRIDOR_WAYPOINTS = {
  'dar-arusha': [
    [-6.7796, 39.1157], // Dar Mbezi
    [-6.6300, 38.3500], // Chalinze
    [-5.3500, 38.5800], // Segera
    [-4.8000, 38.2200], // Mombo
    [-3.9500, 37.7200], // Same
    [-3.3500, 37.3333], // Moshi
    [-3.3869, 36.6830]  // Arusha
  ],
  'dar-dodoma': [
    [-6.7796, 39.1157],
    [-6.6300, 38.3500], // Chalinze
    [-6.8147, 37.6612], // Morogoro
    [-6.4100, 36.6700], // Gairo
    [-6.1731, 35.7867]  // Dodoma
  ],
  'dar-mwanza': [
    [-6.7796, 39.1157],
    [-6.8147, 37.6612], // Morogoro
    [-6.1731, 35.7867], // Dodoma
    [-4.8167, 34.7500], // Singida
    [-4.2200, 34.1500], // Igunga
    [-3.6619, 33.4231], // Shinyanga
    [-2.5706, 32.9056]  // Mwanza
  ],
  'dar-mbeya': [
    [-6.7796, 39.1157],
    [-6.8147, 37.6612], // Morogoro
    [-7.3500, 36.9800], // Mikumi
    [-7.7699, 35.6915], // Iringa
    [-8.5500, 34.3300], // Makambako
    [-8.9094, 33.4608]  // Mbeya
  ]
};

export function buildRouteCoordinates(fromId, toId) {
  const forwardKey = `${fromId}-${toId}`;
  const reverseKey = `${toId}-${fromId}`;
  if (CORRIDOR_WAYPOINTS[forwardKey]) {
    return CORRIDOR_WAYPOINTS[forwardKey];
  }
  if (CORRIDOR_WAYPOINTS[reverseKey]) {
    return [...CORRIDOR_WAYPOINTS[reverseKey]].reverse();
  }

  const from = getDestinationById(fromId);
  const to = getDestinationById(toId);
  const midLat = (from.lat + to.lat) / 2 + 0.14;
  const midLng = (from.lng + to.lng) / 2 - 0.12;
  return [
    [from.lat, from.lng],
    [midLat, midLng],
    [to.lat, to.lng]
  ];
}

export function interpolateAlongPolyline(points, progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  if (points.length < 2) return points[0] || [-6.7796, 39.1157];

  const segments = [];
  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const dLat = points[i + 1][0] - points[i][0];
    const dLng = points[i + 1][1] - points[i][1];
    const len = Math.hypot(dLat, dLng);
    segments.push({ start: points[i], end: points[i + 1], len });
    totalLen += len;
  }

  let target = clamped * totalLen;
  for (const seg of segments) {
    if (target <= seg.len || seg === segments[segments.length - 1]) {
      const ratio = seg.len === 0 ? 0 : target / seg.len;
      return [
        seg.start[0] + (seg.end[0] - seg.start[0]) * ratio,
        seg.start[1] + (seg.end[1] - seg.start[1]) * ratio
      ];
    }
    target -= seg.len;
  }
  return points[points.length - 1];
}

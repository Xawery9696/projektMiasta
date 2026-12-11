
export const POLAND_BOUNDS = [
  [48.9, 13.9],
  [55.0, 24.3],
];

export const ROUNDS_PER_GAME = 5;

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function calcScore(distanceKm) {
  return Math.round(5000 * Math.exp(-distanceKm / 150));
}

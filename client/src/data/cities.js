// Fallback coordinates for banks that don't have their own lat/lng yet
export const cityCoords = {
  patiala: [30.3398, 76.3869],
  chandigarh: [30.7333, 76.7794],
  ludhiana: [30.9010, 75.8573],
  amritsar: [31.6340, 74.8723],
  jalandhar: [31.3260, 75.5762],
  bathinda: [30.2110, 74.9455],
  mohali: [30.7046, 76.7179],
  sangrur: [30.2458, 75.8421],
  dhuri: [30.3688, 75.8662],
  delhi: [28.6139, 77.2090],
  mumbai: [19.0760, 72.8777],
  jaipur: [26.9124, 75.7873],
}

// Returns [lat, lng] or null
export function getCoords(bank) {
  if (bank.lat != null && bank.lng != null) return [bank.lat, bank.lng]
  const base = cityCoords[(bank.city || "").trim().toLowerCase()]
  if (!base) return null
  // small offset so banks in the same city don't sit exactly on top of each other
  const off = ((Number(bank.id) % 10) - 5) * 0.003
  return [base[0] + off, base[1] - off]
}

// Haversine formula, distance in km
export function distanceKm([lat1, lng1], [lat2, lng2]) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}
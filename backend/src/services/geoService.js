const toRad = (value) => (value * Math.PI) / 180;

export const haversineKm = (from, to) => {
  const earthRadiusKm = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const estimateTravelMinutes = (distanceKm, trafficLevel = "moderate") => {
  const speedByTraffic = { low: 36, moderate: 26, heavy: 16 };
  return Math.max(4, Math.round((distanceKm / speedByTraffic[trafficLevel]) * 60));
};

export const detectTrafficLevel = (distanceKm, activeLoad = 0) => {
  if (activeLoad >= 4 || distanceKm > 18) return "heavy";
  if (activeLoad >= 2 || distanceKm > 8) return "moderate";
  return "low";
};

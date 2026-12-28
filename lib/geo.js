export const RADIUS_M = 100;
export const MAX_ACCURACY_M = 100;

export const COLLEGE = {
  lat: Number(process.env.NEXT_PUBLIC_COLLEGE_LAT || NaN),
  lon: Number(process.env.NEXT_PUBLIC_COLLEGE_LON || NaN),
};

// ระยะทางสูตร Haversine (เมตร)
export function distanceM(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

// จุดรอบวงกลม ใช้วาดรัศมีบนแผนที่
export function circlePoints({ lat, lon }, r, n = 64) {
  return Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return {
      lat: lat + (r / 111320) * Math.sin(t),
      lon: lon + (r / (111320 * Math.cos((lat * Math.PI) / 180))) * Math.cos(t),
    };
  });
}

import { db, today } from '../../../lib/db';
import { COLLEGE, RADIUS_M, MAX_ACCURACY_M, distanceM } from '../../../lib/geo';

const reply = (message, status = 200) => Response.json({ message }, { status });

export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.id !== 'string' || typeof b.name !== 'string' ||
      ![b.lat, b.lon, b.accuracy].every(Number.isFinite))
    return reply('ข้อมูลไม่ครบ', 400);

  // ตรวจระยะซ้ำที่เซิร์ฟเวอร์
  const d = distanceM(b, COLLEGE);
  if (!(d <= RADIUS_M)) return reply('อยู่นอกรัศมีเช็คชื่อ', 403);
  if (!(b.accuracy >= 0 && b.accuracy <= MAX_ACCURACY_M)) return reply('สัญญาณ GPS ยังไม่แม่นพอ', 403);

  const id = b.id.trim().slice(0, 20);
  const name = b.name.trim().slice(0, 80);
  if (!id || !name) return reply('กรุณากรอกรหัสและชื่อ', 400);

  const redis = db();
  // hsetnx บันทึกเฉพาะครั้งแรกของวัน
  const added = await redis.hsetnx(`att:${today()}`, id, {
    name, at: new Date().toISOString(), lat: b.lat, lon: b.lon, accuracy: b.accuracy, dist: Math.round(d),
  });
  return reply(added ? `เช็คชื่อแล้ว: ${name}` : 'วันนี้เช็คชื่อไปแล้ว');
}

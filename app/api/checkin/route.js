import { db, today, checkPin } from '../../../lib/db';
import { COLLEGE, RADIUS_M, MAX_ACCURACY_M, distanceM } from '../../../lib/geo';

const reply = (message, status = 200) => Response.json({ message }, { status });

export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.id !== 'string' || typeof b.pin !== 'string' ||
      ![b.lat, b.lon, b.accuracy].every(Number.isFinite))
    return reply('ข้อมูลไม่ครบ', 400);

  // ตรวจระยะซ้ำที่เซิร์ฟเวอร์
  const d = distanceM(b, COLLEGE);
  if (!(d <= RADIUS_M)) return reply('อยู่นอกรัศมีเช็คชื่อ', 403);
  if (!(b.accuracy >= 0 && b.accuracy <= MAX_ACCURACY_M)) return reply('สัญญาณ GPS ยังไม่แม่นพอ', 403);

  const redis = db();
  const failKey = `fail:${b.id}`;
  if (Number(await redis.get(failKey)) >= 5) return reply('ใส่ PIN ผิดหลายครั้ง รอ 15 นาที', 429);

  const s = await redis.hget('students', b.id);
  if (!s || !checkPin(b.pin, s)) {
    await redis.incr(failKey);
    await redis.expire(failKey, 900);
    return reply('รหัสนักศึกษาหรือ PIN ไม่ถูกต้อง', 401);
  }
  await redis.del(failKey);

  // hsetnx บันทึกเฉพาะครั้งแรกของวัน
  const added = await redis.hsetnx(`att:${today()}`, b.id, {
    at: new Date().toISOString(), lat: b.lat, lon: b.lon, accuracy: b.accuracy, dist: Math.round(d),
  });
  return reply(added ? `เช็คชื่อแล้ว: ${s.name}` : 'วันนี้เช็คชื่อไปแล้ว');
}

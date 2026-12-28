import { neon } from '@neondatabase/serverless';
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

  const sql = neon(process.env.DATABASE_URL);
  const [s] = await sql`
    select name, pin_hash = crypt(${b.pin}, pin_hash) as ok,
           coalesce(locked_until > now(), false) as locked
    from students where id = ${b.id}`;
  if (s?.locked) return reply('ใส่ PIN ผิดหลายครั้ง รอ 15 นาที', 429);
  if (!s?.ok) {
    await sql`update students set
      locked_until = case when fails >= 4 then now() + interval '15 minutes' end,
      fails = case when fails >= 4 then 0 else fails + 1 end
      where id = ${b.id}`;
    return reply('รหัสนักศึกษาหรือ PIN ไม่ถูกต้อง', 401);
  }
  await sql`update students set fails = 0 where id = ${b.id}`;

  const rows = await sql`
    insert into attendance (student_id, lat, lon, accuracy_m, distance_m)
    values (${b.id}, ${b.lat}, ${b.lon}, ${b.accuracy}, ${d})
    on conflict (student_id, day) do nothing returning id`;
  return reply(rows.length ? `เช็คชื่อแล้ว: ${s.name}` : 'วันนี้เช็คชื่อไปแล้ว');
}

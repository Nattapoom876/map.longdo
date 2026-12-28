import { db, today, requireAdmin } from '../../../lib/db';

// รายงาน CSV ของวันนี้ หรือ ?day=2026-12-28 (ชื่อผู้ใช้ admin)
export async function GET(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const day = new URL(req.url).searchParams.get('day');
  if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) return new Response('รูปแบบวันที่ผิด', { status: 400 });

  const redis = db();
  const students = (await redis.hgetall('students')) ?? {};
  const att = (await redis.hgetall(`att:${day || today()}`)) ?? {};
  const rows = Object.keys(students).sort().map((id) => ({
    id,
    name: students[id].name,
    time: att[id] && new Date(att[id].at).toLocaleTimeString('th-TH', {
      timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit' }),
    dist: att[id]?.dist,
  }));

  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
  const csv = ['รหัส,ชื่อ,เวลา,ระยะ(ม.)',
    ...rows.map((r) => [r.id, r.name, r.time ?? 'ไม่ได้เช็คชื่อ', r.dist].map(cell).join(','))].join('\n');
  return new Response('\uFEFF' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="attendance.csv"',
    },
  });
}

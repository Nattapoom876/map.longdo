import { neon } from '@neondatabase/serverless';

// รายงาน CSV ของวันนี้ หรือ ?day=2026-12-28 (ชื่อผู้ใช้ admin)
export async function GET(req) {
  const pass = process.env.ADMIN_PASSWORD;
  const expected = 'Basic ' + Buffer.from(`admin:${pass}`).toString('base64');
  if (!pass || req.headers.get('authorization') !== expected)
    return new Response('ต้องเข้าสู่ระบบ', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="report"' },
    });

  const day = new URL(req.url).searchParams.get('day');
  if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) return new Response('รูปแบบวันที่ผิด', { status: 400 });

  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`
    select s.id, s.name,
      to_char(a.checked_at at time zone 'Asia/Bangkok', 'HH24:MI') as time,
      round(a.distance_m) as dist
    from students s left join attendance a on a.student_id = s.id
      and a.day = coalesce(${day}::date, (now() at time zone 'Asia/Bangkok')::date)
    order by s.id`;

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

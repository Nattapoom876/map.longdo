import { db, hashPin, requireAdmin } from '../../../lib/db';

const page = (msg = '') => new Response(`<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<h1>เพิ่มนักศึกษา</h1><p>${msg}</p>
<form method="post">
<p><input name="id" placeholder="รหัสนักศึกษา" required></p>
<p><input name="name" placeholder="ชื่อ-สกุล" required></p>
<p><input name="pin" type="password" placeholder="PIN 6 หลัก" pattern="[0-9]{6}" required></p>
<button>บันทึก</button></form>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

export async function GET(req) {
  return requireAdmin(req) ?? page();
}

export async function POST(req) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  // กันเว็บอื่นส่งฟอร์มแทน
  const origin = req.headers.get('origin');
  if (!origin || new URL(origin).host !== req.headers.get('host'))
    return new Response('ไม่อนุญาต', { status: 403 });

  const f = await req.formData();
  const [id, name, pin] = ['id', 'name', 'pin'].map((k) => String(f.get(k) ?? '').trim());
  if (!id || !name || !/^\d{6}$/.test(pin)) return page('ข้อมูลไม่ถูกต้อง');
  await db().hset('students', { [id]: { name, ...hashPin(pin) } });
  return page('บันทึกแล้ว');
}

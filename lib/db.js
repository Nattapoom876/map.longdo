
// เก็บในแรม: หายเมื่อเซิร์ฟเวอร์รีสตาร์ตหรือ deploy ใหม่ และแต่ละ instance ไม่เห็นข้อมูลกัน
const store = (globalThis.__store ??= new Map());

const hash = (key) => {
  if (!store.has(key)) store.set(key, Object.create(null));
  return store.get(key);
};

export const db = () => ({
  async hgetall(key) { return hash(key); },
  async hsetnx(key, field, value) {
    const h = hash(key);
    if (field in h) return 0;
    h[field] = value;
    return 1;
  },
});

export const today = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });

// คืน Response 401 ถ้ายังไม่เข้าสู่ระบบ
export function requireAdmin(req) {
  const pass = process.env.ADMIN_PASSWORD;
  const expected = 'Basic ' + Buffer.from(`admin:${pass}`).toString('base64');
  if (!pass || req.headers.get('authorization') !== expected)
    return new Response('ต้องเข้าสู่ระบบ', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="admin"' },
    });
}

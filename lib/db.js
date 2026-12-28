import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

// เก็บในแรม: หายเมื่อเซิร์ฟเวอร์รีสตาร์ตหรือ deploy ใหม่ และแต่ละ instance ไม่เห็นข้อมูลกัน
const store = (globalThis.__store ??= new Map());

const hash = (key) => {
  if (!store.has(key)) store.set(key, key === 'students' ? loadStudents() : {});
  return store.get(key);
};

// STUDENTS = "66001:สมชาย ใจดี:482913;66002:สมหญิง ดีใจ:715204"
function loadStudents() {
  const entries = (process.env.STUDENTS ?? '').split(';')
    .map((row) => row.split(':').map((v) => v.trim()))
    .filter(([id, name, pin]) => id && name && pin)
    .map(([id, name, pin]) => [id, { name, ...hashPin(pin) }]);
  return Object.fromEntries(entries);
}

export const db = () => ({
  async get(key) {
    const v = store.get(key);
    return v && v.until > Date.now() ? v.n : 0;
  },
  async incr(key) { store.set(key, { n: (await this.get(key)) + 1, until: Date.now() + 900000 }); },
  async expire() {},
  async del(key) { store.delete(key); },
  async hget(key, field) { return hash(key)[field]; },
  async hgetall(key) { return hash(key); },
  async hsetnx(key, field, value) {
    const h = hash(key);
    if (Object.hasOwn(h, field)) return 0;
    h[field] = value;
    return 1;
  },
});

export const today = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });

export function hashPin(pin, salt = randomBytes(16).toString('hex')) {
  return { salt, hash: scryptSync(pin, salt, 32).toString('hex') };
}

export const checkPin = (pin, s) =>
  timingSafeEqual(Buffer.from(hashPin(pin, s.salt).hash), Buffer.from(s.hash));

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

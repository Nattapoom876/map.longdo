import { Redis } from '@upstash/redis';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

export const db = () => new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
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

'use client';
import { useEffect, useState } from 'react';
import LongdoMap from '../components/LongdoMap';
import { COLLEGE, RADIUS_M, MAX_ACCURACY_M, distanceM } from '../lib/geo';

export default function Home() {
  const [pos, setPos] = useState(null);
  const [gpsError, setGpsError] = useState('');
  const [id, setId] = useState('');
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) return setGpsError('อุปกรณ์นี้ไม่รองรับ GPS');
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setGpsError('');
        setPos({ lat: coords.latitude, lon: coords.longitude, accuracy: coords.accuracy });
      },
      (e) => {
        setPos(null);
        setGpsError(e.code === 1
          ? 'กรุณาอนุญาตการเข้าถึงตำแหน่งในการตั้งค่าเบราว์เซอร์'
          : 'ยังหาตำแหน่งไม่ได้ ลองออกไปที่โล่ง');
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, []);

  if (Number.isNaN(COLLEGE.lat) || Number.isNaN(COLLEGE.lon))
    return <main>ยังไม่ได้ตั้งค่าพิกัดวิทยาลัย</main>;

  const dist = pos ? Math.round(distanceM(pos, COLLEGE)) : null;
  const ok = pos && dist <= RADIUS_M && pos.accuracy <= MAX_ACCURACY_M;

  async function checkIn() {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, pin, ...pos }),
      });
      setMsg((await res.json()).message);
    } catch {
      setMsg('ส่งข้อมูลไม่สำเร็จ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
    }
    setBusy(false);
  }

  return (
    <main>
      <h1>เช็คชื่อเข้าวิทยาลัย</h1>
      <p className={ok ? 'dist in' : 'dist'} role="status">
        {pos ? `ห่าง ${dist} ม.` : gpsError || 'กำลังค้นหาตำแหน่ง…'}
      </p>
      {pos && <p>ความแม่นยำ ±{Math.round(pos.accuracy)} ม. (เช็คชื่อได้เมื่ออยู่ใน {RADIUS_M} ม.)</p>}
      <LongdoMap position={pos} />
      <label>รหัสนักศึกษา
        <input value={id} onChange={(e) => setId(e.target.value)} inputMode="numeric" />
      </label>
      <label>PIN
        <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} inputMode="numeric" />
      </label>
      <button onClick={checkIn} disabled={!ok || !id || !pin || busy}>
        {busy ? 'กำลังเช็คชื่อ…' : 'เช็คชื่อ'}
      </button>
      <p aria-live="polite">{msg}</p>
    </main>
  );
}

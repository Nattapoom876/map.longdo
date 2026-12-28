'use client';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { COLLEGE, RADIUS_M, circlePoints } from '../lib/geo';

export default function LongdoMap({ position }) {
  const el = useRef(null);
  const map = useRef(null);
  const me = useRef(null);
  const [ready, setReady] = useState(false);

  function init() {
    if (map.current || !window.longdo) return;
    const m = new window.longdo.Map({ placeholder: el.current });
    map.current = m;
    m.location(COLLEGE);
    m.zoom(18);
    m.Overlays.add(new window.longdo.Marker(COLLEGE, { title: 'จุดเช็คชื่อ' }));
    m.Overlays.add(new window.longdo.Polygon(circlePoints(COLLEGE, RADIUS_M), {
      lineWidth: 2,
      lineColor: 'rgba(11,110,79,1)',
      fillColor: 'rgba(11,110,79,0.18)',
    }));
    setReady(true);
  }

  useEffect(() => {
    if (!ready || !position) return;
    if (me.current) map.current.Overlays.remove(me.current);
    me.current = new window.longdo.Marker(position, {
      title: 'ตำแหน่งของคุณ',
      icon: { html: '<div class="me"></div>', offset: { x: 0, y: 0 } },
    });
    map.current.Overlays.add(me.current);
  }, [ready, position]);

  return (
    <>
      <Script
        src={`https://api.longdo.com/map3/?key=${process.env.NEXT_PUBLIC_LONGDO_KEY}`}
        onReady={init}
      />
      <div ref={el} className="map" />
    </>
  );
}

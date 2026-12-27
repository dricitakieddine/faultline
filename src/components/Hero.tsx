import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, createTimeline, splitText, stagger } from 'animejs';
import { Link } from '../router';
import { prefersReducedMotion } from '../lib/motion';
import { ScrambleText } from './ScrambleText';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from './Icons';

const CENTER = 320;
const RADIUS = 260;

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function Hero() {
  const dialRef = useRef<HTMLDivElement>(null);
  const [angle, setAngle] = useState(0);
  const dragRef = useRef<{ startX: number; startAngle: number; dragging: boolean } | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = dialRef.current;
    if (!el) return;
    const onDown = (e: PointerEvent) => {
      dragRef.current = { startX: e.clientX, startAngle: angle, dragging: true };
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current?.dragging) return;
      const dx = e.clientX - dragRef.current.startX;
      setAngle(dragRef.current.startAngle + dx * 0.5);
    };
    const onUp = () => {
      if (!dragRef.current) return;
      dragRef.current.dragging = false;
      // spring back
      animate(angle, 0, {
        duration: 600,
        easing: 'spring(1, 80, 10, 0)',
        update: (v: number) => setAngle(v),
      });
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [angle]);

  return (
    <section className="hero">
      <div className="hero-inner">
        <h1 className="hero-title">
          <ScrambleText text="Faultline" />
        </h1>
        <p className="hero-sub">Audit your AI. Break your bot.</p>
        <div className="hero-dial" ref={dialRef} style={{ transform: `rotate(${angle}deg)` }}>
          <svg viewBox="0 0 640 640" width="320" height="320">
            <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="var(--ink)" strokeWidth="2" />
            <circle cx={CENTER} cy={CENTER} r={RADIUS - 40} fill="none" stroke="var(--ink)" strokeWidth="1" opacity="0.3" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const p = polar(CENTER, CENTER, RADIUS, deg);
              const p2 = polar(CENTER, CENTER, RADIUS - 15, deg);
              return <line key={deg} x1={p.x} y1={p.y} x2={p2.x} y2={p2.y} stroke="var(--ink)" strokeWidth="2" />;
            })}
          </svg>
        </div>
        <div className="hero-cta">
          <Link to="/workbench" className="btn btn-primary">Try Workbench</Link>
          <Link to="/workbench?tab=break" className="btn btn-ghost">Break My Bot</Link>
        </div>
      </div>
    </section>
  );
}

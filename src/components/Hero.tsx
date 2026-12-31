import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import { Check } from './Icons';

const CENTER = 320;
const RING_RADIUS = 256;
const RING_COLORS = ['#E3BA5B', '#F5D27A', '#5CA4FF', '#FF453A'];

function polar(radius: number, angle: number) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return [CENTER + radius * Math.cos(radians), CENTER + radius * Math.sin(radians)] as const;
}

function arcPath(start: number, end: number, radius: number) {
  const [sx, sy] = polar(radius, start);
  const [ex, ey] = polar(radius, end);
  const largeArc = end - start > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

const ringArcs = RING_COLORS.map((color, index) => {
  const start = -90 + index * (360 / RING_COLORS.length) + 4.7;
  return {
    color,
    d: arcPath(start, start + 42, RING_RADIUS),
  };
});

const SWEEP_PATH = arcPath(-90, -18, 294);

const ticks = Array.from({ length: 72 }, (_, index) => {
  const angle = index * 5;
  const major = index % 6 === 0;
  const [x1, y1] = polar(274, angle);
  const [x2, y2] = polar(major ? 292 : 284, angle);
  return { x1, y1, x2, y2, major };
});

const phaseArcs = ['#E3BA5B', '#F5D27A', '#5CA4FF'].map((color, index) => {
  const start = -90 + index * 120 + 24;
  const end = start + 72;
  const [sx, sy] = polar(103, start);
  const [ex, ey] = polar(103, end);
  return { color, d: arcPath(start, end, 103), sx, sy, ex, ey };
});

const rotorBars = Array.from({ length: 8 }, (_, index) => {
  const angle = index * 45 + 22.5;
  const [x, y] = polar(50, angle);
  const [x1, y1] = polar(23, angle);
  const [x2, y2] = polar(66, angle);
  return { x, y, x1, y1, x2, y2 };
});

const statorSlots = Array.from({ length: 24 }, (_, index) => {
  const angle = index * 15;
  const [x1, y1] = polar(126, angle);
  const [x2, y2] = polar(136, angle);
  return { x1, y1, x2, y2 };
});

const WAVE_PATH =
  'M 58 320 H 170 L 188 292 L 208 350 L 230 262 L 252 372 L 274 298 L 288 320 H 310 L 330 304 L 348 336 L 364 320 H 582';

const waveDots = [
  { cx: 230, cy: 262, r: 5.6, color: '#E3BA5B' },
  { cx: 252, cy: 372, r: 5, color: '#F5D27A' },
  { cx: 330, cy: 336, r: 4.2, color: '#5CA4FF' },
  { cx: 348, cy: 336, r: 3.6, color: '#FF453A' },
];

function MotorDial() {
  const dialRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const lastAngleRef = useRef(0);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const dial = dialRef.current;
    if (!dial || prefersReducedMotion()) return;

    const getAngle = (clientX: number, clientY: number) => {
      const rect = dial.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    };

    const onDown = (e: PointerEvent) => {
      draggingRef.current = true;
      dial.setPointerCapture(e.pointerId);
      lastAngleRef.current = getAngle(e.clientX, e.clientY);
      lastTimeRef.current = performance.now();
      velocityRef.current = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const now = performance.now();
      const angle = getAngle(e.clientX, e.clientY);
      let delta = angle - lastAngleRef.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      rotationRef.current += delta;
      const dt = Math.max(1, now - lastTimeRef.current);
      velocityRef.current = delta / dt * 16;
      lastAngleRef.current = angle;
      lastTimeRef.current = now;
      dial.style.transform = `rotate(${rotationRef.current}deg)`;
    };

    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const startRot = rotationRef.current;
      const v = velocityRef.current;
      const duration = 900;
      const startTime = performance.now();
      const animate = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 1.5);
        const rot = startRot * (1 - ease) + v * (1 - t) * 3;
        rotationRef.current = rot;
        dial.style.transform = `rotate(${rot}deg)`;
        if (t < 1) requestAnimationFrame(animate);
        else {
          rotationRef.current = 0;
          dial.style.transform = '';
        }
      };
      requestAnimationFrame(animate);
    };

    dial.addEventListener('pointerdown', onDown);
    dial.addEventListener('pointermove', onMove);
    dial.addEventListener('pointerup', onUp);
    dial.addEventListener('pointercancel', onUp);
    return () => {
      dial.removeEventListener('pointerdown', onDown);
      dial.removeEventListener('pointermove', onMove);
      dial.removeEventListener('pointerup', onUp);
      dial.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div className="dial" ref={dialRef} style={{ touchAction: 'none', cursor: 'grab' }}>
      <svg
        className="dial-svg"
        viewBox="0 0 640 640"
        role="img"
        aria-label="Three-phase motor evaluation dial"
      >
        <defs>
          <radialGradient id="dialHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E3BA5B" stopOpacity="0.22" />
            <stop offset="48%" stopColor="#F5D27A" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#151514" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coreBg" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stopColor="#2e2c2a" />
            <stop offset="60%" stopColor="#211f1e" />
            <stop offset="100%" stopColor="#181716" />
          </radialGradient>
          <radialGradient id="rotorBg" cx="42%" cy="36%" r="80%">
            <stop offset="0%" stopColor="#34312f" />
            <stop offset="100%" stopColor="#1b1a19" />
          </radialGradient>
          <linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E3BA5B" stopOpacity="0.1" />
            <stop offset="55%" stopColor="#FF6B1A" />
            <stop offset="100%" stopColor="#FFB35C" />
          </linearGradient>
          <filter id="dialGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <path
            id="dialLabelPath"
            d="M 320 320 m -206 0 a 206 206 0 1 1 412 0 a 206 206 0 1 1 -412 0"
          />
        </defs>

        <circle cx={CENTER} cy={CENTER} r="314" fill="url(#dialHalo)" />
        <g className="ring-outer">
          <circle
            cx={CENTER}
            cy={CENTER}
            r="306"
            fill="none"
            stroke="#F1EEE6"
            strokeOpacity="0.38"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="0.5 11"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r="312"
            fill="none"
            stroke="#F1EEE6"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
        </g>

        {/* Glowing gold sweep arc */}
        <path
          className="dial-sweep"
          d={SWEEP_PATH}
          fill="none"
          stroke="url(#sweepGrad)"
          strokeWidth="5"
          strokeLinecap="round"
          filter="url(#dialGlow)"
        />

        <g className="ring-ticks">
          {ticks.map((tick, index) => (
            <line
              key={index}
              className="dial-tick"
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke="#F1EEE6"
              strokeOpacity={tick.major ? 0.4 : 0.16}
              strokeWidth={tick.major ? 1.4 : 1}
            />
          ))}
        </g>

        <g className="ring-orbit" filter="url(#dialGlow)">
          {ringArcs.map((arc, index) => (
            <path
              key={index}
              className="dial-arc"
              d={arc.d}
              fill="none"
              stroke={arc.color}
              strokeWidth="20"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
            />
          ))}
        </g>

        <circle
          cx={CENTER}
          cy={CENTER}
          r="222"
          fill="none"
          stroke="#F1EEE6"
          strokeOpacity="0.12"
          strokeWidth="1"
        />

        <g className="ring-label-orbit">
          <text className="dial-ring-text">
            <textPath href="#dialLabelPath" startOffset="0">
              EVALUATE · GROUND · VALIDATE · REPEAT · EVALUATE · GROUND · VALIDATE · REPEAT ·
            </textPath>
          </text>
        </g>

        {/* Motor end view */}
        <g className="motor-core">
          <circle
            cx={CENTER}
            cy={CENTER}
            r="146"
            fill="url(#coreBg)"
            stroke="#F1EEE6"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r="136"
            fill="none"
            stroke="#F1EEE6"
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="2 6"
          />

          {statorSlots.map((slot, index) => (
            <line
              key={index}
              x1={slot.x1}
              y1={slot.y1}
              x2={slot.x2}
              y2={slot.y2}
              stroke="#F1EEE6"
              strokeOpacity="0.16"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          ))}

          {phaseArcs.map((phase, index) => (
            <g key={index}>
              <path
                d={phase.d}
                fill="none"
                stroke={phase.color}
                strokeWidth="11"
                strokeLinecap="round"
              />
              <circle className="phase-tick" cx={phase.sx} cy={phase.sy} r="3.4" fill={phase.color} />
              <circle className="phase-tick" cx={phase.ex} cy={phase.ey} r="3.4" fill={phase.color} />
            </g>
          ))}

          <g className="rotor-spin">
            <circle
              cx={CENTER}
              cy={CENTER}
              r="69"
              fill="url(#rotorBg)"
              stroke="#F1EEE6"
              strokeOpacity="0.24"
              strokeWidth="1.4"
            />
            {rotorBars.map((bar, index) => (
              <g key={index}>
                <line
                  x1={bar.x1}
                  y1={bar.y1}
                  x2={bar.x2}
                  y2={bar.y2}
                  stroke="#c98252"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                <circle cx={bar.x} cy={bar.y} r="5.5" fill="#c98252" />
              </g>
            ))}
            <circle cx={CENTER} cy={CENTER} r="22" fill="#2c2927" />
            <circle cx={CENTER} cy={CENTER} r="6.5" fill="#E3BA5B" />
          </g>
        </g>

        {/* Vibration trace */}
        <g>
          <path
            d={WAVE_PATH}
            fill="none"
            stroke="#151514"
            strokeOpacity="0.8"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="dial-trace"
            d={WAVE_PATH}
            fill="none"
            stroke="#E3BA5B"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {waveDots.map((dot, index) => (
            <circle
              key={index}
              className="pulse-dot"
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              fill={dot.color}
              stroke="#151514"
              strokeWidth="2"
            />
          ))}
        </g>

        {/* Registration marks */}
        <g stroke="#F1EEE6" strokeOpacity="0.38" strokeWidth="1.2">
          <path d="M320 16v12M314 22h12" />
          <path d="M320 612v12M314 618h12" />
          <path d="M16 320h12M22 314v12" />
          <path d="M612 320h12M618 314v12" />
        </g>
      </svg>

      {/* Live dot field behind the hero - ripple from centre outward */}
      <div
        className="hero-dots"
        data-scrub="drift"
        data-scrub-amp="40"
        aria-hidden="true"
        style={{ gridTemplateColumns: 'repeat(20, 1fr)' }}
      >
        {Array.from({ length: 220 }, (_, index) => (
          <span key={index} className="hero-dot" />
        ))}
      </div>

      {/* Live three-phase oscilloscope drawn on a canvas: runs from first paint, never static. */}
      <div className="osc" aria-hidden="true">
        <canvas />
        <span className="osc-hud">
          <i className="osc-rec" /> LIVE TRACE <em>PHASE A · B · C</em> <b>50.0 Hz</b>
        </span>
      </div>
    </div>
  );
}

/** Live ticking readouts under the hero stats. Values drift like a running phase monitor. */
function LiveReadouts() {
  const [values, setValues] = useState({ hz: 50.0, temp: 41.2, vib: 2.8 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setValues({
        hz: 49.9 + Math.random() * 0.2,
        temp: 40.6 + Math.random() * 2.2,
        vib: 2.4 + Math.random() * 0.9,
      });
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="hero-telemetry" dir="ltr" aria-hidden="true">
      <span className="tele-item">
        <i className="tele-dot" /> <em>Supply</em> <b>{values.hz.toFixed(1)} Hz</b>
      </span>
      <span className="tele-item">
        <i className="tele-dot" /> <em>Winding</em> <b>{values.temp.toFixed(1)} °C</b>
      </span>
      <span className="tele-item">
        <i className="tele-dot" /> <em>Vibration</em> <b>{values.vib.toFixed(1)} mm/s</b>
      </span>
    </div>
  );
}

/* Rich Multi-Column Footer */
function FootNote({ children }: { children: React.ReactNode }) {
  return <div className="foot-note">{children}</div>;
}

/* Clean Telemetry Card */
function GlassCard({ children }: { children: React.ReactNode }) {
  return <div className="glass-card">{children}</div>;
}

/* Replaced hero-chip gold/phase badges with clean text-free gold accent */
function HeroChip({ label, isPass }: { label: string; isPass: boolean }) {
  const passClass = isPass ? ' is-pass' : '';
  return (
    <div className={`dial-chip hero-chip${passClass}`}>
      <span className="chip-icon">
        <Check size={12} />
      </span>
      <span>
        <small>{label}</small>
      </span>
    </div>
  );
}

/* The Hero page component - reduced motion friendly */
export default function Hero() {
  return (
    <main className="hero-page">
      <MotorDial />
      <LiveReadouts />
      <FootNote>FAULTLINE — Industrial AI audit readiness</FootNote>
      <GlassCard>
        <HeroChip label="Deterministic" isPass={true} />
      </GlassCard>
    </main>
  );
}
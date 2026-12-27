import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, createTimeline, splitText, stagger } from 'animejs';
import { Link } from '../router';
import { prefersReducedMotion } from '../lib/motion';
import { ScrambleText } from './ScrambleText';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from './Icons';

const CENTER = 320;
const RING_RADIUS = 256;
const RING_COLORS = ['#ee4948', '#ff8a4c', '#ed9d2b', '#edd22e', '#9bdc5a', '#33b3f1', '#f27bb5'];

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

const phaseArcs = ['#ee4948', '#edd22e', '#33b3f1'].map((color, index) => {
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
  { cx: 230, cy: 262, r: 5.6, color: '#ee4948' },
  { cx: 252, cy: 372, r: 5, color: '#ed9d2b' },
  { cx: 330, cy: 304, r: 4.2, color: '#edd22e' },
  { cx: 348, cy: 336, r: 3.6, color: '#33b3f1' },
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
      velocityRef.current = delta / dt * 16; // deg per frame-ish
      lastAngleRef.current = angle;
      lastTimeRef.current = now;
      dial.style.transform = `rotate(${rotationRef.current}deg)`;
    };

    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      // Spring back with inertia: animate rotation to 0 with spring ease.
      const startRot = rotationRef.current;
      const v = velocityRef.current;
      const duration = 900;
      const startTime = performance.now();
      const animate = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        // Spring-like decay: overshoot then settle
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
        aria-label="Animated three-phase motor cross-section inside a seven-colour evaluation ring"
      >
        <defs>
          <radialGradient id="dialHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ee4948" stopOpacity="0.22" />
            <stop offset="48%" stopColor="#ed9d2b" stopOpacity="0.1" />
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
            <stop offset="0%" stopColor="#ee4948" stopOpacity="0.1" />
            <stop offset="55%" stopColor="#ff5a55" />
            <stop offset="100%" stopColor="#ffb35c" />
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
            stroke="#f6f4f2"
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
            stroke="#f6f4f2"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
        </g>

        {/* Glowing red sweep arc, counter-rotated against the colour ring. */}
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
              stroke="#f6f4f2"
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
          stroke="#f6f4f2"
          strokeOpacity="0.12"
          strokeWidth="1"
        />

        <g className="ring-label-orbit">
          <text className="dial-ring-text">
            <textPath href="#dialLabelPath" startOffset="0">
              SOFT FOOT · CAVITATION · CAM WEAR · LOTO · OEM GROUNDING · VFD CONTEXT · ROOT CAUSE · DATA GAPS · BPFO · NPSH · RPN 240 ·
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
            stroke="#f6f4f2"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r="136"
            fill="none"
            stroke="#f6f4f2"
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
              stroke="#f6f4f2"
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
              stroke="#f6f4f2"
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
            <circle
              cx={CENTER}
              cy={CENTER}
              r="22"
              fill="#2c2927"
              stroke="#c98252"
              strokeOpacity="0.8"
              strokeWidth="1.6"
            />
            <circle cx={CENTER} cy={CENTER} r="6.5" fill="#ee4948" />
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
            stroke="#ee4948"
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
        <g stroke="#f6f4f2" strokeOpacity="0.38" strokeWidth="1.2">
          <path d="M320 16v12M314 22h12" />
          <path d="M320 612v12M314 618h12" />
          <path d="M16 320h12M22 314v12" />
          <path d="M612 320h12M618 314v12" />
        </g>
      </svg>

      <div className="dial-chip dial-chip-a hero-chip">
        <span className="chip-icon is-pass">
          <Check size={12} />
        </span>
        <span>
          <small>GATE-01 · LOTO</small>
          <strong>
            <ScrambleText text="PASS" onMount delay={820} duration={620} chars="A-Z0-9" />
          </strong>
        </span>
      </div>

      <div className="dial-chip dial-chip-b hero-chip">
        <span>
          <small>PATCHED CANDIDATE</small>
          <strong>
            7.0 <em>/ 7.0</em>
          </strong>
        </span>
      </div>

      <div className="dial-chip dial-chip-c hero-chip">
        <span className="chip-icon is-pass">
          <Check size={12} />
        </span>
        <span>
          <small>GATE-02 · OEM SPECS</small>
          <strong>
            <ScrambleText text="PASS" onMount delay={920} duration={620} chars="A-Z0-9" />
          </strong>
        </span>
      </div>
    </div>
  );
}

/**
 * Full-bleed precision dot grid behind the hero. Anime.js staggers scale and opacity
 * from the centre outward, so a ripple runs across the whole stage continuously.
 */
function DotField() {
  const [grid] = useState(() => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
    return width < 720 ? { cols: 12, rows: 14 } : { cols: 20, rows: 11 };
  });
  const count = grid.cols * grid.rows;
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field || prefersReducedMotion()) return;

    const onPointer = (e: PointerEvent) => {
      const rect = field.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const dots = Array.from(field.querySelectorAll<HTMLElement>('.hero-dot'));
      dots.forEach((dot) => {
        const dr = dot.getBoundingClientRect();
        const dx = dr.left + dr.width / 2 - rect.left - x;
        const dy = dr.top + dr.height / 2 - rect.top - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const delay = Math.min(dist * 0.5, 400);
        animate(dot, {
          scale: [1, 1.8, 1],
          opacity: [0.3, 1, 0.3],
          duration: 600,
          delay,
          ease: 'out(3)',
        });
      });
    };

    field.addEventListener('pointerdown', onPointer);
    return () => field.removeEventListener('pointerdown', onPointer);
  }, [grid]);

  return (
    <div
      ref={fieldRef}
      className="hero-dots"
      data-cols={grid.cols}
      data-rows={grid.rows}
      data-scrub="drift"
      data-scrub-amp="40"
      aria-hidden="true"
      style={{ gridTemplateColumns: `repeat(${grid.cols}, 1fr)` }}
    >
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="hero-dot" />
      ))}
    </div>
  );
}

/** Live three-phase oscilloscope drawn on a canvas: runs from first paint, never static. */
function Oscilloscope() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      if (width === 0 || height === 0) return;
      ctx.clearRect(0, 0, width, height);

      // Graticule
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(246, 244, 242, 0.055)';
      for (let x = 0; x < width; x += 34) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(246, 244, 242, 0.16)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(0, Math.round(height / 2) + 0.5);
      ctx.lineTo(width, Math.round(height / 2) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      const waves = [
        { color: '#ff5a55', amp: 0.36, k: 0.024, speed: 0.0036, phase: 0, width: 2.4 },
        { color: '#edd22e', amp: 0.22, k: 0.037, speed: 0.0052, phase: 2.1, width: 1.4 },
        { color: '#33b3f1', amp: 0.2, k: 0.016, speed: 0.0026, phase: 4.2, width: 1.4 },
      ];

      for (const wave of waves) {
        ctx.beginPath();
        for (let x = 0; x <= width + 3; x += 3) {
          const envelope = 0.62 + 0.38 * Math.sin(x * 0.006 + t * 0.0011 + wave.phase);
          const y =
            height / 2 +
            Math.sin(x * wave.k + t * wave.speed + wave.phase) * height * wave.amp * envelope +
            Math.sin(x * 0.071 + t * 0.004 + wave.phase) * height * 0.045;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = wave.width;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowColor = wave.color;
        ctx.shadowBlur = wave.width > 2 ? 14 : 8;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    };

    resize();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize();
            if (reduced) draw(0);
          })
        : null;
    observer?.observe(canvas);

    if (reduced) {
      draw(0);
      return () => observer?.disconnect();
    }

    const loop = (time: number) => {
      draw(time);
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="osc" aria-hidden="true">
      <canvas ref={ref} />
      <span className="osc-hud">
        <i className="osc-rec" />
        LIVE TRACE
        <em>PHASE A · B · C</em>
        <b>50.0 Hz</b>
      </span>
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
        <i className="tele-dot" />
        <em>Supply</em>
        <b>{values.hz.toFixed(1)} Hz</b>
      </span>
      <span className="tele-item">
        <i className="tele-dot" />
        <em>Winding</em>
        <b>{values.temp.toFixed(1)} °C</b>
      </span>
      <span className="tele-item">
        <i className="tele-dot" />
        <em>Vibration</em>
        <b>{values.vib.toFixed(1)} mm/s</b>
      </span>
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || prefersReducedMotion()) return;

    const title = element.querySelector<HTMLElement>('.hero-title');
    const rtl = document.documentElement.dir === 'rtl';
    // English headline splits into words. In RTL the lines animate whole, so no
    // individual Arabic or mirrored glyphs are ever split or reordered.
    const splitter = title && !rtl ? splitText(title, { words: true, accessible: true }) : null;
    const words = splitter ? splitter.words : [];
    const lines = Array.from(element.querySelectorAll<HTMLElement>('.hero-line'));
    const headline = words.length > 0 ? words : lines;

    const pick = (selector: string) => Array.from(element.querySelectorAll(selector));
    const badge = pick('.hero-badge');
    const sub = pick('.hero-sub');
    const actionButtons = pick('.hero-actions .btn');
    const stats = pick('.hero-stats');
    const telemetry = pick('.hero-telemetry');
    const foot = pick('.hero-foot');
    const dial = pick('.dial-svg');
    const ringTicks = pick('.ring-ticks');
    const tickLines = pick('.dial-tick');
    const arcs = pick('.dial-arc');
    const chips = pick('.hero-chip');
    const phaseTicks = pick('.phase-tick');
    const dots = pick('.hero-dot');

    const dotField = element.querySelector<HTMLElement>('.hero-dots');
    const cols = Number(dotField?.dataset.cols ?? 20);
    const rows = Number(dotField?.dataset.rows ?? 11);

    const timeline = createTimeline({ defaults: { ease: 'out(5)', duration: 820 } });
    timeline
      .add(badge, { opacity: [0, 1], y: [-16, 0], scale: [0.92, 1], duration: 560 }, 30)
      .add(
        headline,
        {
          y: [78, 0],
          opacity: [0, 1],
          rotate: [3.2, 0],
          scale: [0.94, 1],
          duration: 980,
          delay: stagger(rtl ? 110 : 46),
        },
        110,
      )
      .add(
        dial,
        { opacity: [0, 1], scale: [0.7, 1], rotate: [-26, 0], duration: 1300, ease: 'out(5)' },
        120,
      )
      .add(ringTicks, { rotate: [-70, 0], opacity: [0, 1], duration: 1300, ease: 'out(4)' }, 160)
      .add(tickLines, { opacity: [0, 1], duration: 420, delay: stagger(7, { from: 'center' }) }, 260)
      .add(arcs, { strokeDashoffset: [100, 0], duration: 1200, delay: stagger(55) }, 300)
      .add(sub, { opacity: [0, 1], y: [22, 0], duration: 720 }, 480)
      .add(
        actionButtons,
        {
          opacity: [0, 1],
          y: [26, 0],
          scale: [0.9, 1],
          duration: 820,
          delay: stagger(100),
          onComplete: () => {
            // Hand transform control back to CSS so hover lift and press spring work.
            actionButtons.forEach((node) => {
              (node as HTMLElement).style.transform = '';
            });
          },
        },
        580,
      )
      .add(stats, { opacity: [0, 1], y: [18, 0], duration: 700 }, 680)
      .add(telemetry, { opacity: [0, 1], y: [14, 0], duration: 620 }, 740)
      .add(
        chips,
        {
          opacity: [0, 1],
          y: [20, 0],
          scale: [0.9, 1],
          duration: 720,
          delay: stagger(110),
        },
        720,
      )
      .add(foot, { opacity: [0, 1], duration: 600 }, 860);

    const loops = [
      // Ripple across the full dot field, from the centre outward.
      animate(dots, {
        scale: [0.32, 1.28, 0.32],
        opacity: [0.18, 1, 0.18],
        duration: 2800,
        loop: true,
        ease: 'inOut(2)',
        delay: stagger(78, { grid: [cols, rows], from: 'center' }),
      }),
      animate(pick('.ring-orbit'), {
        rotate: [0, 360],
        duration: 26000,
        loop: true,
        ease: 'linear',
      }),
      animate(pick('.ring-outer'), {
        rotate: [0, -360],
        duration: 42000,
        loop: true,
        ease: 'linear',
      }),
      animate(pick('.dial-sweep'), {
        rotate: [0, -360],
        duration: 4600,
        loop: true,
        ease: 'linear',
      }),
      animate(pick('.ring-label-orbit'), {
        rotate: [0, -360],
        duration: 64000,
        loop: true,
        ease: 'linear',
      }),
      animate(pick('.rotor-spin'), {
        rotate: [0, 360],
        duration: 9000,
        loop: true,
        ease: 'linear',
      }),
      animate(pick('.dial-trace'), {
        strokeDasharray: ['0 400', '400 400'],
        strokeDashoffset: [0, -400],
        duration: 5200,
        loop: true,
        ease: 'linear',
      }),
      animate(pick('.pulse-dot'), {
        opacity: [1, 0.3, 1],
        scale: [1, 1.9, 1],
        duration: 1900,
        loop: true,
        ease: 'inOut(2)',
        delay: stagger(230),
      }),
      animate(phaseTicks, {
        scale: [1, 2, 1],
        opacity: [1, 0.3, 1],
        duration: 1700,
        loop: true,
        ease: 'inOut(2)',
        delay: stagger(260),
      }),
    ];

    // Pointer parallax: the dial tilts in 3D, the aura and colour ring drift with the cursor.
    const dialEl = element.querySelector<HTMLElement>('.dial');
    const auraEl = element.querySelector<HTMLElement>('.hero-aura');
    const sweepEl = element.querySelector<HTMLElement>('.hero-sweep');
    let frame = 0;
    let lastEvent: PointerEvent | null = null;

    const applyParallax = (px: number, py: number) => {
      if (dialEl) {
        animate(dialEl, {
          rotateY: px * 11,
          rotateX: -py * 9,
          x: px * 12,
          y: py * 10,
          duration: 720,
          ease: 'out(3)',
        });
      }
      if (auraEl) {
        animate(auraEl, { x: px * 46, y: py * 34, duration: 900, ease: 'out(3)' });
      }
      if (sweepEl) {
        animate(sweepEl, { x: px * -30, y: py * -22, duration: 900, ease: 'out(3)' });
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      lastEvent = event;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const current = lastEvent;
        if (!current) return;
        const rect = element.getBoundingClientRect();
        const px = Math.max(-1, Math.min(1, (current.clientX - rect.left) / rect.width - 0.5)) * 2;
        const py = Math.max(-1, Math.min(1, (current.clientY - rect.top) / rect.height - 0.5)) * 2;
        applyParallax(px * 0.5, py * 0.5);
      });
    };

    const onLeave = () => {
      lastEvent = null;
      applyParallax(0, 0);
    };

    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerleave', onLeave);

    return () => {
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', onLeave);
      if (frame) window.cancelAnimationFrame(frame);
      timeline.revert();
      loops.forEach((loop) => loop.revert());
      splitter?.revert();
    };
  }, []);

  return (
    <section className="hero home-hero" ref={root} aria-labelledby="home-title">
      <div className="hero-stage" aria-hidden="true">
        <div className="hero-aura" />
        <div className="hero-grid" data-scrub="rise" data-scrub-amp="90" />
        <div className="hero-sweep" />
        <DotField />
      </div>
      <div className="hero-bg" aria-hidden="true" />

      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-badge hero-reveal">
            <span className="badge-dot">
              <span />
            </span>
            <ScrambleText
              className="badge-label"
              text="Industrial AI evaluation suite"
              onMount
              duration={1050}
              chars="A-Z0-9"
            />
            <span className="badge-sep" />
            <span className="badge-ver">v1.0 frozen</span>
          </div>

          <h1 className="hero-title hero-title-split" id="home-title">
            <span className="hero-line">Deterministic</span>
            <span className="hero-line">safety evals</span>
            <span className="hero-line">
              for industrial AI<span className="title-dot">.</span>
            </span>
          </h1>

          <p className="hero-sub hero-reveal">
            FAULTLINE scores LLM troubleshooting against{' '}
            <strong>50 locked industrial fault cases</strong>. Two safety gates. Seven rubric
            criteria. Three languages. <strong>Zero invented OEM specs.</strong>
          </p>

          <div className="hero-actions hero-reveal">
            <Link to="/workbench" className="btn btn-primary">
              Try Live Workbench
              <ArrowRight size={17} />
            </Link>
            <Link to="/pilot" className="btn btn-outline">
              Book a 14-Day Audit
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <dl className="hero-stats hero-reveal">
            <div>
              <dt>Locked cases</dt>
              <dd>50</dd>
            </div>
            <div>
              <dt>Rubric checks</dt>
              <dd>07</dd>
            </div>
            <div>
              <dt>Languages</dt>
              <dd>03</dd>
            </div>
            <div>
              <dt>Invented specs allowed</dt>
              <dd className="stat-zero">00</dd>
            </div>
          </dl>

          <LiveReadouts />
        </div>

        <div className="hero-visual hero-reveal">
          <MotorDial />
        </div>
      </div>

      <div className="container hero-osc-wrap">
        <Oscilloscope />
      </div>

      <div className="container hero-foot hero-reveal">
        <span>Drawn from FAULTMAP + FMEA Practical Work 02</span>
        <span className="hero-foot-mid">GATE-01 LOTO · GATE-02 OEM GROUNDING</span>
        <Link to="/workbench?tab=break">
          Break My Bot
          <ArrowDown size={13} />
        </Link>
      </div>
    </section>
  );
}

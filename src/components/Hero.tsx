import { useLayoutEffect, useRef } from 'react';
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
  return (
    <div className="dial">
      <svg
        className="dial-svg"
        viewBox="0 0 640 640"
        role="img"
        aria-label="Animated three-phase motor cross-section inside a seven-colour evaluation ring"
      >
        <defs>
          <radialGradient id="dialHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ee4948" stopOpacity="0.16" />
            <stop offset="48%" stopColor="#ed9d2b" stopOpacity="0.08" />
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
          <path
            id="dialLabelPath"
            d="M 320 320 m -206 0 a 206 206 0 1 1 412 0 a 206 206 0 1 1 -412 0"
          />
        </defs>

        <circle cx={CENTER} cy={CENTER} r="314" fill="url(#dialHalo)" />
        <circle
          cx={CENTER}
          cy={CENTER}
          r="306"
          fill="none"
          stroke="#f6f4f2"
          strokeOpacity="0.32"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="0.5 11"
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

        <g className="ring-orbit">
          {ringArcs.map((arc, index) => (
            <path
              key={index}
              className="dial-arc"
              d={arc.d}
              fill="none"
              stroke={arc.color}
              strokeWidth="17"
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
              <circle cx={phase.sx} cy={phase.sy} r="3.4" fill={phase.color} />
              <circle cx={phase.ex} cy={phase.ey} r="3.4" fill={phase.color} />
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
            d={WAVE_PATH}
            fill="none"
            stroke="#ee4948"
            strokeWidth="2.6"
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

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || prefersReducedMotion()) return;

    const title = element.querySelector<HTMLElement>('.hero-title');
    const splitter = title ? splitText(title, { chars: true, accessible: true }) : null;
    const chars = splitter ? splitter.chars : [];

    const pick = (selector: string) => Array.from(element.querySelectorAll(selector));
    const badge = pick('.hero-badge');
    const sub = pick('.hero-sub');
    const actions = pick('.hero-actions');
    const stats = pick('.hero-stats');
    const foot = pick('.hero-foot');
    const dial = pick('.dial-svg');
    const ringTicks = pick('.ring-ticks');
    const tickLines = Array.from(element.querySelectorAll('.dial-tick'));
    const arcs = Array.from(element.querySelectorAll('.dial-arc'));
    const chips = Array.from(element.querySelectorAll('.hero-chip'));

    const timeline = createTimeline({ defaults: { ease: 'out(3)', duration: 800 } });
    timeline
      .add(badge, { opacity: [0, 1], y: [-12, 0], duration: 520 }, 40)
      .add(dial, { opacity: [0, 1], scale: [0.94, 1], duration: 1000 }, 80)
      .add(chars, { y: [38, 0], opacity: [0, 1], rotate: [5, 0], duration: 850, delay: stagger(14) }, 120)
      .add(ringTicks, { rotate: [-26, 0], opacity: [0, 1], duration: 1150, ease: 'out(4)' }, 140)
      .add(tickLines, { opacity: [0, 1], duration: 420, delay: stagger(8, { from: 'center' }) }, 240)
      .add(arcs, { strokeDashoffset: [100, 0], duration: 1100, delay: stagger(55) }, 260)
      .add(sub, { opacity: [0, 1], y: [14, 0], duration: 700 }, 430)
      .add(actions, { opacity: [0, 1], y: [14, 0], duration: 700 }, 510)
      .add(stats, { opacity: [0, 1], y: [14, 0], duration: 700 }, 590)
      .add(chips, { opacity: [0, 1], y: [16, 0], scale: [0.96, 1], duration: 620, delay: stagger(90) }, 680)
      .add(foot, { opacity: [0, 1], duration: 600 }, 780);

    const loops = [
      animate(element.querySelectorAll('.ring-orbit'), {
        rotate: [0, 360],
        duration: 64000,
        loop: true,
        ease: 'linear',
      }),
      animate(element.querySelectorAll('.ring-label-orbit'), {
        rotate: [0, -360],
        duration: 94000,
        loop: true,
        ease: 'linear',
      }),
      animate(element.querySelectorAll('.rotor-spin'), {
        rotate: [0, 360],
        duration: 12000,
        loop: true,
        ease: 'linear',
      }),
      animate(element.querySelectorAll('.pulse-dot'), {
        opacity: [1, 0.3, 1],
        scale: [1, 1.75, 1],
        duration: 1900,
        loop: true,
        ease: 'inOut(2)',
        delay: stagger(230),
      }),
    ];

    return () => {
      timeline.revert();
      loops.forEach((loop) => loop.revert());
      splitter?.revert();
    };
  }, []);

  return (
    <section className="hero home-hero" ref={root} aria-labelledby="home-title">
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
              <ArrowRight size={16} />
            </Link>
            <Link to="/pilot" className="btn btn-outline">
              Book a 14-Day Audit
              <ArrowUpRight size={16} />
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
        </div>

        <div className="hero-visual hero-reveal">
          <MotorDial />
        </div>
      </div>

      <div className="container hero-foot hero-reveal">
        <span>Drawn from FAULTMAP + FMEA Practical Work 02</span>
        <span className="hero-foot-mid">GATE-01 LOTO · GATE-02 OEM GROUNDING</span>
        <Link to="/workbench?tab=coverage">
          Inspect the coverage
          <ArrowDown size={13} />
        </Link>
      </div>
    </section>
  );
}

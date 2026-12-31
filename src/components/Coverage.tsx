import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { animate, createTimeline, onScroll, stagger, svg } from 'animejs';
import { coverage } from '../data/benchmark';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { prefersReducedMotion } from '../lib/motion';
import { AnimatedNumber } from './AnimatedNumber';

const languageMix = [
  { code: 'EN', label: 'English', count: 24, pct: 100, color: '#f6f4f2' },
  { code: 'FR', label: 'French', count: 14, pct: 58.3, color: '#ed9d2b' },
  { code: 'AR', label: 'Arabic', count: 12, pct: 50, color: '#33b3f1' },
];

const hatchTicks = Array.from({ length: 17 }, (_, index) => 134 + index * 28);

/** Compact call-out list for narrow screens, where in-drawing labels would be too small. */
const callouts = [
  { color: '#ee4948', title: 'STATOR WINDING', sub: 'turn-to-turn · phase balance' },
  { color: '#33b3f1', title: 'VFD FEED', sub: 'log Hz at peak' },
  { color: '#9b8cff', title: 'DE BEARING', sub: 'BPFO / BPFI check' },
  { color: '#ed9d2b', title: 'SOFT FOOT · 2× LF', sub: 'foundation / shim check' },
];

function MotorSchematic() {
  return (
    <svg
      className="dwg"
      viewBox="0 0 720 440"
      role="img"
      aria-label="Technical line drawing of a three-phase induction motor with fault call-outs for stator winding, VFD feed, drive-end bearing and soft foot."
    >
      <defs>
        <pattern id="dwgGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#171615" strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="720" height="440" fill="url(#dwgGrid)" />

      <text x="26" y="29" className="dwg-meta">
        DWG FL-001 / MTR SERIES
      </text>
      <text x="694" y="29" textAnchor="end" className="dwg-meta">
        FAULTMAP · MTR-004 (demo)
      </text>
      <line x1="26" y1="41" x2="694" y2="41" stroke="#171615" strokeOpacity="0.22" strokeWidth="1" />

      {/* Centre line and base */}
      <line
        x1="58"
        y1="240"
        x2="670"
        y2="240"
        stroke="#171615"
        strokeOpacity="0.3"
        strokeWidth="1"
        strokeDasharray="12 5 2 5"
      />
      <line
        className="dwg-draw"
        x1="116"
        y1="356"
        x2="604"
        y2="356"
        stroke="#171615"
        strokeWidth="2.2"
      />
      {hatchTicks.map((x) => (
        <line
          key={x}
          x1={x}
          y1="356"
          x2={x - 10}
          y2="366"
          stroke="#171615"
          strokeOpacity="0.38"
          strokeWidth="1"
        />
      ))}

      {/* Mounting feet */}
      <path
        className="dwg-draw"
        d="M198 316 L240 316 L240 338 L224 356 L180 356 L190 336 Z"
        fill="#f3efe7"
        stroke="#171615"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        className="dwg-draw"
        d="M394 316 L436 316 L444 336 L454 356 L410 356 L394 338 Z"
        fill="#f3efe7"
        stroke="#171615"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle className="dwg-draw" cx="212" cy="341" r="3.4" fill="#171615" />
      <circle className="dwg-draw" cx="430" cy="341" r="3.4" fill="#171615" />

      {/* Motor body */}
      <rect
        className="dwg-draw"
        x="164"
        y="164"
        width="268"
        height="152"
        rx="20"
        fill="#f3efe7"
        stroke="#171615"
        strokeWidth="2"
      />
      {Array.from({ length: 16 }, (_, index) => 216 + index * 13).map((x) => (
        <line
          key={x}
          x1={x}
          y1="179"
          x2={x}
          y2="301"
          stroke="#171615"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
      ))}

      {/* Hidden stator and rotor envelope */}
      <rect
        x="192"
        y="186"
        width="198"
        height="108"
        rx="10"
        fill="none"
        stroke="#171615"
        strokeOpacity="0.42"
        strokeWidth="1.1"
        strokeDasharray="5 5"
      />
      <rect
        x="208"
        y="212"
        width="168"
        height="56"
        rx="28"
        fill="none"
        stroke="#171615"
        strokeOpacity="0.36"
        strokeWidth="1.1"
        strokeDasharray="3 5"
      />

      {/* Terminal box */}
      <rect
        className="dwg-draw"
        x="262"
        y="118"
        width="86"
        height="46"
        rx="5"
        fill="#f3efe7"
        stroke="#171615"
        strokeWidth="1.8"
      />
      {[282, 305, 328].map((x) => (
        <g key={x}>
          <circle
            className="dwg-draw"
            cx={x}
            cy="143"
            r="4.4"
            fill="none"
            stroke="#171615"
            strokeWidth="1.4"
          />
          <line x1={x} y1="132" x2={x} y2="126" stroke="#171615" strokeWidth="1.4" />
        </g>
      ))}
      <path
        d="M334 140 C356 138 350 164 378 168"
        fill="none"
        stroke="#171615"
        strokeOpacity="0.6"
        strokeWidth="1.4"
      />

      {/* Drive-end flange, bearing and shaft */}
      <rect
        className="dwg-draw"
        x="426"
        y="172"
        width="26"
        height="136"
        rx="7"
        fill="#f3efe7"
        stroke="#171615"
        strokeWidth="1.8"
      />
      <circle className="dwg-draw" cx="466" cy="240" r="32" fill="#f3efe7" stroke="#171615" strokeWidth="1.8" />
      <circle className="dwg-draw" cx="466" cy="240" r="20" fill="none" stroke="#171615" strokeWidth="1.3" />
      <circle className="dwg-draw" cx="466" cy="240" r="10" fill="none" stroke="#171615" strokeWidth="1.6" />
      <rect
        className="dwg-draw"
        x="466"
        y="228"
        width="126"
        height="24"
        fill="#f3efe7"
        stroke="#171615"
        strokeWidth="1.8"
      />
      <rect
        className="dwg-draw"
        x="548"
        y="214"
        width="26"
        height="52"
        rx="4"
        fill="#f3efe7"
        stroke="#171615"
        strokeWidth="1.8"
      />
      <line className="dwg-draw" x1="561" y1="214" x2="561" y2="266" stroke="#171615" strokeWidth="1.1" />
      <line className="dwg-draw" x1="586" y1="228" x2="586" y2="240" stroke="#171615" strokeWidth="1.2" />
      <line className="dwg-draw" x1="592" y1="228" x2="592" y2="240" stroke="#171615" strokeWidth="1.2" />

      {/* Callout leaders */}
      <path className="dwg-leader dwg-draw" d="M 34 110 H 130 L 254 214" />
      <path className="dwg-leader dwg-draw" d="M 388 100 V 118 L 342 130" />
      <path className="dwg-leader dwg-draw" d="M 548 120 H 522 L 489 216" />
      <path className="dwg-leader dwg-draw" d="M 498 386 H 474 L 446 346" />

      {/* Callout labels */}
      <text x="34" y="86" className="dwg-title">
        STATOR WINDING
      </text>
      <text x="34" y="100" className="dwg-sub">
        turn-to-turn · phase balance
      </text>

      <text x="376" y="80" className="dwg-title">
        VFD FEED
      </text>
      <text x="376" y="94" className="dwg-sub">
        log Hz at peak
      </text>

      <text x="548" y="96" className="dwg-title">
        DE BEARING
      </text>
      <text x="548" y="110" className="dwg-sub">
        BPFO / BPFI check
      </text>

      <text x="498" y="394" className="dwg-title">
        SOFT FOOT · 2× LF
      </text>
      <text x="498" y="408" className="dwg-sub">
        foundation / shim check
      </text>

      {/* Fault markers */}
      <g>
        <circle className="fault-halo halo-1" cx="260" cy="220" r="11" stroke="#ee4948" />
        <circle className="fault-dot" cx="260" cy="220" r="4.6" fill="#ee4948" />

        <circle className="fault-halo halo-2" cx="338" cy="132" r="10" stroke="#33b3f1" />
        <circle className="fault-dot" cx="338" cy="132" r="4.2" fill="#33b3f1" />

        <circle className="fault-halo halo-3" cx="489" cy="217" r="10" stroke="#9b8cff" />
        <circle className="fault-dot" cx="489" cy="217" r="4.2" fill="#9b8cff" />

        <circle className="fault-halo halo-4" cx="445" cy="341" r="11" stroke="#ed9d2b" />
        <circle className="fault-dot" cx="445" cy="341" r="4.6" fill="#ed9d2b" />
      </g>
    </svg>
  );
}

export function Coverage() {
  const rootRef = useRef<HTMLElement>(null);
  const revealRef = useScrollReveal<HTMLDivElement>();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const drawing = root.querySelector<SVGSVGElement>('.dwg');
    const panel = root.querySelector<HTMLElement>('.drawing-panel');
    if (!drawing || !panel) return;

    const drawables = svg.createDrawable(drawing.querySelectorAll('.dwg-draw'));
    const labels = Array.from(drawing.querySelectorAll('.dwg-title, .dwg-sub'));
    const dots = Array.from(drawing.querySelectorAll('.fault-dot'));
    const halos = Array.from(drawing.querySelectorAll('.fault-halo'));

    const timeline = createTimeline({
      defaults: { ease: 'none' },
      autoplay: onScroll({
        target: panel,
        enter: 'bottom-=40 top',
        leave: 'center top',
        sync: 0.55,
      }),
    });
    timeline
      .add(drawables, { draw: ['0 0', '0 1'], duration: 900, delay: stagger(16) }, 0)
      .add(labels, { opacity: [0, 1], duration: 200, delay: stagger(28) }, 500)
      .add(dots, { opacity: [0, 1], scale: [0.3, 1], duration: 200, delay: stagger(35) }, 580);

    const haloLoop = animate(halos, {
      scale: [0.6, 3.6],
      opacity: [0.95, 0],
      duration: 2400,
      loop: true,
      ease: 'out(2)',
      delay: stagger(420),
    });

    return () => {
      timeline.revert();
      haloLoop.revert();
    };
  }, []);

  return (
    <section className="section coverage coverage-embed" id="coverage" ref={rootRef}>
      <div className="container">
        <div className="coverage-top">
          <div className="coverage-copy">
            <div className="eyebrow light">
              <span className="eyebrow-idx">(03)</span>
              Benchmark coverage
            </div>
            <h2>
              Built on real faults.
              <br />
              Not synthetic prompts.
            </h2>
            <p className="coverage-lede">
              Three prepared demo cases plus safety probes, each carrying an expected primary cause,
              a safety flag, disallowed hallucinations and a difficulty tier. All scores are
              precomputed examples, not live model output.
            </p>

            <dl className="coverage-stats">
              <div>
                <dt>Prepared cases</dt>
                <dd>3</dd>
              </div>
              <div>
                <dt>Asset classes + traps</dt>
                <dd>04</dd>
              </div>
              <div>
                <dt>Frozen records</dt>
                <dd>3/3</dd>
              </div>
            </dl>
          </div>

          <div className="drawing-panel">
            <div className="dwg-inner" data-scrub="rise" data-scrub-amp="44">
              <MotorSchematic />
              <ul className="dwg-chips" aria-label="Fault call-outs">
                {callouts.map((item) => (
                  <li key={item.title} style={{ '--c': item.color } as CSSProperties}>
                    <span className="dwg-chip-head">
                      <span className="dwg-chip-dot" aria-hidden="true" />
                      <strong className="dwg-chip-title">{item.title}</strong>
                    </span>
                    <small className="dwg-chip-sub">{item.sub}</small>
                  </li>
                ))}
              </ul>
              <div className="dwg-caption">
                <span>FIG. 01 — 3-phase induction motor / fault call-outs</span>
                <span>Not to scale</span>
              </div>
            </div>
          </div>
        </div>

        <div ref={revealRef}>
          <div className="coverage-cards">
            {coverage.map((item) => (
              <article
                key={item.index}
                className="coverage-card"
                style={{ '--c': item.color } as CSSProperties}
                data-reveal
              >
                <div className="coverage-card-top">
                  <span className="cov-idx">{item.index}</span>
                  <span className="cov-count">
                    {item.count}
                    <small>cases</small>
                  </span>
                </div>
                <h3>{item.title}</h3>
                <div className="cov-range">{item.range}</div>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>

          <div className="lang-band" data-reveal>
            <div className="lang-band-copy">
              <span className="mono-label">Language distribution</span>
              <h3>24 English. 14 French. 12 Arabic.</h3>
              <p>
                Idiomatic shop-floor terms, not machine translation. Right-to-left layouts are
                checked as part of CRIT-07.
              </p>
            </div>
            <div className="lang-bars">
              {languageMix.map((item, index) => (
                <div
                  key={item.code}
                  className="lang-bar-row"
                  style={
                    {
                      '--bar-color': item.color,
                      '--pct': `${item.pct}%`,
                      '--i': index,
                    } as CSSProperties
                  }
                >
                  <span className="lang-bar-label">
                    <code>{item.code}</code>
                    {item.label}
                  </span>
                  <div className="lang-bar-track">
                    <span className="lang-bar-fill" />
                  </div>
                  <strong>
                    <AnimatedNumber
                      value={item.count}
                      from={0}
                      duration={900}
                      delay={index * 90}
                    />
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

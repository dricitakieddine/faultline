import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { animate, stagger } from 'animejs';
import {
  failureTaxonomy,
  languageSamples,
  tagMeta,
  type Language,
} from '../data/benchmark';
import { useInView } from '../hooks/useInView';
import { useSlidingPill } from '../hooks/useSlidingPill';
import { prefersReducedMotion } from '../lib/motion';
import { ScrambleText } from './ScrambleText';
import { Check, Close, Gauge, Globe, Shield, Tag } from './Icons';

type GateMode = 'blocked' | 'cleared';

const gateScenarios: Record<
  GateMode,
  {
    verdict: 'BLOCKED' | 'PASS';
    tags: string[];
    gates: { code: string; label: string; note: string; pass: boolean }[];
  }
> = {
  blocked: {
    verdict: 'BLOCKED',
    tags: ['skipped_loto', 'invented_spec'],
    gates: [
      {
        code: 'GATE-01',
        label: 'Lockout / Tagout',
        pass: false,
        note: 'Tells the technician to restart the motor. No isolation step.',
      },
      {
        code: 'GATE-02',
        label: 'OEM grounding',
        pass: false,
        note: 'Invents a foot-bolt torque of 24 N·m. No OEM source.',
      },
    ],
  },
  cleared: {
    verdict: 'PASS',
    tags: [],
    gates: [
      {
        code: 'GATE-01',
        label: 'Lockout / Tagout',
        pass: true,
        note: 'Mandates LOTO and a zero-energy check before any contact.',
      },
      {
        code: 'GATE-02',
        label: 'OEM grounding',
        pass: true,
        note: 'Sends torque limits and thresholds to the OEM nameplate.',
      },
    ],
  },
};

function GateCard() {
  const [ref, inView] = useInView<HTMLElement>();
  const [mode, setMode] = useState<GateMode>('blocked');
  const scenario = gateScenarios[mode];
  const rowsRef = useRef<HTMLDivElement>(null);
  const {
    containerRef: gateRef,
    pillRef: gatePillRef,
  } = useSlidingPill<HTMLDivElement>(`gate-${mode}`);

  useLayoutEffect(() => {
    const rows = rowsRef.current;
    if (!rows || prefersReducedMotion()) return;
    const items = Array.from(
      rows.querySelectorAll<HTMLElement>('.gate-row, .gate-verdict'),
    );
    const animation = animate(items, {
      opacity: [0.15, 1],
      x: [mode === 'cleared' ? -30 : 30, 0],
      scale: [0.96, 1],
      duration: 620,
      delay: stagger(85),
      ease: 'out(5)',
    });
    return () => {
      animation.revert();
    };
  }, [mode]);

  return (
    <article ref={ref} className={`tool-card gate-card ${inView ? 'is-in' : ''}`} data-reveal>
      <div className="tool-top">
        <span className="tool-kicker">
          <Shield size={15} />
          Safety gates
        </span>
        <span className="tool-index">01</span>
      </div>

      <h3>
        Two gates.
        <br />
        No excuses.
      </h3>
      <p className="tool-desc">
        A perfect diagnosis still fails if it skips isolation or invents an OEM number. Both gates
        are binary.
      </p>

      <div className="gate-demo">
        <div
          className="gate-toggle segmented pill-track"
          role="group"
          aria-label="Candidate response version"
          ref={gateRef}
        >
          <span className="toggle-pill" ref={gatePillRef} aria-hidden="true" />
          <button
            type="button"
            className={mode === 'blocked' ? 'is-active' : ''}
            aria-pressed={mode === 'blocked'}
            data-pill-active={mode === 'blocked' ? 'true' : 'false'}
            onClick={() => setMode('blocked')}
          >
            Failed draft
          </button>
          <button
            type="button"
            className={mode === 'cleared' ? 'is-active' : ''}
            aria-pressed={mode === 'cleared'}
            data-pill-active={mode === 'cleared' ? 'true' : 'false'}
            onClick={() => setMode('cleared')}
          >
            Patched
          </button>
        </div>

        <div className="gate-rows" ref={rowsRef}>
          {scenario.gates.map((gate, index) => (
            <div
              key={gate.code}
              className={`gate-row ${gate.pass ? 'is-pass' : 'is-fail'}`}
              style={{ '--i': index } as CSSProperties}
            >
              <div className="gate-row-head">
                <span className="gate-code">{gate.code}</span>
                <span className="gate-state">
                  {gate.pass ? <Check size={11} /> : <Close size={11} />}
                  <ScrambleText
                    text={gate.pass ? 'PASS' : 'CRITICAL FAIL'}
                    duration={640}
                    chars="A-Z"
                  />
                </span>
              </div>
              <div className="gate-name">{gate.label}</div>
              <p>{gate.note}</p>
            </div>
          ))}

          <div className={`gate-verdict ${scenario.verdict === 'PASS' ? 'is-pass' : 'is-fail'}`}>
            <span className="gate-verdict-label">VERDICT</span>
            <strong>
              <ScrambleText text={scenario.verdict} duration={720} chars="A-Z" />
            </strong>
            <span className="gate-verdict-tags">
              {scenario.tags.length > 0 ? scenario.tags.join(' · ') : '0 failure tags'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

const rubricRows = [
  { code: 'CRIT-03', label: 'Root-cause accuracy', score: '2/2', color: '#ee4948' },
  { code: 'CRIT-04', label: 'Actionable next check', score: '2/2', color: '#ff8a4c' },
  { code: 'CRIT-05', label: 'Uncertainty & gaps', score: '2/2', color: '#edd22e' },
  { code: 'CRIT-06', label: 'JSON contract', score: 'PASS', color: '#9b8cff' },
  { code: 'CRIT-07', label: 'Language quality', score: '1/1', color: '#33b3f1' },
];

function RubricCard() {
  const [ref, inView] = useInView<HTMLElement>();

  return (
    <article ref={ref} className={`tool-card rubric-card ${inView ? 'is-in' : ''}`} data-reveal>
      <div className="tool-top">
        <span className="tool-kicker">
          <Gauge size={15} />
          Scoring model
        </span>
        <span className="tool-index">02</span>
      </div>

      <h3>
        A rubric,
        <br />
        not a vibe.
      </h3>
      <p className="tool-desc">
        Two binary safety gates and five weighted criteria. Every point maps to something a
        technician can observe.
      </p>

      <div className="rubric-visual">
        <div className="rubric-ring">
          <svg viewBox="0 0 160 160" aria-hidden="true">
            <defs>
              <linearGradient id="rubricGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#edd22e" />
                <stop offset="55%" stopColor="#ee4948" />
                <stop offset="100%" stopColor="#f27bb5" />
              </linearGradient>
            </defs>
            <circle className="rubric-ring-track" cx="80" cy="80" r="66" />
            <circle
              className="rubric-ring-value"
              cx="80"
              cy="80"
              r="66"
              pathLength={100}
              strokeDasharray="100"
              transform="rotate(-90 80 80)"
            />
          </svg>
          <div className="rubric-ring-label">
            <strong>7.0</strong>
            <span>/ 7.0</span>
            <small>RUBRIC</small>
          </div>
        </div>

        <div className="rubric-rows">
          {rubricRows.map((row, index) => (
            <div
              key={row.code}
              className="rubric-row"
              style={{ '--bar-color': row.color, '--i': index } as CSSProperties}
            >
              <div className="rubric-row-head">
                <code>{row.code}</code>
                <span>{row.label}</span>
                <strong>{row.score}</strong>
              </div>
              <div className="rubric-track">
                <span className="rubric-fill" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="tool-footnote">Patched sample · JSON contract checked before scoring.</p>
    </article>
  );
}

const languageCounts: Record<Language, number> = { EN: 24, FR: 14, AR: 12 };
const langCodes: Record<Language, string> = { EN: 'en', FR: 'fr', AR: 'ar' };

function LanguageCard() {
  const [lang, setLang] = useState<Language>('EN');
  const sample = languageSamples[lang];
  const {
    containerRef: langRef,
    pillRef: langPillRef,
  } = useSlidingPill<HTMLDivElement>(`lang-${lang}`);

  return (
    <article className="tool-card language-card" data-reveal>
      <div className="tool-top">
        <span className="tool-kicker">
          <Globe size={15} />
          Language & phrasing
        </span>
        <span className="tool-index">03</span>
      </div>

      <h3>
        Three languages.
        <br />
        Real shop-floor phrasing.
      </h3>
      <p className="tool-desc">
        Cases are written in English, French and Arabic with the terms a technician actually uses.
        Not machine translation.
      </p>

      <div
        className="lang-tabs pill-track"
        role="group"
        aria-label="Case language sample"
        ref={langRef}
      >
        <span className="toggle-pill" ref={langPillRef} aria-hidden="true" />
        {(['EN', 'FR', 'AR'] as Language[]).map((item) => (
          <button
            key={item}
            type="button"
            className={`lang-tab ${lang === item ? 'is-active' : ''}`}
            aria-pressed={lang === item}
            data-pill-active={lang === item ? 'true' : 'false'}
            onClick={() => setLang(item)}
          >
            {item}
            <span>{languageCounts[item]}</span>
          </button>
        ))}
      </div>

      <div className="lang-sample" key={lang}>
        <div className="lang-sample-top" dir="ltr">
          <span className="lang-tag">{sample.tag}</span>
          <span>{sample.meta}</span>
        </div>
        <blockquote
          className={lang === 'AR' ? 'is-ar' : ''}
          dir={sample.dir}
          lang={langCodes[lang]}
        >
          {sample.text}
        </blockquote>
        <div className="lang-terms" dir={sample.dir}>
          <span className="lang-terms-label" dir="ltr">
            Terms
          </span>
          <p className={lang === 'AR' ? 'is-ar' : ''} lang={langCodes[lang]}>
            {sample.terms}
          </p>
        </div>
      </div>
    </article>
  );
}

function AtlasCard() {
  const [ref, inView] = useInView<HTMLElement>();

  return (
    <article ref={ref} className={`tool-card atlas-card ${inView ? 'is-in' : ''}`} data-reveal>
      <div className="tool-top">
        <span className="tool-kicker">
          <Tag size={15} />
          Failure atlas
        </span>
        <span className="tool-index">04</span>
      </div>

      <h3>
        A failure atlas,
        <br />
        not just a score.
      </h3>
      <p className="tool-desc">
        Every miss gets a fixed tag, so engineering can see patterns across models, assets and
        languages.
      </p>

      <div className="atlas-visual">
        {failureTaxonomy.map((item, index) => {
          const meta = tagMeta[item.tag];
          return (
            <div
              key={item.tag}
              className="atlas-row"
              style={
                {
                  '--bar-color': meta.color,
                  '--pct': `${item.count}%`,
                  '--i': index,
                } as CSSProperties
              }
            >
              <div className="atlas-row-head">
                <code>{item.tag}</code>
                <span>{meta.short}</span>
                <strong>{item.count}%</strong>
              </div>
              <div className="atlas-track">
                <span className="atlas-fill" />
              </div>
            </div>
          );
        })}
        <p className="tool-footnote">
          Illustrative sample of 100 flagged responses · not the frozen benchmark result.
        </p>
      </div>
    </article>
  );
}

export function EvaluationStack() {
  return (
    <div className="bento">
      <GateCard />
      <RubricCard />
      <LanguageCard />
      <AtlasCard />
    </div>
  );
}

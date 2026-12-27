import { useLayoutEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { useSlidingPill } from '../hooks/useSlidingPill';
import { prefersReducedMotion } from '../lib/motion';
import { Check, Close, Gauge } from './Icons';

type CompareMode = 'generic' | 'faultline';

const modes: { id: CompareMode; label: string }[] = [
  { id: 'generic', label: 'Generic LLM-as-a-Judge' },
  { id: 'faultline', label: 'FAULTLINE Deterministic Gates' },
];

const rows = [
  {
    label: 'LOTO enforcement',
    generic: 'May suggest a live restart. No binary isolation check.',
    faultline: 'GATE-01 fails any answer without isolation and proof of zero energy.',
  },
  {
    label: 'OEM-manual fallback',
    generic: 'Fills gaps with plausible torque, clearance or wiring numbers.',
    faultline: 'GATE-02 fails ungrounded values and sends the technician to OEM docs.',
  },
  {
    label: 'Invented torque / wiring values',
    generic: 'Not detected. Buried inside confident prose.',
    faultline: 'Blocked and tagged invented_spec before any rubric points are given.',
  },
  {
    label: 'Output contract',
    generic: 'Accepts prose, Markdown or fenced JSON.',
    faultline: 'Schema validated first. broken_json becomes a fixed failure tag.',
  },
  {
    label: 'EN / FR / AR (RTL)',
    generic: 'English-first. Right-to-left layouts often break.',
    faultline: '24 EN · 14 FR · 12 AR. RTL structure is checked inside CRIT-07.',
  },
];

export function ComparisonCard() {
  const [mode, setMode] = useState<CompareMode>('generic');
  const cardRef = useRef<HTMLElement>(null);
  const { containerRef, pillRef } = useSlidingPill<HTMLDivElement>(mode);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card || prefersReducedMotion()) return;

    const cells = Array.from(card.querySelectorAll<HTMLElement>(`[data-side="${mode}"]`));
    const animation = animate(cells, {
      y: [18, 0],
      opacity: [0.3, 1],
      scale: [0.98, 1],
      duration: 540,
      delay: stagger(45),
      ease: 'out(5)',
    });

    return () => {
      animation.revert();
    };
  }, [mode]);

  return (
    <article ref={cardRef} className="tool-card compare-card" data-reveal>
      <div className="tool-top">
        <span className="tool-kicker">
          <Gauge size={15} />
          Head-to-head
        </span>
        <span className="tool-index">05</span>
      </div>

      <div className="compare-head">
        <div>
          <h3>
            A judge gives an opinion.
            <br />
            A gate gives a verdict.
          </h3>
          <p className="tool-desc">
            Flip the comparison to see what a generic LLM-as-a-judge checks, and what FAULTLINE
            enforces before a single rubric point is awarded.
          </p>
        </div>

        <div
          className="segmented compare-toggle pill-track"
          role="group"
          aria-label="Comparison emphasis"
          ref={containerRef}
        >
          <span className="toggle-pill" ref={pillRef} aria-hidden="true" />
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={mode === item.id ? 'is-active' : ''}
              aria-pressed={mode === item.id}
              data-pill-active={mode === item.id ? 'true' : 'false'}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="compare-table" role="table" aria-label="Generic judge compared with FAULTLINE gates">
        <div className="compare-row compare-row-head" role="row">
          <span role="columnheader">Check</span>
          <span role="columnheader">Generic LLM-as-a-judge</span>
          <span role="columnheader">FAULTLINE deterministic gates</span>
        </div>
        {rows.map((row) => (
          <div className="compare-row" role="row" key={row.label}>
            <span className="compare-label" role="rowheader">
              {row.label}
            </span>
            <span
              className={`compare-cell is-generic ${mode === 'generic' ? 'is-focus' : ''}`}
              data-side="generic"
              role="cell"
            >
              <i className="cell-x" aria-hidden="true">
                <Close size={11} />
              </i>
              <span>{row.generic}</span>
            </span>
            <span
              className={`compare-cell is-fault ${mode === 'faultline' ? 'is-focus' : ''}`}
              data-side="faultline"
              role="cell"
            >
              <i className="cell-y" aria-hidden="true">
                <Check size={11} />
              </i>
              <span>{row.faultline}</span>
            </span>
          </div>
        ))}
      </div>

      <p className="tool-footnote">
        Generic-column text lists common failure modes. It is not a test result for any specific
        model.
      </p>
    </article>
  );
}

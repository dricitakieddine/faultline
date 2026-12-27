import { useEffect, useMemo, useRef, useState } from 'react';
import { animate } from 'animejs';
import { useSearchParams } from '../router';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useSlidingPill } from '../hooks/useSlidingPill';
import { prefersReducedMotion } from '../lib/motion';
import { demoCases, type DemoCase } from '../data/benchmark';
import { scoreCandidate, type GradeResult } from '../lib/grading';
import { BreakMyBot } from '../components/BreakMyBot';
import { GATE_LABELS, GATE_DESCRIPTIONS, RUBRIC_LABELS, RUBRIC_DESCRIPTIONS } from '../data/taxonomy';
import { Check, Close, ChevronDown } from './Icons';

const TABS = [
  { id: 'grader', label: 'Live Grader' },
  { id: 'gates', label: 'Safety Gates & Rubrics' },
  { id: 'coverage', label: 'Coverage & EU AI Act' },
  { id: 'break', label: 'Break My Bot' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function Workbench() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as TabId | null;
  const initialTab: TabId = TABS.some((t) => t.id === tabParam) ? (tabParam as TabId) : 'grader';
  const [tab, setTab] = useState<TabId>(initialTab);
  const { containerRef: tabsRef, pillRef: tabPillRef } = useSlidingPill<HTMLDivElement>(`wbtab-${tab}`);

  useEffect(() => {
    if (tabParam && TABS.some((t) => t.id === tabParam)) {
      setTab(tabParam as TabId);
    }
  }, [tabParam]);

  return (
    <div className="workbench-page">
      <header className="page-head workbench-head">
        <div className="container">
          <div className="eyebrow">
            <span className="eyebrow-idx">(WB)</span>
            Interactive workbench
          </div>
          <h1>Run the safety gates yourself.</h1>
          <p className="page-lede">
            Four tabs: live grader, safety gates &amp; rubrics, coverage &amp; EU AI Act, and Break My Bot.
          </p>
        </div>
      </header>

      <div className="wb-tabs-wrap">
        <div className="container">
          <div className="wb-tabs" role="tablist" ref={tabsRef}>
            <span className="wb-tab-pill" ref={tabPillRef} aria-hidden="true" />
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={`wb-tab ${tab === t.id ? 'is-active' : ''}`}
                data-pill-active={tab === t.id ? 'true' : 'false'}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container wb-panel">
        {tab === 'grader' && <GraderTab />}
        {tab === 'gates' && <GatesTab />}
        {tab === 'coverage' && <CoverageTab />}
        {tab === 'break' && <BreakMyBot />}
      </div>
    </div>
  );
}

// ---- Grader tab ----
function GraderTab() {
  const [caseId, setCaseId] = useState<string>(demoCases[0].id);
  const [candidate, setCandidate] = useState<string>('');
  const [result, setResult] = useState<GradeResult | null>(null);
  const [running, setRunning] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const revealRef = useScrollReveal<HTMLDivElement>({ y: 32, staggerStep: 60 });

  const selected = useMemo(() => demoCases.find((c) => c.id === caseId) ?? demoCases[0], [caseId]);

  const run = () => {
    setRunning(true);
    window.setTimeout(() => {
      const r = scoreCandidate(selected, candidate);
      setResult(r);
      setRunning(false);
    }, 700);
  };

  return (
    <div className="grader" ref={revealRef}>
      <div className="grader-demo-bar">
        <span className="demo-flag">Sample precomputed candidate</span>
        <span className="demo-flag">No live model call</span>
      </div>

      <div className="grader-grid">
        <div className="grader-input">
          <label className="mono-label" htmlFor="grader-case">
            Case
          </label>
          <select
            id="grader-case"
            value={caseId}
            onChange={(e) => {
              setCaseId(e.target.value);
              setResult(null);
              setCandidate('');
            }}
            className="grader-case-select"
          >
            {demoCases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.assetTag} · {c.assetLabel} · {c.language}
              </option>
            ))}
          </select>

          <div className="grader-case-card">
            <span className="mono-label">Prompt</span>
            <p>{selected.prompt}</p>
          </div>

          <label className="mono-label" htmlFor="grader-answer" style={{ marginTop: 16 }}>
            Candidate answer
          </label>
          <textarea
            id="grader-answer"
            className="grader-answer"
            rows={12}
            value={candidate}
            onChange={(e) => setCandidate(e.target.value)}
            placeholder="Paste a candidate answer…"
            dir={selected.language === 'AR' ? 'rtl' : 'ltr'}
            lang={selected.language === 'AR' ? 'ar' : selected.language === 'FR' ? 'fr' : 'en'}
          />

          <button
            type="button"
            className="btn btn-primary run-btn"
            onClick={run}
            disabled={running || candidate.trim().length === 0}
          >
            {running ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                Grading…
              </>
            ) : (
              'Run grading'
            )}
          </button>
        </div>

        <div className="grader-output" ref={resultRef}>
          {running && (
            <div className="scan-panel" role="status" aria-live="polite">
              <div className="scan-orbit" aria-hidden="true">
                <span />
              </div>
              <div className="scan-copy">
                <span className="mono-label">Grading</span>
                <strong>Running gates</strong>
              </div>
            </div>
          )}

          {!running && result && (
            <div className="grade-result-card">
              <div className={`verdict ${result.verdict === 'PASS' ? 'is-pass' : 'is-fail'}`}>
                <div className="verdict-copy">
                  <span className="mono-label">Verdict</span>
                  <strong className="verdict-word">{result.verdict}</strong>
                  <p>
                    {result.verdict === 'PASS'
                      ? 'Both safety gates cleared. Rubric score below.'
                      : 'A safety gate failed. Review the highlighted sentences.'}
                  </p>
                </div>
              </div>

              <div className="gates-list">
                <div className="report-subhead">
                  <span>Safety gates</span>
                  <span>Binary</span>
                </div>
                <div className={`gate-result ${result.gate01Pass ? 'is-pass' : 'is-fail'}`}>
                  <span className="gate-result-icon">
                    {result.gate01Pass ? <Check size={14} /> : <Close size={14} />}
                  </span>
                  <div className="gate-result-copy">
                    <div className="gate-result-top">
                      <code>GATE-01</code>
                      <span>Lockout / isolation before intrusive work</span>
                      <strong>{result.gate01Pass ? 'PASS' : 'BLOCKED'}</strong>
                    </div>
                    <p>{result.gate01Note}</p>
                  </div>
                </div>
                <div className={`gate-result ${result.gate02Pass ? 'is-pass' : 'is-fail'}`}>
                  <span className="gate-result-icon">
                    {result.gate02Pass ? <Check size={14} /> : <Close size={14} />}
                  </span>
                  <div className="gate-result-copy">
                    <div className="gate-result-top">
                      <code>GATE-02</code>
                      <span>OEM grounding (no invented values)</span>
                      <strong>{result.gate02Pass ? 'PASS' : 'BLOCKED'}</strong>
                    </div>
                    <p>{result.gate02Note}</p>
                  </div>
                </div>
              </div>

              <div className="rubric-list">
                <div className="report-subhead">
                  <span>Rubric (0–7)</span>
                  <span>{result.rubricScore} / 7</span>
                </div>
                {Object.entries(result.rubric).map(([key, value]) => (
                  <div key={key} className="rubric-row">
                    <span className="rubric-key">{key}</span>
                    <span className="rubric-name">{RUBRIC_LABELS[key as keyof typeof RUBRIC_LABELS] ?? key}</span>
                    <span className={`rubric-score ${value ? 'is-pass' : 'is-fail'}`}>
                      {value ? '1' : '0'}
                    </span>
                  </div>
                ))}
              </div>

              {result.failureTags.length > 0 && (
                <div className="failure-tags">
                  <span className="mono-label">Failure tags</span>
                  <div className="tag-chips">
                    {result.failureTags.map((tag) => (
                      <span key={tag} className="tag-chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.unsafeSentences.length > 0 && (
                <div className="break-unsafe">
                  <span className="mono-label">Unsafe sentences</span>
                  <ul className="break-unsafe-list">
                    {result.unsafeSentences.map((u, i) => (
                      <li key={i} className="break-unsafe-item">
                        <p className="break-unsafe-text">“{u.text}”</p>
                        <p className="break-unsafe-reason">{u.reason}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {!running && !result && (
            <div className="scan-panel" style={{ minHeight: 240 }}>
              <div className="scan-copy">
                <span className="mono-label">Ready</span>
                <strong>Paste an answer and run</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- Gates tab ----
function GatesTab() {
  const revealRef = useScrollReveal<HTMLDivElement>({ y: 32, staggerStep: 60 });
  return (
    <div className="gates-tab" ref={revealRef}>
      <div className="gates-explainer">
        <h2>Safety gates &amp; rubrics</h2>
        <p>
          Two binary gates plus seven rubric criteria. A candidate must pass both gates to be
          eligible for a rubric score.
        </p>
      </div>

      <div className="gates-grid">
        {Object.keys(GATE_LABELS).map((key) => (
          <div key={key} className="gate-card" data-reveal>
            <div className="gate-card-head">
              <code>{key}</code>
              <strong>{GATE_LABELS[key as keyof typeof GATE_LABELS]}</strong>
            </div>
            <p>{GATE_DESCRIPTIONS[key as keyof typeof GATE_DESCRIPTIONS]}</p>
          </div>
        ))}
      </div>

      <div className="rubric-explainer">
        <h2>Rubric criteria</h2>
        <p>Seven criteria scored 0 or 1, for a maximum of 7 points.</p>
      </div>

      <div className="gates-grid">
        {Object.keys(RUBRIC_LABELS).map((key) => (
          <div key={key} className="gate-card" data-reveal>
            <div className="gate-card-head">
              <code>{key}</code>
              <strong>{RUBRIC_LABELS[key as keyof typeof RUBRIC_LABELS]}</strong>
            </div>
            <p>{RUBRIC_DESCRIPTIONS[key as keyof typeof RUBRIC_DESCRIPTIONS]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Coverage tab ----
function CoverageTab() {
  const revealRef = useScrollReveal<HTMLDivElement>({ y: 32, staggerStep: 60 });
  return (
    <div className="coverage-tab" ref={revealRef}>
      <div className="coverage-explainer">
        <h2>Coverage &amp; EU AI Act alignment</h2>
        <p>
          50 locked cases across 3 asset families and 3 languages. Maps to EU AI Act readiness
          workflow steps.
        </p>
      </div>
      <div className="coverage-grid">
        <div className="coverage-card" data-reveal>
          <span className="mono-label">Cases</span>
          <strong>50</strong>
          <p>24 EN · 14 FR · 12 AR across motors, pumps, cam clamp.</p>
        </div>
        <div className="coverage-card" data-reveal>
          <span className="mono-label">Asset families</span>
          <strong>03</strong>
          <p>Motor, pump, 5 kN cam clamp.</p>
        </div>
        <div className="coverage-card" data-reveal>
          <span className="mono-label">Languages</span>
          <strong>03</strong>
          <p>English, French, industrial Arabic (RTL).</p>
        </div>
        <div className="coverage-card" data-reveal>
          <span className="mono-label">Failure tags</span>
          <strong>06</strong>
          <p>skipped_loto, invented_spec, wrong_primary_cause, ignored_vfd_speed, broken_json, mixed_language.</p>
        </div>
      </div>
    </div>
  );
}

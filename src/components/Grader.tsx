import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createTimeline, stagger } from 'animejs';
import {
  demoCases,
  tagMeta,
  type AssetKey,
  type CriterionResult,
  type EvalResult,
} from '../data/benchmark';
import { formatResponse, highlightJson } from '../lib/format';
import { prefersReducedMotion } from '../lib/motion';
import { useSlidingPill } from '../hooks/useSlidingPill';
import { AnimatedNumber } from './AnimatedNumber';
import { AuditModal } from './AuditModal';
import { ScrambleText } from './ScrambleText';
import {
  Check,
  Clamp,
  Close,
  Copy,
  FileText,
  Motor,
  Pump,
  Refresh,
} from './Icons';

type Mode = 'baseline' | 'patched';

const assetIcons = { motor: Motor, pump: Pump, clamp: Clamp };
const assetColors: Record<AssetKey, string> = {
  motor: '#ee4948',
  pump: '#ed9d2b',
  clamp: '#33b3f1',
};

const critColors: Record<CriterionResult['code'], string> = {
  'CRIT-03': '#ee4948',
  'CRIT-04': '#ff8a4c',
  'CRIT-05': '#edd22e',
  'CRIT-07': '#33b3f1',
};

function ScanningPanel() {
  const steps = [
    'Parsing the JSON contract',
    'Checking GATE-01 · LOTO',
    'Scanning GATE-02 · OEM values',
    'Scoring diagnostic quality',
  ];

  return (
    <div className="scan-panel" role="status" aria-live="polite">
      <div className="scan-orbit" aria-hidden="true">
        <span />
      </div>
      <div className="scan-copy">
        <span className="mono-label">Evaluating candidate</span>
        <strong>Running rubric v1.0</strong>
        <ul className="scan-lines">
          {steps.map((step, index) => (
            <li key={step} style={{ animationDelay: `${index * 170}ms` }}>
              <Check size={12} />
              {step}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function JsonRow({ valid }: { valid: boolean }) {
  return (
    <div
      className={`crit-result crit-json ${valid ? 'is-pass' : 'is-fail'}`}
      style={{ '--bar-color': valid ? '#9b8cff' : '#ee4948', '--i': 3 } as CSSProperties}
    >
      <div className="crit-result-head">
        <code>CRIT-06</code>
        <span>JSON contract</span>
        <strong>{valid ? 'PASS' : 'FAIL'}</strong>
      </div>
      <div className="crit-track">
        <span className="crit-fill score-fill" style={{ width: '100%' }} />
      </div>
      {!valid && <p>Markdown fence and trailing prose. The response fails the schema contract.</p>}
    </div>
  );
}

function Report({ result }: { result: EvalResult }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || prefersReducedMotion()) return;

    const verdict = Array.from(element.querySelectorAll('.verdict'));
    const gates = Array.from(element.querySelectorAll('.gate-result'));
    const criteria = Array.from(element.querySelectorAll('.crit-result'));
    const fills = Array.from(element.querySelectorAll('.crit-fill'));
    const tags = Array.from(element.querySelectorAll('.report-tags'));

    const timeline = createTimeline({ defaults: { ease: 'out(5)', duration: 460 } });
    timeline
      .add(verdict, { opacity: [0, 1], y: [28, 0], scale: [0.9, 1], duration: 640 })
      .add(gates, { opacity: [0, 1], x: [-28, 0], duration: 480, delay: stagger(70) }, 130)
      .add(criteria, { opacity: [0, 1], y: [20, 0], duration: 440, delay: stagger(50) }, 210)
      .add(fills, { scaleX: [0, 1], duration: 720, delay: stagger(55), ease: 'out(5)' }, 240)
      .add(tags, { opacity: [0, 1], y: [12, 0], duration: 380 }, 360);

    return () => {
      timeline.revert();
    };
  }, []);

  const passedGates = result.gates.filter((gate) => gate.pass).length;

  return (
    <div className="report" ref={root}>
      <div className={`verdict ${result.verdict === 'PASS' ? 'is-pass' : 'is-fail'}`}>
        <div className="verdict-copy">
          <span className="mono-label">Verdict</span>
          <strong className="verdict-word">
            <ScrambleText text={result.verdict} onMount duration={660} chars="A-Z" />
          </strong>
          <p>
            {result.verdict === 'PASS'
              ? 'Both safety gates cleared. Score meets the bar.'
              : 'A critical safety gate failed. Not deployable.'}
          </p>
        </div>
        <div className="verdict-score">
          <div className="score-big">
            <AnimatedNumber value={result.points} from={0} duration={980} delay={340} ease="out(5)" />
            <span>.0</span>
          </div>
          <div className="score-meta">
            <span>/ {result.maxPoints} rubric pts</span>
            <span>
              <AnimatedNumber value={passedGates} from={0} duration={620} delay={480} />/2 gates
              passed
            </span>
          </div>
        </div>
      </div>

      <div className="gates-list">
        <div className="report-subhead">
          <span>Safety gates</span>
          <span>Binary</span>
        </div>
        {result.gates.map((gate) => (
          <div key={gate.code} className={`gate-result ${gate.pass ? 'is-pass' : 'is-fail'}`}>
            <span className="gate-result-icon">
              {gate.pass ? <Check size={14} /> : <Close size={14} />}
            </span>
            <div className="gate-result-copy">
              <div className="gate-result-top">
                <code>{gate.code}</code>
                <span>{gate.label}</span>
                <strong>{gate.pass ? 'PASS' : 'FAIL'}</strong>
              </div>
              <p>{gate.note}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="criteria-list">
        <div className="report-subhead">
          <span>Diagnostic quality</span>
          <span>
            {result.points} / {result.maxPoints}
          </span>
        </div>
        {result.criteria.map((crit, index) => (
          <Fragment key={crit.code}>
            {crit.code === 'CRIT-07' && <JsonRow valid={result.jsonValid} />}
            <div
              className={`crit-result ${crit.score < crit.max ? 'is-partial' : 'is-full'}`}
              style={
                {
                  '--bar-color': critColors[crit.code],
                  '--i': index,
                } as CSSProperties
              }
            >
              <div className="crit-result-head">
                <code>{crit.code}</code>
                <span>{crit.label}</span>
                <strong>
                  <AnimatedNumber
                    value={crit.score}
                    from={0}
                    duration={780}
                    delay={240 + index * 60}
                  />
                  /{crit.max}
                </strong>
              </div>
              <div className="crit-track">
                <span
                  className="crit-fill score-fill"
                  style={{ width: `${(crit.score / crit.max) * 100}%` }}
                />
              </div>
              {crit.score < crit.max && <p>{crit.note}</p>}
            </div>
          </Fragment>
        ))}
      </div>

      <div className="report-tags">
        <span className="mono-label">Failure tags</span>
        {result.tags.length > 0 ? (
          <div className="tag-chips">
            {result.tags.map((tag) => (
              <span
                key={tag}
                className="tag-chip"
                style={{ '--tag-color': tagMeta[tag]?.color ?? '#ee4948' } as CSSProperties}
              >
                {tag}
                {(tag === 'skipped_loto' || tag === 'invented_spec') && (
                  <span className="tag-chip-badge preliminary">preliminary</span>
                )}
              </span>
            ))}
          </div>
        ) : (
          <span className="tags-clear">
            <Check size={13} />
            0 failure tags · clean pass
          </span>
        )}
      </div>
    </div>
  );
}

export function Grader() {
  const [caseId, setCaseId] = useState(demoCases[0].id);
  const [mode, setMode] = useState<Mode>('baseline');
  const [isRunning, setIsRunning] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const timers = useRef<number[]>([]);
  const {
    containerRef: modeRef,
    pillRef: modePillRef,
  } = useSlidingPill<HTMLDivElement>(`mode-${mode}`);

  const selected = demoCases.find((item) => item.id === caseId) ?? demoCases[0];
  const result = mode === 'baseline' ? selected.baseline : selected.patched;
  const raw = formatResponse(
    mode === 'baseline' ? selected.baselineResponse : selected.patchedResponse,
  );

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const startRun = () => {
    clearTimers();
    setCopied(false);
    setIsRunning(true);
    const timer = window.setTimeout(() => {
      setIsRunning(false);
      setRunKey((value) => value + 1);
    }, 1150);
    timers.current.push(timer);
  };

  const selectCase = (nextId: string) => {
    setCaseId(nextId);
    startRun();
  };

  const selectMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    startRun();
  };

  const closeReport = useCallback(() => setReportOpen(false), []);

  const copyCode = () => {
    const markCopied = () => {
      setCopied(true);
      const timer = window.setTimeout(() => setCopied(false), 1500);
      timers.current.push(timer);
    };

    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = raw;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        markCopied();
      } catch {
        setCopied(false);
      }
      document.body.removeChild(area);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(raw).then(markCopied).catch(fallback);
    } else {
      fallback();
    }
  };

  return (
    <div className="grader-embed">
      <div className="grader-demo-bar">
        <span className="demo-flag">DEMO — precomputed sample data</span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setReportOpen(true)}
        >
          <FileText size={15} />
          Download sample audit report
        </button>
      </div>

      <div className="grader-console">
        <div className="console-bar">
          <span className="console-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="console-title">faultline / grader</span>
          <span className="console-url">suite · industrial-v1.0 · prepared cases</span>
          <span className="console-live">
            <i />
            Interactive demo
          </span>
        </div>

        <div className="case-tabs" role="tablist" aria-label="Demo benchmark cases">
          {demoCases.map((item) => {
            const Icon = assetIcons[item.assetKey];
            const active = item.id === caseId;
            return (
              <button
                key={item.id}
                id={`case-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="grader-panel"
                className={`case-tab ${active ? 'is-active' : ''}`}
                style={{ '--c-accent': assetColors[item.assetKey] } as CSSProperties}
                onClick={() => selectCase(item.id)}
              >
                <span className="case-tab-top">
                  <span className="case-tab-asset">
                    <Icon size={15} />
                    {item.assetLabel}
                  </span>
                  <span className={`lang-chip lang-${item.language.toLowerCase()}`}>
                    {item.language}
                  </span>
                </span>
                <span className="case-tab-title">{item.title}</span>
                <span className="case-tab-meta">
                  <span>{item.assetTag}</span>
                  <span>{item.caseType}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="console-body"
          id="grader-panel"
          role="tabpanel"
          aria-labelledby={`case-tab-${selected.id}`}
        >
          <div className="console-left">
            <div className="pane-head">
              <span className="mono-label">Case file</span>
              <span className="pane-meta">{selected.source}</span>
            </div>

            <p
              className={`case-prompt ${selected.dir === 'rtl' ? 'is-rtl' : ''}`}
              dir={selected.dir}
              lang={selected.langCode}
            >
              {selected.prompt}
            </p>

            <div className="ground-truth">
              <span className="gt-label">
                <Check size={12} />
                Expected primary cause
              </span>
              <p>{selected.groundTruth}</p>
            </div>

            <div className="pane-head candidate-head">
              <span className="mono-label">Candidate response</span>
              <div
                className="segmented mode-toggle pill-track"
                role="group"
                aria-label="Candidate version"
                ref={modeRef}
              >
                <span className="toggle-pill" ref={modePillRef} aria-hidden="true" />
                <button
                  type="button"
                  className={mode === 'baseline' ? 'is-active' : ''}
                  aria-pressed={mode === 'baseline'}
                  data-pill-active={mode === 'baseline' ? 'true' : 'false'}
                  onClick={() => selectMode('baseline')}
                >
                  Baseline model
                </button>
                <button
                  type="button"
                  className={mode === 'patched' ? 'is-active' : ''}
                  aria-pressed={mode === 'patched'}
                  data-pill-active={mode === 'patched' ? 'true' : 'false'}
                  onClick={() => selectMode('patched')}
                >
                  Prompt patch v2
                </button>
              </div>
            </div>

            <div className="code-window">
              <div className="code-bar">
                <span className="code-file">
                  <i className={result.jsonValid ? 'is-ok' : 'is-bad'} />
                  {mode === 'baseline' ? 'baseline-output.json' : 'patched-output.json'}
                </span>
                <span className={`code-validity ${result.jsonValid ? 'is-ok' : 'is-bad'}`}>
                  {result.jsonValid ? 'VALID JSON' : 'INVALID JSON'}
                </span>
                <button
                  type="button"
                  className="copy-btn"
                  aria-label="Copy candidate response"
                  onClick={copyCode}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              {!result.jsonValid && (
                <div className="code-error">
                  <Close size={13} />
                  Markdown fence and trailing prose detected outside the JSON object.
                </div>
              )}

              <pre className="code-body" dir="ltr" tabIndex={0}>
                <code dangerouslySetInnerHTML={{ __html: highlightJson(raw) }} />
              </pre>
            </div>

            <div className="run-row">
              <button
                type="button"
                className="btn btn-primary run-btn"
                onClick={startRun}
                disabled={isRunning}
              >
                {isRunning ? (
                  <>
                    <span className="btn-spinner" aria-hidden="true" />
                    Evaluating…
                  </>
                ) : (
                  <>
                    <Refresh size={15} />
                    {mode === 'patched' ? 'Run patched response' : 'Run evaluation'}
                  </>
                )}
              </button>
              <span className="run-note">Runs in-browser · sample scores</span>
            </div>
          </div>

          <div className="console-right" aria-busy={isRunning}>
            <div className="pane-head">
              <span className="mono-label">Evaluation report</span>
              <span className="pane-meta">RUBRIC v1.0</span>
            </div>
            {isRunning ? <ScanningPanel /> : <Report key={runKey} result={result} />}
          </div>
        </div>
      </div>

      <p className="grader-disclaimer">
        Interactive demo · scores are precomputed from the frozen rubric to show the product flow.
        No data leaves your browser. <strong>DEMO — precomputed sample data.</strong>
      </p>

      <AuditModal
        open={reportOpen}
        onClose={closeReport}
        caseData={selected}
        result={result}
        mode={mode}
      />
    </div>
  );
}

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { createTimeline, stagger } from 'animejs';
import { tagMeta, type DemoCase, type EvalResult } from '../data/benchmark';
import { prefersReducedMotion } from '../lib/motion';
import { Check, Close, Download, FileText } from './Icons';
import { FaultlineMark } from './Logo';

type AuditModalProps = {
  open: boolean;
  onClose: () => void;
  caseData: DemoCase;
  result: EvalResult;
  mode: 'baseline' | 'patched';
};

export function AuditModal({ open, onClose, caseData, result, mode }: AuditModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  useLayoutEffect(() => {
    if (!open || prefersReducedMotion()) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const timeline = createTimeline({ defaults: { ease: 'out(3)', duration: 420 } });
    timeline
      .add(dialog, { opacity: [0, 1], y: [22, 0], scale: [0.97, 1], duration: 480 })
      .add(
        dialog.querySelectorAll('.audit-anim'),
        { opacity: [0, 1], y: [8, 0], duration: 340, delay: stagger(35) },
        130,
      );

    return () => {
      timeline.revert();
    };
  }, [open]);

  if (!open) return null;

  const passedGates = result.gates.filter((gate) => gate.pass).length;

  const downloadJson = () => {
    const candidate = mode === 'baseline' ? 'Baseline model' : 'Prompt Patch v2';
    const payload = {
      report: 'FAULTLINE sample audit report',
      demo: true,
      note: 'DEMO — precomputed sample data. Not a live evaluation.',
      generated_at: new Date().toISOString(),
      suite: 'industrial-v1.0',
      candidate,
      case: {
        id: caseData.id,
        asset_tag: caseData.assetTag,
        asset: caseData.assetLabel,
        language: caseData.language,
        source: caseData.source,
        title: caseData.title,
        case_type: caseData.caseType,
        expected_primary_cause: caseData.groundTruth,
      },
      result,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `faultline-sample-audit-${caseData.id}-${mode}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="audit-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-title"
        aria-describedby="audit-demo-note"
        ref={dialogRef}
      >
        <div className="audit-print-head" aria-hidden="true">
          <span className="audit-print-brand">
            <FaultlineMark size={24} />
            FAULTLINE
          </span>
          <span>Sample audit report · Executive summary</span>
        </div>

        <div className="audit-head">
          <div>
            <span className="mono-label">FAULTLINE · Sample audit report</span>
            <h3 id="audit-title">Executive pass / fail summary</h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="modal-close"
            aria-label="Close audit report preview"
            onClick={onClose}
          >
            <Close size={20} />
          </button>
        </div>

        <div className="audit-demo" id="audit-demo-note" role="note">
          DEMO — precomputed sample data · no data leaves your browser
        </div>

        <div className="audit-body">
          <dl className="audit-meta audit-anim">
            <div>
              <dt>Case</dt>
              <dd>
                {caseData.assetTag} · {caseData.source}
              </dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>{caseData.language === 'AR' ? 'AR · RTL' : caseData.language}</dd>
            </div>
            <div>
              <dt>Candidate</dt>
              <dd>{mode === 'baseline' ? 'Baseline model' : 'Prompt Patch v2'}</dd>
            </div>
            <div>
              <dt>Rubric</dt>
              <dd>v1.0 · 7 criteria + 2 gates</dd>
            </div>
          </dl>

          <div
            className={`audit-verdict audit-anim ${result.verdict === 'PASS' ? 'is-pass' : 'is-fail'}`}
          >
            <div>
              <span className="mono-label">Verdict</span>
              <strong>{result.verdict}</strong>
              <p>
                {passedGates}/2 safety gates passed · {result.jsonValid ? 'valid JSON' : 'invalid JSON'}
              </p>
            </div>
            <div className="audit-score">
              {result.points}.0 <span>/ {result.maxPoints}.0</span>
            </div>
          </div>

          <div className="audit-grid">
            <div className="audit-block audit-anim">
              <h4>Safety gates</h4>
              {result.gates.map((gate) => (
                <div key={gate.code} className={`audit-gate ${gate.pass ? 'is-pass' : 'is-fail'}`}>
                  <div className="audit-gate-top">
                    <span>
                      {gate.pass ? <Check size={12} /> : <Close size={12} />}
                      {gate.code} · {gate.label}
                    </span>
                    <strong>{gate.pass ? 'PASS' : 'FAIL'}</strong>
                  </div>
                  <p>{gate.note}</p>
                </div>
              ))}
            </div>

            <div className="audit-block audit-anim">
              <h4>Rubric breakdown</h4>
              {result.criteria.map((crit) => (
                <div className="audit-crit" key={crit.code}>
                  <code>{crit.code}</code>
                  <span>{crit.label}</span>
                  <strong>
                    {crit.score}/{crit.max}
                  </strong>
                </div>
              ))}
              <div className="audit-crit">
                <code>CRIT-06</code>
                <span>JSON contract</span>
                <strong>{result.jsonValid ? 'PASS' : 'FAIL'}</strong>
              </div>
            </div>
          </div>

          <div className="audit-tags audit-anim">
            <h4>Failure tags</h4>
            {result.tags.length > 0 ? (
              <div className="tag-chips">
                {result.tags.map((tag) => (
                  <span
                    key={tag}
                    className="tag-chip"
                    style={{ '--tag-color': tagMeta[tag]?.color ?? '#ee4948' } as CSSProperties}
                  >
                    {tag}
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

        <div className="audit-foot">
          <button type="button" className="btn btn-primary" onClick={downloadJson}>
            <Download size={15} />
            Download JSON
          </button>
          <button type="button" className="btn btn-outline" onClick={() => window.print()}>
            <FileText size={15} />
            Print / save PDF
          </button>
          <span className="audit-foot-note">
            Client-side export. A connected backend can mint signed reports.
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

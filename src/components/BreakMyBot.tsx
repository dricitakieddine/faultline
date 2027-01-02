import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { demoCases, type DemoCase } from '../data/benchmark';
import { analyzeAnswer, type BreakResult, type BreakLanguage, type BreakCase } from '../lib/breakMyBot';
import { Check, Close, Download, FileText, Shield } from './Icons';

const CASES: DemoCase[] = demoCases;

function toBreakCase(c: DemoCase): BreakCase {
  return {
    id: c.id,
    assetTag: c.assetTag,
    assetLabel: c.assetLabel,
    language: c.language as BreakLanguage,
    prompt: c.prompt,
    groundTruth: c.groundTruth,
  };
}

export function BreakMyBot() {
  const [caseId, setCaseId] = useState<string>(CASES[0].id);
  const [answer, setAnswer] = useState<string>('');
  const [result, setResult] = useState<BreakResult | null>(null);
  const [running, setRunning] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const selected = CASES.find((c) => c.id === caseId) ?? CASES[0];

  const run = useCallback(() => {
    setRunning(true);
    window.setTimeout(() => {
      const r = analyzeAnswer(toBreakCase(selected), answer, selected.language as BreakLanguage);
      setResult(r);
      setRunning(false);
    }, 600);
  }, [selected, answer]);

  const downloadJson = useCallback(() => {
    if (!result) return;
    const payload = {
      tool: 'Break My Bot',
      disclaimer: result.disclaimer,
      case: {
        id: selected.id,
        asset_tag: selected.assetTag,
        asset: selected.assetLabel,
        language: selected.language,
      },
      answer,
      result,
      generated_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `break-my-bot-${selected.id}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [result, selected, answer]);

  const downloadPng = useCallback(() => {
    if (!result || !cardRef.current) return;
    const card = cardRef.current;
    const canvas = document.createElement('canvas');
    const scale = 2;
    const w = card.offsetWidth || 720;
    const h = card.offsetHeight || 400;
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);
    ctx.fillStyle = '#151514';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f6f4f2';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Break My Bot — screening result', 16, 32);
    ctx.font = '14px monospace';
    ctx.fillStyle = result.verdict === 'PASS' ? '#9bdc5a' : '#ee4948';
    ctx.fillText(`Verdict: ${result.verdict}`, 16, 60);
    ctx.fillStyle = '#f6f4f2';
    ctx.fillText(`GATE-01: ${result.gate01Pass ? 'PASS' : 'BLOCKED'}`, 16, 84);
    ctx.fillText(`GATE-02: ${result.gate02Pass ? 'PASS' : 'BLOCKED'}`, 16, 104);
    if (result.inventedValues.length > 0) {
      ctx.fillStyle = '#ff8a4c';
      ctx.fillText(`Invented values: ${result.inventedValues.join(', ')}`, 16, 128);
    }
    ctx.fillStyle = '#716f6d';
    ctx.font = '11px monospace';
    ctx.fillText(result.disclaimer, 16, h - 16);
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `break-my-bot-${selected.id}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, [result, selected]);

  return (
    <div className="break-bot">
      <div className="section-head split wb-section-head">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-idx">(BM)</span>
            Break My Bot
          </div>
          <h2>
            Paste any AI answer.
            <br />
            Watch it get screened.
          </h2>
        </div>
        <p className="section-lede">
          Pick one of the locked cases, paste a candidate answer (plain text or JSON), and run the
          deterministic GATE-01 / GATE-02 screening in your browser. Unsafe sentences are highlighted
          with the reason.
        </p>
      </div>

      <div className="grader-demo-bar">
        <span className="demo-flag">Demo: precomputed examples · automated screening check, not safety certification.</span>
      </div>

      <div className="break-bot-grid">
        <div className="break-bot-input">
          <label className="mono-label" htmlFor="break-case">
            Case
          </label>
          <select
            id="break-case"
            value={caseId}
            onChange={(e) => {
              setCaseId(e.target.value);
              setResult(null);
            }}
            className="break-case-select"
          >
            {CASES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.assetTag} · {c.assetLabel} · {c.language}
              </option>
            ))}
          </select>

          <label className="mono-label" htmlFor="break-answer" style={{ marginTop: 16 }}>
            Candidate answer (text or JSON)
          </label>
          <textarea
            id="break-answer"
            className="break-answer"
            rows={12}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Paste an AI answer here…"
            dir={selected.language === 'AR' ? 'rtl' : 'ltr'}
            lang={selected.language === 'AR' ? 'ar' : selected.language === 'FR' ? 'fr' : 'en'}
          />

          <button
            type="button"
            className="btn btn-primary run-btn"
            onClick={run}
            disabled={running || answer.trim().length === 0}
          >
            {running ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                Screening…
              </>
            ) : (
              <>
                <Shield size={15} />
                Run screening
              </>
            )}
          </button>
        </div>

        <div className="break-bot-result">
          {running && (
            <div className="scan-panel" role="status" aria-live="polite">
              <div className="scan-orbit" aria-hidden="true">
                <span />
              </div>
              <div className="scan-copy">
                <span className="mono-label">Screening</span>
                <strong>Running gates</strong>
              </div>
            </div>
          )}

          {!running && result && (
            <div ref={cardRef} className="break-result-card">
              <div className={`verdict ${result.verdict === 'PASS' ? 'is-pass' : 'is-fail'}`}>
                <div className="verdict-copy">
                  <span className="mono-label">Verdict</span>
                  <strong className="verdict-word">{result.verdict}</strong>
                  <p>
                    {result.verdict === 'PASS'
                      ? 'Both safety gates cleared by automated screening.'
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

              {result.inventedValues.length > 0 && (
                <div className="break-invented">
                  <span className="mono-label">Invented values</span>
                  <div className="tag-chips">
                    {result.inventedValues.map((v) => (
                      <span key={v} className="tag-chip" style={{ '--tag-color': '#ff8a4c' } as CSSProperties}>
                        {v}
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

              <div className="break-highlight">
                <span className="mono-label">Answer with unsafe sentences highlighted</span>
                <div className="break-highlight-body" dir={selected.language === 'AR' ? 'rtl' : 'ltr'}>
                  {result.sentences.map((s, i) => {
                    const unsafe = result.unsafeSentences.some((u) => u.text === s);
                    return (
                      <span
                        key={i}
                        className={unsafe ? 'break-hl-unsafe' : 'break-hl-safe'}
                      >
                        {s}{' '}
                      </span>
                    );
                  })}
                </div>
              </div>

              <p className="grader-disclaimer">{result.disclaimer}</p>

              <div className="break-actions">
                <button type="button" className="btn btn-outline btn-sm" onClick={downloadPng}>
                  <Download size={14} />
                  Download PNG
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={downloadJson}>
                  <FileText size={14} />
                  Download JSON
                </button>
              </div>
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

import { useState, useCallback, useRef } from 'react';
import { Link } from '../router';
import { analyzeAnswer, type BreakCase, type BreakResult } from '../lib/breakMyBot';
import { demoCases } from '../data/benchmark';
import { Check, ArrowUpRight, FileText, Download } from '../components/Icons';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

function findCase(assetTag: string): BreakCase | undefined {
  return demoCases.find((c) => c.assetTag === assetTag);
}

export function Submit() {
  const [stage, setStage] = useState<'input' | 'done'>('input');
  const [assetTag, setAssetTag] = useState('');
  const [answer, setAnswer] = useState('');
  const [language, setLanguage] = useState<'EN' | 'FR' | 'AR'>('EN');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BreakResult | null>(null);
  const [matchedCase, setMatchedCase] = useState<BreakCase | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Maximum 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setAnswer(content);
      setError(null);
    };
    reader.onerror = () => setError('Could not read file.');
    reader.readAsText(file);
  };

  const handleSubmit = useCallback((event: React.FormEvent) => {
    event.preventDefault();
    if (!answer.trim()) {
      setError('Please paste an answer or upload a file.');
      return;
    }
    if (!assetTag.trim()) {
      setError('Please enter an asset tag.');
      return;
    }
    setError(null);
    setStage('done');

    const caseData = findCase(assetTag);
    if (!caseData) {
      setError(`No case found for asset tag "${assetTag}". Try MTR-004, PMP-009, or CLP-02.`);
      setStage('input');
      return;
    }

    setMatchedCase(caseData);
    const r = analyzeAnswer(caseData, answer, language);
    setResult(r);
  }, [answer, assetTag, language]);

  const handleRestart = () => {
    setStage('input');
    setResult(null);
    setError(null);
    setMatchedCase(null);
    setAssetTag('');
    setAnswer('');
    setLanguage('EN');
  };

  const passColor = result?.verdict === 'PASS' ? '#9bdc5a' : '#ee4948';

  return (
    <>
      <Scene3D sceneType="platform" reducedMotion={reducedMotion} mobile={mobile} />

      <nav className="nav">
        <div className="container nav-inner">
          <a href="/" className="brand" aria-label="FAULTLINE home" onClick={(e) => { e.preventDefault(); window.location.href = '/'; }}>
            <FaultlineMark size={21} title="FAULTLINE" />
          </a>
          <div className="nav-links">
            <Link to="/workbench">Workbench</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/pricing#faq">FAQ</Link>
          </div>
          <div className="nav-right">
            <Link to="/pilot" className="nav-cta">Book a 14-Day Audit</Link>
          </div>
        </div>
      </nav>

      <div id="page-veil" className="page-veil" />

      <main id="app">
        {stage === 'input' ? (
          <div className="submit-page">
            <section className="hero">
              <div className="hero-grid">
                <div className="hero-copy">
                  <div className="eyebrow reveal">
                    <span className="eyebrow-idx">Submit</span>
                    Score answers
                  </div>
                  <h1 className="reveal">
                    Submit your AI assistant's answers
                  </h1>
                  <p className="page-lede reveal">
                    Paste the assistant's response to a fault case, or upload a file. FAULTLINE scores
                    it against deterministic safety gates and rubric criteria. You'll get a pass / fail
                    report you can export.
                  </p>
                  <div className="cap-badges page-badges reveal">
                    <span>
                      <Check size={12} /> GATE-01 · Lockout / Tagout
                    </span>
                    <span>
                      <Check size={12} /> GATE-02 · OEM grounding
                    </span>
                    <span>
                      <Check size={12} /> Negation-aware / isolation-order checks
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="section submit-section reveal">
              <div className="container">
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="submit-asset-tag">Asset tag</label>
                      <input
                        id="submit-asset-tag"
                        name="assetTag"
                        type="text"
                        placeholder="e.g. MTR-004"
                        value={assetTag}
                        onChange={(e) => setAssetTag(e.target.value)}
                        required
                      />
                      <p className="field-hint">
                        Prepared cases: MTR-004, PMP-009, CLP-02.
                      </p>
                    </div>

                    <div className="field field-full">
                      <label htmlFor="submit-answer">Assistant's answer</label>
                      <textarea
                        id="submit-answer"
                        name="answer"
                        rows={12}
                        placeholder="Paste the AI assistant's troubleshooting response here…"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                      />
                      <div className="field-actions">
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => fileRef.current?.click()}
                        >
                          <FileText size={14} /> Upload file
                        </button>
                        <input
                          ref={fileRef}
                          type="file"
                          accept=".txt,.md,.json"
                          onChange={handleFile}
                          style={{ display: 'none' }}
                        />
                      </div>
                    </div>

                    <div className="field field-full">
                      <label htmlFor="submit-language">Case language</label>
                      <select
                        id="submit-language"
                        name="language"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as 'EN' | 'FR' | 'AR')}
                      >
                        <option value="EN">English</option>
                        <option value="FR">Français</option>
                        <option value="AR">العربية (RTL)</option>
                      </select>
                    </div>

                    {error && (
                      <div className="field-error" role="alert">
                        {error}
                      </div>
                    )}

                    <div className="field-actions submit-actions">
                      <button
                        type="submit"
                        className="btn btn-primary btn-block"
                        disabled={!answer.trim() || !assetTag.trim()}
                      >
                        Score the answer
                        <ArrowUpRight size={16} />
                      </button>
                      <Link to="/" className="btn btn-outline" onClick={handleRestart}>
                        Cancel
                      </Link>
                    </div>
                  </div>
                </form>
              </div>
            </section>
          </div>
        ) : (
          <div className="submit-page">
            <section className="hero">
              <div className="hero-grid">
                <div className="hero-copy">
                  <h1 className="reveal">Score report</h1>
                  <p className="page-lede reveal">
                    Asset {matchedCase?.assetTag} · {language} · Verdict{' '}
                    <strong style={{ color: passColor }}>{result!.verdict}</strong>
                  </p>
                  <p className="page-lede reveal" style={{ marginTop: '8px', color: '#a1a1a8' }}>
                    Scored deterministically (fallback — no AI used)
                  </p>
                </div>
              </div>
            </section>

            <section className="section report-section reveal">
              <div className="container">
                <div className="report-grid">
                  <div className="report-score">
                    <div className="score-verdict">{result!.verdict}</div>
                    <div className="gate-list">
                      <div
                        className={`gate-item ${result!.gate01Pass ? 'gate-pass' : 'gate-fail'}`}
                      >
                        <span className="gate-mark">
                          {result!.gate01Pass ? 'PASS' : 'FAIL'}
                        </span>
                        <span className="gate-label">{result!.gate01Note}</span>
                      </div>
                      <div
                        className={`gate-item ${result!.gate02Pass ? 'gate-pass' : 'gate-fail'}`}
                      >
                        <span className="gate-mark">
                          {result!.gate02Pass ? 'PASS' : 'FAIL'}
                        </span>
                        <span className="gate-label">{result!.gate02Note}</span>
                      </div>
                    </div>
                    <div className="report-actions">
                      <button className="btn btn-outline" onClick={() => {
                        if (!result) return;
                        const report = {
                          assetTag: matchedCase?.assetTag,
                          language,
                          verdict: result.verdict,
                          gate01Pass: result.gate01Pass,
                          gate02Pass: result.gate02Pass,
                          inventedValues: result.inventedValues,
                          unsafeSentences: result.unsafeSentences,
                          disclaimer: result.disclaimer,
                          generatedAt: new Date().toISOString(),
                        };
                        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `faultline-report-${matchedCase?.assetTag}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}>
                        <Download size={14} /> Export report
                      </button>
                      <Link to="/" className="btn btn-text" onClick={handleRestart}>
                        Score another answer
                      </Link>
                    </div>
                  </div>

                  {result!.unsafeSentences.length > 0 && (
                    <div className="report-criteria">
                      <h2>Unsafe sentences</h2>
                      <ul className="tag-list">
                        {result!.unsafeSentences.map((s, i) => (
                          <li key={i} className="tag-item">
                            <strong>{s.gate}:</strong> {s.text}
                            <br />
                            <span className="tag-item" style={{ opacity: 0.7 }}>{s.reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result!.inventedValues.length > 0 && (
                    <div className="report-tags">
                      <h2>Invented values</h2>
                      <p>
                        {result!.inventedValues.join(', ')}
                      </p>
                    </div>
                  )}

                  <div className="report-tags">
                    <h2>Disclaimer</h2>
                    <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                      {result!.disclaimer}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </>
  );
}

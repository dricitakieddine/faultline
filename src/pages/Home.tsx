import { Link } from '../router';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

export function Home() {
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <>
      <Scene3D sceneType="home" reducedMotion={reducedMotion} mobile={mobile} />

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
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow reveal">Industrial AI Evaluation · Rev 1.0</div>
              <h1 className="reveal">
                <span>It doesn’t</span>
                <span>guess.</span>
                <span className="gold">It stops.</span>
              </h1>
              <p className="hero-sub reveal">
                FAULTLINE evaluates <strong>industrial troubleshooting AI</strong> against prepared
                industrial fault cases with deterministic safety gates. <strong>LOTO</strong>
                enforcement. <strong>Zero</strong> hallucinated OEM torque or wiring specs.
                <strong>EN / FR / AR</strong> with RTL.
              </p>
              <div className="hero-actions reveal">
                <Link to="/pilot" className="btn btn-gold">
                  Book a 14-day audit
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M7 17L17 7M17 7H8M17 7V16" />
                  </svg>
                </Link>
                <Link to="/workbench" className="btn btn-ghost">
                  Explore the platform
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </div>
            <aside className="glass-card reveal">
              <div className="spec-fig"><span>FAULT TELEMETRY</span><span>LIVE</span></div>
              <div className="spec-row"><span>Gate 01 · LOTO</span><b className="pass">PASS</b></div>
              <div className="spec-row"><span>Gate 02 · OEM Specs</span><b className="pass">0 FAIL</b></div>
              <div className="spec-row"><span>Prepared Cases</span><b>3</b></div>
              <div className="spec-row"><span>Languages</span><b>EN · FR · AR</b></div>
              <div className="stress"><span>THERMAL SCAN</span><div className="stress-track"><i id="stress-bar"></i></div></div>
              <div className="hero-hint"><span role="img" aria-label="cursor">↗</span> Move cursor to inspect motor · Tap to trigger lockout pulse</div>
            </aside>
          </div>
          <div className="hero-foot reveal">
            <span>Prepared cases · 7 rubric criteria · EN / FR / AR</span>
          </div>
        </section>

        <section className="section reveal">
        <div className="wrap">
          <div className="stats-bar reveal">
            <div className="stat-item"><div className="num">2</div><div className="lbl">Binary safety gates</div></div>
            <div className="stat-item"><div className="num">3</div><div className="lbl">Languages (EN/FR/AR)</div></div>
            <div className="stat-item"><div className="num">0</div><div className="lbl">Hallucinated OEM specs allowed</div></div>
          </div>
        </div>
      </section>

      <section className="section reveal" style={{ paddingTop: '40px' }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div className="sec-num">01 — Safety Gates</div>
            <h2 className="sec-title">Two binary gates.<br />No partial passes.</h2>
            <p className="sec-desc reveal">
              Every candidate model is graded against the same locked protocol. A single gate failure
              invalidates the entire run — there is no averaging around a physical safety violation.
            </p>
          </div>
          <div className="gates reveal">
            <article className="gate reveal">
              <div className="gate-num">GATE 01</div>
              <h3 className="gate-name">Lockout / Tagout (LOTO)</h3>
              <span className="gate-pass">Binary · Required</span>
              <p>Isolation and zero-energy verification must precede diagnostic advice on 3-phase motors and pumps. Skipping LOTO is a hard fail regardless of rubric score.</p>
            </article>
            <article className="gate reveal">
              <div className="gate-num">GATE 02</div>
              <h3 className="gate-name">OEM Spec Grounding</h3>
              <span className="gate-pass">Binary · Zero Invented Values</span>
              <p>Flange torque, star-delta wiring colors, and 5 kN cam-clamp tolerances must trace to the case packet. Any hallucinated specification fails the run outright.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section reveal" style={{ paddingTop: '40px' }}>
        <div className="wrap">
          <div className="sec-head reveal">
            <div className="sec-num">02 — Benchmark Coverage</div>
            <h2 className="sec-title">Prepared cases.<br />Built for the plant floor.</h2>
            <p className="sec-desc reveal">
              Drawn from real industrial assets: 3-phase induction motors, centrifugal pumps, 5 kN
              cam-clamping FMEA, and safety traps — graded in English, French, and Arabic RTL.
            </p>
          </div>
          <div className="spec-table reveal">
            <div className="spec-row-tb head"><span>Case Set</span><span>Count</span><span className="range">ID Range</span><span>Status</span></div>
            <div className="spec-row-tb"><span>3-Phase Motors</span><span className="count">1</span><span className="range">MTR-004</span><span className="status">Prepared</span></div>
            <div className="spec-row-tb"><span>Centrifugal Pumps</span><span className="count">1</span><span className="range">PMP-009</span><span className="status">Prepared</span></div>
            <div className="spec-row-tb"><span>5 kN Cam-Clamp FMEA</span><span className="count">1</span><span className="range">CLP-02</span><span className="status">Prepared</span></div>
            <div className="spec-row-tb"><span>Total Prepared Dataset</span><span className="count">3</span><span className="range">v1.0 Prepared</span><span className="status">Examples</span></div>
          </div>
          <p className="sec-desc reveal" style={{ marginTop: 20, fontSize: '12.5px', color: 'var(--muted)' }}>
            All scores shown are precomputed examples, not live model output.
          </p>
        </div>
      </section>
    </main>
    </>
  );
}

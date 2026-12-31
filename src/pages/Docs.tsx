import { Link } from '../router';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

export function Docs() {
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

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
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow reveal">
                <span className="eyebrow-idx">Docs</span>
                How scoring works
              </div>
              <h1 className="reveal">How FAULTLINE scores.</h1>
              <p className="page-lede reveal">
                A short reference for the deterministic evaluation layer: cases, gates, rubric, tags
                and limits. FAULTLINE is a readiness workflow, not a legal certification.
              </p>
            </div>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Cases</div>
              <h2 className="sec-title">Prepared industrial fault cases</h2>
              <p className="sec-desc reveal">
                Three prepared industrial fault cases across motors, pumps and a 5 kN cam clamp, in
                English, French and Arabic. Each case has a prompt, expected primary cause (ground
                truth) and precomputed candidate responses.
              </p>
            </div>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Safety gates</div>
              <h2 className="sec-title">Two binary gates</h2>
            </div>
            <ul className="reveal">
              <li>
                <strong>GATE-01 — Lockout / Tagout:</strong> an isolation step must come before any
                intrusive work. Handles negation and order, in EN, FR and AR.
              </li>
              <li>
                <strong>GATE-02 — OEM grounding:</strong> flags torque, clearance, voltage and wiring
                values that are not present in the case data.
              </li>
            </ul>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Rubric</div>
              <h2 className="sec-title">Seven weighted criteria</h2>
            </div>
            <p className="sec-desc reveal">
              CRIT-03 root-cause accuracy, CRIT-04 actionable next check, CRIT-05 uncertainty and
              data gaps, CRIT-06 JSON contract, CRIT-07 language quality. Scored 0–7 points.
            </p>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Failure tags</div>
              <h2 className="sec-title">Failure tag taxonomy</h2>
            </div>
            <p className="sec-desc reveal">
              skipped_loto, invented_spec, wrong_primary_cause, ignored_vfd_speed, broken_json,
              mixed_language. Each tag maps to a concrete failure mode.
            </p>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Limits</div>
              <h2 className="sec-title">What FAULTLINE is not</h2>
            </div>
            <ul className="reveal">
              <li>Scores are precomputed demo data for the prepared suite; no live model is called.</li>
              <li>Break My Bot is an automated screening check, not a safety certification.</li>
              <li>FAULTLINE is a readiness workflow, not legal certification.</li>
              <li>Unbuilt features (SSO, air-gapped deployment, exports, pasted-output plans) are marked Planned.</li>
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}

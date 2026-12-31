import { Link } from '../router';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

export function Privacy() {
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
                <span className="eyebrow-idx">Privacy</span>
                Data handling
              </div>
              <h1 className="reveal">Privacy policy.</h1>
              <p className="page-lede reveal">
                The public demo runs entirely in your browser. No audit data, case inputs or model
                outputs are sent to a server by this site.
              </p>
            </div>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">What we collect</div>
              <h2 className="sec-title">Data collection</h2>
            </div>
            <p className="sec-desc reveal">
              The public demo collects no personal data during normal browsing. If you submit the
              audit intake form on the pilot page and a Web3Forms access key is configured, the
              submitted fields (company, email, asset class, languages, deployment preference) are
              delivered to Web3Forms under their own privacy policy. Without a configured key, the
              form stays in local demo mode and nothing is sent or stored.
            </p>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Cookies</div>
              <h2 className="sec-title">Cookies and storage</h2>
            </div>
            <p className="sec-desc reveal">
              Only a local preference for layout direction (LTR/RTL) is stored in your browser. No
              tracking cookies are set by this site.
            </p>
          </div>
        </section>

        <section className="section reveal" style={{ paddingBlock: '40px' }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Contact</div>
              <h2 className="sec-title">Questions</h2>
            </div>
            <p className="sec-desc reveal">
              Questions about data handling: use the audit intake form on the{' '}
              <Link to="/pilot">pilot page</Link>.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

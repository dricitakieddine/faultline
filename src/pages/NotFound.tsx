import { Link } from '../router';
import { ArrowRight } from '../components/Icons';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

export function NotFound() {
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
                <span className="eyebrow-idx">(404)</span>
                Route not found
              </div>
              <h1 className="reveal">That line is not on the schematic.</h1>
              <p className="page-lede reveal">
                The page you asked for does not exist. Open the workbench or return to the home
                page.
              </p>
              <div className="hero-actions reveal">
                <Link to="/workbench" className="btn btn-gold">
                  Open the workbench
                  <ArrowRight size={14} />
                </Link>
                <Link to="/" className="btn btn-ghost">
                  Back to home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

import { Link } from '../router';
import { Pricing, Faq } from '../components/Pricing';
import { FinalCta } from '../components/FinalCta';
import { FaultlineMark } from '../components/Logo';


export function PricingPage() {

  return (
    <>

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
        <div className="pricing-top">
          <Pricing />
          <Faq />
          <FinalCta />
        </div>
      </main>
    </>
  );
}

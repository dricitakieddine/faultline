import { Link } from '../router';
import { FaultlineMark } from './Logo';

export function SiteHeader() {
  return (
    <nav className="nav hm-nav" aria-label="Main navigation">
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label="FAULTLINE home">
          <FaultlineMark size={21} title="FAULTLINE" />
        </Link>
        <div className="nav-links">
          <Link to="/workbench">Workbench</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/docs">Docs</Link>
        </div>
        <div className="nav-right">
          <Link to="/pilot" className="nav-cta">Book a 14-Day Audit</Link>
        </div>
      </div>
    </nav>
  );
}

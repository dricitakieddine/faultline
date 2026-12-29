import { Link } from '../router';
import { FaultlineMark } from '../components/Logo';

const navLinks = [
  { label: 'Workbench', to: '/workbench' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'FAQ', to: '/pricing#faq' },
];

const testedItems = ['Motors', 'Pumps', 'Clamps', 'English', 'French', 'Arabic'];

export function Home() {
  return (
    <>
      <nav className="fl-nav">
        <div className="fl-nav-inner container">
          <div className="fl-nav-logo">
            <Link to="/" className="fl-brand" aria-label="FAULTLINE home">
              <FaultlineMark size={28} title="FAULTLINE" />
              <span className="fl-wordmark">FAULTLINE</span>
            </Link>
          </div>
          <div className="fl-nav-links">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className="fl-nav-link">
                {link.label}
              </Link>
            ))}
          </div>
          <Link to="/pilot" className="fl-nav-cta">
            Request an audit
          </Link>
        </div>
      </nav>

      <section className="fl-hero">
        <div className="container fl-hero-inner">
          <div className="fl-hero-copy">
            <h1 className="fl-hero-title">
              <span className="fl-line fl-line-1">Deterministic safety evals</span>
              <span className="fl-line fl-line-2">for industrial AI</span>
              <span className="fl-line fl-line-3">before it reaches the plant floor.</span>
            </h1>
            <p className="fl-hero-sub">
              We score your troubleshooting assistant against 50 locked fault
              cases, two binary safety gates, and three languages. No invented
              specs. No black-box judgment.
            </p>
            <button className="fl-hero-btn" onClick={() => window.location.href = '/pilot'}>
              Request an audit
            </button>
          </div>
          <div className="fl-hero-visual">
            <svg
              viewBox="0 0 400 400"
              className="fl-visual-svg"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <radialGradient id="fl-gold-glow" cx="50%" cy="15%" r="70%">
                  <stop offset="0%" stopColor="#C9A06A" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#C9A06A" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="200" cy="200" r="165" fill="#0a0a0c" stroke="#26262B" strokeWidth="1" />
              <circle cx="200" cy="75" r="165" fill="url(#fl-gold-glow)" />
              <path d="M 50 180 Q 200 55 350 180" stroke="#FFFFFF" strokeWidth="1" fill="none" />
              <path d="M 40 220 Q 200 110 360 220" stroke="#FFFFFF" strokeWidth="1" fill="none" />
              <path d="M 60 260 Q 200 160 340 260" stroke="#FFFFFF" strokeWidth="1" fill="none" />
              <g className="fl-pill-group">
                <rect x="60" y="170" width="80" height="14" rx="7" fill="#040406" stroke="#C9A06A" strokeWidth="1" />
                <rect x="140" y="210" width="90" height="14" rx="7" fill="#040406" stroke="#C9A06A" strokeWidth="1" />
                <rect x="240" y="250" width="70" height="14" rx="7" fill="#040406" stroke="#C9A06A" strokeWidth="1" />
                <rect x="260" y="130" width="70" height="14" rx="7" fill="#040406" stroke="#C9A06A" strokeWidth="1" />
              </g>
            </svg>
          </div>
        </div>
      </section>

      <div className="fl-divider" />

      <section className="fl-tested">
        <div className="container">
          <p className="fl-tested-label">Things we test</p>
          <div className="fl-tested-items">
            {testedItems.map((item) => (
              <span key={item} className="fl-tested-item">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

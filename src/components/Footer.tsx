import { Link } from '../router';
import { Brand } from './Brand';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <p>
              The evaluation layer for industrial AI. Safe answers, grounded specs and measurable
              reliability.
            </p>
            <div className="cap-badges">
              <span>EU AI Act–aligned workflow</span>
              <span>On-prem ready</span>
              <span>FMEA / FAULTMAP taxonomy</span>
            </div>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <span className="footer-head">Product</span>
              <Link to="/workbench">Workbench</Link>
              <Link to="/workbench?tab=grader">Live grader</Link>
              <Link to="/workbench?tab=gates">Safety gates &amp; rubrics</Link>
              <Link to="/workbench?tab=coverage">Coverage &amp; EU AI Act</Link>
            </div>
            <div className="footer-col">
              <span className="footer-head">Company</span>
              <Link to="/pricing">Pricing</Link>
              <Link to="/pricing#faq">FAQ</Link>
              <Link to="/docs">Docs</Link>
              <Link to="/privacy">Privacy</Link>
              <Link to="/pilot">Book a 14-day audit</Link>
            </div>
            <div className="footer-col">
              <span className="footer-head">Suite status</span>
              <span className="footer-status">
                <i />
                v1.0-frozen
              </span>
              <span>50 / 50 cases locked</span>
              <span>24 EN · 14 FR · 12 AR</span>
              <span>Rubric v1.0 · 7 criteria</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 FAULTLINE. Concept product for industrial AI evaluation.</span>
          <span>Demo scores are precomputed sample data. Built with React + Anime.js.</span>
        </div>
      </div>
    </footer>
  );
}

import { Link } from '../router';
import { FaultlineMark } from './Logo';
import { isSupabaseConfigured } from '../lib/supabase-env';

export function Footer() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <footer>
      <div className="foot-wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <a href="/" className="brand" aria-label="FAULTLINE home" onClick={(e) => { e.preventDefault(); window.location.href = '/'; }}>
              <FaultlineMark size={24} title="FAULTLINE" />
            </a>
            <p>
              Interactive examples of deterministic safety gates for industrial troubleshooting AI.
              Demo scores are precomputed; this is testing, not safety certification.
            </p>
          </div>
          <div className="foot-col">
            <h4>Product</h4>
            <ul>
              <li><Link to="/workbench">Workbench</Link></li>
              <li><Link to="/pricing">Pricing</Link></li>
              {supabaseReady && <li><Link to="/submit">Submit answers</Link></li>}
              <li><Link to="/pilot">Book a 14-day audit</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>Benchmark</h4>
            <ul>
              <li><Link to="/workbench">3-Phase Motors</Link></li>
              <li><Link to="/workbench">Centrifugal Pumps</Link></li>
              <li><Link to="/workbench">5 kN Cam-Clamp FMEA</Link></li>
              <li><Link to="/workbench">Safety Traps</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>Languages</h4>
            <ul>
              <li>English (EN)</li>
              <li>French (FR)</li>
              <li>Arabic (AR · RTL)</li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 FAULTLINE. Concept product for industrial AI evaluation.</span>
          <span>Demo scores are precomputed sample data. Built with React + Anime.js.</span>
        </div>
      </div>
    </footer>
  );
}

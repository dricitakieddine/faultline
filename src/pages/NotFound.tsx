import { Link } from '../router';
import { ArrowRight } from '../components/Icons';
import { SiteHeader } from '../components/SiteHeader';
import './home.css';

export function NotFound() {
  return (
    <div className="hm hm-not-found">
      <SiteHeader />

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
    </div>
  );
}

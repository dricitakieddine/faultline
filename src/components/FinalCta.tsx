import { Link } from '../router';
import { ArrowUpRight } from './Icons';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function FinalCta() {
  const revealRef = useScrollReveal<HTMLDivElement>();

  return (
    <section className="final-wrap">
      <div className="container" ref={revealRef}>
        <div className="cta-panel">
          <div
            className="cta-grid-bg"
            aria-hidden="true"
            data-scrub="rise"
            data-scrub-amp="64"
          />

          <div className="cta-copy">
            <div className="eyebrow ink">
              <span className="eyebrow-idx">(04)</span>
              Start here
            </div>
            <h2 data-reveal>Ship AI that knows when to stop.</h2>
            <p data-reveal>
              Score your copilot on the prepared benchmark, or book a 14-day safety audit and get a
              custom failure dataset built from your own assets.
            </p>
            <div className="cta-actions" data-reveal>
              <Link to="/pilot" className="btn btn-dark">
                Book a 14-day audit
                <ArrowUpRight size={16} />
              </Link>
              <Link to="/workbench" className="btn btn-outline-ink">
                Open the workbench
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
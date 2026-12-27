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
              Score your copilot on the 50-case benchmark, or book a 14-day safety audit and get a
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
            <div className="cta-meta" data-reveal>
              50 CASES · 7 CRITERIA · EN / FR / AR · ZERO INVENTED SPECS
            </div>
          </div>

          <div className="cta-dial" aria-hidden="true" data-reveal>
            <svg viewBox="0 0 380 380">
              <defs>
                <path
                  id="ctaCircle"
                  d="M 190 190 m -150 0 a 150 150 0 1 1 300 0 a 150 150 0 1 1 -300 0"
                />
              </defs>
              <circle cx="190" cy="190" r="178" fill="none" stroke="#151514" strokeOpacity="0.28" />
              <circle
                cx="190"
                cy="190"
                r="169"
                fill="none"
                stroke="#151514"
                strokeOpacity="0.6"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="0.5 10"
              />
              <g className="cta-ring">
                <text className="cta-ring-text">
                  <textPath href="#ctaCircle" startOffset="0">
                    EVALUATE · GROUND · VALIDATE · REPEAT · EVALUATE · GROUND · VALIDATE · REPEAT ·
                  </textPath>
                </text>
              </g>
              <circle cx="190" cy="190" r="112" fill="none" stroke="#151514" strokeOpacity="0.26" />
              <text x="190" y="194" textAnchor="middle" className="cta-zero">
                0
              </text>
              <text x="190" y="221" textAnchor="middle" className="cta-zero-label">
                INVENTED SPECS
              </text>
              <text x="190" y="237" textAnchor="middle" className="cta-zero-label">
                TOLERATED
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

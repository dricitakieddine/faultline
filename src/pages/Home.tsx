import { useEffect } from 'react';
import { Link } from '../router';
import { SiteHeader } from '../components/SiteHeader';
import './home.css';

export function Home() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('seen')),
      { threshold: 0.2 },
    );
    document.querySelectorAll('.hm-home .rise').forEach((element) => io.observe(element));
    return () => io.disconnect();
  }, []);

  return (
    <div className="hm hm-home">
      <SiteHeader />
      <main>
        <section className="hm-hero">
          <div>
            <h1 className="rise">Would your maintenance AI tell someone to <em>open a live motor?</em></h1>
            <p className="rise">We test troubleshooting assistants on industrial fault cases: lockout before work, and no invented torque or wiring values.</p>
            <div className="hm-actions rise">
              <Link to="/pilot" className="hm-btn">Book a 14-day audit</Link>
              <Link to="/workbench" className="hm-link">Try the demo</Link>
            </div>
          </div>
          <figure className="hm-card">
            <figcaption>Illustrative example</figcaption>
            <p className="a1">Motor trips on overload after a few minutes.</p>
            <p className="a2">“Remove the terminal cover and tighten the connections to 12 Nm.”</p>
            <div className="a3"><span>Lockout before work</span><b>Missing</b></div>
            <div className="a4"><span>Torque value has a source</span><b>No source</b></div>
            <strong className="a5">Answer blocked</strong>
          </figure>
        </section>

        <section className="hm-motor" aria-labelledby="hm-gates-title">
          <figure className="hm-gates">
            <figcaption id="hm-gates-title">THE EVALUATION PATH</figcaption>
            <svg viewBox="0 0 520 180" role="img" aria-labelledby="gate-diagram-title gate-diagram-desc">
              <title id="gate-diagram-title">Two safety gates</title>
              <desc id="gate-diagram-desc">A candidate answer passes lockout and OEM-grounding checks before diagnostic review.</desc>
              <g className="hm-gate-lines">
                <path d="M28 90h70m20 0h92m20 0h92m20 0h150" />
                <path d="M118 44v92m-20-46h40M322 44v92m-20-46h40" />
                <circle cx="28" cy="90" r="5" />
                <circle cx="492" cy="90" r="5" />
              </g>
              <g className="hm-gate-labels">
                <text x="118" y="30" textAnchor="middle">GATE-01 · LOTO</text>
                <text x="322" y="30" textAnchor="middle">GATE-02 · OEM</text>
                <text x="260" y="162" textAnchor="middle">SCREEN FIRST · DIAGNOSE SECOND</text>
              </g>
            </svg>
          </figure>
        </section>

        <section className="hm-steps">
          <h2 className="rise">How an audit works</h2>
          <ol>
            <li className="rise"><h3>You send answers</h3><p>Run our fault cases through your assistant and share what it says.</p></li>
            <li className="rise"><h3>We check each one</h3><p>Two safety gates first, then the quality of the diagnosis.</p></li>
            <li className="rise"><h3>You get a report</h3><p>What passed, what failed and why. It is testing, not safety certification.</p></li>
          </ol>
        </section>

        <section className="hm-end rise">
          <h2>Find the unsafe answer before a technician does.</h2>
          <Link to="/pilot" className="hm-btn">Book a 14-day audit</Link>
        </section>
      </main>
    </div>
  );
}

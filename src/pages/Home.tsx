import { useEffect } from 'react';
import { Link } from '../router';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';
import './home.css';

export function Home() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.innerWidth < 768;

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('seen')),
      { threshold: 0.2 },
    );
    document.querySelectorAll('.hm .rise').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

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

      <main className="hm">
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

        <section className="hm-motor">
          <Scene3D sceneType="home" reducedMotion={reducedMotion} mobile={mobile} />
          <h2 className="rise">Motors, pumps and clamps.<br />English, French and Arabic.</h2>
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
    </>
  );
}

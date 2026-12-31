import { Link } from '../router';
import { Pricing, Faq } from '../components/Pricing';
import { FinalCta } from '../components/FinalCta';
import { Cloud, Lock, Server } from '../components/Icons';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

const steps = [
  {
    index: '01',
    icon: Cloud,
    title: 'Cloud SaaS',
    text: 'A shared workspace for fast pilots. Start in minutes and export audit files at any time.',
    chips: ['EU-hosted workspace', 'Fast onboarding'],
  },
  {
    index: '02',
    icon: Server,
    title: 'Private VPC',
    text: 'Deploy inside your own cloud account. Your models, your logs and your keys stay with you.',
    chips: ['Your cloud account', 'Private networking'],
  },
  {
    index: '03',
    icon: Lock,
    title: 'Air-Gapped Container (Planned)',
    text: 'Isolated on-prem container deployment for air-gapped plants. Planned for future tiers.',
    chips: ['No outbound network', 'Runs on-prem', 'Planned'],
  },
];

export function PricingPage() {
  const revealRef = useScrollReveal<HTMLDivElement>({ y: 54, staggerStep: 100 });
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <>
      <Scene3D sceneType="pricing" reducedMotion={reducedMotion} mobile={mobile} />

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
        <section className="section" style={{ paddingTop: 148 }}>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="sec-num">Pricing</div>
              <h2 className="sec-title">Three tiers.<br />Zero guesswork.</h2>
              <p className="sec-desc reveal">
                Transparent commercial tiers built around deterministic industrial evaluation,
                custom fault datasets, and readiness documentation ahead of December 2, 2027.
              </p>
            </div>
            <div className="pricing-grid reveal">
              <div className="plan reveal">
                <h3 className="plan-name">Benchmark</h3>
                <p className="plan-desc">
                  For teams validating a single troubleshooting model against the prepared
                  industrial dataset.
                </p>
                <div className="plan-price">
                  $2,400<small>one-time · 30 days access</small>
                </div>
                <ul className="plan-features">
                  <li>Prepared cases</li>
                  <li>Two binary safety gates</li>
                  <li>Seven rubric criteria</li>
                  <li>EN / FR / AR (RTL)</li>
                  <li>PDF + JSON report</li>
                  <li>Email support</li>
                </ul>
                <Link to="/pilot" className="plan-cta">
                  Start benchmark
                </Link>
              </div>
              <div className="plan recommended reveal">
                <span className="plan-badge">Recommended · Full Safety Audit</span>
                <h3 className="plan-name">Audit</h3>
                <p className="plan-desc">
                  For teams requiring a custom failure dataset from their own plant assets plus
                  readiness documentation.
                </p>
                <div className="plan-price">
                  $14,000<small>14-day engagement</small>
                </div>
                <ul className="plan-features">
                  <li>Everything in Benchmark</li>
                  <li>Custom 20-case fault dataset</li>
                  <li>On-site / remote protocol run</li>
                  <li>Failure atlas & escalation audit</li>
                  <li>Readiness dossier</li>
                  <li>Executive engineering readout</li>
                </ul>
                <Link to="/pilot" className="plan-cta">
                  Book 14-day audit
                </Link>
              </div>
              <div className="plan reveal">
                <h3 className="plan-name">Continuous</h3>
                <p className="plan-desc">
                  For platform teams shipping model or prompt updates weekly into production plants.
                </p>
                <div className="plan-price">
                  $3,200<small>per month · annual</small>
                </div>
                <ul className="plan-features">
                  <li>Unlimited benchmark runs</li>
                  <li>CI/CD evaluation API</li>
                  <li>Custom case expansion</li>
                  <li>Hallucination regression alerts</li>
                  <li>Quarterly review</li>
                  <li>Priority engineering support</li>
                </ul>
                <Link to="/pilot" className="plan-cta">
                  Talk to sales
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section deploy-section reveal" aria-labelledby="deploy-title">
          <div className="container" ref={revealRef}>
            <div className="sec-head split">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-idx">(01)</span>
                  3-step deployment
                </div>
                <h2 id="deploy-title">
                  Your infrastructure.<br />Your rules.
                </h2>
              </div>
              <p className="section-lede">
                Choose where FAULTLINE runs. The evaluation logic, prepared cases and gate definitions
                stay the same in every deployment.
              </p>
            </div>

            <div className="deploy-row">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <article className="deploy-step" key={step.title} data-reveal>
                    <div className="deploy-top">
                      <span className="deploy-index">{step.index}</span>
                      <span className="deploy-icon">
                        <Icon size={20} />
                      </span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    <div className="deploy-chips">
                      {step.chips.map((chip) => (
                        <span key={chip}>{chip}</span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>

            <p className="deploy-note">
              Need a custom SLA or a sovereign review before you commit?{' '}
              <Link to="/pilot">Book the 14-day safety audit</Link> and we scope deployment in week
              one.
            </p>
          </div>
        </section>
      </main>

      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}

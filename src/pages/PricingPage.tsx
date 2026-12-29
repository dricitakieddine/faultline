import { Link } from '../router';
import { Pricing, Faq } from '../components/Pricing';
import { FinalCta } from '../components/FinalCta';
import { Check, Cloud, Lock, Server } from '../components/Icons';
import { useScrollReveal } from '../hooks/useScrollReveal';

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

  return (
    <>
      <header className="page-head pricing-hero">
        <div className="page-grid" aria-hidden="true" data-scrub="drift" data-scrub-amp="26" />
        <div className="container">
          <div className="eyebrow">
            <span className="eyebrow-idx">Pricing</span>
            Built for 2027 procurement
          </div>
          <h1>
            Hybrid pricing.
            <br />
            Plant-floor reality.
          </h1>
          <p className="page-lede">
            A flat platform base plus evaluation volume. No per-seat tax on the engineers who
            actually use the suite. Deploy in the cloud, in your VPC or fully air-gapped.
          </p>
          <div className="cap-badges page-badges">
            <span>
              <Check size={12} />
              Flat base + eval volume
            </span>
            <span>
              <Check size={12} />
              EU AI Act–aligned workflow
            </span>
            <span>
              <Check size={12} />
              On-prem ready
            </span>
          </div>
        </div>
      </header>

      <section className="section deploy-section" aria-labelledby="deploy-title">
        <div className="container" ref={revealRef}>
          <div className="section-head split">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-idx">(01)</span>
                3-step deployment
              </div>
              <h2 id="deploy-title">
                Your infrastructure.
                <br />
                Your rules.
              </h2>
            </div>
            <p className="section-lede">
              Choose where FAULTLINE runs. The evaluation logic, locked cases and gate definitions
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

      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}

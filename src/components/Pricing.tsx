import { useState } from 'react';
import { Link } from '../router';
import { ArrowUpRight, Check } from './Icons';

const plans = [
  {
    name: 'Sandbox',
    monthly: 0,
    annual: 0,
    desc: 'For one engineer proving the benchmark on the public suite.',
    model: 'Free forever',
    volume: '50 public eval runs / month',
    cta: 'Open the Live Workbench',
    to: '/workbench',
    featured: false,
    features: [
      '50-case public suite',
      '1 baseline model',
      '7-criteria score card',
      'Failure tags + JSON status',
      'Sample audit report export',
    ],
  },
  {
    name: 'Team',
    monthly: 390,
    annual: 312,
    desc: 'For product teams certifying an AI copilot or maintenance assistant.',
    model: 'Flat base + eval volume',
    volume: 'Includes 500 eval runs / month · extra runs $0.60',
    cta: 'Book a 14-day audit',
    to: '/pilot',
    featured: true,
    features: [
      'Flat base · unlimited seats',
      '3 models side by side',
      'Private suites + custom cases',
      'Failure atlas + prompt delta',
      'FR / AR authoring review',
      'CSV + JSON audit exports',
    ],
  },
  {
    name: 'Industrial / Sovereign',
    monthly: 1490,
    annual: 1192,
    desc: 'For plants and regulated teams that need their own infrastructure and residency.',
    model: 'Flat base + eval volume · custom SLA',
    volume: 'Includes 2,000 eval runs / month · volume quote',
    cta: 'Scope a sovereign pilot',
    to: '/pilot',
    featured: false,
    features: [
      'Cloud SaaS, private VPC or air-gapped container',
      'EU / MENA data residency',
      'Custom asset families + FMEA imports',
      'Evaluator calibration workshop',
      'SSO + audit-log exports',
      'Custom SLA + priority support',
    ],
  },
];

const faqs = [
  {
    q: 'Is FAULTLINE another chatbot?',
    a: 'No. It is an evaluation layer. You bring model outputs; FAULTLINE scores them against locked ground truth and returns a verdict, a rubric score and failure tags.',
  },
  {
    q: 'Where does the ground truth come from?',
    a: 'From FAULTMAP motor cards MTR-001 to MTR-015, pump cards PMP-001 to PMP-015 and FMEA Practical Work 02. Ground truth never contains invented OEM values. Torque, clearance and wiring answers defer to OEM documentation.',
  },
  {
    q: 'Can we test our own models and prompts?',
    a: 'Yes. Pasted JSON responses work in any plan. Team adds up to three models side by side and a before-and-after prompt delta on the cases that failed.',
  },
  {
    q: 'Does the grader fix the model for us?',
    a: 'No. It shows why a response failed and gives you evidence to fix the system prompt. The Prompt Patch v2 demo shows the measured change on the same case subset.',
  },
  {
    q: 'How does data sovereignty work?',
    a: 'Team runs as a cloud workspace or inside your private VPC. Industrial / Sovereign runs on-prem or as an air-gapped container, with EU or MENA data residency. Your data is not sent to a third-party model. The public demo on this site runs entirely in your browser.',
  },
  {
    q: 'How do you test Arabic and right-to-left output?',
    a: '12 of 50 cases are written in industrial Arabic. CRIT-07 checks register, terminology and RTL structure, and CRIT-06 catches untranslated fragments with the mixed_language tag. The workbench shows the Arabic case in RTL, and the AR toggle mirrors the whole interface.',
  },
  {
    q: 'What does an audit export contain?',
    a: 'Every graded run records the case ID, candidate version, gate outcomes, rubric points, failure tags, JSON validity and a timestamp. Team plans export CSV and JSON. Sovereign adds audit-log retention. The sample audit report on the workbench shows the structure.',
  },
  {
    q: 'Why hybrid pricing instead of per-seat pricing?',
    a: 'A flat platform base plus evaluation volume matches how plants buy software: a few engineers build the suite, many technicians benefit from safer answers. Seats are unlimited on Team and Industrial / Sovereign, so adoption is not taxed.',
  },
];

export function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="section pricing-section">
      <div className="container">
        <div className="section-head split pricing-head">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-idx">(02)</span>
              Hybrid pricing
            </div>
            <h2>
              Flat base. Eval volume.
              <br />
              No seat tax.
            </h2>
          </div>
          <div className="pricing-head-right">
            <p className="section-lede">
              Pay for the platform and the evaluations you run, not for every engineer who opens
              the report. Every plan starts with the frozen 50-case suite.
            </p>
            <div className="billing-toggle" role="group" aria-label="Billing period">
              <button
                type="button"
                className={!annual ? 'is-active' : ''}
                aria-pressed={!annual}
                onClick={() => setAnnual(false)}
              >
                Monthly
              </button>
              <button
                type="button"
                className={annual ? 'is-active' : ''}
                aria-pressed={annual}
                onClick={() => setAnnual(true)}
              >
                Annual
                <span>−20%</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pricing-grid">
          {plans.map((plan) => {
            const amount = annual ? plan.annual : plan.monthly;
            return (
              <article key={plan.name} className={`price-card ${plan.featured ? 'is-featured' : ''}`}>
                <div className="price-top">
                  <span className="plan-name">{plan.name}</span>
                  {plan.featured && <span className="plan-badge">Most popular</span>}
                </div>
                <p className="plan-desc">{plan.desc}</p>

                <div className="price-line">
                  {plan.monthly > 0 && <span className="price-from">from</span>}
                  <span className="price-currency">$</span>
                  <span className="price-amount">{amount.toLocaleString('en-US')}</span>
                  <span className="price-per">/mo</span>
                </div>
                <p className="price-note">
                  {plan.monthly === 0
                    ? 'Free forever · no card required'
                    : annual
                      ? 'Per month, billed annually · save 20%'
                      : 'Per month, billed monthly · cancel anytime'}
                </p>
                <div className="price-model">
                  <span>{plan.model}</span>
                  <small>{plan.volume}</small>
                </div>

                <Link
                  to={plan.to}
                  className={`btn btn-block ${plan.featured ? 'btn-dark' : 'btn-outline'}`}
                >
                  {plan.cta}
                  <ArrowUpRight size={15} />
                </Link>

                <div className="price-divider" />
                <ul className="plan-features">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <span className="feature-check">
                        <Check size={12} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <p className="pricing-footnote">
          Prices in USD. Eval volume is counted in graded candidate responses. Need a custom asset
          family, air-gapped container or EU / MENA residency? That is the Industrial / Sovereign
          plan. All plans start with a 14-day safety audit scoped to your assets.
        </p>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="section faq-section">
      <div className="container faq-grid">
        <div className="faq-intro">
          <div className="eyebrow">
            <span className="eyebrow-idx">(03)</span>
            Questions
          </div>
          <h2>
            Questions,
            <br />
            answered.
          </h2>
          <p>
            Data sovereignty, Arabic RTL support, audit exports and how a pilot starts. What the
            suite does, and what it does not do.
          </p>
        </div>

        <div className="faq-list">
          {faqs.map((item, index) => (
            <details key={item.q} className="faq-item">
              <summary>
                <span className="faq-num">0{index + 1}</span>
                <span className="faq-q">{item.q}</span>
                <span className="faq-plus" aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

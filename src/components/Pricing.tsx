import { useLayoutEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { Link } from '../router';
import { ArrowUpRight, Check } from './Icons';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { prefersReducedMotion } from '../lib/motion';

const plans = [
  {
    name: '14-Day Safety Audit',
    desc: 'Fixed-scope engagement: custom failure dataset from your plant assets, deterministic safety-gate suite, and a pass / fail report.',
    model: 'Price on request',
    volume: '',
    cta: 'Book a 14-day audit',
    to: '/pilot',
    featured: true,
    features: [
      'Custom failure dataset from your assets',
      'Deterministic safety-gate suite (GATE-01 LOTO, GATE-02 OEM)',
      'EN / FR / AR with RTL',
      'Executive pass / fail report',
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
    a: 'Ground truth comes from prepared demo cases. Ground truth never contains invented OEM values. Torque, clearance and wiring answers defer to OEM documentation.',
  },
  {
    q: 'Can we test our own models and prompts?',
    a: 'Yes. Pasted JSON responses work with the 14-day safety audit. Custom case expansion is discussed during the pilot.',
  },
  {
    q: 'Does the grader fix the model for us?',
    a: 'No. It shows why a response failed and gives you evidence to fix the system prompt. The Prompt Patch v2 demo shows the measured change on the same case subset.',
  },
  {
    q: 'How does data sovereignty work?',
    a: 'The evaluation logic runs in your browser during the demo. For the 14-day pilot, deployment options are discussed during scoping. Your data is not sent to a third-party model.',
  },
  {
    q: 'How do you test Arabic and right-to-left output?',
    a: 'Prepared cases are written in industrial Arabic. CRIT-07 checks register, terminology and RTL structure, and CRIT-06 catches untranslated fragments with the mixed_language tag. The workbench shows the Arabic case in RTL, and the AR toggle mirrors the whole interface.',
  },
  {
    q: 'What does an audit export contain?',
    a: 'Every graded run records the case ID, candidate version, gate outcomes, rubric points, failure tags, JSON validity and a timestamp. CSV and JSON exports are discussed during the pilot.',
  },
];

export function Pricing() {
  const revealRef = useScrollReveal<HTMLDivElement>({ y: 56, staggerStep: 100 });

  return (
    <section id="pricing" className="section pricing-section" ref={revealRef}>
      <div className="container">
        <div className="section-head split pricing-head">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-idx">(02)</span>
              Pricing
            </div>
            <h2>
              14-day safety audit.
              <br />
              Price on request.
            </h2>
          </div>
          <div className="pricing-head-right">
            <p className="section-lede">
              Fixed-scope engagement: custom failure dataset from your plant assets, deterministic
              safety-gate suite, and a pass / fail report. Contact us for a quote.
            </p>
          </div>
        </div>

        <div className="pricing-grid">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`price-card ${plan.featured ? 'is-featured' : ''}`}
              data-reveal
            >
              <div className="price-top">
                <span className="plan-name">{plan.name}</span>
                {plan.featured && <span className="plan-badge">Price on request</span>}
              </div>
              <p className="plan-desc">{plan.desc}</p>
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
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqItem({
  item,
  index,
  open,
  onToggle,
}: {
  item: { q: string; a: string };
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    if (first.current) {
      first.current = false;
      panel.style.height = open ? 'auto' : '0px';
      panel.style.opacity = open ? '1' : '0';
      return;
    }

    if (prefersReducedMotion()) {
      panel.style.height = open ? 'auto' : '0px';
      panel.style.opacity = open ? '1' : '0';
      return;
    }

    const fromHeight = panel.getBoundingClientRect().height;
    panel.style.height = 'auto';
    const toHeight = open ? panel.scrollHeight : 0;
    if (!open) panel.style.height = `${fromHeight}px`;

    const animation = animate(panel, {
      height: [fromHeight, toHeight],
      opacity: open ? [0, 1] : [1, 0],
      duration: open ? 460 : 300,
      ease: open ? 'out(5)' : 'inOut(2)',
      onComplete: () => {
        panel.style.height = open ? 'auto' : '0px';
      },
    });

    return () => {
      animation.revert();
    };
  }, [open]);

  const panelId = `faq-panel-${index}`;
  const triggerId = `faq-trigger-${index}`;

  return (
    <div className={`faq-item ${open ? 'is-open' : ''}`} data-reveal>
      <h3 className="faq-h">
        <button
          type="button"
          className="faq-trigger"
          id={triggerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="faq-num">0{index + 1}</span>
          <span className="faq-q">{item.q}</span>
          <span className="faq-plus" aria-hidden="true" />
        </button>
      </h3>
      <div
        className="faq-panel"
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        ref={panelRef}
      >
        <p>{item.a}</p>
      </div>
    </div>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const revealRef = useScrollReveal<HTMLDivElement>({ y: 40, staggerStep: 80 });

  return (
    <section id="faq" className="section faq-section">
      <div className="container faq-grid" ref={revealRef}>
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
            <FaqItem
              key={item.q}
              item={item}
              index={index}
              open={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

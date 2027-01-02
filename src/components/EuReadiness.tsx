import { useScrollReveal } from '../hooks/useScrollReveal';
import { Check, Clock, FileText, Gauge, Shield } from './Icons';

const items = [
  {
    index: '01',
    title: 'Prepared test materials',
    status: 'Demo examples',
    icon: FileText,
    detail:
      'The demo shows prepared fault cases, gate logic, rubric criteria and score definitions. These screens are not a technical file or a compliance export.',
  },
  {
    index: '02',
    title: 'Results in this session',
    status: 'Not stored',
    icon: Clock,
    detail:
      'The browser demo calculates gate outcomes, rubric points and failure tags for the displayed examples. Results are not automatically logged or saved by the site.',
  },
  {
    index: '03',
    title: 'Review support',
    status: 'Human review needed',
    icon: Shield,
    detail:
      'The example interface highlights gate failures and their reasons for review. It does not enforce an operational hold or replace a qualified human decision.',
  },
  {
    index: '04',
    title: 'Prepared examples',
    status: 'Demo scope',
    icon: Gauge,
    detail:
      'The demo includes prepared motor, pump and cam-clamp examples in English, French and Arabic. It does not establish performance on other assets or systems.',
  },
];

export function EuReadiness() {
  const revealRef = useScrollReveal<HTMLDivElement>();

  return (
    <section className="section eu-section" id="readiness" aria-labelledby="readiness-title">
      <div className="container" ref={revealRef}>
        <div className="section-head split">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-idx">(Demo)</span>
              Workflow scope
            </div>
            <h2 id="readiness-title">What the demo covers.</h2>
          </div>
          <p className="section-lede">
            FAULTLINE demonstrates evaluation workflows with prepared examples. It is not a legal,
            regulatory or safety certification.
          </p>
        </div>

        <div className="eu-grid">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <article className="eu-card" key={item.index} data-reveal>
                <div className="eu-card-top">
                  <span className="eu-article">{item.index}</span>
                  <span className="eu-status">
                    <Check size={11} />
                    {item.status}
                  </span>
                </div>
                <span className="eu-icon"><Icon size={19} /></span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            );
          })}
        </div>

        <p className="eu-note" data-reveal>
          Confirm pilot scope, evidence and any compliance requirements with your own engineering,
          legal and safety teams.
        </p>
      </div>
    </section>
  );
}

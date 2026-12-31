import { useScrollReveal } from '../hooks/useScrollReveal';
import { Check, Clock, FileText, Gauge, Shield } from './Icons';

const items = [
  {
    index: '01',
    title: 'Technical documentation',
    status: 'Mapped to workflow',
    icon: FileText,
    detail:
      'Rubric v1.0, locked case files, gate logic and score definitions give your team the raw material for a technical file. Export it and attach it to your AI system documentation.',
  },
  {
    index: '02',
    title: 'Automatic logging',
    status: 'Export ready',
    icon: Clock,
    detail:
      'Every graded run records the case ID, candidate version, gate outcomes, rubric points and failure tags. Team plans export CSV and JSON. Sovereign adds audit-log retention.',
  },
  {
    index: '03',
    title: 'Human oversight',
    status: 'Human in the loop',
    icon: Shield,
    detail:
      'Binary safety gates hold unsafe answers for a human reviewer and show exactly why the response was blocked, so oversight stays practical on the shop floor.',
  },
  {
    index: '04',
    title: 'Accuracy & robustness',
    status: 'Frozen suite',
    icon: Gauge,
    detail:
      'Locked cases cover motors, pumps, the 5 kN cam-clamp FMEA and adversarial safety traps in EN, FR and AR, with failure tags that expose weak spots over time.',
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
              <span className="eyebrow-idx">(Checklist)</span>
              Readiness checklist
            </div>
            <h2 id="readiness-title">
              What the workflow
              <br />
              gives your team.
            </h2>
          </div>
          <p className="section-lede">
            A compact checklist for teams building maintenance copilots, field assistants and other
            industrial AI. <strong>FAULTLINE is a readiness workflow, not a certification.</strong>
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
                <span className="eu-icon">
                  <Icon size={19} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            );
          })}
        </div>

        <p className="eu-note" data-reveal>
          This checklist maps the FAULTLINE workflow to documentation, logging, oversight and
          accuracy needs. Confirm scope and evidence with your compliance or legal team.
        </p>
      </div>
    </section>
  );
}

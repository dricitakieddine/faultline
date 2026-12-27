import { useScrollReveal } from '../hooks/useScrollReveal';
import { Check, Clock, FileText, Gauge, Shield } from './Icons';

const items = [
  {
    article: 'Article 11',
    title: 'Technical documentation',
    status: 'Mapped to workflow',
    icon: FileText,
    detail:
      'Rubric v1.0, locked case files, gate logic and score definitions give your team the raw material for a technical file. Export it and attach it to your AI system documentation.',
  },
  {
    article: 'Article 12',
    title: 'Automatic logging',
    status: 'Export ready',
    icon: Clock,
    detail:
      'Every graded run records the case ID, candidate version, gate outcomes, rubric points and failure tags. Team plans export CSV and JSON. Sovereign adds audit-log retention.',
  },
  {
    article: 'Article 14',
    title: 'Human oversight',
    status: 'Human in the loop',
    icon: Shield,
    detail:
      'Binary safety gates hold unsafe answers for a human reviewer and show exactly why the response was blocked, so oversight stays practical on the shop floor.',
  },
  {
    article: 'Article 15',
    title: 'Accuracy & robustness',
    status: 'Frozen suite',
    icon: Gauge,
    detail:
      '50 locked cases cover motors, pumps, the 5 kN cam-clamp FMEA and adversarial safety traps in EN, FR and AR, with failure tags that expose weak spots over time.',
  },
];

export function EuReadiness() {
  const revealRef = useScrollReveal<HTMLDivElement>();

  return (
    <section className="section eu-section" id="eu-ai-act" aria-labelledby="eu-title">
      <div className="container" ref={revealRef}>
        <div className="section-head split">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-idx">(EU)</span>
              High-risk AI readiness
            </div>
            <h2 id="eu-title">
              Ahead of the
              <br />
              2 December 2027 deadline.
            </h2>
          </div>
          <p className="section-lede">
            A compact checklist for teams building maintenance copilots, field assistants and other
            high-risk industrial AI. <strong>FAULTLINE is a readiness workflow, not legal
            certification.</strong>
          </p>
        </div>

        <div className="eu-grid">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <article className="eu-card" key={item.article} data-reveal>
                <div className="eu-card-top">
                  <span className="eu-article">{item.article}</span>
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
          High-risk obligations under the EU AI Act apply from 2 December 2027. Confirm your scope
          and evidence with your legal team. This checklist maps the FAULTLINE workflow to Articles
          11, 12, 14 and 15.
        </p>
      </div>
    </section>
  );
}

import { Link } from '../router';
import { Hero } from '../components/Hero';
import { FinalCta } from '../components/FinalCta';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Close,
  Globe,
  Lock,
  Shield,
} from '../components/Icons';

const proofItems = [
  {
    icon: Lock,
    label: 'Air-Gapped / On-Prem Ready',
    text: 'Cloud SaaS, private VPC or isolated container.',
    tag: 'Deploy anywhere',
  },
  {
    icon: Globe,
    label: 'EN / FR / AR (RTL)',
    text: '24 English, 14 French and 12 Arabic cases.',
    tag: 'Real phrasing',
  },
  {
    icon: Shield,
    label: 'Zero Hallucinated Specs',
    text: 'GATE-02 blocks invented torque and wiring values.',
    tag: 'Binary gate',
  },
  {
    icon: Clock,
    label: 'EU AI Act High-Risk Ready',
    text: 'Aligned workflow ahead of the deadline.',
    tag: 'Dec 2027',
  },
];

const previews = [
  {
    id: 'grader',
    index: '01',
    title: 'Live Grader',
    text: 'Run an English motor case, a French pump case or an Arabic cam-clamp case in RTL. Compare Baseline with Prompt Patch v2 and watch both gates flip.',
    action: 'Open the Live Grader',
    to: '/workbench?tab=grader',
    visual: (
      <div className="pv-visual pv-terminal" aria-hidden="true">
        <span className="pv-terminal-bar">
          <i />
          <i />
          <i />
          <em>faultline / grader</em>
        </span>
        <span className="pv-line">
          <b>GATE-01 · LOTO</b>
          <span className="pv-fail">
            <Close size={10} /> FAIL
          </span>
          <ArrowRight size={11} />
          <span className="pv-pass">
            <Check size={10} /> PASS
          </span>
        </span>
        <span className="pv-line">
          <b>RUBRIC</b>
          <span className="pv-score">3.0</span>
          <ArrowRight size={11} />
          <span className="pv-score is-pass">7.0 / 7.0</span>
        </span>
      </div>
    ),
  },
  {
    id: 'gates',
    index: '02',
    title: 'Safety Gates & Rubrics',
    text: 'Two binary gates, seven weighted criteria and a failure atlas. Compare FAULTLINE deterministic gates side by side with a generic LLM-as-a-judge.',
    action: 'Inspect gates & rubrics',
    to: '/workbench?tab=gates',
    visual: (
      <div className="pv-visual pv-gates" aria-hidden="true">
        <span className="pv-gate">
          <Shield size={13} /> GATE-01 <b>LOTO</b> <Check size={12} />
        </span>
        <span className="pv-gate">
          <Shield size={13} /> GATE-02 <b>OEM</b> <Check size={12} />
        </span>
        <span className="pv-bars">
          <i style={{ width: '100%', background: '#ee4948' }} />
          <i style={{ width: '86%', background: '#ff8a4c' }} />
          <i style={{ width: '92%', background: '#edd22e' }} />
          <i style={{ width: '100%', background: '#9b8cff' }} />
          <i style={{ width: '74%', background: '#33b3f1' }} />
        </span>
      </div>
    ),
  },
  {
    id: 'coverage',
    index: '03',
    title: 'Coverage Map',
    text: 'Fifty locked cases from FAULTMAP motors and pumps, the 5 kN cam-clamp FMEA and safety traps. Plus a compact EU AI Act readiness checklist.',
    action: 'View coverage & EU AI Act',
    to: '/workbench?tab=coverage',
    visual: (
      <div className="pv-visual pv-coverage" aria-hidden="true">
        <div className="pv-schematic">
          <span className="pv-sch-line" />
          <span className="pv-sch-node" />
          <span className="pv-sch-dot is-red" />
          <span className="pv-sch-dot is-cyan" />
          <span className="pv-sch-dot is-amber" />
          <strong>50</strong>
          <small>LOCKED CASES</small>
        </div>
        <div className="pv-tags">
          <span>MTR-001 → 015</span>
          <span>PMP-001 → 015</span>
          <span>FMEA · RPN 240</span>
          <span>24 EN · 14 FR · 12 AR</span>
        </div>
      </div>
    ),
  },
];

export function Home() {
  const revealRef = useScrollReveal<HTMLDivElement>();

  return (
    <>
      <Hero />

      <div ref={revealRef} className="home-body">
        <section className="trust-section" aria-label="Trust and 2027 readiness">
          <div className="container">
            <div className="trust-strip">
              {proofItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div className="trust-item" key={item.label} data-reveal>
                    <span className="trust-icon">
                      <Icon size={17} />
                    </span>
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.text}</span>
                    </div>
                    <em>{item.tag}</em>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section home-preview" aria-labelledby="preview-title">
          <div className="container">
            <div className="section-head split">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-idx">(01)</span>
                  Inside the platform
                </div>
                <h2 id="preview-title">
                  Three ways in.
                  <br />
                  No fluff.
                </h2>
              </div>
              <p className="section-lede">
                The full grader, the safety-gate stack and the coverage chapter live on one
                workbench page. Pick a door and inspect the machinery.
              </p>
            </div>

            <div className="preview-grid">
              {previews.map((item) => (
                <Link key={item.id} to={item.to} className="preview-card" data-reveal>
                  <div className="preview-card-top">
                    <span className="preview-index">{item.index}</span>
                    <span className="preview-arrow" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  {item.visual}
                  <span className="preview-link">
                    {item.action}
                    <ArrowRight size={15} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      <FinalCta />
    </>
  );
}

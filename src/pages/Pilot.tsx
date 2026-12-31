import { useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { Link } from '../router';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { prefersReducedMotion } from '../lib/motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  FileText,
  Globe,
  Gauge,
  Lock,
  Shield,
} from '../components/Icons';
import { createTimeline, stagger } from 'animejs';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

const formatUsd = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

type LanguageKey = 'EN' | 'FR' | 'AR';
type AssetKey = 'motors' | 'pumps' | 'clamp' | 'mixed';
type DeploymentKey = 'cloud' | 'vpc' | 'airgapped';

type FormValues = {
  company: string;
  email: string;
  asset: AssetKey | '';
  languages: LanguageKey[];
  deployment: DeploymentKey | '';
};

type ErrorKey = 'company' | 'email' | 'asset' | 'languages' | 'deployment';
type FormErrors = Partial<Record<ErrorKey, string>>;

const assetOptions: { value: AssetKey; label: string }[] = [
  { value: 'motors', label: 'Three-phase motors · MTR families' },
  { value: 'pumps', label: 'Centrifugal pumps · PMP families' },
  { value: 'clamp', label: '5 kN cam clamp · FMEA Practical Work 02' },
  { value: 'mixed', label: 'Mixed assets / multiple sites' },
];

const deploymentOptions: {
  value: DeploymentKey;
  label: string;
  text: string;
  icon: typeof Lock;
}[] = [
  {
    value: 'cloud',
    label: 'Cloud SaaS',
    text: 'Shared EU-hosted workspace.',
    icon: Shield,
  },
  {
    value: 'vpc',
    label: 'Private VPC',
    text: 'Inside your own cloud account.',
    icon: Shield,
  },
  {
    value: 'airgapped',
    label: 'Air-Gapped (Planned)',
    text: 'On-prem container, no outbound network. Planned.',
    icon: Lock,
  },
];

const languageOptions: { value: LanguageKey; label: string; note: string }[] = [
  { value: 'EN', label: 'English', note: 'EN' },
  { value: 'FR', label: 'Français', note: 'FR' },
  { value: 'AR', label: 'العربية', note: 'AR · RTL' },
];

const deliverables = [
  {
    days: 'Days 1–3',
    index: '01',
    icon: FileText,
    title: 'Scoping & asset intake',
    text: 'Pick 3–5 critical assets and gather OEM manuals, fault history, existing prompts and model outputs.',
    output: 'Audit scope + asset list',
  },
  {
    days: 'Days 4–8',
    index: '02',
    icon: Gauge,
    title: 'Custom failure dataset',
    text: 'We turn your assets into locked cases with expected causes, safety flags and disallowed values.',
    output: 'Custom failure dataset from your assets',
  },
  {
    days: 'Days 9–11',
    index: '03',
    icon: Shield,
    title: 'Deterministic safety-gate suite',
    text: 'GATE-01 LOTO and GATE-02 OEM grounding run beside your rubric in English, French and Arabic (RTL).',
    output: 'Deterministic safety-gate suite',
  },
  {
    days: 'Days 12–14',
    index: '04',
    icon: Clock,
    title: 'Executive pass / fail report',
    text: 'Gate outcomes, rubric scores and failure tags in one review session.',
    output: 'Executive report',
  },
];

const errorOrder: ErrorKey[] = ['company', 'email', 'asset', 'languages', 'deployment'];
const errorFocusId: Record<ErrorKey, string> = {
  company: 'pilot-company',
  email: 'pilot-email',
  asset: 'pilot-asset',
  languages: 'pilot-lang-EN',
  deployment: 'pilot-deploy-cloud',
};

const emptyValues: FormValues = {
  company: '',
  email: '',
  asset: '',
  languages: [],
  deployment: '',
};

const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY ?? '').trim();
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const FORM_READY = Boolean(WEB3FORMS_KEY);

type SubmittedRequest = {
  values: FormValues;
  delivery: 'demo' | 'endpoint';
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.company.trim().length < 2) errors.company = 'Enter your company name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = 'Enter a valid work email, for example name@company.com.';
  }
  if (!values.asset) errors.asset = 'Select the asset class you want audited.';
  if (values.languages.length === 0) errors.languages = 'Select at least one language.';
  if (!values.deployment) errors.deployment = 'Choose a deployment preference.';
  return errors;
}

function step(
  timeline: ReturnType<typeof createTimeline>,
  targets: Element | Element[] | null | undefined,
  params: object,
  position: number,
) {
  const list = (Array.isArray(targets) ? targets : [targets]).filter((el): el is Element =>
    Boolean(el),
  );
  if (list.length === 0) return;
  timeline.add(list, params as never, position);
}

const formatInt = (value: number) => String(Math.round(value));

function CostEstimator() {
  const [tickets, setTickets] = useState(40);
  const [hourly, setHourly] = useState(450);
  const monthly = tickets * hourly;
  const annual = monthly * 12;
  const ticketsFill = ((tickets - 5) / (500 - 5)) * 100;
  const hourlyFill = ((hourly - 50) / (5000 - 50)) * 100;
  const meterFill = Math.max(
    5,
    Math.min(100, (Math.log10(Math.max(monthly, 1)) / Math.log10(2_500_000)) * 100),
  );

  return (
    <section className="section estimator-section" aria-labelledby="estimator-title">
      <div className="container estimator">
        <div className="estimator-copy">
          <div className="eyebrow">
            <span className="eyebrow-idx">(02)</span>
            Cost-of-bad-advice estimator
          </div>
          <h2 id="estimator-title">
            What does bad advice
            <br />
            cost you?
          </h2>
          <p className="section-lede">
            A wrong torque value, a skipped isolation step or a restart that should not happen all
            have a price. Use your own numbers to size the exposure before you ask for budget.
          </p>
          <p className="section-lede">
            This is a simple estimate based on typical industrial AI failure modes. Actual costs
            will vary with your specific plant, equipment, and operational context.
          </p>
        </div>

        <div className="estimator-panel">
          <div className="estimator-field">
            <label htmlFor="pilot-tickets">
              <span>Monthly LLM tickets or answers reviewed</span>
              <strong>
                <AnimatedNumber
                  value={tickets}
                  from={40}
                  format={formatInt}
                  duration={260}
                  ease="out(5)"
                />
              </strong>
            </label>
            <input
              id="pilot-tickets"
              type="range"
              min={5}
              max={500}
              step={5}
              value={tickets}
              style={{ '--fill': `${ticketsFill}%` } as CSSProperties}
              onChange={(event) => setTickets(Number(event.target.value))}
              aria-valuetext={`${tickets} tickets per month`}
            />
            <div className="estimator-scale" aria-hidden="true">
              <span>5</span>
              <span>250</span>
              <span>500</span>
            </div>
          </div>

          <div className="estimator-field">
            <label htmlFor="pilot-hourly">
              <span>Average downtime cost per hour</span>
              <strong>
                <AnimatedNumber
                  value={hourly}
                  from={450}
                  format={formatUsd}
                  duration={300}
                  ease="out(5)"
                />
              </strong>
            </label>
            <input
              id="pilot-hourly"
              type="range"
              min={50}
              max={5000}
              step={50}
              value={hourly}
              style={{ '--fill': `${hourlyFill}%` } as CSSProperties}
              onChange={(event) => setHourly(Number(event.target.value))}
              aria-valuetext={`${formatUsd(hourly)} per hour`}
            />
            <div className="estimator-scale" aria-hidden="true">
              <span>$50</span>
              <span>$2,500</span>
              <span>$5,000</span>
            </div>
          </div>

          <div className="estimator-out" aria-live="polite">
            <span className="mono-label">Estimated downtime exposure</span>
            <strong>
              <AnimatedNumber
                value={monthly}
                from={monthly}
                format={formatUsd}
                duration={420}
                ease="out(5)"
              />
              <span>/ month</span>
            </strong>
            <p>
              <AnimatedNumber
                value={annual}
                from={annual}
                format={formatUsd}
                duration={460}
                ease="out(5)"
              />{' '}
              per year at your inputs.
            </p>
            <div
              className="estimator-meter"
              aria-hidden="true"
              style={{ '--fill': `${meterFill}%` } as CSSProperties}
            >
              <span />
            </div>
            <div className="estimator-meter-scale" aria-hidden="true">
              <span>EXPOSURE</span>
              <span>VS $2.5M / MO CEILING</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Pilot() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const gridRef = useScrollReveal<HTMLDivElement>({ y: 54, staggerStep: 90 });
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useLayoutEffect(() => {
    if (submitted) return;
    const form = formRef.current;
    if (!form || prefersReducedMotion()) return;
    const timeline = createTimeline({ defaults: { ease: 'out(5)', duration: 580 } });
    step(timeline, form.querySelector('.pilot-form-head'), { opacity: [0, 1], y: [26, 0] }, 0);
    step(timeline, form.querySelector('.field-row'), { opacity: [0, 1], y: [26, 0] }, 90);
    step(
      timeline,
      Array.from(form.querySelectorAll(':scope > .field')),
      { opacity: [0, 1], y: [24, 0], scale: [0.98, 1], delay: stagger(85) },
      170,
    );
    step(
      timeline,
      form.querySelector('.pilot-submit'),
      {
        opacity: [0, 1],
        y: [20, 0],
        scale: [0.93, 1],
        duration: 640,
        onComplete: () => {
          const submit = form.querySelector<HTMLElement>('.pilot-submit');
          if (submit) submit.style.transform = '';
        },
      },
      300,
    );
    step(timeline, form.querySelector('.pilot-form-foot'), { opacity: [0, 1], duration: 420 }, 360);
    return () => {
      timeline.revert();
    };
  }, [submitted]);

  useLayoutEffect(() => {
    if (!submitted) return;
    const root = successRef.current;
    if (!root || prefersReducedMotion()) return;
    const timeline = createTimeline({ defaults: { ease: 'out(4)', duration: 540 } });
    step(
      timeline,
      root.querySelector('.pilot-success-icon'),
      { opacity: [0, 1], scale: [0.1, 1], rotate: [-70, 0], duration: 860, ease: 'out(5)' },
      0,
    );
    step(timeline, root.querySelector('h3'), { opacity: [0, 1], y: [14, 0] }, 120);
    step(timeline, root.querySelector('.pilot-success > p'), { opacity: [0, 1], y: [12, 0] }, 200);
    step(
      timeline,
      Array.from(root.querySelectorAll('.pilot-summary > div')),
      { opacity: [0, 1], y: [10, 0], delay: stagger(60) },
      280,
    );
    step(timeline, root.querySelector('.pilot-success-actions'), { opacity: [0, 1], y: [12, 0] }, 470);
    return () => {
      timeline.revert();
    };
  }, [submitted]);

  const clearError = (key: ErrorKey) => {
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const toggleLanguage = (language: LanguageKey) => {
    setValues((previous) => ({
      ...previous,
      languages: previous.languages.includes(language)
        ? previous.languages.filter((item) => item !== language)
        : [...previous.languages, language],
    }));
    clearError('languages');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstError = errorOrder.find((key) => nextErrors[key]);
    if (firstError) {
      window.setTimeout(() => document.getElementById(errorFocusId[firstError])?.focus(), 0);
      return;
    }

    const cleaned: FormValues = {
      ...values,
      company: values.company.trim(),
      email: values.email.trim(),
    };

    if (!FORM_READY) {
      setSubmitError(null);
      setSubmitted({ values: cleaned, delivery: 'demo' });
      return;
    }

    setSending(true);
    setSubmitError(null);
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          from_name: cleaned.company,
          email: cleaned.email,
          asset: cleaned.asset,
          languages: cleaned.languages.join(', '),
          deployment: cleaned.deployment,
          subject: 'FAULTLINE 14-day audit request',
          botcheck: '',
        }),
      });
      if (!response.ok) {
        throw new Error(`The form service returned status ${response.status}.`);
      }
      setSubmitted({ values: cleaned, delivery: 'endpoint' });
    } catch (error) {
      const detail =
        error instanceof Error && error.message
          ? error.message.replace(/\.?$/, '.')
          : 'The form service could not be reached.';
      setSubmitError(`${detail} Check your connection and try again, or use the local demo confirmation.`);
    } finally {
      setSending(false);
    }
  };

  const useDemoFallback = () => {
    setSubmitError(null);
    setSubmitted({
      values: { ...values, company: values.company.trim(), email: values.email.trim() },
      delivery: 'demo',
    });
  };

  const submittedValues = submitted?.values;
  const assetLabel =
    assetOptions.find((item) => item.value === submittedValues?.asset)?.label ?? 'Not selected';
  const deploymentLabel =
    deploymentOptions.find((item) => item.value === submittedValues?.deployment)?.label ??
    'Not selected';

  return (
    <>
      <Scene3D sceneType="audit" reducedMotion={reducedMotion} mobile={mobile} />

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
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow reveal">
                <span className="eyebrow-idx">14-Day Audit</span>
                Client conversion
              </div>
              <h1 className="reveal">
                Book a 14-day<br />safety audit.
              </h1>
              <p className="page-lede reveal">
                A calm, fixed-scope engagement for teams that need proof before they ship an
                industrial AI assistant. We test your assets, your languages and your deployment
                constraints, then hand you a pass / fail report you can take to leadership.
              </p>
            </div>
          </div>
        </section>

        <section className="section pilot-section reveal" aria-labelledby="pilot-deliverables-title">
          <div className="container pilot-grid" ref={gridRef}>
            <div className="pilot-left">
              <div className="eyebrow">
                <span className="eyebrow-idx">(01)</span>
                What you get
              </div>
              <h2 id="pilot-deliverables-title">
                Four deliverables.<br />Fourteen days.
              </h2>
              <p className="section-lede pilot-lede">
                No open-ended consulting. Each week ends with a concrete artefact your engineering and
                compliance teams can use.
              </p>

              <ul className="pilot-deliverable-list" data-reveal>
                <li>
                  <Check size={13} /> Custom failure dataset from your assets
                </li>
                <li>
                  <Check size={13} /> Deterministic safety-gate suite
                </li>
                <li>
                  <Check size={13} /> Gap snapshot
                </li>
                <li>
                  <Check size={13} /> Executive pass / fail report
                </li>
              </ul>

              <ol className="pilot-timeline">
                {deliverables.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li className="pilot-step" key={item.index} data-reveal>
                      <div className="pilot-step-top">
                        <span className="pilot-step-index">{item.index}</span>
                        <span className="pilot-step-days">{item.days}</span>
                        <span className="pilot-step-icon">
                          <Icon size={17} />
                        </span>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                      <span className="pilot-step-output">{item.output}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="pilot-form-wrap">
              <div className="pilot-form-card">
                <div className="form-demo-note" role="note">
                  {FORM_READY && submitted?.delivery !== 'demo'
                    ? 'AUDIT INTAKE — requests are sent to the configured Web3Forms endpoint.'
                    : 'DEMO FORM — front-end only. No data leaves your browser.'}
                </div>

                {submitted ? (
                  <div className="pilot-success" role="status" aria-live="polite" ref={successRef}>
                    <span className="pilot-success-icon">
                      <Check size={22} />
                    </span>
                    <h3>
                      {submitted.delivery === 'endpoint'
                        ? 'Request sent.'
                        : 'Request captured locally.'}
                    </h3>
                    <p>
                      {submitted.delivery === 'endpoint'
                        ? `Your audit request was delivered. We will reply to ${submitted.values.email} within one business day.`
                        : 'This is a demo confirmation. Nothing was sent or stored. Connect a backend or CRM to receive real audit requests.'}
                    </p>
                    <dl className="pilot-summary">
                      <div>
                        <dt>Company</dt>
                        <dd>{submitted.values.company}</dd>
                      </div>
                      <div>
                        <dt>Work email</dt>
                        <dd>{submitted.values.email}</dd>
                      </div>
                      <div>
                        <dt>Asset class</dt>
                        <dd>{assetLabel}</dd>
                      </div>
                      <div>
                        <dt>Languages</dt>
                        <dd>{submitted.values.languages.join(' · ')}</dd>
                      </div>
                      <div>
                        <dt>Deployment</dt>
                        <dd>{deploymentLabel}</dd>
                      </div>
                    </dl>
                    <div className="pilot-success-actions">
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setSubmitted(null)}
                      >
                        Edit request
                      </button>
                      <Link to="/workbench" className="btn btn-primary">
                        Open the workbench
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form className="pilot-form" onSubmit={handleSubmit} noValidate ref={formRef}>
                    {FORM_READY && (
                      <>
                      <input
                        type="hidden"
                        name="access_key"
                        value={WEB3FORMS_KEY}
                        aria-hidden="true"
                      />
                      <input
                        type="checkbox"
                        name="botcheck"
                        aria-hidden="true"
                        style={{ display: 'none' }}
                      />
                      </>
                    )}
                    <div className="pilot-form-head">
                      <span className="mono-label">Audit intake</span>
                      <h3>Tell us what to test.</h3>
                      <p>All fields are required. You can edit everything before a real submission.</p>
                    </div>

                    <div className="field-row">
                      <div className={`field ${errors.company ? 'has-error' : ''}`}>
                        <label htmlFor="pilot-company">Company</label>
                        <input
                          id="pilot-company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          placeholder="e.g. Northline Manufacturing"
                          value={values.company}
                          aria-invalid={Boolean(errors.company)}
                          aria-describedby={errors.company ? 'pilot-company-error' : undefined}
                          onChange={(event) => {
                            setValues((previous) => ({ ...previous, company: event.target.value }));
                            clearError('company');
                          }}
                        />
                        {errors.company && (
                          <p className="field-error" id="pilot-company-error" role="alert">
                            {errors.company}
                          </p>
                        )}
                      </div>

                      <div className={`field ${errors.email ? 'has-error' : ''}`}>
                        <label htmlFor="pilot-email">Work email</label>
                        <input
                          id="pilot-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="name@company.com"
                          value={values.email}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'pilot-email-error' : undefined}
                          onChange={(event) => {
                            setValues((previous) => ({ ...previous, email: event.target.value }));
                            clearError('email');
                          }}
                        />
                        {errors.email && (
                          <p className="field-error" id="pilot-email-error" role="alert">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className={`field ${errors.asset ? 'has-error' : ''}`}>
                      <label htmlFor="pilot-asset">Asset type</label>
                      <select
                        id="pilot-asset"
                        name="asset"
                        value={values.asset}
                        aria-invalid={Boolean(errors.asset)}
                        aria-describedby={errors.asset ? 'pilot-asset-error' : undefined}
                        onChange={(event) => {
                          setValues((previous) => ({
                            ...previous,
                            asset: event.target.value as AssetKey | '',
                          }));
                          clearError('asset');
                        }}
                      >
                        <option value="">Select an asset class</option>
                        {assetOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      {errors.asset && (
                        <p className="field-error" id="pilot-asset-error" role="alert">
                          {errors.asset}
                        </p>
                      )}
                    </div>

                    <fieldset className={`field fieldset ${errors.languages ? 'has-error' : ''}`}>
                      <legend>Languages needed</legend>
                      <div className="check-grid">
                        {languageOptions.map((option) => (
                          <label className="check-card" key={option.value}>
                            <input
                              id={`pilot-lang-${option.value}`}
                              type="checkbox"
                              name="languages"
                              value={option.value}
                              checked={values.languages.includes(option.value)}
                              aria-invalid={Boolean(errors.languages)}
                              aria-describedby={errors.languages ? 'pilot-languages-error' : undefined}
                              onChange={() => toggleLanguage(option.value)}
                            />
                            <span className="check-box" aria-hidden="true">
                              <Check size={11} />
                            </span>
                            <span className="check-copy">
                              <strong lang={option.value === 'AR' ? 'ar' : undefined}>
                                {option.label}
                              </strong>
                              <small>{option.note}</small>
                            </span>
                          </label>
                        ))}
                      </div>
                      {errors.languages && (
                        <p className="field-error" id="pilot-languages-error" role="alert">
                          {errors.languages}
                        </p>
                      )}
                      {values.languages.includes('AR') && (
                        <p className="field-hint" dir="rtl" lang="ar">
                          سيتم فحص الردود العربية وتخطيط RTL داخل معيار CRIT-07.
                        </p>
                      )}
                    </fieldset>

                    <fieldset className={`field fieldset ${errors.deployment ? 'has-error' : ''}`}>
                      <legend>Deployment preference</legend>
                      <div className="deploy-options">
                        {deploymentOptions.map((option) => {
                          const Icon = option.icon;
                          return (
                            <label className="deploy-option" key={option.value}>
                              <input
                                id={`pilot-deploy-${option.value}`}
                                type="radio"
                                name="deployment"
                                value={option.value}
                                checked={values.deployment === option.value}
                                aria-invalid={Boolean(errors.deployment)}
                                aria-describedby={errors.deployment ? 'pilot-deployment-error' : undefined}
                                onChange={() => {
                                  setValues((previous) => ({
                                    ...previous,
                                    deployment: option.value,
                                  }));
                                  clearError('deployment');
                                }}
                              />
                              <span className="deploy-option-body">
                                <Icon size={16} />
                                <strong>{option.label}</strong>
                                <small>{option.text}</small>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.deployment && (
                        <p className="field-error" id="pilot-deployment-error" role="alert">
                          {errors.deployment}
                        </p>
                      )}
                    </fieldset>

                    {submitError && (
                      <div className="pilot-submit-error" role="alert">
                        <strong>Request not sent.</strong>
                        <p>{submitError}</p>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={useDemoFallback}
                        >
                          Continue with local demo confirmation
                        </button>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="btn btn-primary btn-block pilot-submit"
                      disabled={sending}
                    >
                      {sending ? 'Sending request…' : 'Request the 14-day audit'}
                      <ArrowUpRight size={16} />
                    </button>
                    <p className="pilot-form-foot">
                      {FORM_READY
                        ? 'Sent to Web3Forms · not stored in this site'
                        : 'Demo only · no data is sent or stored'}{' '}
                      · <Globe size={12} /> EN / FR / AR
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        <CostEstimator />
      </main>
    </>
  );
}

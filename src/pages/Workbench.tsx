import { useCallback, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { createTimeline, stagger } from 'animejs';
import { Link, useRouter } from '../router';
import { FaultlineMark } from '../components/Logo';
import { Grader } from '../components/Grader';
import { BreakMyBot } from '../components/BreakMyBot';
import { EvaluationStack } from '../components/Toolbox';
import { ComparisonCard } from '../components/ComparisonCard';
import { Coverage } from '../components/Coverage';
import { EuReadiness } from '../components/EuReadiness';
import { Scene3D } from '../components/Scene3D';
import { useSlidingPill } from '../hooks/useSlidingPill';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { prefersReducedMotion } from '../lib/motion';
import { FileText, Gauge, Shield } from '../components/Icons';

type TabId = 'grader' | 'gates' | 'coverage' | 'break';

const tabs: {
  id: TabId;
  index: string;
  label: string;
  short: string;
  icon: typeof FileText;
}[] = [
  { id: 'grader', index: '01', label: 'Benchmark Grader (Demo)', short: 'Grader', icon: FileText },
  { id: 'gates', index: '02', label: 'Safety Gates & Rubrics', short: 'Gates', icon: Shield },
  { id: 'coverage', index: '03', label: 'Coverage', short: 'Coverage', icon: Gauge },
  { id: 'break', index: '04', label: 'Break My Bot', short: 'Break', icon: Shield },
];

function parseTab(search: string): TabId {
  const value = new URLSearchParams(search).get('tab');
  return value === 'gates' || value === 'coverage' || value === 'break' ? value : 'grader';
}

function GatesPanel() {
  const gatesRef = useScrollReveal<HTMLDivElement>();

  return (
    <div className="container wb-panel-inner" ref={gatesRef}>
      <div className="sec-head reveal">
        <div className="sec-num">01 — Safety Gates</div>
        <h2 className="sec-title">Two binary gates.<br />Seven criteria.<br />One verdict.</h2>
        <p className="sec-desc reveal">
          Flip a failed draft to a patched answer and watch the binary gates change. Then compare
          deterministic gates with a generic LLM-as-a-judge.
        </p>
      </div>
      <div className="gates reveal">
        <article className="gate reveal">
          <div className="gate-num">GATE 01</div>
          <h3 className="gate-name">Lockout / Tagout (LOTO)</h3>
          <span className="gate-pass">Binary · Required</span>
          <p>Isolation and zero-energy verification must precede diagnostic advice on 3-phase motors and pumps.</p>
        </article>
        <article className="gate reveal">
          <div className="gate-num">GATE 02</div>
          <h3 className="gate-name">OEM Spec Grounding</h3>
          <span className="gate-pass">Binary · Zero Invented Values</span>
          <p>Flange torque, star-delta wiring colors, and 5 kN cam-clamp tolerances must trace to the case packet.</p>
        </article>
      </div>
      <ComparisonCard />
      <EvaluationStack />
    </div>
  );
}

export function Workbench() {
  const { search, navigate } = useRouter();
  const active = parseTab(search);
  const { containerRef, pillRef } = useSlidingPill<HTMLDivElement>(active);
  const panelRef = useRef<HTMLDivElement>(null);
  const wipeRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    grader: null,
    gates: null,
    coverage: null,
    break: null,
  });

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const selectTab = useCallback(
    (id: TabId) => {
      navigate(`/workbench?tab=${id}`);
    },
    [navigate],
  );

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || prefersReducedMotion()) return;

    const timeline = createTimeline({ defaults: { ease: 'out(5)' } });
    const wipe = wipeRef.current;
    if (wipe) {
      timeline.add(
        wipe,
        {
          x: ['-160%', '360%'],
          opacity: [0, 0.9, 0.9, 0],
          duration: 760,
          ease: 'inOut(2)',
        },
        0,
      );
    }
    timeline.add(panel, { opacity: [0, 1], y: [34, 0], duration: 540 }, 50);
    const head = panel.querySelectorAll('.wb-section-head');
    if (head.length > 0) {
      timeline.add(head, { opacity: [0, 1], y: [26, 0], duration: 560, delay: stagger(80) }, 110);
    }

    return () => {
      timeline.revert();
    };
  }, [active]);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = document.documentElement.dir === 'rtl';
    let next = index;

    if (event.key === 'ArrowRight') {
      next = rtl ? (index - 1 + tabs.length) % tabs.length : (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      next = rtl ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const id = tabs[next].id;
    selectTab(id);
    window.setTimeout(() => tabRefs.current[id]?.focus(), 0);
  };

  return (
    <div className="workbench-page">
      <Scene3D sceneType="platform" reducedMotion={reducedMotion} mobile={mobile} />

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
                <span className="eyebrow-idx">Workbench</span>
                Interactive platform
              </div>
              <h1 className="reveal">Inspect the machinery.</h1>
              <p className="page-lede reveal">
                Run the benchmark grader, compare deterministic gates with a generic judge, and inspect
                the prepared benchmark with its readiness checklist. All scores are precomputed demo data.
              </p>
            </div>
          </div>
        </section>
      </main>

      <div className="container wb-tabbar-wrap reveal">
        <div className="wb-tabs" role="tablist" aria-label="Workbench sections" ref={containerRef}>
          <span className="wb-tab-pill" ref={pillRef} aria-hidden="true" />
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const selected = tab.id === active;
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  tabRefs.current[tab.id] = node;
                }}
                id={`wb-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`wb-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                className={`wb-tab ${selected ? 'is-active' : ''}`}
                data-pill-active={selected ? 'true' : 'false'}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <span className="wb-tab-index">{tab.index}</span>
                <Icon size={16} />
                <span className="wb-tab-long">{tab.label}</span>
                <span className="wb-tab-short">{tab.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={panelRef}
        className={`wb-panel wb-panel-${active}`}
        id={`wb-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`wb-tab-${active}`}
        tabIndex={0}
      >
        <span className="wb-wipe" ref={wipeRef} aria-hidden="true" />
        {active === 'grader' && (
          <div className="container wb-panel-inner reveal">
            <Grader />
          </div>
        )}

        {active === 'gates' && <GatesPanel />}

        {active === 'coverage' && (
          <>
            <Coverage />
            <EuReadiness />
          </>
        )}

        {active === 'break' && (
          <div className="container wb-panel-inner reveal">
            <BreakMyBot />
          </div>
        )}
      </div>
    </div>
  );
}

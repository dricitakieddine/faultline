import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { RouterProvider, useRouter } from './router';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Workbench } from './pages/Workbench';
import { PricingPage } from './pages/PricingPage';
import { Pilot } from './pages/Pilot';
import { Submit } from './pages/Submit';
import { Auth } from './pages/Auth';
import { Docs } from './pages/Docs';
import { Privacy } from './pages/Privacy';
import { NotFound } from './pages/NotFound';
import { prefersReducedMotion } from './lib/motion';
import { isSupabaseConfigured, redirectIfSupabaseMissing } from './lib/supabase-env';

const pageTitles: Record<string, string> = {
  '/': 'FAULTLINE — Deterministic safety evals for industrial AI',
  '/workbench': 'Interactive Workbench — FAULTLINE',
  '/pricing': 'Pricing & deployment — FAULTLINE',
  '/pilot': 'Book a 14-day safety audit — FAULTLINE',
  '/submit': 'Submit answers — FAULTLINE',
  '/auth': 'Sign in — FAULTLINE',
  '/docs': 'Documentation — FAULTLINE',
  '/privacy': 'Privacy — FAULTLINE',
};

type Dir = 'ltr' | 'rtl';

function readDir(): Dir {
  try {
    return window.localStorage.getItem('faultline-dir') === 'rtl' ? 'rtl' : 'ltr';
  } catch {
    return 'ltr';
  }
}

function Shell() {
  const { pathname, search, hash } = useRouter();
  const [dir] = useState<Dir>(readDir);
  const progressRef = useRef<HTMLSpanElement>(null);
  const supabaseReady = isSupabaseConfigured();

  // Redirect direct visits to /submit or /auth when Supabase is not configured.
  useEffect(() => {
    const redirected = redirectIfSupabaseMissing(pathname);
    if (redirected) {
      window.location.href = redirected;
    }
  }, [pathname]);

  useEffect(() => {
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem('faultline-dir', dir);
    } catch {
      // Storage can be blocked in private mode. Direction still applies for this visit.
    }
  }, [dir]);

  useEffect(() => {
    document.title = pageTitles[pathname] ?? 'FAULTLINE — Diagnostic AI, stress-tested.';
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }, 90);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, search, hash]);

  useLayoutEffect(() => {
    const animation = animate(document.body, {
      opacity: [0, 1],
      y: [12, 0],
      duration: 420,
      ease: 'out(3)',
    });
    return () => {
      animation.revert();
    };
  }, [pathname]);

  let page;
  if (pathname === '/') page = <Home />;
  else if (pathname === '/workbench') page = <Workbench />;
  else if (pathname === '/pricing') page = <PricingPage />;
  else if (pathname === '/pilot') page = <Pilot />;
  else if (pathname === '/submit' && supabaseReady) page = <Submit />;
  else if (pathname === '/auth' && supabaseReady) page = <Auth />;
  else if (pathname === '/docs') page = <Docs />;
  else if (pathname === '/privacy') page = <Privacy />;
  else page = <NotFound />;

  return (
    <div className="hm hm-shell">
      <div className="scroll-progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>
      {page}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <Shell />
    </RouterProvider>
  );
}

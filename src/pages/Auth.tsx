import { useState, useCallback } from 'react';
import { Link, useRouter } from '../router';
import { supabase } from '../lib/supabase';
import { FaultlineMark } from '../components/Logo';
import { Scene3D } from '../components/Scene3D';

export function Auth() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const handleSignIn = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    if (!supabase) {
      setError('Supabase is not configured. Please contact dricitakieddine75@gmail.com.');
      setLoading(false);
      return;
    }
    const { error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setAuthenticated(true);
      router.navigate('/submit');
    }
  }, [email, password, router]);

  const handleSignUp = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    if (!supabase) {
      setError('Supabase is not configured. Please contact dricitakieddine75@gmail.com.');
      setLoading(false);
      return;
    }
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      setError('Check your email to confirm your account, then sign in.');
      setMode('signin');
    }
  }, [email, password]);

  const handleSignOut = useCallback(async () => {
    if (!supabase) {
      setAuthenticated(false);
      router.navigate('/');
      return;
    }
    await supabase.auth.signOut();
    setAuthenticated(false);
    router.navigate('/');
  }, [router]);

  useState; // keep hook order stable

  return (
    <>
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
        <div className="auth-page">
          <div className="w hero">
            <div>
              <FaultlineMark size={40} />
              <h1>{mode === 'signin' ? 'Sign in' : 'Create account'}</h1>
              <p className="page-lede">
                Score your AI assistant's answers against industrial fault cases.
                Your reports are private to your account.
              </p>
              {error && <div className="field-error" role="alert">{error}</div>}
              <form
                onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
                className="auth-form"
              >
                <div className="field">
                  <label htmlFor="auth-email">Work email</label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="auth-password">Password</label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? '…' : mode === 'signin' ? 'Sign in' : 'Create account'}
                </button>
              </form>
              <p className="auth-switch">
                {mode === 'signin'
                  ? "Don't have an account? "
                  : 'Already have an account? '}
                <button
                  type="button"
                  className="btn btn-text"
                  onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                >
                  {mode === 'signin' ? 'Create account' : 'Sign in'}
                </button>
              </p>
            </div>
          </div>

          {authenticated && (
            <div className="auth-signed-in">
              <div className="w">
                <h2>Signed in</h2>
                <p>You are signed in. Go to <Link to="/submit">Score an answer</Link> to start.</p>
                <button type="button" className="btn btn-outline" onClick={handleSignOut}>
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
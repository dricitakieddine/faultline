/** True when Supabase environment variables are present at build time.
 *  If not configured, Submit and Auth pages are hidden in production. */
export const isSupabaseConfigured = (): boolean => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return Boolean(url && key);
};

export type PublicRoute = '/' | '/workbench' | '/pricing' | '/pilot' | '/docs' | '/privacy';

const AUTH_ROUTES: Record<string, PublicRoute> = {
  '/submit': '/',
  '/auth': '/',
};

/** Redirect auth/submit routes to home when Supabase is not configured. */
export function redirectIfSupabaseMissing(pathname: string): PublicRoute | null {
  if (!isSupabaseConfigured() && AUTH_ROUTES[pathname]) {
    return AUTH_ROUTES[pathname];
  }
  return null;
}

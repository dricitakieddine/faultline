import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';

export type RouteLocation = {
  pathname: string;
  search: string;
  hash: string;
};

type RouterValue = RouteLocation & {
  navigate: (to: string, options?: { replace?: boolean }) => void;
};

const RouterContext = createContext<RouterValue | null>(null);

/** Vite `base`, for example '/faultline/'. On a custom domain it is '/'. */
const BASE = import.meta.env.BASE_URL || '/';
const BASE_NO_SLASH = BASE === '/' ? '' : BASE.replace(/\/+$/, '');

function normalizePath(pathname: string) {
  return pathname.replace(/\/+$/, '') || '/';
}

/** Turn an app path ('/workbench?tab=gates') into a deployable URL ('/faultline/workbench?tab=gates'). */
export function withBase(to: string) {
  if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(to) || to.startsWith('mailto:') || to.startsWith('tel:')) {
    return to;
  }
  const path = to.startsWith('/') ? to : `/${to}`;
  return `${BASE_NO_SLASH}${path}`;
}

/** Turn `window.location.pathname` into an app path by removing the deploy base. */
function stripBase(pathname: string) {
  if (!BASE_NO_SLASH) return normalizePath(pathname);
  if (pathname === BASE_NO_SLASH || pathname === `${BASE_NO_SLASH}/`) return '/';
  if (pathname.startsWith(`${BASE_NO_SLASH}/`)) {
    return normalizePath(pathname.slice(BASE_NO_SLASH.length));
  }
  return normalizePath(pathname);
}

function readLocation(): RouteLocation {
  return {
    pathname: stripBase(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<RouteLocation>(readLocation);

  useEffect(() => {
    const onPop = () => setLocation(readLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const url = new URL(withBase(to), window.location.origin);
    if (url.origin !== window.location.origin) {
      window.location.assign(url.href);
      return;
    }

    const next = `${normalizePath(url.pathname)}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (next !== current) {
      if (options?.replace) window.history.replaceState(null, '', next);
      else window.history.pushState(null, '', next);
    }

    setLocation({
      pathname: stripBase(url.pathname),
      search: url.search,
      hash: url.hash,
    });
  }, []);

  const value = useMemo(() => ({ ...location, navigate }), [location, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) throw new Error('useRouter must be used inside RouterProvider');
  return context;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
  ref?: Ref<HTMLAnchorElement>;
};

export function Link({ to, onClick, target, children, ref, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (target && target !== '_self') return;

    const url = new URL(withBase(to), window.location.origin);
    if (url.origin !== window.location.origin) return;

    event.preventDefault();
    navigate(to);
  };

  return (
    <a ref={ref} href={withBase(to)} target={target} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

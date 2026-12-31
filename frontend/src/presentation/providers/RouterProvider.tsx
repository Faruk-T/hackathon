import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  buildHashPath,
  parseHashRoute,
  type AppRoute,
} from '@presentation/routing/routeTypes';

export interface RouterContextValue {
  readonly route: AppRoute;
  readonly navigate: (target: AppRoute) => void;
  readonly navigateHash: (rawHash: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function readWindowHash(): string {
  if (typeof window === 'undefined') {
    return '#/';
  }
  return window.location.hash || '#/';
}

export interface RouterProviderProps {
  readonly children: ReactNode;
  readonly initialHash?: string;
}

export function RouterProvider({ children, initialHash }: RouterProviderProps) {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(initialHash ?? readWindowHash()),
  );

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const navigate = useCallback((target: AppRoute) => {
    const nextHash = buildHashPath(target);
    setRoute(target);
    if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const navigateHash = useCallback((rawHash: string) => {
    const parsed = parseHashRoute(rawHash);
    setRoute(parsed);
    if (typeof window !== 'undefined') {
      const normalized = rawHash.startsWith('#') ? rawHash : `#${rawHash}`;
      if (window.location.hash !== normalized) {
        window.location.hash = normalized;
      }
    }
  }, []);

  const value = useMemo<RouterContextValue>(
    () => ({ route, navigate, navigateHash }),
    [navigate, navigateHash, route],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider.');
  }
  return context;
}

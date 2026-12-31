import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ResolveActiveTenantUseCase } from '@application/useCases/ResolveActiveTenantUseCase';
import type { SwitchTenantUseCase } from '@application/useCases/SwitchTenantUseCase';
import type { Tenant } from '@domain/models/tenant';
import { isOriginAllowedForTenant } from '@domain/rules/tenantRules';
import { useContainer } from '@presentation/providers/ContainerProvider';

export interface TenantContextValue {
  readonly activeTenant: Tenant;
  readonly tenants: readonly Tenant[];
  readonly isCurrentOriginAllowed: boolean;
  readonly currentOrigin: string;
  readonly switchTenant: (slug: string) => Tenant;
  readonly refreshActiveTenant: (updated: Tenant) => void;
}

const TenantContext = createContext<TenantContextValue | null>(null);

function readCurrentOrigin(): string {
  if (typeof window === 'undefined' || !window.location?.origin) {
    return 'http://localhost:5173';
  }
  return window.location.origin;
}

export interface TenantProviderProps {
  readonly children: ReactNode;
  readonly resolveUseCase?: ResolveActiveTenantUseCase;
  readonly switchUseCase?: SwitchTenantUseCase;
  readonly originOverride?: string;
}

export function TenantProvider({
  children,
  resolveUseCase,
  switchUseCase,
  originOverride,
}: TenantProviderProps) {
  const appContainer = useContainer();
  const resolver = resolveUseCase ?? appContainer.resolveActiveTenant;
  const switcher = switchUseCase ?? appContainer.switchTenant;
  const currentOrigin = originOverride ?? readCurrentOrigin();

  const [tenants, setTenants] = useState<readonly Tenant[]>(() => resolver.listAvailable());
  const [activeTenant, setActiveTenant] = useState<Tenant>(() => resolver.execute(currentOrigin));

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-tenant', activeTenant.slug);
    root.style.setProperty('--hk-tenant-primary', activeTenant.primaryColor);
    root.style.setProperty('--hk-tenant-accent', activeTenant.accentColor);
  }, [activeTenant]);

  const switchTenant = useCallback(
    (slug: string): Tenant => {
      const normalized = slug.trim().toLowerCase();
      const inState = tenants.find((item) => item.slug.toLowerCase() === normalized);
      if (inState) {
        try {
          switcher.execute(slug);
        } catch {
          appContainer.ports.tenant.saveActiveTenantSlug(inState.slug);
        }
        setActiveTenant(inState);
        return inState;
      }

      const next = switcher.execute(slug);
      setActiveTenant(next);
      return next;
    },
    [appContainer.ports.tenant, switcher, tenants],
  );

  const refreshActiveTenant = useCallback(
    (updated: Tenant) => {
      setTenants((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setActiveTenant((prev) => (prev.id === updated.id ? updated : prev));
      appContainer.ports.tenant.saveActiveTenantSlug(updated.slug);
    },
    [appContainer.ports.tenant],
  );

  const isCurrentOriginAllowed = useMemo(
    () => isOriginAllowedForTenant(activeTenant, currentOrigin),
    [activeTenant, currentOrigin],
  );

  const value = useMemo<TenantContextValue>(
    () => ({
      activeTenant,
      tenants,
      isCurrentOriginAllowed,
      currentOrigin,
      switchTenant,
      refreshActiveTenant,
    }),
    [
      activeTenant,
      currentOrigin,
      isCurrentOriginAllowed,
      refreshActiveTenant,
      switchTenant,
      tenants,
    ],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider.');
  }
  return context;
}

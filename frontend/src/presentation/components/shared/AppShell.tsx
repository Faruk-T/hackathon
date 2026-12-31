import { useState, type ReactNode } from 'react';
import {
  Activity,
  Award,
  Building2,
  Calendar,
  FileCode2,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  LogIn,
  MailCheck,
  Scale,
  ShieldBan,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Button } from 'truncgil-uxigl';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { DEMO_INVITE_TOKENS } from '@infrastructure/mocks/MockInvitationAdapter';
import { BrandLogo } from '@presentation/components/shared/BrandLogo';
import { LocaleToggle } from '@presentation/components/shared/LocaleToggle';
import { TenantSwitcher } from '@presentation/components/shared/TenantSwitcher';
import { ThemeToggle } from '@presentation/components/shared/ThemeToggle';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';
import type { AppRoute } from '@presentation/routing/routeTypes';

interface NavEntry {
  readonly id: string;
  readonly labelKey: TranslationKey;
  readonly route?: AppRoute;
  readonly icon: ReactNode;
}

interface AuthNavEntry {
  readonly id: string;
  readonly labelKey: TranslationKey;
  readonly route: AppRoute;
  readonly icon: ReactNode;
}

const NAV_ENTRIES: readonly NavEntry[] = [
  { id: 'overview', labelKey: 'nav.overview', route: { name: 'overview' }, icon: <LayoutDashboard size={15} /> },
  {
    id: 'organization',
    labelKey: 'nav.organization',
    route: { name: 'tenant-settings' },
    icon: <Building2 size={15} />,
  },
  {
    id: 'events',
    labelKey: 'nav.events',
    route: { name: 'events-calendar' },
    icon: <Calendar size={15} />,
  },
  {
    id: 'form-builder',
    labelKey: 'nav.formBuilder',
    route: { name: 'form-builder' },
    icon: <FileCode2 size={15} />,
  },
  {
    id: 'applications',
    labelKey: 'nav.applications',
    route: { name: 'apply' },
    icon: <Users size={15} />,
  },
  { id: 'sessions', labelKey: 'nav.sessions', icon: <Activity size={15} /> },
  { id: 'github', labelKey: 'nav.github', icon: <GitBranch size={15} /> },
  { id: 'jury', labelKey: 'nav.jury', icon: <Scale size={15} /> },
  { id: 'transparency', labelKey: 'nav.transparency', icon: <Award size={15} /> },
];

const AUTH_NAV_ENTRIES: readonly AuthNavEntry[] = [
  { id: 'auth-login', labelKey: 'nav.auth.login', route: { name: 'login' }, icon: <LogIn size={15} /> },
  { id: 'auth-register', labelKey: 'nav.auth.register', route: { name: 'register' }, icon: <UserPlus size={15} /> },
  { id: 'auth-forgot', labelKey: 'nav.auth.forgot', route: { name: 'forgot-password' }, icon: <KeyRound size={15} /> },
  { id: 'auth-verify', labelKey: 'nav.auth.verify', route: { name: 'verify-email' }, icon: <MailCheck size={15} /> },
  {
    id: 'auth-invite',
    labelKey: 'nav.auth.invite',
    route: { name: 'invite', token: DEMO_INVITE_TOKENS.validMentor },
    icon: <ShieldCheck size={15} />,
  },
  {
    id: 'auth-forbidden',
    labelKey: 'nav.auth.forbidden',
    route: { name: 'forbidden', requiredRole: 'admin' },
    icon: <ShieldBan size={15} />,
  },
];

export interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const { route, navigate } = useRouter();
  const routeDefaultNav =
    route.name === 'tenant-settings'
      ? 'organization'
      : route.name === 'events-calendar'
        ? 'events'
        : route.name === 'form-builder'
          ? 'form-builder'
          : route.name === 'apply'
            ? 'applications'
            : 'overview';
  const [activeNavId, setActiveNavId] = useState<string>(routeDefaultNav);

  return (
    <div className="hk-shell" data-active-tenant={activeTenant.slug}>
      <header className="hk-header">
        <div className="hk-header-inner">
          <BrandLogo showWordmark showSubtitle emblemSrc={activeTenant.logoPath} />
          <div className="hk-header-controls">
            <TenantSwitcher />
            <ThemeToggle />
            <LocaleToggle />
          </div>
        </div>
      </header>

      <div className="hk-body">
        <aside className="hk-sidebar" aria-label={t('nav.overview')}>
          <nav className="hk-nav-list">
            {NAV_ENTRIES.map((item) => {
              const isActive = item.id === activeNavId;
              return (
                <Button
                  key={item.id}
                  variant={isActive ? 'filled' : 'glass'}
                  size="sm"
                  fullWidth
                  leadingIcon={item.icon}
                  onClick={() => {
                    setActiveNavId(item.id);
                    if (item.route) {
                      navigate(item.route);
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  data-testid={`nav-${item.id}`}
                >
                  {t(item.labelKey)}
                </Button>
              );
            })}
          </nav>

          <div className="hk-nav-divider" role="separator" />
          <span className="hk-nav-section-label">{t('nav.auth.sectionTitle')}</span>
          <nav className="hk-nav-list" aria-label={t('nav.auth.sectionTitle')}>
            {AUTH_NAV_ENTRIES.map((item) => (
              <Button
                key={item.id}
                variant="glass"
                size="sm"
                fullWidth
                leadingIcon={item.icon}
                onClick={() => navigate(item.route)}
                data-testid={`nav-${item.id}`}
              >
                {t(item.labelKey)}
              </Button>
            ))}
          </nav>
        </aside>

        <main className="hk-main">{children}</main>
      </div>

      <footer className="hk-footer">{t('footer.architectureNote')}</footer>
    </div>
  );
}

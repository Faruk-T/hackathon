import type { ReactNode } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card } from 'truncgil-uxigl';
import { BrandLogo } from '@presentation/components/shared/BrandLogo';
import { LocaleToggle } from '@presentation/components/shared/LocaleToggle';
import { TenantSwitcher } from '@presentation/components/shared/TenantSwitcher';
import { ThemeToggle } from '@presentation/components/shared/ThemeToggle';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export interface AuthLayoutProps {
  readonly title: string;
  readonly subtitle: string;
  readonly headerIcon?: ReactNode;
  readonly footer?: ReactNode;
  readonly testId?: string;
  readonly children: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  headerIcon,
  footer,
  testId,
  children,
}: AuthLayoutProps) {
  const { activeTenant } = useTenant();
  const { locale, t } = useLocale();
  const { navigate } = useRouter();
  const tenantTagline = locale === 'tr' ? activeTenant.taglineTr : activeTenant.taglineEn;

  return (
    <div className="hk-auth-shell" data-active-tenant={activeTenant.slug} data-testid={testId}>
      <header className="hk-header">
        <div className="hk-header-inner">
          <BrandLogo showWordmark showSubtitle emblemSrc={activeTenant.logoPath} />
          <div className="hk-header-controls">
            <Button
              variant="glass"
              size="sm"
              pill
              leadingIcon={<ArrowLeft size={14} />}
              onClick={() => navigate({ name: 'overview' })}
              data-testid="auth-back-overview"
            >
              {t('auth.layout.backToWorkspace')}
            </Button>
            <TenantSwitcher />
            <ThemeToggle />
            <LocaleToggle />
          </div>
        </div>
      </header>

      <main className="hk-auth-main">
        <div className="hk-auth-grid">
          <section className="hk-auth-aside" aria-label={t('auth.layout.eyebrow')}>
            <div className="hk-auth-aside-top">
              <span className="hk-eyebrow">
                <ShieldCheck size={14} />
                {t('auth.layout.eyebrow')}
              </span>
              <h1 className="hk-auth-aside-title">{t('auth.layout.panelTitle')}</h1>
              <p className="hk-auth-aside-desc">{tenantTagline}</p>
              <p className="hk-auth-aside-desc">{t('auth.layout.panelDesc')}</p>
            </div>

            <div className="hk-auth-mascot-box">
              <img
                src="/brand/hackathon-maskod.png"
                alt={t('brand.title')}
                className="hk-auth-mascot"
                width={96}
                height={96}
                decoding="async"
              />
              <div className="hk-auth-badges">
                <Badge variant="glass" tone="primary" size="sm" pill>
                  {t('auth.layout.badgeTenant', { tenant: activeTenant.name })}
                </Badge>
                <Badge variant="glass" tone="info" size="sm" pill>
                  {t('auth.layout.badgeSecurity')}
                </Badge>
                <Badge variant="glass" tone="success" size="sm" pill>
                  {t('auth.layout.badgeNoProctoring')}
                </Badge>
              </div>
            </div>
          </section>

          <Card
            variant="glass"
            material="regular"
            padding="lg"
            title={title}
            subtitle={subtitle}
            headerIcon={headerIcon}
            footer={footer}
            className="hk-auth-card"
            data-testid="auth-card"
          >
            {children}
          </Card>
        </div>
      </main>

      <footer className="hk-footer">{t('footer.architectureNote')}</footer>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { ArrowLeft, LogIn, ShieldBan } from 'lucide-react';
import { Card } from 'truncgil-uxigl';
import type { AuthSession, UserRole } from '@domain/models/auth';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { AuthLayout } from '@features/auth/components/AuthLayout';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { StatusBadge } from '@presentation/components/shared/StatusBadge';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

const ROLE_KEYS: Readonly<Record<UserRole, TranslationKey>> = {
  admin: 'role.admin',
  mentor: 'role.mentor',
  jury: 'role.jury',
  participant: 'role.participant',
};

export interface ForbiddenPageProps {
  readonly requiredRole?: UserRole;
}

export function ForbiddenPage({ requiredRole = 'admin' }: ForbiddenPageProps) {
  const { getAuthSession } = useContainer();
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const { navigate } = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    let active = true;
    void getAuthSession.execute().then((current) => {
      if (active) {
        setSession(current);
      }
    });
    return () => {
      active = false;
    };
  }, [getAuthSession]);

  const currentRole: UserRole = session?.user.role ?? 'participant';

  return (
    <AuthLayout
      title={t('forbidden.badge')}
      subtitle={t('forbidden.title')}
      headerIcon={<ShieldBan size={18} />}
      testId="forbidden-page"
    >
      <EmptyState
        showMascot
        badgeTone="danger"
        badgeLabel={t('forbidden.badge')}
        title={t('forbidden.title')}
        description={t('forbidden.desc')}
        testId="forbidden-empty-state"
        primaryAction={{
          label: t('forbidden.actionHome'),
          icon: <ArrowLeft size={15} />,
          onClick: () => navigate({ name: 'overview' }),
          testId: 'forbidden-home-btn',
        }}
        secondaryAction={{
          label: t('forbidden.actionSwitchAccount'),
          icon: <LogIn size={15} />,
          onClick: () => navigate({ name: 'login' }),
          testId: 'forbidden-login-btn',
        }}
      >
        <Card variant="tonal" padding="md" className="hk-forbidden-meta">
          <div className="hk-invite-row">
            <span>{t('forbidden.tenantLabel')}</span>
            <strong>{activeTenant.name}</strong>
          </div>
          <div className="hk-invite-row">
            <span>{t('forbidden.currentRoleLabel')}</span>
            <strong data-testid="forbidden-current-role">{t(ROLE_KEYS[currentRole])}</strong>
          </div>
          <div className="hk-invite-row">
            <span>{t('forbidden.requiredRoleLabel')}</span>
            <StatusBadge variant="invalid" label={t(ROLE_KEYS[requiredRole])} />
          </div>
        </Card>
      </EmptyState>
    </AuthLayout>
  );
}

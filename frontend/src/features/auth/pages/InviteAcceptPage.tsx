import { CheckCircle2, ClockAlert, ShieldCheck, XCircle } from 'lucide-react';
import { Alert, Button, Skeleton } from 'truncgil-uxigl';
import { AuthLayout } from '@features/auth/components/AuthLayout';
import { InviteDecisionPanel } from '@features/auth/components/InviteDecisionPanel';
import { InviteDemoSelector } from '@features/auth/components/InviteDemoSelector';
import { InviteSummaryCard } from '@features/auth/components/InviteSummaryCard';
import { useInvitationFlow } from '@features/auth/hooks/useInvitationFlow';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';

export interface InviteAcceptPageProps {
  readonly token: string;
}

export function InviteAcceptPage({ token }: InviteAcceptPageProps) {
  const { t } = useLocale();
  const { navigate } = useRouter();
  const flow = useInvitationFlow(token);

  const renderContent = () => {
    if (flow.loading || !flow.resolved) {
      return (
        <div className="hk-auth-form" data-testid="invite-loading">
          <Skeleton variant="rectangular" height={120} />
          <Skeleton variant="text" height={24} />
        </div>
      );
    }

    if (!flow.resolved.ok) {
      const isExpired = flow.resolved.status === 'expired';
      return (
        <div
          className="hk-auth-form"
          data-testid={isExpired ? 'invite-expired-state' : 'invite-invalid-state'}
        >
          {flow.resolved.invitation && <InviteSummaryCard invitation={flow.resolved.invitation} />}
          <EmptyState
            showMascot
            badgeTone="danger"
            badgeLabel={isExpired ? t('invite.status.expired') : t('invite.status.invalid')}
            title={isExpired ? t('invite.state.expiredTitle') : t('invite.state.invalidTitle')}
            description={isExpired ? t('invite.state.expiredDesc') : t('invite.state.invalidDesc')}
            icon={<ClockAlert size={28} />}
            primaryAction={{
              label: t('invite.action.goOverview'),
              onClick: () => navigate({ name: 'overview' }),
              testId: 'invite-error-home-btn',
            }}
            secondaryAction={{
              label: t('invite.action.goLogin'),
              onClick: () => navigate({ name: 'login' }),
              testId: 'invite-error-login-btn',
            }}
          />
        </div>
      );
    }

    const { invitation } = flow.resolved;
    const roleLabel =
      invitation.role === 'mentor' ? t('invite.role.mentor') : t('invite.role.jury');

    if (invitation.status === 'accepted' || invitation.status === 'declined') {
      const accepted = invitation.status === 'accepted';
      return (
        <div
          className="hk-auth-form"
          data-testid={accepted ? 'invite-accepted-state' : 'invite-declined-state'}
        >
          <InviteSummaryCard invitation={invitation} />
          <Alert
            tone={accepted ? 'success' : 'neutral'}
            variant="tonal"
            icon={accepted ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            title={accepted ? t('invite.state.acceptedTitle') : t('invite.state.declinedTitle')}
            description={
              accepted
                ? t('invite.state.acceptedDesc', { role: roleLabel })
                : t('invite.state.declinedDesc')
            }
          />
          <Button
            variant="filled"
            size="md"
            fullWidth
            onClick={() => navigate({ name: 'overview' })}
            data-testid="invite-done-home-btn"
          >
            {t('invite.action.goOverview')}
          </Button>
        </div>
      );
    }

    return (
      <InviteDecisionPanel
        invitation={invitation}
        roleLabel={roleLabel}
        roleConfirmed={flow.roleConfirmed}
        coiDeclared={flow.coiDeclared}
        mentorCommitmentAccepted={flow.mentorCommitmentAccepted}
        actionErrorKey={flow.actionErrorKey}
        submitting={flow.submitting}
        onRoleConfirmedChange={flow.setRoleConfirmed}
        onCoiDeclaredChange={flow.setCoiDeclared}
        onMentorCommitmentChange={flow.setMentorCommitmentAccepted}
        onAccept={() => void flow.handleAccept(invitation)}
        onDecline={() => void flow.handleDecline(invitation)}
      />
    );
  };

  return (
    <AuthLayout
      title={t('invite.page.title')}
      subtitle={t('invite.page.subtitle')}
      headerIcon={<ShieldCheck size={18} />}
      testId="invite-accept-page"
    >
      <div className="hk-auth-form">
        <InviteDemoSelector
          activeToken={token}
          onSelectToken={(nextToken) => navigate({ name: 'invite', token: nextToken })}
        />
        {renderContent()}
      </div>
    </AuthLayout>
  );
}

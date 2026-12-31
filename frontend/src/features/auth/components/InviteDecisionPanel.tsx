import { CheckCircle2, XCircle } from 'lucide-react';
import { Alert, Button, Checkbox } from 'truncgil-uxigl';
import type { InvitationDetails, InvitationErrorKey } from '@domain/models/invitation';
import { InviteSummaryCard } from '@features/auth/components/InviteSummaryCard';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface InviteDecisionPanelProps {
  readonly invitation: InvitationDetails;
  readonly roleLabel: string;
  readonly roleConfirmed: boolean;
  readonly coiDeclared: boolean;
  readonly mentorCommitmentAccepted: boolean;
  readonly actionErrorKey: InvitationErrorKey | null;
  readonly submitting: 'accept' | 'decline' | null;
  readonly onRoleConfirmedChange: (value: boolean) => void;
  readonly onCoiDeclaredChange: (value: boolean) => void;
  readonly onMentorCommitmentChange: (value: boolean) => void;
  readonly onAccept: () => void;
  readonly onDecline: () => void;
}

export function InviteDecisionPanel({
  invitation,
  roleLabel,
  roleConfirmed,
  coiDeclared,
  mentorCommitmentAccepted,
  actionErrorKey,
  submitting,
  onRoleConfirmedChange,
  onCoiDeclaredChange,
  onMentorCommitmentChange,
  onAccept,
  onDecline,
}: InviteDecisionPanelProps) {
  const { t } = useLocale();

  return (
    <div className="hk-auth-form" data-testid="invite-valid-state">
      <InviteSummaryCard invitation={invitation} />

      {actionErrorKey && (
        <Alert
          tone="danger"
          variant="tonal"
          title={t('invite.toast.errorTitle')}
          description={t(actionErrorKey)}
        />
      )}

      <Checkbox
        id="invite-confirm-role"
        name="roleConfirmed"
        variant="box"
        value={roleConfirmed}
        onChange={onRoleConfirmedChange}
        label={t('invite.checkbox.roleConfirmLabel', { role: roleLabel })}
        description={t('invite.checkbox.roleConfirmDesc')}
        required
        data-testid="invite-role-checkbox"
      />

      {(invitation.role === 'jury' || invitation.requiresCoiDeclaration) && (
        <Checkbox
          id="invite-confirm-coi"
          name="coiDeclared"
          variant="box"
          tone="warning"
          value={coiDeclared}
          onChange={onCoiDeclaredChange}
          label={t('invite.checkbox.coiLabel')}
          description={t('invite.checkbox.coiDesc')}
          required
          data-testid="invite-coi-checkbox"
        />
      )}

      {invitation.role === 'mentor' && (
        <Checkbox
          id="invite-confirm-mentor"
          name="mentorCommitment"
          variant="box"
          value={mentorCommitmentAccepted}
          onChange={onMentorCommitmentChange}
          label={t('invite.checkbox.mentorLabel')}
          description={t('invite.checkbox.mentorDesc')}
          required
          data-testid="invite-mentor-checkbox"
        />
      )}

      <div className="hk-auth-actions-row">
        <Button
          variant="filled"
          size="md"
          fullWidth
          loading={submitting === 'accept'}
          loadingText={t('invite.action.accepting')}
          leadingIcon={<CheckCircle2 size={16} />}
          onClick={onAccept}
          data-testid="invite-accept-btn"
        >
          {t('invite.action.accept')}
        </Button>
        <Button
          variant="outlined"
          size="md"
          fullWidth
          loading={submitting === 'decline'}
          loadingText={t('invite.action.declining')}
          leadingIcon={<XCircle size={16} />}
          onClick={onDecline}
          data-testid="invite-decline-btn"
        >
          {t('invite.action.decline')}
        </Button>
      </div>
    </div>
  );
}

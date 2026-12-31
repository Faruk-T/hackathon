import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { Alert, Badge, Card } from 'truncgil-uxigl';
import type { InvitationDetails, InvitationStatus } from '@domain/models/invitation';
import type { StatusVariant } from '@domain/models/theme';
import { formatUtcTimestamp } from '@features/auth/utils/formatUtcTimestamp';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { StatusBadge } from '@presentation/components/shared/StatusBadge';
import { useLocale } from '@presentation/providers/LocaleProvider';

const STATUS_TO_VARIANT: Readonly<Record<InvitationStatus, StatusVariant>> = {
  valid: 'active',
  expired: 'invalid',
  invalid: 'invalid',
  accepted: 'locked',
  declined: 'offline',
};

const STATUS_LABEL_KEYS: Readonly<Record<InvitationStatus, TranslationKey>> = {
  valid: 'invite.status.valid',
  expired: 'invite.status.expired',
  invalid: 'invite.status.invalid',
  accepted: 'invite.status.accepted',
  declined: 'invite.status.declined',
};

export interface InviteSummaryCardProps {
  readonly invitation: InvitationDetails;
}

export function InviteSummaryCard({ invitation }: InviteSummaryCardProps) {
  const { locale, t } = useLocale();
  const hackathonTitle = locale === 'tr' ? invitation.hackathonTitleTr : invitation.hackathonTitleEn;
  const trackTitle = locale === 'tr' ? invitation.trackTitleTr : invitation.trackTitleEn;
  const mentorNote = locale === 'tr' ? invitation.mentorQuotaNoteTr : invitation.mentorQuotaNoteEn;
  const roleLabel =
    invitation.role === 'mentor' ? t('invite.role.mentor') : t('invite.role.jury');

  return (
    <Card variant="tonal" padding="md" className="hk-invite-summary" data-testid="invite-summary-card">
      <div className="hk-invite-summary-head">
        <Badge
          variant="glass"
          tone={invitation.role === 'jury' ? 'warning' : 'primary'}
          size="sm"
          pill
          data-testid="invite-role-badge"
        >
          {t('invite.summary.roleLabel')}: {roleLabel}
        </Badge>
        <StatusBadge
          variant={STATUS_TO_VARIANT[invitation.status]}
          label={t(STATUS_LABEL_KEYS[invitation.status])}
        />
      </div>

      <dl className="hk-invite-dl">
        <div className="hk-invite-row">
          <dt>{t('invite.summary.organization')}</dt>
          <dd>{invitation.tenantName}</dd>
        </div>
        <div className="hk-invite-row">
          <dt>{t('invite.summary.hackathon')}</dt>
          <dd>{hackathonTitle}</dd>
        </div>
        <div className="hk-invite-row">
          <dt>{t('invite.summary.track')}</dt>
          <dd>{trackTitle}</dd>
        </div>
        <div className="hk-invite-row">
          <dt>{t('invite.summary.invitee')}</dt>
          <dd>
            {invitation.inviteeName} ({invitation.inviteeEmail})
          </dd>
        </div>
        <div className="hk-invite-row">
          <dt>{t('invite.summary.inviter')}</dt>
          <dd>{invitation.inviterName}</dd>
        </div>
        <div className="hk-invite-row">
          <dt>{t('invite.summary.expiresAt')}</dt>
          <dd data-testid="invite-expires-utc">
            {formatUtcTimestamp(invitation.expiresAtIso, locale)}
          </dd>
        </div>
      </dl>

      {invitation.requiresCoiDeclaration && (
        <Alert
          tone="warning"
          variant="tonal"
          icon={<ShieldAlert size={17} />}
          title={t('invite.policy.coiTitle')}
          description={t('invite.policy.coiDesc')}
        />
      )}

      {invitation.role === 'mentor' && mentorNote && (
        <Alert
          tone="info"
          variant="tonal"
          icon={<ShieldCheck size={17} />}
          title={t('invite.policy.mentorTitle')}
          description={mentorNote}
        />
      )}
    </Card>
  );
}

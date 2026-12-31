import { useEffect, useState } from 'react';
import { useOptionalToast } from 'truncgil-uxigl';
import type {
  InvitationDetails,
  InvitationErrorKey,
  InvitationResolveResult,
} from '@domain/models/invitation';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';

export function useInvitationFlow(token: string) {
  const { resolveInvitation, acceptInvitation, declineInvitation } = useContainer();
  const { t } = useLocale();
  const toast = useOptionalToast();

  const [loading, setLoading] = useState(true);
  const [resolved, setResolved] = useState<InvitationResolveResult | null>(null);
  const [roleConfirmed, setRoleConfirmed] = useState(false);
  const [coiDeclared, setCoiDeclared] = useState(false);
  const [mentorCommitmentAccepted, setMentorCommitmentAccepted] = useState(false);
  const [actionErrorKey, setActionErrorKey] = useState<InvitationErrorKey | null>(null);
  const [submitting, setSubmitting] = useState<'accept' | 'decline' | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRoleConfirmed(false);
    setCoiDeclared(false);
    setMentorCommitmentAccepted(false);
    setActionErrorKey(null);

    void resolveInvitation.execute(token).then((result) => {
      if (!cancelled) {
        setResolved(result);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [resolveInvitation, token]);

  const handleAccept = async (invitation: InvitationDetails) => {
    setSubmitting('accept');
    setActionErrorKey(null);

    const result = await acceptInvitation.execute({
      token: invitation.token,
      roleConfirmed,
      coiDeclared,
      mentorCommitmentAccepted,
    });
    setSubmitting(null);

    if (!result.ok) {
      setActionErrorKey(result.errorKey);
      toast?.notify({
        title: t('invite.toast.errorTitle'),
        description: t(result.errorKey),
        tone: 'danger',
      });
      return;
    }

    setResolved({ ok: true, invitation: result.invitation });
    const roleLabel =
      result.invitation.role === 'mentor' ? t('invite.role.mentor') : t('invite.role.jury');
    toast?.notify({
      title: t('invite.toast.acceptedTitle'),
      description: t('invite.toast.acceptedDesc', {
        role: roleLabel,
        tenant: result.invitation.tenantName,
      }),
      tone: 'success',
    });
  };

  const handleDecline = async (invitation: InvitationDetails) => {
    setSubmitting('decline');
    setActionErrorKey(null);

    const result = await declineInvitation.execute(invitation.token);
    setSubmitting(null);

    if (!result.ok) {
      setActionErrorKey(result.errorKey);
      toast?.notify({
        title: t('invite.toast.errorTitle'),
        description: t(result.errorKey),
        tone: 'danger',
      });
      return;
    }

    setResolved({ ok: true, invitation: result.invitation });
    toast?.notify({
      title: t('invite.toast.declinedTitle'),
      description: t('invite.toast.declinedDesc'),
      tone: 'warning',
    });
  };

  return {
    loading,
    resolved,
    roleConfirmed,
    coiDeclared,
    mentorCommitmentAccepted,
    actionErrorKey,
    submitting,
    setRoleConfirmed,
    setCoiDeclared,
    setMentorCommitmentAccepted,
    handleAccept,
    handleDecline,
  };
}

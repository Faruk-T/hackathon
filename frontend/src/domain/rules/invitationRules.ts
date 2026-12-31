import type {
  AcceptInvitationRequest,
  InvitationDetails,
  InvitationErrorKey,
  InvitationStatus,
} from '@domain/models/invitation';

export function isInvitationExpired(expiresAtIso: string, nowMs: number = Date.now()): boolean {
  const expiresMs = Date.parse(expiresAtIso);
  if (Number.isNaN(expiresMs)) {
    return true;
  }
  return expiresMs <= nowMs;
}

export function evaluateEffectiveInvitationStatus(
  invitation: InvitationDetails,
  nowMs: number = Date.now(),
): InvitationStatus {
  if (invitation.status === 'accepted' || invitation.status === 'declined') {
    return invitation.status;
  }
  if (invitation.status === 'invalid') {
    return 'invalid';
  }
  if (invitation.status === 'expired' || isInvitationExpired(invitation.expiresAtIso, nowMs)) {
    return 'expired';
  }
  return 'valid';
}

export function validateInvitationAcceptance(
  invitation: InvitationDetails,
  request: AcceptInvitationRequest,
  nowMs: number = Date.now(),
): InvitationErrorKey | null {
  const status = evaluateEffectiveInvitationStatus(invitation, nowMs);

  if (status === 'accepted' || status === 'declined') {
    return 'invite.error.alreadyProcessed';
  }
  if (status === 'invalid') {
    return 'invite.error.notFound';
  }
  if (status === 'expired') {
    return 'invite.error.expired';
  }
  if (!request.roleConfirmed) {
    return 'invite.error.roleConfirmationRequired';
  }
  if (
    (invitation.role === 'jury' || invitation.requiresCoiDeclaration) &&
    !request.coiDeclared
  ) {
    return 'invite.error.coiDeclarationRequired';
  }
  if (invitation.role === 'mentor' && !request.mentorCommitmentAccepted) {
    return 'invite.error.mentorCommitmentRequired';
  }

  return null;
}

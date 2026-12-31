export type InviteRole = 'mentor' | 'jury';

export const INVITE_ROLES: readonly InviteRole[] = ['mentor', 'jury'] as const;

export type InvitationStatus = 'valid' | 'expired' | 'invalid' | 'accepted' | 'declined';

export const INVITATION_STATUSES: readonly InvitationStatus[] = [
  'valid',
  'expired',
  'invalid',
  'accepted',
  'declined',
] as const;

export function isInviteRole(value: unknown): value is InviteRole {
  return value === 'mentor' || value === 'jury';
}

export type InvitationErrorKey =
  | 'invite.error.tokenEmpty'
  | 'invite.error.notFound'
  | 'invite.error.expired'
  | 'invite.error.alreadyProcessed'
  | 'invite.error.roleConfirmationRequired'
  | 'invite.error.coiDeclarationRequired'
  | 'invite.error.mentorCommitmentRequired';

export interface InvitationDetails {
  readonly token: string;
  readonly status: InvitationStatus;
  readonly role: InviteRole;
  readonly inviteeName: string;
  readonly inviteeEmail: string;
  readonly inviterName: string;
  readonly tenantSlug: string;
  readonly tenantName: string;
  readonly hackathonTitleTr: string;
  readonly hackathonTitleEn: string;
  readonly trackTitleTr: string;
  readonly trackTitleEn: string;
  readonly expiresAtIso: string;
  readonly requiresCoiDeclaration: boolean;
  readonly mentorQuotaNoteTr?: string;
  readonly mentorQuotaNoteEn?: string;
}

export interface AcceptInvitationRequest {
  readonly token: string;
  readonly roleConfirmed: boolean;
  readonly coiDeclared: boolean;
  readonly mentorCommitmentAccepted: boolean;
}

export type InvitationResolveResult =
  | { readonly ok: true; readonly invitation: InvitationDetails }
  | {
      readonly ok: false;
      readonly status: 'invalid' | 'expired';
      readonly errorKey: InvitationErrorKey;
      readonly invitation?: InvitationDetails;
    };

export type InvitationActionResult =
  | { readonly ok: true; readonly invitation: InvitationDetails }
  | { readonly ok: false; readonly errorKey: InvitationErrorKey };

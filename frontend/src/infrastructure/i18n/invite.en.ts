import type { InviteTranslationDictionary } from '@infrastructure/i18n/invite.tr';

export const INVITE_MESSAGES_EN: InviteTranslationDictionary = {
  'nav.auth.invite': 'Signed Invite Accept',
  'nav.auth.forbidden': '403 Forbidden Screen',
  'invite.page.title': 'Accept Signed Role Invitation',
  'invite.page.subtitle': 'Review your cryptographically signed link and confirm your hackathon role.',
  'invite.demo.label': 'Preview Invitation State:',
  'invite.demo.mentor': 'Valid Mentor',
  'invite.demo.juryCoi': 'Valid Jury + COI',
  'invite.demo.expired': 'Expired Link',
  'invite.demo.invalid': 'Invalid Token',
  'invite.summary.organization': 'Organization',
  'invite.summary.hackathon': 'Hackathon Event',
  'invite.summary.track': 'Track',
  'invite.summary.inviter': 'Invited By',
  'invite.summary.invitee': 'Invitee',
  'invite.summary.expiresAt': 'Expires At (UTC)',
  'invite.summary.roleLabel': 'Assigned Role',
  'invite.role.mentor': '1:1 Mentor',
  'invite.role.jury': 'Jury Member',
  'invite.status.valid': 'Signed Invite Valid',
  'invite.status.expired': 'Expired',
  'invite.status.invalid': 'Invalid Signature',
  'invite.status.accepted': 'Invitation Accepted',
  'invite.status.declined': 'Invitation Declined',
  'invite.policy.coiTitle': 'Mandatory Conflict of Interest (COI) Guard',
  'invite.policy.coiDesc':
    'Evaluating teams where you serve as a 1:1 mentor or hold a conflict of interest is automatically blocked by the platform.',
  'invite.policy.mentorTitle': '1:1 Mentor Capacity Commitment',
  'invite.checkbox.roleConfirmLabel':
    'I accept the {role} role and assigned track responsibilities',
  'invite.checkbox.roleConfirmDesc':
    'Once confirmed, your permissions become active exclusively within this organization tenant.',
  'invite.checkbox.coiLabel': 'I have read and accept the Conflict of Interest (COI) declaration',
  'invite.checkbox.coiDesc':
    'I agree to the automatic COI scoring block for any team I mentor or am affiliated with.',
  'invite.checkbox.mentorLabel': 'I confirm the 1:1 mentor guidance and cutoff commitment',
  'invite.checkbox.mentorDesc':
    'I agree to guide my single assigned team throughout the hackathon and uphold ends_at cutoff rules.',
  'invite.action.accept': 'Accept Invite & Confirm Role',
  'invite.action.accepting': 'Confirming...',
  'invite.action.decline': 'Decline Invite',
  'invite.action.declining': 'Declining...',
  'invite.action.goOverview': 'Open Workspace',
  'invite.action.goLogin': 'Go to Sign In',
  'invite.toast.acceptedTitle': 'Invitation accepted',
  'invite.toast.acceptedDesc': 'Your {role} role is now active for {tenant}.',
  'invite.toast.declinedTitle': 'Invitation declined',
  'invite.toast.declinedDesc': 'The signed invitation has been declined and logged.',
  'invite.toast.errorTitle': 'Unable to complete invitation action',
  'invite.state.expiredTitle': 'Invitation Link Has Expired',
  'invite.state.expiredDesc':
    'This signed invitation link is past its expiration timestamp. Please request a fresh invitation from the organizer.',
  'invite.state.invalidTitle': 'Invalid or Unverifiable Invitation Link',
  'invite.state.invalidDesc':
    'The invitation signature could not be verified or has been revoked. Please check the full link in your email.',
  'invite.state.acceptedTitle': 'Your Role Is Already Confirmed',
  'invite.state.acceptedDesc':
    'Your {role} invitation has been accepted. You can proceed directly to your workspace.',
  'invite.state.declinedTitle': 'Invitation Declined',
  'invite.state.declinedDesc':
    'This invitation was declined and cannot be reactivated. Contact the organizer if you need a new invite.',
  'invite.error.tokenEmpty': 'Invitation token is missing.',
  'invite.error.notFound': 'Invalid or unrecognized invitation link.',
  'invite.error.expired': 'This invitation link has expired.',
  'invite.error.alreadyProcessed': 'This invitation has already been processed.',
  'invite.error.roleConfirmationRequired':
    'You must check the role confirmation box to accept this invitation.',
  'invite.error.coiDeclarationRequired':
    'Confirming the Conflict of Interest (COI) declaration is mandatory for jury invitations.',
  'invite.error.mentorCommitmentRequired':
    'Confirming the 1:1 mentor commitment is mandatory for mentor invitations.',
  'forbidden.badge': 'HTTP 403 · Access Forbidden',
  'forbidden.title': 'You Do Not Have Permission to Access This Area',
  'forbidden.desc':
    'Your current role or organization context does not grant access to this screen. Sign in with an authorized account or return to the command overview.',
  'forbidden.currentRoleLabel': 'Current Session Role',
  'forbidden.requiredRoleLabel': 'Required Role',
  'forbidden.tenantLabel': 'Active Organization',
  'forbidden.actionHome': 'Back to Command Overview',
  'forbidden.actionSwitchAccount': 'Sign In With Another Account',
  'empty.defaultBadge': 'Empty State',
  'empty.defaultTitle': 'Nothing to Display Yet',
  'empty.defaultDesc': 'There are no active records available in this section.',
};

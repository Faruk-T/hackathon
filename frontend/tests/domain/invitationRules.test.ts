import { describe, expect, it } from 'vitest';
import {
  INVITATION_STATUSES,
  INVITE_ROLES,
  isInviteRole,
  type InvitationDetails,
} from '@domain/models/invitation';
import {
  evaluateEffectiveInvitationStatus,
  isInvitationExpired,
  validateInvitationAcceptance,
} from '@domain/rules/invitationRules';

const BASE_MENTOR_INVITE: InvitationDetails = {
  token: 'mentor-2027-valid',
  status: 'valid',
  role: 'mentor',
  inviteeName: 'Mert Kaya',
  inviteeEmail: 'mert@truncgil.com',
  inviterName: 'Elif Yılmaz',
  tenantSlug: 'truncgil-teknoloji',
  tenantName: 'Trunçgil Teknoloji',
  hackathonTitleTr: 'Hackathon 2027',
  hackathonTitleEn: 'Hackathon 2027',
  trackTitleTr: 'AI',
  trackTitleEn: 'AI',
  expiresAtIso: '2028-04-15T20:00:00.000Z',
  requiresCoiDeclaration: false,
};

const BASE_JURY_INVITE: InvitationDetails = {
  ...BASE_MENTOR_INVITE,
  token: 'jury-2027-coi',
  role: 'jury',
  requiresCoiDeclaration: true,
};

describe('Domain Invitation Rules', () => {
  it('exposes role/status catalogs and guards', () => {
    expect(INVITE_ROLES).toEqual(['mentor', 'jury']);
    expect(INVITATION_STATUSES).toContain('expired');
    expect(isInviteRole('jury')).toBe(true);
    expect(isInviteRole('participant')).toBe(false);
  });

  it('checks UTC expiration boundaries accurately (1s before vs 1s after)', () => {
    const expiresAt = '2027-04-15T20:00:00.000Z';
    const oneSecondBefore = Date.parse('2027-04-15T19:59:59.000Z');
    const exactMoment = Date.parse('2027-04-15T20:00:00.000Z');
    const oneSecondAfter = Date.parse('2027-04-15T20:00:01.000Z');

    expect(isInvitationExpired(expiresAt, oneSecondBefore)).toBe(false);
    expect(isInvitationExpired(expiresAt, exactMoment)).toBe(true);
    expect(isInvitationExpired(expiresAt, oneSecondAfter)).toBe(true);
    expect(isInvitationExpired('not-a-date', oneSecondBefore)).toBe(true);
  });

  it('evaluates effective invitation status across valid, expired, invalid, accepted, declined', () => {
    const before = Date.parse('2027-04-15T19:00:00.000Z');
    const after = Date.parse('2028-04-15T21:00:00.000Z');

    expect(evaluateEffectiveInvitationStatus(BASE_MENTOR_INVITE, before)).toBe('valid');
    expect(evaluateEffectiveInvitationStatus(BASE_MENTOR_INVITE, after)).toBe('expired');
    expect(
      evaluateEffectiveInvitationStatus({ ...BASE_MENTOR_INVITE, status: 'accepted' }, after),
    ).toBe('accepted');
    expect(
      evaluateEffectiveInvitationStatus({ ...BASE_MENTOR_INVITE, status: 'declined' }, before),
    ).toBe('declined');
    expect(
      evaluateEffectiveInvitationStatus({ ...BASE_MENTOR_INVITE, status: 'invalid' }, before),
    ).toBe('invalid');
  });

  it('enforces role confirmation, jury COI declaration, and 1:1 mentor commitment', () => {
    const now = Date.parse('2027-04-10T10:00:00.000Z');

    expect(
      validateInvitationAcceptance(
        BASE_MENTOR_INVITE,
        {
          token: BASE_MENTOR_INVITE.token,
          roleConfirmed: false,
          coiDeclared: false,
          mentorCommitmentAccepted: true,
        },
        now,
      ),
    ).toBe('invite.error.roleConfirmationRequired');

    expect(
      validateInvitationAcceptance(
        BASE_MENTOR_INVITE,
        {
          token: BASE_MENTOR_INVITE.token,
          roleConfirmed: true,
          coiDeclared: false,
          mentorCommitmentAccepted: false,
        },
        now,
      ),
    ).toBe('invite.error.mentorCommitmentRequired');

    expect(
      validateInvitationAcceptance(
        BASE_MENTOR_INVITE,
        {
          token: BASE_MENTOR_INVITE.token,
          roleConfirmed: true,
          coiDeclared: false,
          mentorCommitmentAccepted: true,
        },
        now,
      ),
    ).toBeNull();

    expect(
      validateInvitationAcceptance(
        BASE_JURY_INVITE,
        {
          token: BASE_JURY_INVITE.token,
          roleConfirmed: true,
          coiDeclared: false,
          mentorCommitmentAccepted: false,
        },
        now,
      ),
    ).toBe('invite.error.coiDeclarationRequired');

    expect(
      validateInvitationAcceptance(
        BASE_JURY_INVITE,
        {
          token: BASE_JURY_INVITE.token,
          roleConfirmed: true,
          coiDeclared: true,
          mentorCommitmentAccepted: false,
        },
        now,
      ),
    ).toBeNull();

    expect(
      validateInvitationAcceptance(
        { ...BASE_MENTOR_INVITE, status: 'expired' },
        {
          token: BASE_MENTOR_INVITE.token,
          roleConfirmed: true,
          coiDeclared: true,
          mentorCommitmentAccepted: true,
        },
        now,
      ),
    ).toBe('invite.error.expired');

    expect(
      validateInvitationAcceptance(
        { ...BASE_MENTOR_INVITE, status: 'accepted' },
        {
          token: BASE_MENTOR_INVITE.token,
          roleConfirmed: true,
          coiDeclared: true,
          mentorCommitmentAccepted: true,
        },
        now,
      ),
    ).toBe('invite.error.alreadyProcessed');
  });
});

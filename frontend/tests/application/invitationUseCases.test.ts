import { describe, expect, it, vi } from 'vitest';
import { AcceptInvitationUseCase } from '@application/useCases/AcceptInvitationUseCase';
import { DeclineInvitationUseCase } from '@application/useCases/DeclineInvitationUseCase';
import { ResolveInvitationUseCase } from '@application/useCases/ResolveInvitationUseCase';
import {
  DEMO_INVITE_TOKENS,
  MockInvitationAdapter,
} from '@infrastructure/mocks/MockInvitationAdapter';

const FIXED_NOW = Date.parse('2027-04-10T10:00:00.000Z');

describe('Application Invitation Use Cases', () => {
  it('ResolveInvitationUseCase distinguishes empty, invalid, expired, and valid tokens', async () => {
    const adapter = new MockInvitationAdapter();
    const resolveUseCase = new ResolveInvitationUseCase(adapter);

    const empty = await resolveUseCase.execute('   ', FIXED_NOW);
    expect(empty.ok).toBe(false);
    if (!empty.ok) {
      expect(empty.errorKey).toBe('invite.error.tokenEmpty');
    }

    const notFound = await resolveUseCase.execute(DEMO_INVITE_TOKENS.invalid, FIXED_NOW);
    expect(notFound.ok).toBe(false);
    if (!notFound.ok) {
      expect(notFound.status).toBe('invalid');
      expect(notFound.errorKey).toBe('invite.error.notFound');
    }

    const expired = await resolveUseCase.execute(DEMO_INVITE_TOKENS.expired, FIXED_NOW);
    expect(expired.ok).toBe(false);
    if (!expired.ok) {
      expect(expired.status).toBe('expired');
      expect(expired.invitation?.token).toBe(DEMO_INVITE_TOKENS.expired);
    }

    const valid = await resolveUseCase.execute(DEMO_INVITE_TOKENS.validJuryCoi, FIXED_NOW);
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.invitation.role).toBe('jury');
      expect(valid.invitation.requiresCoiDeclaration).toBe(true);
    }
  });

  it('AcceptInvitationUseCase blocks COI-unconfirmed and expired invites without calling port.accept', async () => {
    const adapter = new MockInvitationAdapter();
    const acceptSpy = vi.spyOn(adapter, 'acceptInvitation');
    const acceptUseCase = new AcceptInvitationUseCase(adapter);

    const missingCoi = await acceptUseCase.execute(
      {
        token: DEMO_INVITE_TOKENS.validJuryCoi,
        roleConfirmed: true,
        coiDeclared: false,
        mentorCommitmentAccepted: false,
      },
      FIXED_NOW,
    );
    expect(missingCoi.ok).toBe(false);
    if (!missingCoi.ok) {
      expect(missingCoi.errorKey).toBe('invite.error.coiDeclarationRequired');
    }
    expect(acceptSpy).not.toHaveBeenCalled();

    const expired = await acceptUseCase.execute(
      {
        token: DEMO_INVITE_TOKENS.expired,
        roleConfirmed: true,
        coiDeclared: true,
        mentorCommitmentAccepted: true,
      },
      FIXED_NOW,
    );
    expect(expired.ok).toBe(false);
    if (!expired.ok) {
      expect(expired.errorKey).toBe('invite.error.expired');
    }
    expect(acceptSpy).not.toHaveBeenCalled();

    const accepted = await acceptUseCase.execute(
      {
        token: DEMO_INVITE_TOKENS.validJuryCoi,
        roleConfirmed: true,
        coiDeclared: true,
        mentorCommitmentAccepted: false,
      },
      FIXED_NOW,
    );
    expect(accepted.ok).toBe(true);
    if (accepted.ok) {
      expect(accepted.invitation.status).toBe('accepted');
    }
    expect(acceptSpy).toHaveBeenCalledTimes(1);

    const repeat = await acceptUseCase.execute(
      {
        token: DEMO_INVITE_TOKENS.validJuryCoi,
        roleConfirmed: true,
        coiDeclared: true,
        mentorCommitmentAccepted: false,
      },
      FIXED_NOW,
    );
    expect(repeat.ok).toBe(false);
    if (!repeat.ok) {
      expect(repeat.errorKey).toBe('invite.error.alreadyProcessed');
    }
  });

  it('DeclineInvitationUseCase declines valid invitations and blocks expired or processed ones', async () => {
    const adapter = new MockInvitationAdapter();
    const declineUseCase = new DeclineInvitationUseCase(adapter);

    const expired = await declineUseCase.execute(DEMO_INVITE_TOKENS.expired, FIXED_NOW);
    expect(expired.ok).toBe(false);

    const declined = await declineUseCase.execute(DEMO_INVITE_TOKENS.validMentor, FIXED_NOW);
    expect(declined.ok).toBe(true);
    if (declined.ok) {
      expect(declined.invitation.status).toBe('declined');
    }

    const repeat = await declineUseCase.execute(DEMO_INVITE_TOKENS.validMentor, FIXED_NOW);
    expect(repeat.ok).toBe(false);
    if (!repeat.ok) {
      expect(repeat.errorKey).toBe('invite.error.alreadyProcessed');
    }
  });
});

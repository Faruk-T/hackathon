import type { InvitationActionResult } from '@domain/models/invitation';
import type { InvitationPort } from '@domain/ports/InvitationPort';
import { evaluateEffectiveInvitationStatus } from '@domain/rules/invitationRules';

export class DeclineInvitationUseCase {
  constructor(private readonly invitationPort: InvitationPort) {}

  async execute(rawToken: string, nowMs: number = Date.now()): Promise<InvitationActionResult> {
    const token = rawToken.trim();
    if (!token) {
      return { ok: false, errorKey: 'invite.error.tokenEmpty' };
    }

    const invitation = await this.invitationPort.resolveInvitation(token);
    if (!invitation) {
      return { ok: false, errorKey: 'invite.error.notFound' };
    }

    const status = evaluateEffectiveInvitationStatus(invitation, nowMs);
    if (status === 'expired') {
      return { ok: false, errorKey: 'invite.error.expired' };
    }
    if (status === 'invalid') {
      return { ok: false, errorKey: 'invite.error.notFound' };
    }
    if (status === 'accepted' || status === 'declined') {
      return { ok: false, errorKey: 'invite.error.alreadyProcessed' };
    }

    const updated = await this.invitationPort.declineInvitation(token);
    return { ok: true, invitation: updated };
  }
}

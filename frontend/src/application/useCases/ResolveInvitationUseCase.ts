import type { InvitationResolveResult } from '@domain/models/invitation';
import type { InvitationPort } from '@domain/ports/InvitationPort';
import { evaluateEffectiveInvitationStatus } from '@domain/rules/invitationRules';

export class ResolveInvitationUseCase {
  constructor(private readonly invitationPort: InvitationPort) {}

  async execute(rawToken: string, nowMs: number = Date.now()): Promise<InvitationResolveResult> {
    const token = rawToken.trim();
    if (!token) {
      return {
        ok: false,
        status: 'invalid',
        errorKey: 'invite.error.tokenEmpty',
      };
    }

    const invitation = await this.invitationPort.resolveInvitation(token);
    if (!invitation) {
      return {
        ok: false,
        status: 'invalid',
        errorKey: 'invite.error.notFound',
      };
    }

    const effectiveStatus = evaluateEffectiveInvitationStatus(invitation, nowMs);
    if (effectiveStatus === 'invalid') {
      return {
        ok: false,
        status: 'invalid',
        errorKey: 'invite.error.notFound',
      };
    }
    if (effectiveStatus === 'expired') {
      return {
        ok: false,
        status: 'expired',
        errorKey: 'invite.error.expired',
        invitation: { ...invitation, status: 'expired' },
      };
    }

    return {
      ok: true,
      invitation: { ...invitation, status: effectiveStatus },
    };
  }
}

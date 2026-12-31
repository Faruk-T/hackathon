import type { AcceptInvitationRequest, InvitationActionResult } from '@domain/models/invitation';
import type { InvitationPort } from '@domain/ports/InvitationPort';
import { validateInvitationAcceptance } from '@domain/rules/invitationRules';

export class AcceptInvitationUseCase {
  constructor(private readonly invitationPort: InvitationPort) {}

  async execute(
    request: AcceptInvitationRequest,
    nowMs: number = Date.now(),
  ): Promise<InvitationActionResult> {
    const token = request.token.trim();
    if (!token) {
      return { ok: false, errorKey: 'invite.error.tokenEmpty' };
    }

    const invitation = await this.invitationPort.resolveInvitation(token);
    if (!invitation) {
      return { ok: false, errorKey: 'invite.error.notFound' };
    }

    const validationError = validateInvitationAcceptance(invitation, request, nowMs);
    if (validationError) {
      return { ok: false, errorKey: validationError };
    }

    const updated = await this.invitationPort.acceptInvitation({
      ...request,
      token,
    });
    return { ok: true, invitation: updated };
  }
}

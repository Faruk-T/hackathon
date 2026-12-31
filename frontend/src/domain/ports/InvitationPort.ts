import type { AcceptInvitationRequest, InvitationDetails } from '@domain/models/invitation';

export interface InvitationPort {
  resolveInvitation(token: string): Promise<InvitationDetails | null>;
  acceptInvitation(request: AcceptInvitationRequest): Promise<InvitationDetails>;
  declineInvitation(token: string): Promise<InvitationDetails>;
}

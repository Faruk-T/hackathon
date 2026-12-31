import type { CreateHackathonRequest, HackathonEvent } from '@domain/models/hackathonEvent';

export interface HackathonCalendarPort {
  listByTenant(tenantSlug: string): Promise<readonly HackathonEvent[]>;
  createEvent(request: CreateHackathonRequest): Promise<HackathonEvent>;
}

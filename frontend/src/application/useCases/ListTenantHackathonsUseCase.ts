import type {
  HackathonCalendarFilter,
  HackathonEvent,
} from '@domain/models/hackathonEvent';
import type { HackathonCalendarPort } from '@domain/ports/HackathonCalendarPort';
import { filterHackathons } from '@domain/rules/hackathonEventRules';

export class ListTenantHackathonsUseCase {
  constructor(private readonly calendarPort: HackathonCalendarPort) {}

  async execute(
    tenantSlug: string,
    filter: HackathonCalendarFilter = { mode: 'all' },
  ): Promise<readonly HackathonEvent[]> {
    const allTenantEvents = await this.calendarPort.listByTenant(tenantSlug.trim().toLowerCase());
    return filterHackathons(allTenantEvents, filter);
  }
}

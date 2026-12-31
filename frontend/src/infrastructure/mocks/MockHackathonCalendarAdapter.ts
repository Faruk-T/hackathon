import type { CreateHackathonRequest, HackathonEvent } from '@domain/models/hackathonEvent';
import type { HackathonCalendarPort } from '@domain/ports/HackathonCalendarPort';
import { MOCK_HACKATHONS } from '@infrastructure/mocks/mockHackathons';

export class MockHackathonCalendarAdapter implements HackathonCalendarPort {
  private readonly events: HackathonEvent[];
  private sequence = 200;

  constructor(seed: readonly HackathonEvent[] = MOCK_HACKATHONS) {
    this.events = seed.map((item) => ({
      ...item,
      tracks: [...item.tracks],
      sponsors: [...item.sponsors],
    }));
  }

  async listByTenant(tenantSlug: string): Promise<readonly HackathonEvent[]> {
    const normalized = tenantSlug.trim().toLowerCase();
    return this.events
      .filter((event) => event.tenantSlug.toLowerCase() === normalized)
      .map((item) => ({ ...item, tracks: [...item.tracks], sponsors: [...item.sponsors] }));
  }

  async createEvent(request: CreateHackathonRequest): Promise<HackathonEvent> {
    const normalizedSlug = request.slug.trim().toLowerCase();
    const exists = this.events.some(
      (item) =>
        item.tenantSlug === request.tenantSlug && item.slug.toLowerCase() === normalizedSlug,
    );
    if (exists) {
      throw new Error('SLUG_ALREADY_EXISTS');
    }

    this.sequence += 1;
    const formattedPrize = `${new Intl.NumberFormat('en-US').format(request.prizePoolAmount)} ${request.prizeCurrency}`;
    const created: HackathonEvent = {
      id: `hk-new-${this.sequence}`,
      tenantSlug: request.tenantSlug,
      slug: normalizedSlug,
      titleTr: request.title,
      titleEn: request.title,
      summaryTr: request.summary,
      summaryEn: request.summary,
      mode: request.mode,
      status: 'upcoming',
      startsAtIso: request.startsAtIso,
      endsAtIso: request.endsAtIso,
      timezone: request.timezone,
      location: request.location || undefined,
      meetingUrl: request.meetingUrl || undefined,
      tracks: [...request.tracks],
      prizePoolLabel: formattedPrize,
      sponsors: [...request.sponsors],
      mentorCapacity: 10,
      acceptedTeams: 0,
    };

    this.events.push(created);
    return { ...created, tracks: [...created.tracks], sponsors: [...created.sponsors] };
  }
}

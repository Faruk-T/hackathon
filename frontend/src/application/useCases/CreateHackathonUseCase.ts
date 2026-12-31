import type {
  CreateHackathonRequest,
  HackathonEvent,
  HackathonOperationResult,
} from '@domain/models/hackathonEvent';
import type { HackathonCalendarPort } from '@domain/ports/HackathonCalendarPort';
import { validateCreateHackathon } from '@domain/rules/hackathonEventRules';

export class CreateHackathonUseCase {
  constructor(private readonly calendarPort: HackathonCalendarPort) {}

  async execute(
    request: CreateHackathonRequest,
  ): Promise<HackathonOperationResult<HackathonEvent>> {
    const fieldErrors = validateCreateHackathon(request);
    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, fieldErrors };
    }

    try {
      const created = await this.calendarPort.createEvent({
        ...request,
        tenantSlug: request.tenantSlug.trim().toLowerCase(),
        title: request.title.trim(),
        slug: request.slug.trim().toLowerCase(),
        summary: request.summary.trim(),
        location: request.location?.trim(),
        meetingUrl: request.meetingUrl?.trim(),
        tracks: request.tracks.map((item) => item.trim()).filter(Boolean),
        sponsors: request.sponsors.map((item) => item.trim()).filter(Boolean),
      });
      return { ok: true, data: created };
    } catch {
      return {
        ok: false,
        fieldErrors: {},
        formErrorKey: 'calendar.error.slugExists',
      };
    }
  }
}

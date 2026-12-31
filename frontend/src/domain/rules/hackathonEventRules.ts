import type {
  CreateHackathonRequest,
  HackathonCalendarFilter,
  HackathonEvent,
  HackathonFieldErrors,
  HackathonValidationErrorKey,
  HackathonWizardField,
} from '@domain/models/hackathonEvent';
import { isValidTenantSlug } from '@domain/rules/tenantSettingsRules';

const MIN_WINDOW_MS = 4 * 60 * 60 * 1000;
type MutableErrors = Partial<Record<HackathonWizardField, HackathonValidationErrorKey>>;

export function combineUtcDateTimeIso(dateValue: string, timeValue: string): string {
  const cleanDate = dateValue.trim();
  const cleanTime = timeValue.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate) || !/^\d{2}:\d{2}$/.test(cleanTime)) {
    return '';
  }
  return `${cleanDate}T${cleanTime}:00.000Z`;
}

export function isValidHttpsUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!/^https:\/\//i.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function validateHackathonWindow(
  startsAtIso: string,
  endsAtIso: string,
): HackathonValidationErrorKey | null {
  const startMs = Date.parse(startsAtIso);
  const endMs = Date.parse(endsAtIso);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return 'calendar.validation.windowInvalid';
  }
  if (endMs - startMs < MIN_WINDOW_MS) {
    return 'calendar.validation.windowTooShort';
  }
  return null;
}

export function validateCreateHackathonStep(
  step: 0 | 1 | 2,
  input: CreateHackathonRequest,
): HackathonFieldErrors {
  const errors: MutableErrors = {};

  if (step === 0) {
    if (input.title.trim().length < 3) {
      errors.title = 'calendar.validation.titleRequired';
    }
    if (!isValidTenantSlug(input.slug)) {
      errors.slug = 'calendar.validation.slugInvalid';
    }
    if (input.summary.trim().length < 10) {
      errors.summary = 'calendar.validation.summaryRequired';
    }
    return errors;
  }

  if (step === 1) {
    const windowErr = validateHackathonWindow(input.startsAtIso, input.endsAtIso);
    if (windowErr) {
      errors.endsAtIso = windowErr;
    }
    if (!input.timezone.trim()) {
      errors.timezone = 'calendar.validation.timezoneRequired';
    }
    if (
      (input.mode === 'physical' || input.mode === 'hybrid') &&
      (input.location?.trim().length ?? 0) < 3
    ) {
      errors.location = 'calendar.validation.locationRequired';
    }
    if (
      (input.mode === 'remote' || input.mode === 'hybrid') &&
      !isValidHttpsUrl(input.meetingUrl ?? '')
    ) {
      errors.meetingUrl = 'calendar.validation.meetingUrlInvalid';
    }
    return errors;
  }

  const validTracks = input.tracks.map((track) => track.trim()).filter(Boolean);
  if (validTracks.length === 0) {
    errors.tracks = 'calendar.validation.tracksRequired';
  }
  if (!Number.isFinite(input.prizePoolAmount) || input.prizePoolAmount < 0) {
    errors.prizePoolAmount = 'calendar.validation.prizeInvalid';
  }

  return errors;
}

export function validateCreateHackathon(input: CreateHackathonRequest): HackathonFieldErrors {
  return {
    ...validateCreateHackathonStep(0, input),
    ...validateCreateHackathonStep(1, input),
    ...validateCreateHackathonStep(2, input),
  };
}

export function filterHackathons(
  events: readonly HackathonEvent[],
  filter: HackathonCalendarFilter,
): readonly HackathonEvent[] {
  const normalizedQuery = filter.query?.trim().toLowerCase() ?? '';
  const targetYm = filter.yearMonth?.trim() ?? '';

  return events
    .filter((event) => {
      if (filter.mode !== 'all' && event.mode !== filter.mode) {
        return false;
      }
      if (targetYm) {
        const startYm = event.startsAtIso.slice(0, 7);
        const endYm = event.endsAtIso.slice(0, 7);
        if (startYm !== targetYm && endYm !== targetYm) {
          return false;
        }
      }
      if (normalizedQuery) {
        const haystack = [
          event.titleTr,
          event.titleEn,
          event.slug,
          event.location ?? '',
          ...event.tracks,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => Date.parse(a.startsAtIso) - Date.parse(b.startsAtIso));
}

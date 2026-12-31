export type HackathonMode = 'physical' | 'remote' | 'hybrid';

export const HACKATHON_MODES: readonly HackathonMode[] = [
  'physical',
  'remote',
  'hybrid',
] as const;

export type HackathonEventStatus = 'upcoming' | 'live' | 'completed';
export type PrizeCurrency = 'TRY' | 'USD' | 'EUR';

export function isHackathonMode(value: unknown): value is HackathonMode {
  return value === 'physical' || value === 'remote' || value === 'hybrid';
}

export interface HackathonEvent {
  readonly id: string;
  readonly tenantSlug: string;
  readonly slug: string;
  readonly titleTr: string;
  readonly titleEn: string;
  readonly summaryTr: string;
  readonly summaryEn: string;
  readonly mode: HackathonMode;
  readonly status: HackathonEventStatus;
  readonly startsAtIso: string;
  readonly endsAtIso: string;
  readonly timezone: string;
  readonly location?: string;
  readonly meetingUrl?: string;
  readonly tracks: readonly string[];
  readonly prizePoolLabel: string;
  readonly sponsors: readonly string[];
  readonly mentorCapacity: number;
  readonly acceptedTeams: number;
}

export interface HackathonCalendarFilter {
  readonly mode: HackathonMode | 'all';
  readonly yearMonth?: string;
  readonly query?: string;
}

export interface CreateHackathonRequest {
  readonly tenantSlug: string;
  readonly title: string;
  readonly slug: string;
  readonly summary: string;
  readonly mode: HackathonMode;
  readonly startsAtIso: string;
  readonly endsAtIso: string;
  readonly timezone: string;
  readonly location?: string;
  readonly meetingUrl?: string;
  readonly tracks: readonly string[];
  readonly prizePoolAmount: number;
  readonly prizeCurrency: PrizeCurrency;
  readonly sponsors: readonly string[];
}

export type HackathonWizardField =
  | 'title'
  | 'slug'
  | 'summary'
  | 'startsAtIso'
  | 'endsAtIso'
  | 'timezone'
  | 'location'
  | 'meetingUrl'
  | 'tracks'
  | 'prizePoolAmount';

export type HackathonValidationErrorKey =
  | 'calendar.validation.titleRequired'
  | 'calendar.validation.slugInvalid'
  | 'calendar.validation.summaryRequired'
  | 'calendar.validation.windowInvalid'
  | 'calendar.validation.windowTooShort'
  | 'calendar.validation.timezoneRequired'
  | 'calendar.validation.locationRequired'
  | 'calendar.validation.meetingUrlInvalid'
  | 'calendar.validation.tracksRequired'
  | 'calendar.validation.prizeInvalid'
  | 'calendar.error.slugExists';

export type HackathonFieldErrors = Readonly<
  Partial<Record<HackathonWizardField, HackathonValidationErrorKey>>
>;

export type HackathonOperationResult<T> =
  | { readonly ok: true; readonly data: T }
  | {
      readonly ok: false;
      readonly fieldErrors: HackathonFieldErrors;
      readonly formErrorKey?: HackathonValidationErrorKey;
    };

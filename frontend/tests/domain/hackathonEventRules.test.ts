import { describe, expect, it } from 'vitest';
import {
  HACKATHON_MODES,
  isHackathonMode,
  type CreateHackathonRequest,
} from '@domain/models/hackathonEvent';
import {
  combineUtcDateTimeIso,
  filterHackathons,
  isValidHttpsUrl,
  validateCreateHackathon,
  validateCreateHackathonStep,
  validateHackathonWindow,
} from '@domain/rules/hackathonEventRules';
import { MOCK_HACKATHONS } from '@infrastructure/mocks/mockHackathons';

const BASE_CREATE: CreateHackathonRequest = {
  tenantSlug: 'truncgil-teknoloji',
  title: 'Open Source AI Sprint 2027',
  slug: 'open-source-ai-2027',
  summary: 'A 48-hour collaborative AI sprint with transparent judging.',
  mode: 'hybrid',
  startsAtIso: '2027-04-28T09:00:00.000Z',
  endsAtIso: '2027-04-30T18:00:00.000Z',
  timezone: 'Europe/Istanbul',
  location: 'Istanbul Innovation Center',
  meetingUrl: 'https://meet.hackathon.truncgil.com/sprint',
  tracks: ['AI Agents'],
  prizePoolAmount: 150000,
  prizeCurrency: 'TRY',
  sponsors: ['Trunçgil Cloud'],
};

describe('Domain Hackathon Calendar & Event Rules', () => {
  it('exposes mode catalog, guard, and deterministic UTC combiner', () => {
    expect(HACKATHON_MODES).toEqual(['physical', 'remote', 'hybrid']);
    expect(isHackathonMode('hybrid')).toBe(true);
    expect(isHackathonMode('onsite')).toBe(false);

    expect(combineUtcDateTimeIso('2027-04-28', '09:30')).toBe('2027-04-28T09:30:00.000Z');
    expect(combineUtcDateTimeIso('bad-date', '09:30')).toBe('');
    expect(isValidHttpsUrl('https://meet.truncgil.com/room')).toBe(true);
    expect(isValidHttpsUrl('http://meet.truncgil.com/room')).toBe(false);
  });

  it('validates UTC start/end windows and minimum 4-hour duration', () => {
    expect(
      validateHackathonWindow('2027-04-10T10:00:00.000Z', '2027-04-10T09:00:00.000Z'),
    ).toBe('calendar.validation.windowInvalid');
    expect(
      validateHackathonWindow('2027-04-10T10:00:00.000Z', '2027-04-10T12:00:00.000Z'),
    ).toBe('calendar.validation.windowTooShort');
    expect(
      validateHackathonWindow('2027-04-10T10:00:00.000Z', '2027-04-10T14:00:00.000Z'),
    ).toBeNull();
  });

  it('enforces mode-specific location/meetingUrl and step validation rules', () => {
    expect(validateCreateHackathon(BASE_CREATE)).toEqual({});

    const step0Bad = validateCreateHackathonStep(0, {
      ...BASE_CREATE,
      title: 'Hi',
      slug: 'Bad Slug',
      summary: 'Too short',
    });
    expect(step0Bad.title).toBe('calendar.validation.titleRequired');
    expect(step0Bad.slug).toBe('calendar.validation.slugInvalid');
    expect(step0Bad.summary).toBe('calendar.validation.summaryRequired');

    const physicalMissingLoc = validateCreateHackathonStep(1, {
      ...BASE_CREATE,
      mode: 'physical',
      location: '',
      meetingUrl: '',
    });
    expect(physicalMissingLoc.location).toBe('calendar.validation.locationRequired');
    expect(physicalMissingLoc.meetingUrl).toBeUndefined();

    const remoteBadUrl = validateCreateHackathonStep(1, {
      ...BASE_CREATE,
      mode: 'remote',
      location: '',
      meetingUrl: 'http://insecure.example.com',
    });
    expect(remoteBadUrl.meetingUrl).toBe('calendar.validation.meetingUrlInvalid');
    expect(remoteBadUrl.location).toBeUndefined();

    const step2Bad = validateCreateHackathonStep(2, {
      ...BASE_CREATE,
      tracks: [],
      prizePoolAmount: -10,
    });
    expect(step2Bad.tracks).toBe('calendar.validation.tracksRequired');
    expect(step2Bad.prizePoolAmount).toBe('calendar.validation.prizeInvalid');
  });

  it('filters hackathons by mode, yearMonth, and search query in ascending UTC order', () => {
    const aprilHybrid = filterHackathons(MOCK_HACKATHONS, {
      mode: 'hybrid',
      yearMonth: '2027-04',
    });
    expect(aprilHybrid.every((item) => item.mode === 'hybrid')).toBe(true);
    expect(aprilHybrid.length).toBeGreaterThanOrEqual(2);
    expect(Date.parse(aprilHybrid[0].startsAtIso)).toBeLessThanOrEqual(
      Date.parse(aprilHybrid[1].startsAtIso),
    );

    const byQuery = filterHackathons(MOCK_HACKATHONS, {
      mode: 'all',
      query: 'gaziantep',
    });
    expect(byQuery.every((item) => item.tenantSlug === 'gaziantep-teknopark')).toBe(true);
  });
});

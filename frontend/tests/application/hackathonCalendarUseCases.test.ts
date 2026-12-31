import { describe, expect, it } from 'vitest';
import { CreateHackathonUseCase } from '@application/useCases/CreateHackathonUseCase';
import { ListTenantHackathonsUseCase } from '@application/useCases/ListTenantHackathonsUseCase';
import { MockHackathonCalendarAdapter } from '@infrastructure/mocks/MockHackathonCalendarAdapter';

describe('Application Hackathon Calendar Use Cases', () => {
  it('ListTenantHackathonsUseCase isolates events per organization tenant and filters by mode', async () => {
    const adapter = new MockHackathonCalendarAdapter();
    const listUseCase = new ListTenantHackathonsUseCase(adapter);

    const truncgilAll = await listUseCase.execute('truncgil-teknoloji');
    const gaziantepAll = await listUseCase.execute('gaziantep-teknopark');

    expect(truncgilAll.length).toBe(3);
    expect(truncgilAll.every((event) => event.tenantSlug === 'truncgil-teknoloji')).toBe(true);
    expect(gaziantepAll.length).toBe(2);
    expect(gaziantepAll.every((event) => event.tenantSlug === 'gaziantep-teknopark')).toBe(true);

    const truncgilRemote = await listUseCase.execute('truncgil-teknoloji', { mode: 'remote' });
    expect(truncgilRemote).toHaveLength(1);
    expect(truncgilRemote[0].slug).toBe('truncgil-cloud-sec-2027');
  });

  it('CreateHackathonUseCase validates input, persists new event, and maps duplicate slug error', async () => {
    const adapter = new MockHackathonCalendarAdapter();
    const createUseCase = new CreateHackathonUseCase(adapter);

    const invalid = await createUseCase.execute({
      tenantSlug: 'truncgil-teknoloji',
      title: 'A',
      slug: 'invalid slug',
      summary: 'short',
      mode: 'remote',
      startsAtIso: '2027-04-28T09:00:00.000Z',
      endsAtIso: '2027-04-28T08:00:00.000Z',
      timezone: 'UTC',
      meetingUrl: '',
      tracks: [],
      prizePoolAmount: -1,
      prizeCurrency: 'TRY',
      sponsors: [],
    });
    expect(invalid.ok).toBe(false);

    const duplicate = await createUseCase.execute({
      tenantSlug: 'truncgil-teknoloji',
      title: 'Duplicate Event',
      slug: 'truncgil-ai-2027',
      summary: 'Attempting to register an already existing slug in same tenant.',
      mode: 'remote',
      startsAtIso: '2027-06-01T09:00:00.000Z',
      endsAtIso: '2027-06-03T18:00:00.000Z',
      timezone: 'UTC',
      meetingUrl: 'https://meet.hackathon.truncgil.com/dup',
      tracks: ['AI'],
      prizePoolAmount: 50000,
      prizeCurrency: 'TRY',
      sponsors: [],
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.formErrorKey).toBe('calendar.error.slugExists');
    }

    const created = await createUseCase.execute({
      tenantSlug: 'gaziantep-teknopark',
      title: 'Gaziantep FinTech Sprint 2027',
      slug: 'gaziantep-fintech-2027',
      summary: 'Regional FinTech and open-banking hackathon for teams.',
      mode: 'hybrid',
      startsAtIso: '2027-06-10T09:00:00.000Z',
      endsAtIso: '2027-06-12T18:00:00.000Z',
      timezone: 'Europe/Istanbul',
      location: 'Gaziantep Teknopark Salon C',
      meetingUrl: 'https://gaziantep.hackathon.truncgil.com/fintech',
      tracks: ['FinTech', 'Open Banking'],
      prizePoolAmount: 175000,
      prizeCurrency: 'TRY',
      sponsors: ['Gaziantep Bank'],
    });
    expect(created.ok).toBe(true);
    if (created.ok) {
      expect(created.data.slug).toBe('gaziantep-fintech-2027');
      expect(created.data.prizePoolLabel).toBe('175,000 TRY');
    }
  });
});

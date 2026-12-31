import { useCallback, useEffect, useState } from 'react';
import type { HackathonEvent, HackathonMode } from '@domain/models/hackathonEvent';
import { shiftYearMonth } from '@features/landing/utils/calendarDateUtils';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export type CalendarDisplayView = 'month' | 'list';

export function useHackathonCalendar(defaultMonth = '2027-04') {
  const { listTenantHackathons } = useContainer();
  const { activeTenant } = useTenant();

  const [view, setView] = useState<CalendarDisplayView>('month');
  const [modeFilter, setModeFilter] = useState<HackathonMode | 'all'>('all');
  const [yearMonth, setYearMonth] = useState<string>(defaultMonth);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [events, setEvents] = useState<readonly HackathonEvent[]>([]);
  const [allTenantEvents, setAllTenantEvents] = useState<readonly HackathonEvent[]>([]);
  const [wizardOpen, setWizardOpen] = useState(false);

  const reload = useCallback(async () => {
    const [allItems, filteredItems] = await Promise.all([
      listTenantHackathons.execute(activeTenant.slug, { mode: 'all' }),
      listTenantHackathons.execute(activeTenant.slug, {
        mode: modeFilter,
        yearMonth: view === 'month' || !showAllMonths ? yearMonth : undefined,
      }),
    ]);
    setAllTenantEvents(allItems);
    setEvents(filteredItems);
  }, [activeTenant.slug, listTenantHackathons, modeFilter, showAllMonths, view, yearMonth]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const handlePrevMonth = () => {
    setShowAllMonths(false);
    setYearMonth((prev) => shiftYearMonth(prev, -1));
  };

  const handleNextMonth = () => {
    setShowAllMonths(false);
    setYearMonth((prev) => shiftYearMonth(prev, 1));
  };

  const handleResetFilters = () => {
    setModeFilter('all');
    setShowAllMonths(true);
    setView('list');
  };

  const handleEventCreated = async (created: HackathonEvent) => {
    setWizardOpen(false);
    setModeFilter('all');
    setShowAllMonths(false);
    setYearMonth(created.startsAtIso.slice(0, 7));
    await reload();
  };

  return {
    view,
    modeFilter,
    yearMonth,
    events,
    allTenantEvents,
    wizardOpen,
    setView,
    setModeFilter,
    setWizardOpen,
    handlePrevMonth,
    handleNextMonth,
    handleResetFilters,
    handleEventCreated,
  };
}

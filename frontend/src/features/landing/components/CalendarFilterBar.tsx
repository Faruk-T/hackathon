import { useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, List, Plus } from 'lucide-react';
import { Button, Chip, SegmentedControl, type SegmentedOption } from 'truncgil-uxigl';
import type { HackathonMode } from '@domain/models/hackathonEvent';
import type { CalendarDisplayView } from '@features/landing/hooks/useHackathonCalendar';
import { formatMonthHeading } from '@features/landing/utils/calendarDateUtils';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { useLocale } from '@presentation/providers/LocaleProvider';

interface ModeOption {
  readonly value: HackathonMode | 'all';
  readonly labelKey: TranslationKey;
}

const MODE_OPTIONS: readonly ModeOption[] = [
  { value: 'all', labelKey: 'calendar.filter.all' },
  { value: 'physical', labelKey: 'calendar.mode.physical' },
  { value: 'remote', labelKey: 'calendar.mode.remote' },
  { value: 'hybrid', labelKey: 'calendar.mode.hybrid' },
];

export interface CalendarFilterBarProps {
  readonly view: CalendarDisplayView;
  readonly modeFilter: HackathonMode | 'all';
  readonly yearMonth: string;
  readonly onViewChange: (next: CalendarDisplayView) => void;
  readonly onModeChange: (next: HackathonMode | 'all') => void;
  readonly onPrevMonth: () => void;
  readonly onNextMonth: () => void;
  readonly onCreateClick: () => void;
}

export function CalendarFilterBar({
  view,
  modeFilter,
  yearMonth,
  onViewChange,
  onModeChange,
  onPrevMonth,
  onNextMonth,
  onCreateClick,
}: CalendarFilterBarProps) {
  const { locale, t } = useLocale();

  const viewOptions = useMemo<SegmentedOption<CalendarDisplayView>[]>(
    () => [
      { value: 'month', label: t('calendar.view.month'), icon: <Calendar size={14} /> },
      { value: 'list', label: t('calendar.view.list'), icon: <List size={14} /> },
    ],
    [t],
  );

  return (
    <div className="hk-cal-toolbar" data-testid="calendar-filter-bar">
      <div className="hk-cal-toolbar-top">
        <div className="hk-cal-month-nav">
          <Button
            variant="glass"
            size="sm"
            iconOnly
            leadingIcon={<ChevronLeft size={15} />}
            aria-label={t('calendar.month.prev')}
            onClick={onPrevMonth}
            data-testid="calendar-prev-month"
          />
          <strong className="hk-cal-month-label" data-testid="calendar-month-heading">
            {formatMonthHeading(yearMonth, locale)}
          </strong>
          <Button
            variant="glass"
            size="sm"
            iconOnly
            leadingIcon={<ChevronRight size={15} />}
            aria-label={t('calendar.month.next')}
            onClick={onNextMonth}
            data-testid="calendar-next-month"
          />
        </div>

        <div className="hk-cal-toolbar-actions">
          <SegmentedControl<CalendarDisplayView>
            id="calendar-view-toggle"
            aria-label={t('calendar.view.month')}
            size="sm"
            value={view}
            onChange={onViewChange}
            options={viewOptions}
          />
          <Button
            variant="filled"
            size="sm"
            leadingIcon={<Plus size={15} />}
            onClick={onCreateClick}
            data-testid="open-hackathon-wizard-btn"
          >
            {t('calendar.newEventAction')}
          </Button>
        </div>
      </div>

      <div className="hk-cal-mode-chips">
        {MODE_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            size="sm"
            variant="glass"
            pill
            selected={modeFilter === option.value}
            onClick={() => onModeChange(option.value)}
          >
            {t(option.labelKey)}
          </Chip>
        ))}
      </div>
    </div>
  );
}

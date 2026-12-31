import { useMemo } from 'react';
import { Calendar } from 'lucide-react';
import { Badge, Card } from 'truncgil-uxigl';
import type { HackathonEvent } from '@domain/models/hackathonEvent';
import {
  buildMonthGridCells,
  isEventOnDate,
} from '@features/landing/utils/calendarDateUtils';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { useLocale } from '@presentation/providers/LocaleProvider';

const WEEKDAY_KEYS: readonly TranslationKey[] = [
  'calendar.weekday.mon',
  'calendar.weekday.tue',
  'calendar.weekday.wed',
  'calendar.weekday.thu',
  'calendar.weekday.fri',
  'calendar.weekday.sat',
  'calendar.weekday.sun',
];

export interface HackathonMonthGridProps {
  readonly yearMonth: string;
  readonly events: readonly HackathonEvent[];
  readonly onResetFilters: () => void;
  readonly onCreateClick: () => void;
}

export function HackathonMonthGrid({
  yearMonth,
  events,
  onResetFilters,
  onCreateClick,
}: HackathonMonthGridProps) {
  const { locale, t } = useLocale();
  const cells = useMemo(() => buildMonthGridCells(yearMonth), [yearMonth]);

  if (events.length === 0) {
    return (
      <EmptyState
        badgeTone="info"
        icon={<Calendar size={24} />}
        title={t('calendar.empty.title')}
        description={t('calendar.empty.desc')}
        primaryAction={{
          label: t('calendar.newEventAction'),
          onClick: onCreateClick,
          testId: 'calendar-empty-create-btn',
        }}
        secondaryAction={{
          label: t('calendar.empty.resetAction'),
          onClick: onResetFilters,
          testId: 'calendar-empty-reset-btn',
        }}
      />
    );
  }

  return (
    <div data-testid="hackathon-month-grid">
      <Card variant="glass" padding="md" className="hk-month-card">
      <div className="hk-month-weekdays">
        {WEEKDAY_KEYS.map((key) => (
          <div key={key} className="hk-month-weekday">
            {t(key)}
          </div>
        ))}
      </div>

      <div className="hk-month-cells">
        {cells.map((cell) => {
          const dayEvents = events.filter((event) =>
            isEventOnDate(event.startsAtIso, event.endsAtIso, cell.dateIso),
          );
          return (
            <div
              key={cell.dateIso}
              className={`hk-month-cell ${cell.inCurrentMonth ? '' : 'hk-month-cell--muted'}`}
            >
              <span className="hk-month-day">{cell.dayNumber}</span>
              <div className="hk-month-pills">
                {dayEvents.map((event) => (
                  <Badge
                    key={`${cell.dateIso}-${event.id}`}
                    variant="tonal"
                    tone={event.mode === 'physical' ? 'warning' : event.mode === 'remote' ? 'info' : 'primary'}
                    size="xs"
                    pill
                  >
                    {locale === 'tr' ? event.titleTr : event.titleEn}
                  </Badge>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
    </div>
  );
}

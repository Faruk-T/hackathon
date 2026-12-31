import { Clock, Globe, MapPin, Trophy, Users } from 'lucide-react';
import { Badge, Card, type SemanticTone } from 'truncgil-uxigl';
import type { HackathonEvent, HackathonMode } from '@domain/models/hackathonEvent';
import { formatUtcWindow } from '@features/landing/utils/calendarDateUtils';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { StatusBadge } from '@presentation/components/shared/StatusBadge';
import { useLocale } from '@presentation/providers/LocaleProvider';

const MODE_LABEL_KEYS: Readonly<Record<HackathonMode, TranslationKey>> = {
  physical: 'calendar.mode.physical',
  remote: 'calendar.mode.remote',
  hybrid: 'calendar.mode.hybrid',
};

const MODE_TONES: Readonly<Record<HackathonMode, SemanticTone>> = {
  physical: 'warning',
  remote: 'info',
  hybrid: 'primary',
};

export interface HackathonEventCardProps {
  readonly event: HackathonEvent;
}

export function HackathonEventCard({ event }: HackathonEventCardProps) {
  const { locale, t } = useLocale();
  const title = locale === 'tr' ? event.titleTr : event.titleEn;
  const summary = locale === 'tr' ? event.summaryTr : event.summaryEn;
  const isFull = event.acceptedTeams >= event.mentorCapacity;

  return (
    <article data-testid={`event-card-${event.slug}`}>
      <Card
        variant="glass"
        padding="md"
        glowOnHover
        className="hk-event-card"
      >
      <div className="hk-event-card-head">
        <div className="hk-event-badges">
          <Badge variant="tonal" tone={MODE_TONES[event.mode]} size="sm" pill>
            {t(MODE_LABEL_KEYS[event.mode])}
          </Badge>
          <span data-testid={`tz-${event.slug}`}>
            <Badge variant="glass" tone="neutral" size="sm" pill>
              <Clock size={12} /> UTC · {event.timezone}
            </Badge>
          </span>
        </div>
        <StatusBadge
          variant={isFull ? 'waitlisted' : 'active'}
          label={t('calendar.card.quotaBadge', {
            accepted: event.acceptedTeams,
            capacity: event.mentorCapacity,
          })}
        />
      </div>

      <h3 className="hk-event-title">{title}</h3>
      <p className="hk-event-summary">{summary}</p>

      <div className="hk-event-meta-list">
        <div className="hk-event-meta-item">
          <Clock size={14} />
          <span>{formatUtcWindow(event.startsAtIso, event.endsAtIso, locale)}</span>
        </div>
        {event.location && (
          <div className="hk-event-meta-item">
            <MapPin size={14} />
            <span>
              {t('calendar.card.locationLabel')}: {event.location}
            </span>
          </div>
        )}
        {event.meetingUrl && (
          <div className="hk-event-meta-item">
            <Globe size={14} />
            <span>
              {t('calendar.card.meetingLabel')}: {event.meetingUrl}
            </span>
          </div>
        )}
        <div className="hk-event-meta-item">
          <Trophy size={14} />
          <span>
            {t('calendar.card.prizeLabel')}: <strong>{event.prizePoolLabel}</strong>
          </span>
        </div>
      </div>

      <div className="hk-event-tracks">
        {event.tracks.map((track) => (
          <Badge key={track} variant="glass" tone="secondary" size="xs" pill>
            {track}
          </Badge>
        ))}
        {event.sponsors.length > 0 && (
          <span className="hk-event-sponsors">
            <Users size={12} /> {t('calendar.card.sponsorsLabel')}: {event.sponsors.join(', ')}
          </span>
        )}
      </div>
    </Card>
    </article>
  );
}

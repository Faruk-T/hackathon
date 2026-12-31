import { useEffect, useMemo, useState } from 'react';
import { FileCode2, ShieldCheck } from 'lucide-react';
import { Select, type SelectOptionItem } from 'truncgil-uxigl';
import type { ApplicationFormSchema } from '@domain/models/applicationForm';
import type { HackathonEvent } from '@domain/models/hackathonEvent';
import { DynamicApplicationForm } from '@features/applications/components/DynamicApplicationForm';
import { AppShell } from '@presentation/components/shared/AppShell';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export interface ParticipantApplyPageProps {
  readonly initialHackathonSlug?: string;
}

export function ParticipantApplyPage({ initialHackathonSlug }: ParticipantApplyPageProps) {
  const { listTenantHackathons, getApplicationForm } = useContainer();
  const { activeTenant } = useTenant();
  const { locale, t } = useLocale();
  const { navigate } = useRouter();

  const [events, setEvents] = useState<readonly HackathonEvent[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(initialHackathonSlug ?? '');
  const [schema, setSchema] = useState<ApplicationFormSchema | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void listTenantHackathons.execute(activeTenant.slug, { mode: 'all' }).then((items) => {
      if (!active) return;
      setEvents(items);
      const preferred =
        initialHackathonSlug && items.some((e) => e.slug === initialHackathonSlug)
          ? initialHackathonSlug
          : (items[0]?.slug ?? '');
      setSelectedSlug(preferred);
    });
    return () => {
      active = false;
    };
  }, [activeTenant.slug, initialHackathonSlug, listTenantHackathons]);

  useEffect(() => {
    let active = true;
    if (!selectedSlug) {
      setSchema(null);
      setLoaded(true);
      return;
    }
    setLoaded(false);
    void getApplicationForm.execute(activeTenant.slug, selectedSlug).then((found) => {
      if (!active) return;
      setSchema(found);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [activeTenant.slug, getApplicationForm, selectedSlug]);

  const eventOptions = useMemo<SelectOptionItem[]>(
    () =>
      events.map((event) => ({
        value: event.slug,
        label: locale === 'tr' ? event.titleTr : event.titleEn,
        description: event.slug,
      })),
    [events, locale],
  );

  const selectedEvent = events.find((event) => event.slug === selectedSlug);
  const hackathonTitle = selectedEvent
    ? locale === 'tr'
      ? selectedEvent.titleTr
      : selectedEvent.titleEn
    : selectedSlug;

  return (
    <AppShell>
      <section className="hk-hero-banner" data-testid="participant-apply-page">
        <div>
          <span className="hk-eyebrow">
            <ShieldCheck size={14} />
            {t('apply.eyebrow')}
          </span>
          <h1 className="hk-hero-title">{t('apply.title')}</h1>
          <p className="hk-hero-desc">{t('apply.subtitle', { tenant: activeTenant.name })}</p>
        </div>
      </section>

      <div className="hk-apply-container">
        <Select
          id="apply-event-select"
          surface="glass"
          label={t('apply.eventSelectLabel')}
          value={selectedSlug}
          options={eventOptions}
          onChange={setSelectedSlug}
        />

        {loaded && (!schema || schema.status !== 'published') ? (
          <EmptyState
            badgeTone="warning"
            icon={<FileCode2 size={24} />}
            title={t('apply.noFormTitle')}
            description={t('apply.noFormDesc')}
            testId="apply-empty-state"
            primaryAction={{
              label: t('apply.openBuilderAction'),
              onClick: () => navigate({ name: 'form-builder' }),
              testId: 'apply-open-builder-btn',
            }}
          />
        ) : (
          schema && (
            <DynamicApplicationForm
              key={`${schema.id}-${schema.version}`}
              schema={schema}
              hackathonTitle={hackathonTitle}
              mode="interactive"
            />
          )
        )}
      </div>
    </AppShell>
  );
}

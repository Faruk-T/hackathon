import { Calendar, Globe, ShieldCheck, Users } from 'lucide-react';
import { StatCard } from 'truncgil-uxigl';
import { CalendarFilterBar } from '@features/landing/components/CalendarFilterBar';
import { HackathonEventCard } from '@features/landing/components/HackathonEventCard';
import { HackathonMonthGrid } from '@features/landing/components/HackathonMonthGrid';
import { HackathonWizardModal } from '@features/landing/components/HackathonWizardModal';
import { useHackathonCalendar } from '@features/landing/hooks/useHackathonCalendar';
import { AppShell } from '@presentation/components/shared/AppShell';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export function HackathonCalendarPage() {
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const cal = useHackathonCalendar();

  const remoteOrHybridCount = cal.allTenantEvents.filter(
    (event) => event.mode === 'remote' || event.mode === 'hybrid',
  ).length;
  const totalMentors = cal.allTenantEvents.reduce((sum, item) => sum + item.mentorCapacity, 0);
  const totalTeams = cal.allTenantEvents.reduce((sum, item) => sum + item.acceptedTeams, 0);

  return (
    <AppShell>
      <section className="hk-hero-banner" data-testid="hackathon-calendar-page">
        <div>
          <span className="hk-eyebrow">
            <ShieldCheck size={14} />
            {t('calendar.eyebrow')}
          </span>
          <h1 className="hk-hero-title">{t('calendar.title')}</h1>
          <p className="hk-hero-desc">
            {t('calendar.subtitle', { tenant: activeTenant.name })}
          </p>
        </div>
      </section>

      <div className="hk-cal-stats">
        <StatCard
          label={t('calendar.stat.total')}
          value={String(cal.allTenantEvents.length)}
          tone="primary"
          icon={<Calendar size={18} />}
        />
        <StatCard
          label={t('calendar.stat.hybridRemote')}
          value={String(remoteOrHybridCount)}
          tone="info"
          icon={<Globe size={18} />}
        />
        <StatCard
          label={t('calendar.stat.mentors')}
          value={String(totalMentors)}
          subtitle={t('calendar.stat.teamsSubtitle', { accepted: totalTeams })}
          tone="success"
          icon={<Users size={18} />}
        />
      </div>

      <CalendarFilterBar
        view={cal.view}
        modeFilter={cal.modeFilter}
        yearMonth={cal.yearMonth}
        onViewChange={cal.setView}
        onModeChange={cal.setModeFilter}
        onPrevMonth={cal.handlePrevMonth}
        onNextMonth={cal.handleNextMonth}
        onCreateClick={() => cal.setWizardOpen(true)}
      />

      {cal.view === 'month' ? (
        <HackathonMonthGrid
          yearMonth={cal.yearMonth}
          events={cal.events}
          onResetFilters={cal.handleResetFilters}
          onCreateClick={() => cal.setWizardOpen(true)}
        />
      ) : cal.events.length === 0 ? (
        <EmptyState
          badgeTone="info"
          icon={<Calendar size={24} />}
          title={t('calendar.empty.title')}
          description={t('calendar.empty.desc')}
          primaryAction={{
            label: t('calendar.newEventAction'),
            onClick: () => cal.setWizardOpen(true),
          }}
          secondaryAction={{
            label: t('calendar.empty.resetAction'),
            onClick: cal.handleResetFilters,
          }}
        />
      ) : (
        <div className="hk-event-list" data-testid="hackathon-event-list">
          {cal.events.map((event) => (
            <HackathonEventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      <HackathonWizardModal
        open={cal.wizardOpen}
        onClose={() => cal.setWizardOpen(false)}
        onCreated={(created) => void cal.handleEventCreated(created)}
      />
    </AppShell>
  );
}

import { useMemo } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Alert, Button, Modal, Stepper, type StepperItem } from 'truncgil-uxigl';
import type { HackathonEvent } from '@domain/models/hackathonEvent';
import { WizardBasicsStep } from '@features/landing/components/WizardBasicsStep';
import { WizardScheduleLocationStep } from '@features/landing/components/WizardScheduleLocationStep';
import { WizardTracksPrizesStep } from '@features/landing/components/WizardTracksPrizesStep';
import { useCreateHackathonWizard } from '@features/landing/hooks/useCreateHackathonWizard';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export interface HackathonWizardModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onCreated: (event: HackathonEvent) => void;
}

export function HackathonWizardModal({ open, onClose, onCreated }: HackathonWizardModalProps) {
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const wizard = useCreateHackathonWizard(onCreated);

  const steps = useMemo<StepperItem[]>(
    () => [
      {
        id: 'basics',
        title: t('calendar.wizard.stepBasics'),
        status: wizard.step > 0 ? 'completed' : 'active',
      },
      {
        id: 'schedule',
        title: t('calendar.wizard.stepSchedule'),
        status: wizard.step > 1 ? 'completed' : wizard.step === 1 ? 'active' : 'upcoming',
      },
      {
        id: 'tracks',
        title: t('calendar.wizard.stepTracks'),
        status: wizard.step === 2 ? 'active' : 'upcoming',
      },
    ],
    [t, wizard.step],
  );

  const handleDismiss = () => {
    wizard.reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleDismiss}
      size="lg"
      variant="glass"
      closeOnEscape
      icon={<Sparkles size={18} />}
      title={t('calendar.wizard.title')}
      subtitle={t('calendar.wizard.subtitle', { tenant: activeTenant.name })}
      data-testid="hackathon-wizard-modal"
      footer={
        <div className="hk-wizard-footer">
          {wizard.step > 0 ? (
            <Button
              variant="glass"
              size="md"
              leadingIcon={<ArrowLeft size={15} />}
              onClick={wizard.handleBack}
              data-testid="wizard-back-btn"
            >
              {t('calendar.wizard.back')}
            </Button>
          ) : (
            <span />
          )}

          {wizard.step < 2 ? (
            <Button
              variant="filled"
              size="md"
              trailingIcon={<ArrowRight size={15} />}
              onClick={wizard.handleNext}
              data-testid="wizard-next-btn"
            >
              {t('calendar.wizard.next')}
            </Button>
          ) : (
            <Button
              variant="filled"
              size="md"
              loading={wizard.submitting}
              loadingText={t('calendar.wizard.creating')}
              leadingIcon={<CheckCircle2 size={15} />}
              onClick={() => void wizard.handleSubmit()}
              data-testid="wizard-publish-btn"
            >
              {t('calendar.wizard.create')}
            </Button>
          )}
        </div>
      }
    >
      <div className="hk-tenant-form">
        <Stepper steps={steps} activeStepIndex={wizard.step} orientation="horizontal" />

        {wizard.formErrorKey && (
          <Alert
            tone="danger"
            variant="tonal"
            title={t('calendar.wizard.errorTitle')}
            description={t(wizard.formErrorKey)}
          />
        )}

        {wizard.step === 0 && (
          <WizardBasicsStep
            title={wizard.title}
            slug={wizard.slug}
            mode={wizard.mode}
            summary={wizard.summary}
            fieldErrors={wizard.fieldErrors}
            onTitleChange={wizard.setTitle}
            onSlugChange={wizard.setSlug}
            onModeChange={wizard.setMode}
            onSummaryChange={wizard.setSummary}
          />
        )}

        {wizard.step === 1 && (
          <WizardScheduleLocationStep
            mode={wizard.mode}
            startDate={wizard.startDate}
            startTime={wizard.startTime}
            endDate={wizard.endDate}
            endTime={wizard.endTime}
            timezone={wizard.timezone}
            location={wizard.location}
            meetingUrl={wizard.meetingUrl}
            fieldErrors={wizard.fieldErrors}
            onStartDateChange={wizard.setStartDate}
            onStartTimeChange={wizard.setStartTime}
            onEndDateChange={wizard.setEndDate}
            onEndTimeChange={wizard.setEndTime}
            onTimezoneChange={wizard.setTimezone}
            onLocationChange={wizard.setLocation}
            onMeetingUrlChange={wizard.setMeetingUrl}
          />
        )}

        {wizard.step === 2 && (
          <WizardTracksPrizesStep
            tracks={wizard.tracks}
            prizePoolAmount={wizard.prizePoolAmount}
            prizeCurrency={wizard.prizeCurrency}
            sponsors={wizard.sponsors}
            fieldErrors={wizard.fieldErrors}
            onTracksChange={wizard.setTracks}
            onPrizeAmountChange={wizard.setPrizePoolAmount}
            onPrizeCurrencyChange={wizard.setPrizeCurrency}
            onSponsorsChange={wizard.setSponsors}
          />
        )}
      </div>
    </Modal>
  );
}

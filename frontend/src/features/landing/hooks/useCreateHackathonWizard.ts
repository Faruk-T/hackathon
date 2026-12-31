import { useState } from 'react';
import { useOptionalToast } from 'truncgil-uxigl';
import type {
  CreateHackathonRequest,
  HackathonEvent,
  HackathonFieldErrors,
  HackathonMode,
  HackathonValidationErrorKey,
  PrizeCurrency,
} from '@domain/models/hackathonEvent';
import {
  combineUtcDateTimeIso,
  validateCreateHackathonStep,
} from '@domain/rules/hackathonEventRules';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export function useCreateHackathonWizard(onCreated: (event: HackathonEvent) => void) {
  const { createHackathon } = useContainer();
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const toast = useOptionalToast();

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [mode, setMode] = useState<HackathonMode>('hybrid');
  const [summary, setSummary] = useState('');
  const [startDate, setStartDate] = useState('2027-04-28');
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState('2027-04-30');
  const [endTime, setEndTime] = useState('18:00');
  const [timezone, setTimezone] = useState('Europe/Istanbul');
  const [location, setLocation] = useState('');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [tracks, setTracks] = useState<string[]>(['AI Systems']);
  const [prizePoolAmount, setPrizePoolAmount] = useState<number>(100000);
  const [prizeCurrency, setPrizeCurrency] = useState<PrizeCurrency>('TRY');
  const [sponsors, setSponsors] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<HackathonFieldErrors>({});
  const [formErrorKey, setFormErrorKey] = useState<HackathonValidationErrorKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const buildRequest = (): CreateHackathonRequest => ({
    tenantSlug: activeTenant.slug,
    title,
    slug,
    summary,
    mode,
    startsAtIso: combineUtcDateTimeIso(startDate, startTime),
    endsAtIso: combineUtcDateTimeIso(endDate, endTime),
    timezone,
    location,
    meetingUrl,
    tracks,
    prizePoolAmount,
    prizeCurrency,
    sponsors,
  });

  const reset = () => {
    setStep(0);
    setTitle('');
    setSlug('');
    setMode('hybrid');
    setSummary('');
    setLocation('');
    setMeetingUrl('');
    setTracks(['AI Systems']);
    setPrizePoolAmount(100000);
    setPrizeCurrency('TRY');
    setSponsors([]);
    setFieldErrors({});
    setFormErrorKey(null);
  };

  const handleNext = () => {
    const errors = validateCreateHackathonStep(step, buildRequest());
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setFormErrorKey(null);
    setStep((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : prev));
  };

  const handleBack = () => {
    setFieldErrors({});
    setStep((prev) => (prev > 0 ? ((prev - 1) as 0 | 1 | 2) : prev));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setFormErrorKey(null);
    const result = await createHackathon.execute(buildRequest());
    setSubmitting(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      if (result.formErrorKey) {
        setFormErrorKey(result.formErrorKey);
        toast?.notify({
          title: t('calendar.wizard.errorTitle'),
          description: t(result.formErrorKey),
          tone: 'danger',
        });
      }
      return;
    }

    toast?.notify({
      title: t('calendar.wizard.createdTitle'),
      description: t('calendar.wizard.createdDesc', {
        title: result.data.titleTr,
        tenant: activeTenant.name,
      }),
      tone: 'success',
    });
    reset();
    onCreated(result.data);
  };

  return {
    step,
    title,
    slug,
    mode,
    summary,
    startDate,
    startTime,
    endDate,
    endTime,
    timezone,
    location,
    meetingUrl,
    tracks,
    prizePoolAmount,
    prizeCurrency,
    sponsors,
    fieldErrors,
    formErrorKey,
    submitting,
    setTitle,
    setSlug,
    setMode,
    setSummary,
    setStartDate,
    setStartTime,
    setEndDate,
    setEndTime,
    setTimezone,
    setLocation,
    setMeetingUrl,
    setTracks,
    setPrizePoolAmount,
    setPrizeCurrency,
    setSponsors,
    handleNext,
    handleBack,
    handleSubmit,
    reset,
  };
}

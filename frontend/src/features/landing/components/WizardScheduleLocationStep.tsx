import { Globe, MapPin } from 'lucide-react';
import { DateTimePickerInput, Input, Select, type SelectOptionItem } from 'truncgil-uxigl';
import type { HackathonFieldErrors, HackathonMode } from '@domain/models/hackathonEvent';
import { useLocale } from '@presentation/providers/LocaleProvider';

const TIMEZONE_OPTIONS: SelectOptionItem[] = [
  { value: 'Europe/Istanbul', label: 'Europe/Istanbul (UTC+3)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'Europe/London', label: 'Europe/London (UTC+0/+1)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (UTC+1/+2)' },
];

export interface WizardScheduleLocationStepProps {
  readonly mode: HackathonMode;
  readonly startDate: string;
  readonly startTime: string;
  readonly endDate: string;
  readonly endTime: string;
  readonly timezone: string;
  readonly location: string;
  readonly meetingUrl: string;
  readonly fieldErrors: HackathonFieldErrors;
  readonly onStartDateChange: (v: string) => void;
  readonly onStartTimeChange: (v: string) => void;
  readonly onEndDateChange: (v: string) => void;
  readonly onEndTimeChange: (v: string) => void;
  readonly onTimezoneChange: (v: string) => void;
  readonly onLocationChange: (v: string) => void;
  readonly onMeetingUrlChange: (v: string) => void;
}

export function WizardScheduleLocationStep({
  mode,
  startDate,
  startTime,
  endDate,
  endTime,
  timezone,
  location,
  meetingUrl,
  fieldErrors,
  onStartDateChange,
  onStartTimeChange,
  onEndDateChange,
  onEndTimeChange,
  onTimezoneChange,
  onLocationChange,
  onMeetingUrlChange,
}: WizardScheduleLocationStepProps) {
  const { t } = useLocale();

  return (
    <div className="hk-wizard-step" data-testid="wizard-step-schedule">
      <div className="hk-auth-two-col">
        <DateTimePickerInput
          label={t('calendar.wizard.startsAtLabel')}
          dateValue={startDate}
          timeValue={startTime}
          includeTime
          surface="glass"
          onDateChange={onStartDateChange}
          onTimeChange={onStartTimeChange}
          required
        />
        <DateTimePickerInput
          label={t('calendar.wizard.endsAtLabel')}
          dateValue={endDate}
          timeValue={endTime}
          includeTime
          surface="glass"
          onDateChange={onEndDateChange}
          onTimeChange={onEndTimeChange}
          validationState={fieldErrors.endsAtIso ? 'error' : 'default'}
          helperText={fieldErrors.endsAtIso ? t(fieldErrors.endsAtIso) : undefined}
          required
        />
      </div>

      <Select
        id="wizard-timezone"
        surface="glass"
        label={t('calendar.wizard.timezoneLabel')}
        value={timezone}
        options={TIMEZONE_OPTIONS}
        onChange={onTimezoneChange}
        errorText={fieldErrors.timezone ? t(fieldErrors.timezone) : undefined}
        required
      />

      {(mode === 'physical' || mode === 'hybrid') && (
        <Input
          id="wizard-location"
          name="location"
          surface="glass"
          label={t('calendar.wizard.locationLabel')}
          placeholder={t('calendar.wizard.locationPlaceholder')}
          leadingIcon={<MapPin size={15} />}
          value={location}
          onChange={onLocationChange}
          validationState={fieldErrors.location ? 'error' : 'default'}
          errorText={fieldErrors.location ? t(fieldErrors.location) : undefined}
          required
        />
      )}

      {(mode === 'remote' || mode === 'hybrid') && (
        <Input
          id="wizard-meeting-url"
          name="meetingUrl"
          type="url"
          surface="glass"
          label={t('calendar.wizard.meetingUrlLabel')}
          placeholder={t('calendar.wizard.meetingUrlPlaceholder')}
          leadingIcon={<Globe size={15} />}
          value={meetingUrl}
          onChange={onMeetingUrlChange}
          validationState={fieldErrors.meetingUrl ? 'error' : 'default'}
          errorText={fieldErrors.meetingUrl ? t(fieldErrors.meetingUrl) : undefined}
          required
        />
      )}
    </div>
  );
}

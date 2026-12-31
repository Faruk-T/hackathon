import { useMemo } from 'react';
import { Globe, MapPin, Sparkles } from 'lucide-react';
import { Input, SegmentedControl, Textarea, type SegmentedOption } from 'truncgil-uxigl';
import type { HackathonFieldErrors, HackathonMode } from '@domain/models/hackathonEvent';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface WizardBasicsStepProps {
  readonly title: string;
  readonly slug: string;
  readonly mode: HackathonMode;
  readonly summary: string;
  readonly fieldErrors: HackathonFieldErrors;
  readonly onTitleChange: (v: string) => void;
  readonly onSlugChange: (v: string) => void;
  readonly onModeChange: (v: HackathonMode) => void;
  readonly onSummaryChange: (v: string) => void;
}

export function WizardBasicsStep({
  title,
  slug,
  mode,
  summary,
  fieldErrors,
  onTitleChange,
  onSlugChange,
  onModeChange,
  onSummaryChange,
}: WizardBasicsStepProps) {
  const { t } = useLocale();

  const modeOptions = useMemo<SegmentedOption<HackathonMode>[]>(
    () => [
      { value: 'physical', label: t('calendar.mode.physical'), icon: <MapPin size={14} /> },
      { value: 'remote', label: t('calendar.mode.remote'), icon: <Globe size={14} /> },
      { value: 'hybrid', label: t('calendar.mode.hybrid'), icon: <Sparkles size={14} /> },
    ],
    [t],
  );

  return (
    <div className="hk-wizard-step" data-testid="wizard-step-basics">
      <div className="hk-auth-two-col">
        <Input
          id="wizard-title"
          name="title"
          surface="glass"
          label={t('calendar.wizard.titleLabel')}
          placeholder={t('calendar.wizard.titlePlaceholder')}
          value={title}
          onChange={onTitleChange}
          validationState={fieldErrors.title ? 'error' : 'default'}
          errorText={fieldErrors.title ? t(fieldErrors.title) : undefined}
          required
        />
        <Input
          id="wizard-slug"
          name="slug"
          surface="glass"
          label={t('calendar.wizard.slugLabel')}
          placeholder={t('calendar.wizard.slugPlaceholder')}
          value={slug}
          onChange={onSlugChange}
          validationState={fieldErrors.slug ? 'error' : 'default'}
          errorText={fieldErrors.slug ? t(fieldErrors.slug) : undefined}
          required
        />
      </div>

      <SegmentedControl<HackathonMode>
        id="wizard-mode"
        label={t('calendar.wizard.modeLabel')}
        aria-label={t('calendar.wizard.modeLabel')}
        value={mode}
        onChange={onModeChange}
        options={modeOptions}
        fullWidth
      />

      <Textarea
        id="wizard-summary"
        name="summary"
        surface="glass"
        rows={3}
        maxLength={240}
        showCount
        label={t('calendar.wizard.summaryLabel')}
        placeholder={t('calendar.wizard.summaryPlaceholder')}
        value={summary}
        onChange={onSummaryChange}
        validationState={fieldErrors.summary ? 'error' : 'default'}
        errorText={fieldErrors.summary ? t(fieldErrors.summary) : undefined}
      />
    </div>
  );
}

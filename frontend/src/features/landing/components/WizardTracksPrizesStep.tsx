import { CurrencyInput, MultiSelectTagInput, type CurrencyCode } from 'truncgil-uxigl';
import type { HackathonFieldErrors, PrizeCurrency } from '@domain/models/hackathonEvent';
import { useLocale } from '@presentation/providers/LocaleProvider';

const TRACK_SUGGESTIONS = ['AI Agents', 'Open Source', 'HealthTech', 'CleanTech', 'DevTools'];
const SPONSOR_SUGGESTIONS = ['Trunçgil Cloud', 'OpenDev TR', 'Teknopark Vakfı'];

export interface WizardTracksPrizesStepProps {
  readonly tracks: string[];
  readonly prizePoolAmount: number;
  readonly prizeCurrency: PrizeCurrency;
  readonly sponsors: string[];
  readonly fieldErrors: HackathonFieldErrors;
  readonly onTracksChange: (next: string[]) => void;
  readonly onPrizeAmountChange: (next: number) => void;
  readonly onPrizeCurrencyChange: (next: PrizeCurrency) => void;
  readonly onSponsorsChange: (next: string[]) => void;
}

export function WizardTracksPrizesStep({
  tracks,
  prizePoolAmount,
  prizeCurrency,
  sponsors,
  fieldErrors,
  onTracksChange,
  onPrizeAmountChange,
  onPrizeCurrencyChange,
  onSponsorsChange,
}: WizardTracksPrizesStepProps) {
  const { t } = useLocale();

  const handleCurrencyChange = (next: CurrencyCode) => {
    if (next === 'TRY' || next === 'USD' || next === 'EUR') {
      onPrizeCurrencyChange(next);
    }
  };

  return (
    <div className="hk-wizard-step" data-testid="wizard-step-tracks">
      <MultiSelectTagInput
        label={t('calendar.wizard.tracksLabel')}
        tags={tracks}
        onChange={onTracksChange}
        suggestions={TRACK_SUGGESTIONS}
        maxTags={6}
        placeholder={t('calendar.wizard.tracksPlaceholder')}
        surface="glass"
        validationState={fieldErrors.tracks ? 'error' : 'default'}
        helperText={fieldErrors.tracks ? t(fieldErrors.tracks) : undefined}
      />

      <CurrencyInput
        label={t('calendar.wizard.prizeLabel')}
        value={prizePoolAmount}
        onChange={onPrizeAmountChange}
        currency={prizeCurrency}
        onCurrencyChange={handleCurrencyChange}
        surface="glass"
        validationState={fieldErrors.prizePoolAmount ? 'error' : 'default'}
        helperText={fieldErrors.prizePoolAmount ? t(fieldErrors.prizePoolAmount) : undefined}
      />

      <MultiSelectTagInput
        label={t('calendar.wizard.sponsorsLabel')}
        tags={sponsors}
        onChange={onSponsorsChange}
        suggestions={SPONSOR_SUGGESTIONS}
        maxTags={6}
        placeholder={t('calendar.wizard.sponsorsPlaceholder')}
        surface="glass"
      />
    </div>
  );
}

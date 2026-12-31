import { Chip } from 'truncgil-uxigl';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { DEMO_INVITE_TOKENS } from '@infrastructure/mocks/MockInvitationAdapter';
import { useLocale } from '@presentation/providers/LocaleProvider';

interface DemoScenario {
  readonly id: string;
  readonly token: string;
  readonly labelKey: TranslationKey;
}

const SCENARIOS: readonly DemoScenario[] = [
  { id: 'mentor', token: DEMO_INVITE_TOKENS.validMentor, labelKey: 'invite.demo.mentor' },
  { id: 'jury', token: DEMO_INVITE_TOKENS.validJuryCoi, labelKey: 'invite.demo.juryCoi' },
  { id: 'expired', token: DEMO_INVITE_TOKENS.expired, labelKey: 'invite.demo.expired' },
  { id: 'invalid', token: DEMO_INVITE_TOKENS.invalid, labelKey: 'invite.demo.invalid' },
];

export interface InviteDemoSelectorProps {
  readonly activeToken: string;
  readonly onSelectToken: (token: string) => void;
}

export function InviteDemoSelector({ activeToken, onSelectToken }: InviteDemoSelectorProps) {
  const { t } = useLocale();

  return (
    <div className="hk-invite-demo-bar" data-testid="invite-demo-selector">
      <span className="hk-invite-demo-label">{t('invite.demo.label')}</span>
      <div className="hk-invite-demo-chips">
        {SCENARIOS.map((item) => (
          <Chip
            key={item.id}
            size="sm"
            variant="glass"
            pill
            selected={activeToken === item.token}
            onClick={() => onSelectToken(item.token)}
            data-testid={`invite-demo-${item.id}`}
          >
            {t(item.labelKey)}
          </Chip>
        ))}
      </div>
    </div>
  );
}

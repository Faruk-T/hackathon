import { useMemo } from 'react';
import { Building2, User, Users } from 'lucide-react';
import { SegmentedControl, type SegmentedOption } from 'truncgil-uxigl';
import type { AccountType } from '@domain/models/authFlow';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { useLocale } from '@presentation/providers/LocaleProvider';

const ACCOUNT_DESC_KEYS: Readonly<Record<AccountType, TranslationKey>> = {
  individual: 'auth.accountType.individualDesc',
  team: 'auth.accountType.teamDesc',
  organization: 'auth.accountType.organizationDesc',
};

export interface AccountTypeSelectorProps {
  readonly value: AccountType;
  readonly onChange: (next: AccountType) => void;
  readonly disabled?: boolean;
}

export function AccountTypeSelector({ value, onChange, disabled }: AccountTypeSelectorProps) {
  const { t } = useLocale();

  const options = useMemo<SegmentedOption<AccountType>[]>(
    () => [
      {
        value: 'individual',
        label: t('auth.accountType.individual'),
        icon: <User size={14} />,
      },
      {
        value: 'team',
        label: t('auth.accountType.team'),
        icon: <Users size={14} />,
      },
      {
        value: 'organization',
        label: t('auth.accountType.organization'),
        icon: <Building2 size={14} />,
      },
    ],
    [t],
  );

  return (
    <div className="hk-account-type-block">
      <SegmentedControl<AccountType>
        id="register-account-type"
        label={t('auth.register.accountTypeLabel')}
        aria-label={t('auth.register.accountTypeLabel')}
        value={value}
        onChange={onChange}
        options={options}
        size="md"
        fullWidth
        disabled={disabled}
        data-testid="account-type-selector"
      />
      <p className="hk-account-type-hint" data-testid="account-type-desc">
        {t(ACCOUNT_DESC_KEYS[value])}
      </p>
    </div>
  );
}

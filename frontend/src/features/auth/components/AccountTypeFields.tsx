import { Building2, Globe, Users } from 'lucide-react';
import { Input } from 'truncgil-uxigl';
import type { AccountType, AuthFieldErrors } from '@domain/models/authFlow';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface AccountTypeFieldsProps {
  readonly accountType: AccountType;
  readonly teamName: string;
  readonly teamSize: string;
  readonly organizationName: string;
  readonly organizationDomain: string;
  readonly fieldErrors: AuthFieldErrors;
  readonly onTeamNameChange: (value: string) => void;
  readonly onTeamSizeChange: (value: string) => void;
  readonly onOrganizationNameChange: (value: string) => void;
  readonly onOrganizationDomainChange: (value: string) => void;
}

export function AccountTypeFields({
  accountType,
  teamName,
  teamSize,
  organizationName,
  organizationDomain,
  fieldErrors,
  onTeamNameChange,
  onTeamSizeChange,
  onOrganizationNameChange,
  onOrganizationDomainChange,
}: AccountTypeFieldsProps) {
  const { t } = useLocale();

  if (accountType === 'team') {
    return (
      <div className="hk-auth-two-col" data-testid="register-team-fields">
        <Input
          id="register-team-name"
          name="teamName"
          surface="glass"
          label={t('auth.register.teamNameLabel')}
          placeholder={t('auth.register.teamNamePlaceholder')}
          leadingIcon={<Users size={16} />}
          value={teamName}
          onChange={onTeamNameChange}
          validationState={fieldErrors.teamName ? 'error' : 'default'}
          errorText={fieldErrors.teamName ? t(fieldErrors.teamName) : undefined}
          required
          data-testid="register-team-name-input"
        />
        <Input
          id="register-team-size"
          name="teamSize"
          type="number"
          surface="glass"
          label={t('auth.register.teamSizeLabel')}
          placeholder={t('auth.register.teamSizePlaceholder')}
          value={teamSize}
          onChange={onTeamSizeChange}
          validationState={fieldErrors.teamSize ? 'error' : 'default'}
          errorText={fieldErrors.teamSize ? t(fieldErrors.teamSize) : undefined}
          data-testid="register-team-size-input"
        />
      </div>
    );
  }

  if (accountType === 'organization') {
    return (
      <div className="hk-auth-two-col" data-testid="register-org-fields">
        <Input
          id="register-org-name"
          name="organizationName"
          surface="glass"
          label={t('auth.register.orgNameLabel')}
          placeholder={t('auth.register.orgNamePlaceholder')}
          leadingIcon={<Building2 size={16} />}
          value={organizationName}
          onChange={onOrganizationNameChange}
          validationState={fieldErrors.organizationName ? 'error' : 'default'}
          errorText={fieldErrors.organizationName ? t(fieldErrors.organizationName) : undefined}
          required
          data-testid="register-org-name-input"
        />
        <Input
          id="register-org-domain"
          name="organizationDomain"
          type="url"
          surface="glass"
          label={t('auth.register.orgDomainLabel')}
          placeholder={t('auth.register.orgDomainPlaceholder')}
          leadingIcon={<Globe size={16} />}
          value={organizationDomain}
          onChange={onOrganizationDomainChange}
          validationState={fieldErrors.organizationDomain ? 'error' : 'default'}
          errorText={fieldErrors.organizationDomain ? t(fieldErrors.organizationDomain) : undefined}
          data-testid="register-org-domain-input"
        />
      </div>
    );
  }

  return null;
}

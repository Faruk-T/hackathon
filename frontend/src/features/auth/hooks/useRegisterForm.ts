import { useState, type FormEvent } from 'react';
import { useOptionalToast } from 'truncgil-uxigl';
import type {
  AccountType,
  AuthFieldErrors,
  AuthValidationErrorKey,
} from '@domain/models/authFlow';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export function useRegisterForm() {
  const { registerAccount } = useContainer();
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const { navigate } = useRouter();
  const toast = useOptionalToast();

  const [accountType, setAccountType] = useState<AccountType>('individual');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [teamName, setTeamName] = useState('');
  const [teamSize, setTeamSize] = useState('3');
  const [organizationName, setOrganizationName] = useState('');
  const [organizationDomain, setOrganizationDomain] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formErrorKey, setFormErrorKey] = useState<AuthValidationErrorKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAccountTypeChange = (next: AccountType) => {
    setAccountType(next);
    setFieldErrors({});
    setFormErrorKey(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFormErrorKey(null);

    const parsedSize = teamSize.trim() ? Number(teamSize.trim()) : undefined;
    const result = await registerAccount.execute({
      accountType,
      fullName,
      email,
      password,
      confirmPassword,
      teamName: accountType === 'team' ? teamName : undefined,
      teamSize: accountType === 'team' ? parsedSize : undefined,
      organizationName: accountType === 'organization' ? organizationName : undefined,
      organizationDomain: accountType === 'organization' ? organizationDomain : undefined,
      acceptedTerms,
      tenantSlug: activeTenant.slug,
    });
    setSubmitting(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      if (result.formErrorKey) {
        setFormErrorKey(result.formErrorKey);
        toast?.notify({
          title: t('auth.register.errorToastTitle'),
          description: t(result.formErrorKey),
          tone: 'danger',
        });
      }
      return;
    }

    setFieldErrors({});
    toast?.notify({
      title: t('auth.register.successTitle'),
      description: t('auth.register.successDesc', { email: result.data.email }),
      tone: 'success',
    });
    navigate({ name: 'verify-email', email: result.data.email });
  };

  return {
    accountType,
    fullName,
    email,
    password,
    confirmPassword,
    teamName,
    teamSize,
    organizationName,
    organizationDomain,
    acceptedTerms,
    fieldErrors,
    formErrorKey,
    submitting,
    setFullName,
    setEmail,
    setPassword,
    setConfirmPassword,
    setTeamName,
    setTeamSize,
    setOrganizationName,
    setOrganizationDomain,
    setAcceptedTerms,
    handleAccountTypeChange,
    handleSubmit,
  };
}

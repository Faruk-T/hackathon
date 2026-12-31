import { useState, type FormEvent } from 'react';
import { useOptionalToast } from 'truncgil-uxigl';
import type { UserRole } from '@domain/models/auth';
import type { AuthFieldErrors, AuthValidationErrorKey } from '@domain/models/authFlow';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

const ROLE_KEYS: Readonly<Record<UserRole, TranslationKey>> = {
  admin: 'role.admin',
  mentor: 'role.mentor',
  jury: 'role.jury',
  participant: 'role.participant',
};

export function useLoginForm() {
  const { loginWithEmail } = useContainer();
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const { navigate } = useRouter();
  const toast = useOptionalToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formErrorKey, setFormErrorKey] = useState<AuthValidationErrorKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFormErrorKey(null);

    const result = await loginWithEmail.execute({
      email,
      password,
      tenantSlug: activeTenant.slug,
    });
    setSubmitting(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      if (result.formErrorKey) {
        setFormErrorKey(result.formErrorKey);
        toast?.notify({
          title: t('auth.login.errorToastTitle'),
          description: t(result.formErrorKey),
          tone: 'danger',
        });
      }
      return;
    }

    setFieldErrors({});
    toast?.notify({
      title: t('auth.login.successTitle'),
      description: t('auth.login.successDesc', {
        email: result.data.user.email,
        role: t(ROLE_KEYS[result.data.user.role]),
      }),
      tone: 'success',
    });
    navigate({ name: 'overview' });
  };

  return {
    email,
    password,
    fieldErrors,
    formErrorKey,
    submitting,
    setEmail,
    setPassword,
    handleSubmit,
  };
}

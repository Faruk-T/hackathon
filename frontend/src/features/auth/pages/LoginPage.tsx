import { useState, type FormEvent } from 'react';
import { Lock, LogIn, Mail } from 'lucide-react';
import { Alert, Button, Input, useOptionalToast } from 'truncgil-uxigl';
import type { UserRole } from '@domain/models/auth';
import type { AuthFieldErrors, AuthValidationErrorKey } from '@domain/models/authFlow';
import type { TranslationKey } from '@infrastructure/i18n/translate';
import { AuthLayout } from '@features/auth/components/AuthLayout';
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

export function LoginPage() {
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

  return (
    <AuthLayout
      title={t('auth.login.title')}
      subtitle={t('auth.login.subtitle', { tenant: activeTenant.name })}
      headerIcon={<LogIn size={18} />}
      testId="login-page"
      footer={
        <div className="hk-auth-footer-row">
          <span>{t('auth.login.registerPrompt')}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ name: 'register' })}
            data-testid="goto-register-btn"
          >
            {t('auth.login.registerLink')}
          </Button>
        </div>
      }
    >
      <form className="hk-auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
        {formErrorKey && (
          <Alert
            tone="danger"
            variant="tonal"
            title={t('auth.login.errorToastTitle')}
            description={t(formErrorKey)}
            data-testid="login-form-error"
          />
        )}

        <Input
          id="login-email"
          name="email"
          type="email"
          surface="glass"
          label={t('auth.login.emailLabel')}
          placeholder={t('auth.login.emailPlaceholder')}
          leadingIcon={<Mail size={16} />}
          value={email}
          onChange={setEmail}
          validationState={fieldErrors.email ? 'error' : 'default'}
          errorText={fieldErrors.email ? t(fieldErrors.email) : undefined}
          required
          data-testid="login-email-input"
        />

        <Input
          id="login-password"
          name="password"
          type="password"
          surface="glass"
          revealablePassword
          label={t('auth.login.passwordLabel')}
          placeholder={t('auth.login.passwordPlaceholder')}
          leadingIcon={<Lock size={16} />}
          value={password}
          onChange={setPassword}
          validationState={fieldErrors.password ? 'error' : 'default'}
          errorText={fieldErrors.password ? t(fieldErrors.password) : undefined}
          required
          data-testid="login-password-input"
        />

        <div className="hk-auth-inline-links">
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={() => navigate({ name: 'forgot-password' })}
            data-testid="goto-forgot-btn"
          >
            {t('auth.login.forgotLink')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={() => navigate({ name: 'verify-email', email: email.trim() || undefined })}
            data-testid="goto-verify-btn"
          >
            {t('auth.login.verifyLink')}
          </Button>
        </div>

        <Button
          type="submit"
          variant="filled"
          size="md"
          fullWidth
          loading={submitting}
          loadingText={t('auth.login.submitting')}
          leadingIcon={<LogIn size={16} />}
          data-testid="login-submit-btn"
        >
          {t('auth.login.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

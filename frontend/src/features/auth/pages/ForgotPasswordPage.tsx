import { useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, Mail, Send } from 'lucide-react';
import { Alert, Button, Input, useOptionalToast } from 'truncgil-uxigl';
import type { AuthFieldErrors, PasswordResetResult } from '@domain/models/authFlow';
import { AuthLayout } from '@features/auth/components/AuthLayout';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useContainer();
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const { navigate } = useRouter();
  const toast = useOptionalToast();

  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [sentResult, setSentResult] = useState<PasswordResetResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);

    const result = await requestPasswordReset.execute({
      email,
      tenantSlug: activeTenant.slug,
    });
    setSubmitting(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      setSentResult(null);
      return;
    }

    setFieldErrors({});
    setSentResult(result.data);
    toast?.notify({
      title: t('auth.forgot.sentTitle'),
      description: t('auth.forgot.sentDesc', {
        email: result.data.email,
        minutes: result.data.expiresInMinutes,
      }),
      tone: 'success',
    });
  };

  return (
    <AuthLayout
      title={t('auth.forgot.title')}
      subtitle={t('auth.forgot.subtitle')}
      headerIcon={<KeyRound size={18} />}
      testId="forgot-password-page"
      footer={
        <div className="hk-auth-footer-row">
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<ArrowLeft size={14} />}
            onClick={() => navigate({ name: 'login' })}
            data-testid="forgot-back-login-btn"
          >
            {t('auth.forgot.backToLogin')}
          </Button>
        </div>
      }
    >
      <form className="hk-auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
        {sentResult && (
          <Alert
            tone="success"
            variant="tonal"
            title={t('auth.forgot.sentTitle')}
            description={t('auth.forgot.sentDesc', {
              email: sentResult.email,
              minutes: sentResult.expiresInMinutes,
            })}
            data-testid="forgot-success-alert"
          />
        )}

        <Input
          id="forgot-email"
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
          data-testid="forgot-email-input"
        />

        <Button
          type="submit"
          variant="filled"
          size="md"
          fullWidth
          loading={submitting}
          loadingText={t('auth.forgot.submitting')}
          leadingIcon={<Send size={16} />}
          data-testid="forgot-submit-btn"
        >
          {t('auth.forgot.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

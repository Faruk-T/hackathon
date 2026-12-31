import { CheckCircle2, Mail, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { Alert, Button, Input, Stepper } from 'truncgil-uxigl';
import { AuthLayout } from '@features/auth/components/AuthLayout';
import { useVerifyEmailForm } from '@features/auth/hooks/useVerifyEmailForm';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';

export interface VerifyEmailPageProps {
  readonly initialEmail?: string;
}

export function VerifyEmailPage({ initialEmail = '' }: VerifyEmailPageProps) {
  const { t } = useLocale();
  const { navigate } = useRouter();
  const form = useVerifyEmailForm(initialEmail);

  return (
    <AuthLayout
      title={t('auth.verify.title')}
      subtitle={t('auth.verify.subtitle')}
      headerIcon={<MailCheck size={18} />}
      testId="verify-email-page"
    >
      <div className="hk-auth-form">
        <Stepper
          steps={form.steps}
          activeStepIndex={form.verified ? 2 : 1}
          orientation="horizontal"
          data-testid="verify-stepper"
        />

        {form.verified ? (
          <div className="hk-auth-form" data-testid="verify-success-state">
            <Alert
              tone="success"
              variant="tonal"
              title={t('auth.verify.successTitle')}
              description={t('auth.verify.successDesc', { email: form.verified.email })}
              icon={<CheckCircle2 size={18} />}
            />
            <Button
              variant="filled"
              size="md"
              fullWidth
              onClick={() => navigate({ name: 'login' })}
              data-testid="verify-goto-login-btn"
            >
              {t('auth.verify.goToLogin')}
            </Button>
          </div>
        ) : (
          <form
            className="hk-auth-form"
            onSubmit={(event) => void form.handleVerify(event)}
            noValidate
          >
            {form.formErrorKey && (
              <Alert
                tone="danger"
                variant="tonal"
                title={t('auth.verify.errorToastTitle')}
                description={t(form.formErrorKey)}
                data-testid="verify-form-error"
              />
            )}

            <Input
              id="verify-email"
              name="email"
              type="email"
              surface="glass"
              label={t('auth.login.emailLabel')}
              placeholder={t('auth.login.emailPlaceholder')}
              leadingIcon={<Mail size={16} />}
              value={form.email}
              onChange={form.setEmail}
              validationState={form.fieldErrors.email ? 'error' : 'default'}
              errorText={form.fieldErrors.email ? t(form.fieldErrors.email) : undefined}
              required
              data-testid="verify-email-input"
            />

            <Input
              id="verify-code"
              name="code"
              type="text"
              surface="glass"
              maxLength={6}
              showCount
              label={t('auth.verify.codeLabel')}
              placeholder={t('auth.verify.codePlaceholder')}
              helperText={t('auth.verify.codeHelper')}
              leadingIcon={<ShieldCheck size={16} />}
              value={form.code}
              onChange={form.setCode}
              validationState={form.fieldErrors.code ? 'error' : 'default'}
              errorText={form.fieldErrors.code ? t(form.fieldErrors.code) : undefined}
              required
              data-testid="verify-code-input"
            />

            <div className="hk-auth-actions-row">
              <Button
                type="submit"
                variant="filled"
                size="md"
                fullWidth
                loading={form.submitting}
                loadingText={t('auth.verify.submitting')}
                leadingIcon={<MailCheck size={16} />}
                data-testid="verify-submit-btn"
              >
                {t('auth.verify.submit')}
              </Button>
              <Button
                type="button"
                variant="outlined"
                size="md"
                fullWidth
                leadingIcon={<RefreshCw size={15} />}
                onClick={() => void form.handleResend()}
                data-testid="verify-resend-btn"
              >
                {t('auth.verify.resend')}
              </Button>
            </div>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}

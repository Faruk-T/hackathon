import { Lock, LogIn, Mail } from 'lucide-react';
import { Alert, Button, Input } from 'truncgil-uxigl';
import { AuthLayout } from '@features/auth/components/AuthLayout';
import { useLoginForm } from '@features/auth/hooks/useLoginForm';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export function LoginPage() {
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const { navigate } = useRouter();
  const form = useLoginForm();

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
      <form className="hk-auth-form" onSubmit={(event) => void form.handleSubmit(event)} noValidate>
        {form.formErrorKey && (
          <Alert
            tone="danger"
            variant="tonal"
            title={t('auth.login.errorToastTitle')}
            description={t(form.formErrorKey)}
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
          value={form.email}
          onChange={form.setEmail}
          validationState={form.fieldErrors.email ? 'error' : 'default'}
          errorText={form.fieldErrors.email ? t(form.fieldErrors.email) : undefined}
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
          value={form.password}
          onChange={form.setPassword}
          validationState={form.fieldErrors.password ? 'error' : 'default'}
          errorText={form.fieldErrors.password ? t(form.fieldErrors.password) : undefined}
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
            onClick={() =>
              navigate({ name: 'verify-email', email: form.email.trim() || undefined })
            }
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
          loading={form.submitting}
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

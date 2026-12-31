import { Lock, Mail, User, UserPlus } from 'lucide-react';
import { Alert, Button, Checkbox, Input } from 'truncgil-uxigl';
import { AccountTypeFields } from '@features/auth/components/AccountTypeFields';
import { AccountTypeSelector } from '@features/auth/components/AccountTypeSelector';
import { AuthLayout } from '@features/auth/components/AuthLayout';
import { useRegisterForm } from '@features/auth/hooks/useRegisterForm';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export function RegisterPage() {
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const { navigate } = useRouter();
  const form = useRegisterForm();

  return (
    <AuthLayout
      title={t('auth.register.title')}
      subtitle={t('auth.register.subtitle', { tenant: activeTenant.name })}
      headerIcon={<UserPlus size={18} />}
      testId="register-page"
      footer={
        <div className="hk-auth-footer-row">
          <span>{t('auth.register.loginPrompt')}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ name: 'login' })}
            data-testid="goto-login-btn"
          >
            {t('auth.register.loginLink')}
          </Button>
        </div>
      }
    >
      <form className="hk-auth-form" onSubmit={(event) => void form.handleSubmit(event)} noValidate>
        {form.formErrorKey && (
          <Alert
            tone="danger"
            variant="tonal"
            title={t('auth.register.errorToastTitle')}
            description={t(form.formErrorKey)}
          />
        )}

        <AccountTypeSelector
          value={form.accountType}
          onChange={form.handleAccountTypeChange}
          disabled={form.submitting}
        />

        <Input
          id="register-fullname"
          name="fullName"
          surface="glass"
          label={t('auth.register.fullNameLabel')}
          placeholder={t('auth.register.fullNamePlaceholder')}
          leadingIcon={<User size={16} />}
          value={form.fullName}
          onChange={form.setFullName}
          validationState={form.fieldErrors.fullName ? 'error' : 'default'}
          errorText={form.fieldErrors.fullName ? t(form.fieldErrors.fullName) : undefined}
          required
          data-testid="register-fullname-input"
        />

        <Input
          id="register-email"
          name="email"
          type="email"
          surface="glass"
          label={t('auth.register.emailLabel')}
          placeholder={t('auth.register.emailPlaceholder')}
          leadingIcon={<Mail size={16} />}
          value={form.email}
          onChange={form.setEmail}
          validationState={form.fieldErrors.email ? 'error' : 'default'}
          errorText={form.fieldErrors.email ? t(form.fieldErrors.email) : undefined}
          required
          data-testid="register-email-input"
        />

        <AccountTypeFields
          accountType={form.accountType}
          teamName={form.teamName}
          teamSize={form.teamSize}
          organizationName={form.organizationName}
          organizationDomain={form.organizationDomain}
          fieldErrors={form.fieldErrors}
          onTeamNameChange={form.setTeamName}
          onTeamSizeChange={form.setTeamSize}
          onOrganizationNameChange={form.setOrganizationName}
          onOrganizationDomainChange={form.setOrganizationDomain}
        />

        <div className="hk-auth-two-col">
          <Input
            id="register-password"
            name="password"
            type="password"
            surface="glass"
            revealablePassword
            label={t('auth.register.passwordLabel')}
            placeholder={t('auth.register.passwordPlaceholder')}
            leadingIcon={<Lock size={16} />}
            value={form.password}
            onChange={form.setPassword}
            validationState={form.fieldErrors.password ? 'error' : 'default'}
            errorText={form.fieldErrors.password ? t(form.fieldErrors.password) : undefined}
            required
            data-testid="register-password-input"
          />
          <Input
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            surface="glass"
            revealablePassword
            label={t('auth.register.confirmPasswordLabel')}
            placeholder={t('auth.register.confirmPasswordPlaceholder')}
            leadingIcon={<Lock size={16} />}
            value={form.confirmPassword}
            onChange={form.setConfirmPassword}
            validationState={form.fieldErrors.confirmPassword ? 'error' : 'default'}
            errorText={
              form.fieldErrors.confirmPassword ? t(form.fieldErrors.confirmPassword) : undefined
            }
            required
            data-testid="register-confirm-password-input"
          />
        </div>

        <Checkbox
          id="register-terms"
          name="acceptedTerms"
          variant="box"
          value={form.acceptedTerms}
          onChange={form.setAcceptedTerms}
          label={t('auth.register.termsLabel')}
          description={t('auth.register.termsDesc')}
          errorText={form.fieldErrors.acceptedTerms ? t(form.fieldErrors.acceptedTerms) : undefined}
          required
          data-testid="register-terms-checkbox"
        />

        <Button
          type="submit"
          variant="filled"
          size="md"
          fullWidth
          loading={form.submitting}
          loadingText={t('auth.register.submitting')}
          leadingIcon={<UserPlus size={16} />}
          data-testid="register-submit-btn"
        >
          {t('auth.register.submit')}
        </Button>
      </form>
    </AuthLayout>
  );
}

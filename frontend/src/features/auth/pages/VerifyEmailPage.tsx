import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { Alert, Button, Input, Stepper, useOptionalToast, type StepperItem } from 'truncgil-uxigl';
import type {
  AuthFieldErrors,
  AuthValidationErrorKey,
  VerifyEmailResult,
} from '@domain/models/authFlow';
import { AuthLayout } from '@features/auth/components/AuthLayout';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';

export interface VerifyEmailPageProps {
  readonly initialEmail?: string;
}

export function VerifyEmailPage({ initialEmail = '' }: VerifyEmailPageProps) {
  const { verifyEmailCode } = useContainer();
  const { t } = useLocale();
  const { navigate } = useRouter();
  const toast = useOptionalToast();

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formErrorKey, setFormErrorKey] = useState<AuthValidationErrorKey | null>(null);
  const [verified, setVerified] = useState<VerifyEmailResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const steps = useMemo<StepperItem[]>(
    () => [
      { id: 'account', title: t('auth.verify.stepAccount'), status: 'completed' },
      {
        id: 'code',
        title: t('auth.verify.stepCode'),
        status: verified ? 'completed' : formErrorKey ? 'error' : 'active',
      },
      {
        id: 'ready',
        title: t('auth.verify.stepReady'),
        status: verified ? 'completed' : 'upcoming',
      },
    ],
    [formErrorKey, t, verified],
  );

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFormErrorKey(null);

    const result = await verifyEmailCode.execute({ email, code });
    setSubmitting(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      if (result.formErrorKey) {
        setFormErrorKey(result.formErrorKey);
        toast?.notify({
          title: t('auth.verify.errorToastTitle'),
          description: t(result.formErrorKey),
          tone: 'danger',
        });
      }
      return;
    }

    setFieldErrors({});
    setVerified(result.data);
    toast?.notify({
      title: t('auth.verify.successTitle'),
      description: t('auth.verify.successDesc', { email: result.data.email }),
      tone: 'success',
    });
  };

  const handleResend = async () => {
    const result = await verifyEmailCode.resend(email);
    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      return;
    }
    setFieldErrors({});
    toast?.notify({
      title: t('auth.verify.resendToastTitle'),
      description: t('auth.verify.resendToastDesc', {
        email: result.data.email,
        minutes: result.data.expiresInMinutes,
      }),
      tone: 'info',
    });
  };

  return (
    <AuthLayout
      title={t('auth.verify.title')}
      subtitle={t('auth.verify.subtitle')}
      headerIcon={<MailCheck size={18} />}
      testId="verify-email-page"
    >
      <div className="hk-auth-form">
        <Stepper
          steps={steps}
          activeStepIndex={verified ? 2 : 1}
          orientation="horizontal"
          data-testid="verify-stepper"
        />

        {verified ? (
          <div className="hk-auth-form" data-testid="verify-success-state">
            <Alert
              tone="success"
              variant="tonal"
              title={t('auth.verify.successTitle')}
              description={t('auth.verify.successDesc', { email: verified.email })}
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
          <form className="hk-auth-form" onSubmit={(event) => void handleVerify(event)} noValidate>
            {formErrorKey && (
              <Alert
                tone="danger"
                variant="tonal"
                title={t('auth.verify.errorToastTitle')}
                description={t(formErrorKey)}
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
              value={email}
              onChange={setEmail}
              validationState={fieldErrors.email ? 'error' : 'default'}
              errorText={fieldErrors.email ? t(fieldErrors.email) : undefined}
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
              value={code}
              onChange={setCode}
              validationState={fieldErrors.code ? 'error' : 'default'}
              errorText={fieldErrors.code ? t(fieldErrors.code) : undefined}
              required
              data-testid="verify-code-input"
            />

            <div className="hk-auth-actions-row">
              <Button
                type="submit"
                variant="filled"
                size="md"
                fullWidth
                loading={submitting}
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
                onClick={() => void handleResend()}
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

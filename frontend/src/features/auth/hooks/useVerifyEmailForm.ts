import { useMemo, useState, type FormEvent } from 'react';
import { useOptionalToast, type StepperItem } from 'truncgil-uxigl';
import type {
  AuthFieldErrors,
  AuthValidationErrorKey,
  VerifyEmailResult,
} from '@domain/models/authFlow';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';

export function useVerifyEmailForm(initialEmail: string) {
  const { verifyEmailCode } = useContainer();
  const { t } = useLocale();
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

  return {
    email,
    code,
    fieldErrors,
    formErrorKey,
    verified,
    submitting,
    steps,
    setEmail,
    setCode,
    handleVerify,
    handleResend,
  };
}

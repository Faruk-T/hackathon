import { Lock } from 'lucide-react';
import { Input } from 'truncgil-uxigl';
import type { AuthFieldErrors } from '@domain/models/authFlow';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface PasswordPairFieldsProps {
  readonly password: string;
  readonly confirmPassword: string;
  readonly fieldErrors: AuthFieldErrors;
  readonly onPasswordChange: (value: string) => void;
  readonly onConfirmPasswordChange: (value: string) => void;
}

export function PasswordPairFields({
  password,
  confirmPassword,
  fieldErrors,
  onPasswordChange,
  onConfirmPasswordChange,
}: PasswordPairFieldsProps) {
  const { t } = useLocale();

  return (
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
        value={password}
        onChange={onPasswordChange}
        validationState={fieldErrors.password ? 'error' : 'default'}
        errorText={fieldErrors.password ? t(fieldErrors.password) : undefined}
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
        value={confirmPassword}
        onChange={onConfirmPasswordChange}
        validationState={fieldErrors.confirmPassword ? 'error' : 'default'}
        errorText={fieldErrors.confirmPassword ? t(fieldErrors.confirmPassword) : undefined}
        required
        data-testid="register-confirm-password-input"
      />
    </div>
  );
}

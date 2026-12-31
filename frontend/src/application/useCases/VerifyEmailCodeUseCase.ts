import type {
  AuthOperationResult,
  ResendVerificationResult,
  VerifyEmailRequest,
  VerifyEmailResult,
} from '@domain/models/authFlow';
import type { AuthFlowPort } from '@domain/ports/AuthFlowPort';
import {
  hasFieldErrors,
  isValidEmailFormat,
  validateVerifyEmailInput,
} from '@domain/rules/authValidationRules';

export class VerifyEmailCodeUseCase {
  constructor(private readonly authFlowPort: AuthFlowPort) {}

  async execute(request: VerifyEmailRequest): Promise<AuthOperationResult<VerifyEmailResult>> {
    const fieldErrors = validateVerifyEmailInput(request);
    if (hasFieldErrors(fieldErrors)) {
      return { ok: false, fieldErrors };
    }

    try {
      const result = await this.authFlowPort.verifyEmailCode({
        email: request.email.trim().toLowerCase(),
        code: request.code.replace(/\s+/g, ''),
      });
      return { ok: true, data: result };
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      return {
        ok: false,
        fieldErrors: {},
        formErrorKey:
          code === 'VERIFICATION_CODE_EXPIRED'
            ? 'auth.error.verificationCodeExpired'
            : 'auth.error.verificationCodeInvalid',
      };
    }
  }

  async resend(email: string): Promise<AuthOperationResult<ResendVerificationResult>> {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      return { ok: false, fieldErrors: { email: 'auth.validation.emailRequired' } };
    }
    if (!isValidEmailFormat(trimmed)) {
      return { ok: false, fieldErrors: { email: 'auth.validation.emailInvalid' } };
    }

    const result = await this.authFlowPort.resendVerificationCode(trimmed);
    return { ok: true, data: result };
  }
}

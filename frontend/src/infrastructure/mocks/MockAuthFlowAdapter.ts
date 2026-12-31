import type {
  PasswordResetRequest,
  PasswordResetResult,
  RegisterRequest,
  RegisterResult,
  ResendVerificationResult,
  VerifyEmailRequest,
  VerifyEmailResult,
} from '@domain/models/authFlow';
import type { AuthFlowPort } from '@domain/ports/AuthFlowPort';

export const DEMO_VALID_VERIFICATION_CODE = '202700';
export const DEMO_EXPIRED_VERIFICATION_CODE = '000000';
export const DEMO_TAKEN_EMAIL = 'taken@hackathon.truncgil.com';

const VERIFIED_AT_ISO = '2027-04-10T09:15:00.000Z';

export class MockAuthFlowAdapter implements AuthFlowPort {
  private readonly registeredEmails = new Set<string>([DEMO_TAKEN_EMAIL]);
  private sequence = 1;

  async register(request: RegisterRequest): Promise<RegisterResult> {
    const normalizedEmail = request.email.trim().toLowerCase();
    if (this.registeredEmails.has(normalizedEmail)) {
      throw new Error('EMAIL_ALREADY_REGISTERED');
    }

    this.registeredEmails.add(normalizedEmail);
    const id = `usr-${request.accountType}-${String(this.sequence).padStart(2, '0')}`;
    this.sequence += 1;

    return {
      userId: id,
      email: normalizedEmail,
      accountType: request.accountType,
      requiresEmailVerification: true,
    };
  }

  async requestPasswordReset(request: PasswordResetRequest): Promise<PasswordResetResult> {
    return {
      email: request.email.trim().toLowerCase(),
      expiresInMinutes: 15,
    };
  }

  async verifyEmailCode(request: VerifyEmailRequest): Promise<VerifyEmailResult> {
    const normalizedCode = request.code.replace(/\s+/g, '');
    if (normalizedCode === DEMO_EXPIRED_VERIFICATION_CODE) {
      throw new Error('VERIFICATION_CODE_EXPIRED');
    }
    if (normalizedCode !== DEMO_VALID_VERIFICATION_CODE) {
      throw new Error('VERIFICATION_CODE_INVALID');
    }

    return {
      email: request.email.trim().toLowerCase(),
      verifiedAtIso: VERIFIED_AT_ISO,
    };
  }

  async resendVerificationCode(email: string): Promise<ResendVerificationResult> {
    return {
      email: email.trim().toLowerCase(),
      expiresInMinutes: 10,
    };
  }
}

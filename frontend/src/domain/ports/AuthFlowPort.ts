import type {
  PasswordResetRequest,
  PasswordResetResult,
  RegisterRequest,
  RegisterResult,
  ResendVerificationResult,
  VerifyEmailRequest,
  VerifyEmailResult,
} from '@domain/models/authFlow';

export interface AuthFlowPort {
  register(request: RegisterRequest): Promise<RegisterResult>;
  requestPasswordReset(request: PasswordResetRequest): Promise<PasswordResetResult>;
  verifyEmailCode(request: VerifyEmailRequest): Promise<VerifyEmailResult>;
  resendVerificationCode(email: string): Promise<ResendVerificationResult>;
}

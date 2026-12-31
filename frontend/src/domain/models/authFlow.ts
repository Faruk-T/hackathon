export type AccountType = 'individual' | 'team' | 'organization';

export const ACCOUNT_TYPES: readonly AccountType[] = [
  'individual',
  'team',
  'organization',
] as const;

export function isAccountType(value: unknown): value is AccountType {
  return value === 'individual' || value === 'team' || value === 'organization';
}

export type AuthValidationErrorKey =
  | 'auth.validation.fullNameRequired'
  | 'auth.validation.fullNameMin'
  | 'auth.validation.emailRequired'
  | 'auth.validation.emailInvalid'
  | 'auth.validation.passwordRequired'
  | 'auth.validation.passwordMin'
  | 'auth.validation.passwordComplexity'
  | 'auth.validation.passwordMismatch'
  | 'auth.validation.teamNameRequired'
  | 'auth.validation.teamSizeRange'
  | 'auth.validation.organizationNameRequired'
  | 'auth.validation.organizationDomainInvalid'
  | 'auth.validation.termsRequired'
  | 'auth.validation.codeRequired'
  | 'auth.validation.codeFormat'
  | 'auth.error.invalidCredentials'
  | 'auth.error.emailAlreadyRegistered'
  | 'auth.error.verificationCodeInvalid'
  | 'auth.error.verificationCodeExpired';

export type AuthFieldName =
  | 'fullName'
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'teamName'
  | 'teamSize'
  | 'organizationName'
  | 'organizationDomain'
  | 'acceptedTerms'
  | 'code';

export type AuthFieldErrors = Readonly<Partial<Record<AuthFieldName, AuthValidationErrorKey>>>;

export interface RegisterRequest {
  readonly accountType: AccountType;
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly teamName?: string;
  readonly teamSize?: number;
  readonly organizationName?: string;
  readonly organizationDomain?: string;
  readonly acceptedTerms: boolean;
  readonly tenantSlug: string;
}

export interface RegisterResult {
  readonly userId: string;
  readonly email: string;
  readonly accountType: AccountType;
  readonly requiresEmailVerification: boolean;
}

export interface PasswordResetRequest {
  readonly email: string;
  readonly tenantSlug: string;
}

export interface PasswordResetResult {
  readonly email: string;
  readonly expiresInMinutes: number;
}

export interface VerifyEmailRequest {
  readonly email: string;
  readonly code: string;
}

export interface VerifyEmailResult {
  readonly email: string;
  readonly verifiedAtIso: string;
}

export interface ResendVerificationResult {
  readonly email: string;
  readonly expiresInMinutes: number;
}

export type AuthOperationResult<T> =
  | { readonly ok: true; readonly data: T }
  | {
      readonly ok: false;
      readonly fieldErrors: AuthFieldErrors;
      readonly formErrorKey?: AuthValidationErrorKey;
    };

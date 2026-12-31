import type { LoginCredentials } from '@domain/models/auth';
import type {
  AuthFieldErrors,
  AuthFieldName,
  AuthValidationErrorKey,
  PasswordResetRequest,
  RegisterRequest,
  VerifyEmailRequest,
} from '@domain/models/authFlow';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOMAIN_PATTERN = /^(?:https?:\/\/)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const SIX_DIGIT_CODE_PATTERN = /^\d{6}$/;

type MutableFieldErrors = Partial<Record<AuthFieldName, AuthValidationErrorKey>>;

export function isValidEmailFormat(raw: string): boolean {
  return EMAIL_PATTERN.test(raw.trim());
}

export function isValidDomainFormat(raw: string): boolean {
  const cleaned = raw.trim().replace(/\/+$/, '');
  return DOMAIN_PATTERN.test(cleaned);
}

export function hasFieldErrors(errors: AuthFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

function validateEmailField(email: string, errors: MutableFieldErrors): void {
  const trimmed = email.trim();
  if (!trimmed) {
    errors.email = 'auth.validation.emailRequired';
    return;
  }
  if (!isValidEmailFormat(trimmed)) {
    errors.email = 'auth.validation.emailInvalid';
  }
}

export function validateLoginInput(input: LoginCredentials): AuthFieldErrors {
  const errors: MutableFieldErrors = {};
  validateEmailField(input.email, errors);

  if (!input.password.trim()) {
    errors.password = 'auth.validation.passwordRequired';
  }

  return errors;
}

export function validateRegisterInput(input: RegisterRequest): AuthFieldErrors {
  const errors: MutableFieldErrors = {};
  const trimmedName = input.fullName.trim();

  if (!trimmedName) {
    errors.fullName = 'auth.validation.fullNameRequired';
  } else if (trimmedName.length < 3) {
    errors.fullName = 'auth.validation.fullNameMin';
  }

  validateEmailField(input.email, errors);

  if (!input.password) {
    errors.password = 'auth.validation.passwordRequired';
  } else if (input.password.length < 8) {
    errors.password = 'auth.validation.passwordMin';
  } else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    errors.password = 'auth.validation.passwordComplexity';
  }

  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'auth.validation.passwordMismatch';
  }

  if (input.accountType === 'team') {
    const trimmedTeam = input.teamName?.trim() ?? '';
    if (trimmedTeam.length < 2) {
      errors.teamName = 'auth.validation.teamNameRequired';
    }
    if (
      input.teamSize !== undefined &&
      (!Number.isInteger(input.teamSize) || input.teamSize < 2 || input.teamSize > 6)
    ) {
      errors.teamSize = 'auth.validation.teamSizeRange';
    }
  }

  if (input.accountType === 'organization') {
    const trimmedOrg = input.organizationName?.trim() ?? '';
    if (trimmedOrg.length < 2) {
      errors.organizationName = 'auth.validation.organizationNameRequired';
    }
    const trimmedDomain = input.organizationDomain?.trim() ?? '';
    if (trimmedDomain && !isValidDomainFormat(trimmedDomain)) {
      errors.organizationDomain = 'auth.validation.organizationDomainInvalid';
    }
  }

  if (!input.acceptedTerms) {
    errors.acceptedTerms = 'auth.validation.termsRequired';
  }

  return errors;
}

export function validatePasswordResetInput(input: PasswordResetRequest): AuthFieldErrors {
  const errors: MutableFieldErrors = {};
  validateEmailField(input.email, errors);
  return errors;
}

export function validateVerifyEmailInput(input: VerifyEmailRequest): AuthFieldErrors {
  const errors: MutableFieldErrors = {};
  validateEmailField(input.email, errors);

  const normalizedCode = input.code.replace(/\s+/g, '');
  if (!normalizedCode) {
    errors.code = 'auth.validation.codeRequired';
  } else if (!SIX_DIGIT_CODE_PATTERN.test(normalizedCode)) {
    errors.code = 'auth.validation.codeFormat';
  }

  return errors;
}

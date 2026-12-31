import { describe, expect, it } from 'vitest';
import { ACCOUNT_TYPES, isAccountType, type RegisterRequest } from '@domain/models/authFlow';
import {
  hasFieldErrors,
  isValidDomainFormat,
  isValidEmailFormat,
  validateLoginInput,
  validatePasswordResetInput,
  validateRegisterInput,
  validateVerifyEmailInput,
} from '@domain/rules/authValidationRules';

const BASE_REGISTER: RegisterRequest = {
  accountType: 'individual',
  fullName: 'Arda Kaan',
  email: 'arda@hackathon.truncgil.com',
  password: 'Password1',
  confirmPassword: 'Password1',
  acceptedTerms: true,
  tenantSlug: 'truncgil-teknoloji',
};

describe('Domain Auth Validation Rules', () => {
  it('exposes account type catalog and guards safely', () => {
    expect(ACCOUNT_TYPES).toEqual(['individual', 'team', 'organization']);
    expect(isAccountType('team')).toBe(true);
    expect(isAccountType('guest')).toBe(false);
  });

  it('validates email and domain formats accurately', () => {
    expect(isValidEmailFormat('mentor@truncgil.com')).toBe(true);
    expect(isValidEmailFormat('invalid-email')).toBe(false);
    expect(isValidDomainFormat('https://akademi.org.tr/')).toBe(true);
    expect(isValidDomainFormat('kurum.edu.tr')).toBe(true);
    expect(isValidDomainFormat('not a domain')).toBe(false);
  });

  it('validates login inputs for missing and malformed fields', () => {
    expect(validateLoginInput({ email: '', password: '' })).toEqual({
      email: 'auth.validation.emailRequired',
      password: 'auth.validation.passwordRequired',
    });

    expect(validateLoginInput({ email: 'bad@', password: 'secret' })).toEqual({
      email: 'auth.validation.emailInvalid',
    });

    expect(
      hasFieldErrors(validateLoginInput({ email: 'ok@truncgil.com', password: 'secret' })),
    ).toBe(false);
  });

  it('validates individual registration fields, password complexity, and terms', () => {
    expect(hasFieldErrors(validateRegisterInput(BASE_REGISTER))).toBe(false);

    const missingErrors = validateRegisterInput({
      ...BASE_REGISTER,
      fullName: '',
      password: '',
      confirmPassword: 'diff',
      acceptedTerms: false,
    });
    expect(missingErrors.fullName).toBe('auth.validation.fullNameRequired');
    expect(missingErrors.password).toBe('auth.validation.passwordRequired');
    expect(missingErrors.confirmPassword).toBe('auth.validation.passwordMismatch');
    expect(missingErrors.acceptedTerms).toBe('auth.validation.termsRequired');

    expect(validateRegisterInput({ ...BASE_REGISTER, fullName: 'Al' }).fullName).toBe(
      'auth.validation.fullNameMin',
    );
    expect(validateRegisterInput({ ...BASE_REGISTER, password: 'short1' }).password).toBe(
      'auth.validation.passwordMin',
    );
    expect(validateRegisterInput({ ...BASE_REGISTER, password: 'onlyletters' }).password).toBe(
      'auth.validation.passwordComplexity',
    );
  });

  it('enforces conditional team and organization registration requirements', () => {
    const teamMissing = validateRegisterInput({
      ...BASE_REGISTER,
      accountType: 'team',
      teamName: 'A',
      teamSize: 9,
    });
    expect(teamMissing.teamName).toBe('auth.validation.teamNameRequired');
    expect(teamMissing.teamSize).toBe('auth.validation.teamSizeRange');

    expect(
      hasFieldErrors(
        validateRegisterInput({
          ...BASE_REGISTER,
          accountType: 'team',
          teamName: 'Kuantum',
          teamSize: 4,
        }),
      ),
    ).toBe(false);

    const orgInvalid = validateRegisterInput({
      ...BASE_REGISTER,
      accountType: 'organization',
      organizationName: '',
      organizationDomain: 'bad_domain',
    });
    expect(orgInvalid.organizationName).toBe('auth.validation.organizationNameRequired');
    expect(orgInvalid.organizationDomain).toBe('auth.validation.organizationDomainInvalid');

    expect(
      hasFieldErrors(
        validateRegisterInput({
          ...BASE_REGISTER,
          accountType: 'organization',
          organizationName: 'Anadolu Akademi',
          organizationDomain: 'https://anadolu-akademi.org.tr',
        }),
      ),
    ).toBe(false);
  });

  it('validates password reset and 6-digit verification code inputs', () => {
    expect(
      validatePasswordResetInput({ email: 'bad', tenantSlug: 'truncgil-teknoloji' }),
    ).toEqual({ email: 'auth.validation.emailInvalid' });

    expect(validateVerifyEmailInput({ email: 'ok@truncgil.com', code: '' })).toEqual({
      code: 'auth.validation.codeRequired',
    });
    expect(validateVerifyEmailInput({ email: 'ok@truncgil.com', code: '12ab56' })).toEqual({
      code: 'auth.validation.codeFormat',
    });
    expect(
      hasFieldErrors(validateVerifyEmailInput({ email: 'ok@truncgil.com', code: '202700' })),
    ).toBe(false);
  });
});

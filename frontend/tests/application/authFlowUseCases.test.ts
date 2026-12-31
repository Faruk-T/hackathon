import { describe, expect, it } from 'vitest';
import { LoginWithEmailUseCase } from '@application/useCases/LoginWithEmailUseCase';
import { RegisterAccountUseCase } from '@application/useCases/RegisterAccountUseCase';
import { RequestPasswordResetUseCase } from '@application/useCases/RequestPasswordResetUseCase';
import { VerifyEmailCodeUseCase } from '@application/useCases/VerifyEmailCodeUseCase';
import { MockAuthAdapter } from '@infrastructure/mocks/MockAuthAdapter';
import {
  DEMO_EXPIRED_VERIFICATION_CODE,
  DEMO_TAKEN_EMAIL,
  DEMO_VALID_VERIFICATION_CODE,
  MockAuthFlowAdapter,
} from '@infrastructure/mocks/MockAuthFlowAdapter';

describe('Application Auth Flow Use Cases', () => {
  it('LoginWithEmailUseCase validates inputs, signs in, and maps adapter errors cleanly', async () => {
    const authPort = new MockAuthAdapter();
    const useCase = new LoginWithEmailUseCase(authPort);

    const invalid = await useCase.execute({ email: 'invalid', password: '' });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.fieldErrors.email).toBe('auth.validation.emailInvalid');
      expect(invalid.fieldErrors.password).toBe('auth.validation.passwordRequired');
    }

    const rejected = await useCase.execute({
      email: 'mentor@hackathon.truncgil.com',
      password: 'wrong-pass',
    });
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.formErrorKey).toBe('auth.error.invalidCredentials');
    }

    const success = await useCase.execute({
      email: 'mentor@hackathon.truncgil.com',
      password: 'Password1',
      tenantSlug: 'truncgil-teknoloji',
    });
    expect(success.ok).toBe(true);
    if (success.ok) {
      expect(success.data.user.role).toBe('mentor');
      expect(success.data.isAuthenticated).toBe(true);
    }
  });

  it('RegisterAccountUseCase handles individual/team/organization creation and duplicate email', async () => {
    const flowPort = new MockAuthFlowAdapter();
    const useCase = new RegisterAccountUseCase(flowPort);

    const invalidTeam = await useCase.execute({
      accountType: 'team',
      fullName: 'Arda Kaan',
      email: 'arda@truncgil.com',
      password: 'Password1',
      confirmPassword: 'Password1',
      teamName: '',
      acceptedTerms: true,
      tenantSlug: 'truncgil-teknoloji',
    });
    expect(invalidTeam.ok).toBe(false);

    const duplicate = await useCase.execute({
      accountType: 'individual',
      fullName: 'Arda Kaan',
      email: DEMO_TAKEN_EMAIL,
      password: 'Password1',
      confirmPassword: 'Password1',
      acceptedTerms: true,
      tenantSlug: 'truncgil-teknoloji',
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.formErrorKey).toBe('auth.error.emailAlreadyRegistered');
    }

    const created = await useCase.execute({
      accountType: 'organization',
      fullName: 'Elif Yılmaz',
      email: 'elif@akademi.org.tr',
      password: 'Password1',
      confirmPassword: 'Password1',
      organizationName: 'Anadolu Akademi',
      organizationDomain: 'https://akademi.org.tr',
      acceptedTerms: true,
      tenantSlug: 'anadolu-yazilim-akademisi',
    });
    expect(created.ok).toBe(true);
    if (created.ok) {
      expect(created.data.accountType).toBe('organization');
      expect(created.data.requiresEmailVerification).toBe(true);
    }
  });

  it('RequestPasswordResetUseCase validates email and returns reset metadata', async () => {
    const useCase = new RequestPasswordResetUseCase(new MockAuthFlowAdapter());

    const invalid = await useCase.execute({ email: '', tenantSlug: 'truncgil-teknoloji' });
    expect(invalid.ok).toBe(false);

    const ok = await useCase.execute({
      email: 'user@hackathon.truncgil.com',
      tenantSlug: 'truncgil-teknoloji',
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.data.expiresInMinutes).toBe(15);
    }
  });

  it('VerifyEmailCodeUseCase verifies valid, expired, invalid codes and resend flow', async () => {
    const useCase = new VerifyEmailCodeUseCase(new MockAuthFlowAdapter());

    const expired = await useCase.execute({
      email: 'dev@truncgil.com',
      code: DEMO_EXPIRED_VERIFICATION_CODE,
    });
    expect(expired.ok).toBe(false);
    if (!expired.ok) {
      expect(expired.formErrorKey).toBe('auth.error.verificationCodeExpired');
    }

    const wrong = await useCase.execute({ email: 'dev@truncgil.com', code: '999999' });
    expect(wrong.ok).toBe(false);
    if (!wrong.ok) {
      expect(wrong.formErrorKey).toBe('auth.error.verificationCodeInvalid');
    }

    const verified = await useCase.execute({
      email: 'dev@truncgil.com',
      code: DEMO_VALID_VERIFICATION_CODE,
    });
    expect(verified.ok).toBe(true);

    const badResend = await useCase.resend('not-an-email');
    expect(badResend.ok).toBe(false);

    const goodResend = await useCase.resend('dev@truncgil.com');
    expect(goodResend.ok).toBe(true);
  });
});

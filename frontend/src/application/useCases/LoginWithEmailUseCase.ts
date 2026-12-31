import type { AuthSession, LoginCredentials } from '@domain/models/auth';
import type { AuthOperationResult } from '@domain/models/authFlow';
import type { AuthPort } from '@domain/ports/AuthPort';
import { hasFieldErrors, validateLoginInput } from '@domain/rules/authValidationRules';

export class LoginWithEmailUseCase {
  constructor(private readonly authPort: AuthPort) {}

  async execute(credentials: LoginCredentials): Promise<AuthOperationResult<AuthSession>> {
    const fieldErrors = validateLoginInput(credentials);
    if (hasFieldErrors(fieldErrors)) {
      return { ok: false, fieldErrors };
    }

    try {
      const session = await this.authPort.login({
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
        tenantSlug: credentials.tenantSlug,
      });
      return { ok: true, data: session };
    } catch {
      return {
        ok: false,
        fieldErrors: {},
        formErrorKey: 'auth.error.invalidCredentials',
      };
    }
  }
}

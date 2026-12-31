import type {
  AuthOperationResult,
  RegisterRequest,
  RegisterResult,
} from '@domain/models/authFlow';
import type { AuthFlowPort } from '@domain/ports/AuthFlowPort';
import { hasFieldErrors, validateRegisterInput } from '@domain/rules/authValidationRules';

export class RegisterAccountUseCase {
  constructor(private readonly authFlowPort: AuthFlowPort) {}

  async execute(request: RegisterRequest): Promise<AuthOperationResult<RegisterResult>> {
    const fieldErrors = validateRegisterInput(request);
    if (hasFieldErrors(fieldErrors)) {
      return { ok: false, fieldErrors };
    }

    try {
      const result = await this.authFlowPort.register({
        ...request,
        fullName: request.fullName.trim(),
        email: request.email.trim().toLowerCase(),
        teamName: request.teamName?.trim(),
        organizationName: request.organizationName?.trim(),
        organizationDomain: request.organizationDomain?.trim(),
      });
      return { ok: true, data: result };
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      return {
        ok: false,
        fieldErrors: {},
        formErrorKey:
          code === 'EMAIL_ALREADY_REGISTERED'
            ? 'auth.error.emailAlreadyRegistered'
            : 'auth.error.invalidCredentials',
      };
    }
  }
}

import type {
  AuthOperationResult,
  PasswordResetRequest,
  PasswordResetResult,
} from '@domain/models/authFlow';
import type { AuthFlowPort } from '@domain/ports/AuthFlowPort';
import { hasFieldErrors, validatePasswordResetInput } from '@domain/rules/authValidationRules';

export class RequestPasswordResetUseCase {
  constructor(private readonly authFlowPort: AuthFlowPort) {}

  async execute(request: PasswordResetRequest): Promise<AuthOperationResult<PasswordResetResult>> {
    const fieldErrors = validatePasswordResetInput(request);
    if (hasFieldErrors(fieldErrors)) {
      return { ok: false, fieldErrors };
    }

    const result = await this.authFlowPort.requestPasswordReset({
      email: request.email.trim().toLowerCase(),
      tenantSlug: request.tenantSlug,
    });
    return { ok: true, data: result };
  }
}

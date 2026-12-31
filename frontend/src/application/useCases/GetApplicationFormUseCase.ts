import type { ApplicationFormSchema } from '@domain/models/applicationForm';
import type { ApplicationFormPort } from '@domain/ports/ApplicationFormPort';

export class GetApplicationFormUseCase {
  constructor(private readonly formPort: ApplicationFormPort) {}

  execute(tenantSlug: string, hackathonSlug: string): Promise<ApplicationFormSchema | null> {
    return this.formPort.getSchema(
      tenantSlug.trim().toLowerCase(),
      hackathonSlug.trim().toLowerCase(),
    );
  }
}

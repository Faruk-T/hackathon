import type {
  ApplicationFormSchema,
  FormSchemaSaveResult,
} from '@domain/models/applicationForm';
import type { ApplicationFormPort } from '@domain/ports/ApplicationFormPort';
import { validateFormSchema } from '@domain/rules/formBuilderRules';

export class SaveApplicationFormUseCase {
  constructor(private readonly formPort: ApplicationFormPort) {}

  async execute(schema: ApplicationFormSchema): Promise<FormSchemaSaveResult> {
    const normalized: ApplicationFormSchema = {
      ...schema,
      tenantSlug: schema.tenantSlug.trim().toLowerCase(),
      hackathonSlug: schema.hackathonSlug.trim().toLowerCase(),
      fields: schema.fields.map((field) => ({
        ...field,
        key: field.key.trim(),
        labelTr: field.labelTr.trim(),
        labelEn: field.labelEn.trim(),
      })),
    };

    const issues = validateFormSchema(normalized);
    if (issues.length > 0) {
      return { ok: false, issues };
    }

    const saved = await this.formPort.saveSchema({
      ...normalized,
      version: normalized.version + 1,
    });
    return { ok: true, data: saved };
  }
}

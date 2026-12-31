import type {
  FormSubmissionDraft,
  FormSubmissionResult,
} from '@domain/models/applicationForm';
import type { ApplicationFormPort } from '@domain/ports/ApplicationFormPort';
import { validateFormSubmission } from '@domain/rules/formSubmissionRules';

export class SubmitApplicationUseCase {
  constructor(private readonly formPort: ApplicationFormPort) {}

  async execute(draft: FormSubmissionDraft): Promise<FormSubmissionResult> {
    const schema = await this.formPort.getSchema(
      draft.tenantSlug.trim().toLowerCase(),
      draft.hackathonSlug.trim().toLowerCase(),
    );

    if (!schema || schema.status !== 'published') {
      return {
        ok: false,
        fieldErrors: {},
        formErrorKey: 'apply.error.formNotPublished',
      };
    }

    const fieldErrors = validateFormSubmission(schema, draft);
    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, fieldErrors };
    }

    try {
      const record = await this.formPort.submitApplication({
        ...draft,
        tenantSlug: draft.tenantSlug.trim().toLowerCase(),
        hackathonSlug: draft.hackathonSlug.trim().toLowerCase(),
        applicantEmail: draft.applicantEmail.trim().toLowerCase(),
        teamName: draft.teamName?.trim(),
        teamInviteCode: draft.teamInviteCode?.trim().toUpperCase(),
      });
      return { ok: true, data: record };
    } catch (error) {
      const code = error instanceof Error ? error.message : '';
      return {
        ok: false,
        fieldErrors: {},
        formErrorKey:
          code === 'DUPLICATE_APPLICATION'
            ? 'apply.error.duplicateEmail'
            : 'apply.error.formNotPublished',
      };
    }
  }
}

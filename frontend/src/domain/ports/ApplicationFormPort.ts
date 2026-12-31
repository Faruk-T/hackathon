import type {
  ApplicationFormSchema,
  FormSubmissionDraft,
  FormSubmissionRecord,
} from '@domain/models/applicationForm';

export interface ApplicationFormPort {
  getSchema(tenantSlug: string, hackathonSlug: string): Promise<ApplicationFormSchema | null>;
  saveSchema(schema: ApplicationFormSchema): Promise<ApplicationFormSchema>;
  submitApplication(draft: FormSubmissionDraft): Promise<FormSubmissionRecord>;
}

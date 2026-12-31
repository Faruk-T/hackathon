import type {
  ApplicationFormSchema,
  FormSubmissionDraft,
  FormSubmissionRecord,
} from '@domain/models/applicationForm';
import type { ApplicationFormPort } from '@domain/ports/ApplicationFormPort';
import { buildFormTemplate } from '@infrastructure/mocks/formTemplates';

export const DEMO_DUPLICATE_APPLICATION_EMAIL = 'duplicate@hackathon.truncgil.com';

function schemaKey(tenantSlug: string, hackathonSlug: string): string {
  return `${tenantSlug.trim().toLowerCase()}::${hackathonSlug.trim().toLowerCase()}`;
}

function cloneSchema(schema: ApplicationFormSchema): ApplicationFormSchema {
  return {
    ...schema,
    fields: schema.fields.map((field) => ({
      ...field,
      options: field.options?.map((option) => ({ ...option })),
      visibilityRule: field.visibilityRule ? { ...field.visibilityRule } : undefined,
    })),
  };
}

function buildSeedSchemas(): ApplicationFormSchema[] {
  const gaziantepDraft: ApplicationFormSchema = {
    ...buildFormTemplate('individual', 'gaziantep-teknopark', 'gaziantep-industry5-2027'),
    status: 'draft',
    version: 0,
    fields: [],
  };

  return [
    buildFormTemplate('team', 'truncgil-teknoloji', 'truncgil-ai-2027'),
    buildFormTemplate('individual', 'truncgil-teknoloji', 'truncgil-cloud-sec-2027'),
    buildFormTemplate('team', 'anadolu-yazilim-akademisi', 'anadolu-healthtech-2027'),
    gaziantepDraft,
  ];
}

export class MockApplicationFormAdapter implements ApplicationFormPort {
  private readonly schemas = new Map<string, ApplicationFormSchema>();
  private readonly submittedEmails = new Set<string>([DEMO_DUPLICATE_APPLICATION_EMAIL]);
  private sequence = 300;

  constructor(seed: readonly ApplicationFormSchema[] = buildSeedSchemas()) {
    for (const schema of seed) {
      this.schemas.set(schemaKey(schema.tenantSlug, schema.hackathonSlug), cloneSchema(schema));
    }
  }

  async getSchema(
    tenantSlug: string,
    hackathonSlug: string,
  ): Promise<ApplicationFormSchema | null> {
    const found = this.schemas.get(schemaKey(tenantSlug, hackathonSlug));
    return found ? cloneSchema(found) : null;
  }

  async saveSchema(schema: ApplicationFormSchema): Promise<ApplicationFormSchema> {
    const next: ApplicationFormSchema = {
      ...cloneSchema(schema),
      updatedAtIso: new Date().toISOString(),
    };
    this.schemas.set(schemaKey(next.tenantSlug, next.hackathonSlug), next);
    return cloneSchema(next);
  }

  async submitApplication(draft: FormSubmissionDraft): Promise<FormSubmissionRecord> {
    const email = draft.applicantEmail.trim().toLowerCase();
    const dedupeKey = `${schemaKey(draft.tenantSlug, draft.hackathonSlug)}::${email}`;
    if (email === DEMO_DUPLICATE_APPLICATION_EMAIL || this.submittedEmails.has(dedupeKey)) {
      throw new Error('DUPLICATE_APPLICATION');
    }

    this.submittedEmails.add(dedupeKey);
    this.sequence += 1;
    const codeSuffix = String(this.sequence).padStart(4, '0');
    return {
      id: `sub-${codeSuffix}`,
      referenceCode: `APP27-${codeSuffix}`,
      tenantSlug: draft.tenantSlug,
      hackathonSlug: draft.hackathonSlug,
      participationMode: draft.participationMode,
      teamName: draft.teamName,
      generatedInviteCode:
        draft.participationMode === 'create_team' ? `HK27-${codeSuffix}` : undefined,
      status: 'pending',
      submittedAtIso: '2027-04-01T12:00:00.000Z',
    };
  }
}

export type FormFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'number'
  | 'url'
  | 'github_repo'
  | 'select'
  | 'multiselect'
  | 'checkbox';

export const FORM_FIELD_TYPES: readonly FormFieldType[] = [
  'text',
  'textarea',
  'email',
  'number',
  'url',
  'github_repo',
  'select',
  'multiselect',
  'checkbox',
] as const;

export type FormTemplateId = 'individual' | 'team' | 'mentor' | 'jury';

export const FORM_TEMPLATE_IDS: readonly FormTemplateId[] = [
  'individual',
  'team',
  'mentor',
  'jury',
] as const;

export type ConditionOperator = 'equals' | 'not_equals' | 'includes';
export type TeamParticipationMode = 'individual' | 'create_team' | 'join_team';

export interface FormFieldOption {
  readonly value: string;
  readonly labelTr: string;
  readonly labelEn: string;
}

export interface ConditionalVisibilityRule {
  readonly dependsOnKey: string;
  readonly operator: ConditionOperator;
  readonly expectedValue: string;
}

export interface FormFieldDefinition {
  readonly id: string;
  readonly key: string;
  readonly type: FormFieldType;
  readonly labelTr: string;
  readonly labelEn: string;
  readonly placeholderTr?: string;
  readonly placeholderEn?: string;
  readonly helperTr?: string;
  readonly helperEn?: string;
  readonly required: boolean;
  readonly options?: readonly FormFieldOption[];
  readonly minNumber?: number;
  readonly maxNumber?: number;
  readonly visibilityRule?: ConditionalVisibilityRule;
}

export interface ApplicationFormSchema {
  readonly id: string;
  readonly tenantSlug: string;
  readonly hackathonSlug: string;
  readonly templateId: FormTemplateId;
  readonly version: number;
  readonly status: 'draft' | 'published';
  readonly allowTeamApplications: boolean;
  readonly requireGithubRepo: boolean;
  readonly requireConstitutionConsent: boolean;
  readonly updatedAtIso: string;
  readonly fields: readonly FormFieldDefinition[];
}

export type FormFieldValue = string | boolean | readonly string[];

export interface FormSubmissionDraft {
  readonly tenantSlug: string;
  readonly hackathonSlug: string;
  readonly schemaVersion: number;
  readonly participationMode: TeamParticipationMode;
  readonly teamName?: string;
  readonly teamInviteCode?: string;
  readonly applicantEmail: string;
  readonly values: Readonly<Record<string, FormFieldValue>>;
  readonly constitutionAccepted: boolean;
}

export interface FormSubmissionRecord {
  readonly id: string;
  readonly referenceCode: string;
  readonly tenantSlug: string;
  readonly hackathonSlug: string;
  readonly participationMode: TeamParticipationMode;
  readonly teamName?: string;
  readonly generatedInviteCode?: string;
  readonly status: 'pending' | 'waitlisted';
  readonly submittedAtIso: string;
}

export type FormSchemaErrorKey =
  | 'forms.validation.fieldsEmpty'
  | 'forms.validation.keyInvalid'
  | 'forms.validation.keyDuplicate'
  | 'forms.validation.labelRequired'
  | 'forms.validation.optionsRequired'
  | 'forms.validation.numberRangeInvalid'
  | 'forms.validation.selfDependency'
  | 'forms.validation.unknownDependency'
  | 'forms.validation.circularDependency';

export interface FormSchemaValidationIssue {
  readonly fieldId?: string;
  readonly errorKey: FormSchemaErrorKey;
}

export type FormSchemaSaveResult =
  | { readonly ok: true; readonly data: ApplicationFormSchema }
  | { readonly ok: false; readonly issues: readonly FormSchemaValidationIssue[] };

export type FormSubmissionErrorKey =
  | 'apply.validation.required'
  | 'apply.validation.emailInvalid'
  | 'apply.validation.urlInvalid'
  | 'apply.validation.githubRepoInvalid'
  | 'apply.validation.numberInvalid'
  | 'apply.validation.numberOutOfRange'
  | 'apply.validation.teamNameRequired'
  | 'apply.validation.inviteCodeInvalid'
  | 'apply.validation.constitutionRequired'
  | 'apply.error.formNotPublished'
  | 'apply.error.duplicateEmail';

export type FormSubmissionErrors = Readonly<Record<string, FormSubmissionErrorKey>>;

export type FormSubmissionResult =
  | { readonly ok: true; readonly data: FormSubmissionRecord }
  | {
      readonly ok: false;
      readonly fieldErrors: FormSubmissionErrors;
      readonly formErrorKey?: FormSubmissionErrorKey;
    };

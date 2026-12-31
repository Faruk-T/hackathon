import type {
  ApplicationFormSchema,
  FormFieldDefinition,
  FormFieldValue,
  FormSubmissionDraft,
  FormSubmissionErrorKey,
  FormSubmissionErrors,
} from '@domain/models/applicationForm';
import { isValidEmailFormat } from '@domain/rules/authValidationRules';
import { isValidHttpsUrl } from '@domain/rules/hackathonEventRules';

const GITHUB_REPO_PATTERN = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/i;
const TEAM_INVITE_CODE_PATTERN = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;

export function isValidGithubRepoUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!/^https:\/\//i.test(trimmed)) {
    return false;
  }
  return GITHUB_REPO_PATTERN.test(trimmed);
}

export function isValidTeamInviteCode(raw: string): boolean {
  return TEAM_INVITE_CODE_PATTERN.test(raw.trim().toUpperCase());
}

export function evaluateFieldVisibility(
  field: FormFieldDefinition,
  values: Readonly<Record<string, FormFieldValue>>,
): boolean {
  const rule = field.visibilityRule;
  if (!rule) {
    return true;
  }

  const dependencyValue = values[rule.dependsOnKey];
  const expected = rule.expectedValue.trim();

  if (rule.operator === 'includes') {
    if (Array.isArray(dependencyValue)) {
      return dependencyValue.includes(expected);
    }
    return String(dependencyValue ?? '').includes(expected);
  }

  const actual = Array.isArray(dependencyValue)
    ? dependencyValue.join(',')
    : String(dependencyValue ?? '').trim();

  if (rule.operator === 'not_equals') {
    return actual !== expected;
  }
  return actual === expected;
}

function isEmptyValue(value: FormFieldValue | undefined): boolean {
  if (value === undefined) return true;
  if (typeof value === 'boolean') return !value;
  if (Array.isArray(value)) return value.length === 0;
  return String(value).trim().length === 0;
}

export function validateFormSubmission(
  schema: ApplicationFormSchema,
  draft: FormSubmissionDraft,
): FormSubmissionErrors {
  const errors: Record<string, FormSubmissionErrorKey> = {};
  const hasEmailField = schema.fields.some((field) => field.type === 'email');

  if (!hasEmailField) {
    const fallbackEmail = draft.applicantEmail.trim();
    if (!fallbackEmail) {
      errors.__applicantEmail = 'apply.validation.required';
    } else if (!isValidEmailFormat(fallbackEmail)) {
      errors.__applicantEmail = 'apply.validation.emailInvalid';
    }
  }

  for (const field of schema.fields) {
    if (!evaluateFieldVisibility(field, draft.values)) {
      continue;
    }

    const raw = draft.values[field.key];
    if (field.required && isEmptyValue(raw)) {
      errors[field.key] = 'apply.validation.required';
      continue;
    }

    if (typeof raw !== 'string') {
      continue;
    }

    const strVal = raw.trim();
    if (!strVal) {
      continue;
    }

    if (field.type === 'email' && !isValidEmailFormat(strVal)) {
      errors[field.key] = 'apply.validation.emailInvalid';
    } else if (field.type === 'url' && !isValidHttpsUrl(strVal)) {
      errors[field.key] = 'apply.validation.urlInvalid';
    } else if (field.type === 'github_repo' && !isValidGithubRepoUrl(strVal)) {
      errors[field.key] = 'apply.validation.githubRepoInvalid';
    } else if (field.type === 'number') {
      const numeric = Number(strVal);
      if (Number.isNaN(numeric)) {
        errors[field.key] = 'apply.validation.numberInvalid';
      } else if (
        (field.minNumber !== undefined && numeric < field.minNumber) ||
        (field.maxNumber !== undefined && numeric > field.maxNumber)
      ) {
        errors[field.key] = 'apply.validation.numberOutOfRange';
      }
    }
  }

  if (schema.allowTeamApplications) {
    if (draft.participationMode === 'create_team' && (draft.teamName?.trim().length ?? 0) < 2) {
      errors.__teamName = 'apply.validation.teamNameRequired';
    }
    if (
      draft.participationMode === 'join_team' &&
      !isValidTeamInviteCode(draft.teamInviteCode ?? '')
    ) {
      errors.__teamInviteCode = 'apply.validation.inviteCodeInvalid';
    }
  }

  if (schema.requireConstitutionConsent && !draft.constitutionAccepted) {
    errors.__constitution = 'apply.validation.constitutionRequired';
  }

  return errors;
}

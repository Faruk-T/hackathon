import { describe, expect, it } from 'vitest';
import type { ApplicationFormSchema } from '@domain/models/applicationForm';
import {
  isValidFieldKey,
  moveFieldByOffset,
  reorderFields,
  validateFormSchema,
} from '@domain/rules/formBuilderRules';

function makeBaseSchema(fields: ApplicationFormSchema['fields']): ApplicationFormSchema {
  return {
    id: 'frm-test',
    tenantSlug: 'truncgil-teknoloji',
    hackathonSlug: 'truncgil-ai-2027',
    templateId: 'team',
    version: 1,
    status: 'draft',
    allowTeamApplications: true,
    requireGithubRepo: true,
    requireConstitutionConsent: true,
    updatedAtIso: '2027-03-15T10:00:00.000Z',
    fields,
  };
}

describe('Domain Form Builder Rules', () => {
  it('validates snake_case field keys and reorders fields immutably', () => {
    expect(isValidFieldKey('github_repo')).toBe(true);
    expect(isValidFieldKey('BadKey')).toBe(false);
    expect(isValidFieldKey('1start')).toBe(false);

    const fields = [
      { id: '1', key: 'first_field', type: 'text' as const, labelTr: 'Bir', labelEn: 'One', required: true },
      { id: '2', key: 'second_field', type: 'text' as const, labelTr: 'İki', labelEn: 'Two', required: false },
      { id: '3', key: 'third_field', type: 'text' as const, labelTr: 'Üç', labelEn: 'Three', required: false },
    ];

    expect(reorderFields(fields, 0, 2).map((f) => f.id)).toEqual(['2', '3', '1']);
    expect(reorderFields(fields, -1, 1).map((f) => f.id)).toEqual(['1', '2', '3']);
    expect(moveFieldByOffset(fields, 1, -1).map((f) => f.id)).toEqual(['2', '1', '3']);
    expect(moveFieldByOffset(fields, 2, 1).map((f) => f.id)).toEqual(['1', '2', '3']);
  });

  it('flags empty schema, duplicate keys, missing labels, options, and invalid number ranges', () => {
    expect(validateFormSchema(makeBaseSchema([])).map((i) => i.errorKey)).toContain(
      'forms.validation.fieldsEmpty',
    );

    const issues = validateFormSchema(
      makeBaseSchema([
        { id: 'a', key: 'BadKey', type: 'text', labelTr: '', labelEn: 'Name', required: true },
        { id: 'b', key: 'dup_key', type: 'select', labelTr: 'Seçim', labelEn: 'Select', required: true, options: [{ value: 'one', labelTr: '1', labelEn: '1' }] },
        { id: 'c', key: 'dup_key', type: 'number', labelTr: 'Sayı', labelEn: 'Number', required: false, minNumber: 10, maxNumber: 2 },
      ]),
    );
    const keys = issues.map((i) => i.errorKey);
    expect(keys).toContain('forms.validation.keyInvalid');
    expect(keys).toContain('forms.validation.labelRequired');
    expect(keys).toContain('forms.validation.keyDuplicate');
    expect(keys).toContain('forms.validation.optionsRequired');
    expect(keys).toContain('forms.validation.numberRangeInvalid');
  });

  it('detects self, unknown, and indirect circular dependencies (A -> B -> A)', () => {
    const selfAndUnknown = validateFormSchema(
      makeBaseSchema([
        {
          id: 'a',
          key: 'field_a',
          type: 'text',
          labelTr: 'A',
          labelEn: 'A',
          required: false,
          visibilityRule: { dependsOnKey: 'field_a', operator: 'equals', expectedValue: 'x' },
        },
        {
          id: 'b',
          key: 'field_b',
          type: 'text',
          labelTr: 'B',
          labelEn: 'B',
          required: false,
          visibilityRule: { dependsOnKey: 'missing_key', operator: 'equals', expectedValue: 'y' },
        },
      ]),
    ).map((i) => i.errorKey);
    expect(selfAndUnknown).toContain('forms.validation.selfDependency');
    expect(selfAndUnknown).toContain('forms.validation.unknownDependency');

    const indirectCycle = validateFormSchema(
      makeBaseSchema([
        {
          id: 'a',
          key: 'field_a',
          type: 'text',
          labelTr: 'A',
          labelEn: 'A',
          required: false,
          visibilityRule: { dependsOnKey: 'field_b', operator: 'equals', expectedValue: '1' },
        },
        {
          id: 'b',
          key: 'field_b',
          type: 'text',
          labelTr: 'B',
          labelEn: 'B',
          required: false,
          visibilityRule: { dependsOnKey: 'field_c', operator: 'equals', expectedValue: '1' },
        },
        {
          id: 'c',
          key: 'field_c',
          type: 'text',
          labelTr: 'C',
          labelEn: 'C',
          required: false,
          visibilityRule: { dependsOnKey: 'field_a', operator: 'equals', expectedValue: '1' },
        },
      ]),
    ).map((i) => i.errorKey);
    expect(indirectCycle).toContain('forms.validation.circularDependency');
  });
});

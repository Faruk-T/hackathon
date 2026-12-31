import type {
  ApplicationFormSchema,
  FormFieldDefinition,
  FormSchemaValidationIssue,
} from '@domain/models/applicationForm';

const FIELD_KEY_PATTERN = /^[a-z][a-z0-9_]{1,47}$/;

export function isValidFieldKey(key: string): boolean {
  return FIELD_KEY_PATTERN.test(key.trim());
}

export function reorderFields(
  fields: readonly FormFieldDefinition[],
  fromIndex: number,
  toIndex: number,
): readonly FormFieldDefinition[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= fields.length ||
    toIndex >= fields.length
  ) {
    return fields;
  }

  const next = [...fields];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function moveFieldByOffset(
  fields: readonly FormFieldDefinition[],
  index: number,
  offset: -1 | 1,
): readonly FormFieldDefinition[] {
  return reorderFields(fields, index, index + offset);
}

function hasCircularDependency(
  startKey: string,
  fieldByKey: ReadonlyMap<string, FormFieldDefinition>,
): boolean {
  const visited = new Set<string>([startKey]);
  let currentKey = fieldByKey.get(startKey)?.visibilityRule?.dependsOnKey.trim();

  while (currentKey) {
    if (visited.has(currentKey)) {
      return true;
    }
    visited.add(currentKey);
    currentKey = fieldByKey.get(currentKey)?.visibilityRule?.dependsOnKey.trim();
  }

  return false;
}

export function validateFormSchema(
  schema: ApplicationFormSchema,
): readonly FormSchemaValidationIssue[] {
  const issues: FormSchemaValidationIssue[] = [];

  if (schema.fields.length === 0) {
    issues.push({ errorKey: 'forms.validation.fieldsEmpty' });
    return issues;
  }

  const seenKeys = new Set<string>();
  const fieldByKey = new Map<string, FormFieldDefinition>();
  for (const field of schema.fields) {
    const normalizedKey = field.key.trim();
    if (normalizedKey) {
      fieldByKey.set(normalizedKey, field);
    }
  }

  for (const field of schema.fields) {
    const key = field.key.trim();
    if (!isValidFieldKey(key)) {
      issues.push({ fieldId: field.id, errorKey: 'forms.validation.keyInvalid' });
    } else if (seenKeys.has(key)) {
      issues.push({ fieldId: field.id, errorKey: 'forms.validation.keyDuplicate' });
    } else {
      seenKeys.add(key);
    }

    if (!field.labelTr.trim() || !field.labelEn.trim()) {
      issues.push({ fieldId: field.id, errorKey: 'forms.validation.labelRequired' });
    }

    if (field.type === 'select' || field.type === 'multiselect') {
      const validOptions = (field.options ?? []).filter(
        (opt) => opt.value.trim().length > 0 && opt.labelTr.trim().length > 0,
      );
      if (validOptions.length < 2) {
        issues.push({ fieldId: field.id, errorKey: 'forms.validation.optionsRequired' });
      }
    }

    if (
      field.type === 'number' &&
      field.minNumber !== undefined &&
      field.maxNumber !== undefined &&
      field.minNumber > field.maxNumber
    ) {
      issues.push({ fieldId: field.id, errorKey: 'forms.validation.numberRangeInvalid' });
    }

    if (field.visibilityRule) {
      const targetKey = field.visibilityRule.dependsOnKey.trim();
      if (targetKey === key) {
        issues.push({ fieldId: field.id, errorKey: 'forms.validation.selfDependency' });
      } else if (!fieldByKey.has(targetKey)) {
        issues.push({ fieldId: field.id, errorKey: 'forms.validation.unknownDependency' });
      } else if (hasCircularDependency(key, fieldByKey)) {
        issues.push({ fieldId: field.id, errorKey: 'forms.validation.circularDependency' });
      }
    }
  }

  return issues;
}

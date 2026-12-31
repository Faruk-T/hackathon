import { useMemo } from 'react';
import {
  Checkbox,
  Input,
  MultiSelectTagInput,
  Select,
  Textarea,
  type SelectOptionItem,
} from 'truncgil-uxigl';
import type {
  FormFieldDefinition,
  FormFieldValue,
  FormSubmissionErrorKey,
} from '@domain/models/applicationForm';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface DynamicFieldRendererProps {
  readonly field: FormFieldDefinition;
  readonly value: FormFieldValue | undefined;
  readonly errorKey?: FormSubmissionErrorKey;
  readonly onChange: (nextValue: FormFieldValue) => void;
}

export function DynamicFieldRenderer({
  field,
  value,
  errorKey,
  onChange,
}: DynamicFieldRendererProps) {
  const { locale, t } = useLocale();
  const label = locale === 'tr' ? field.labelTr : field.labelEn;
  const placeholder = locale === 'tr' ? field.placeholderTr : field.placeholderEn;
  const helperText = locale === 'tr' ? field.helperTr : field.helperEn;
  const errorText = errorKey ? t(errorKey) : undefined;
  const validationState = errorText ? 'error' : 'default';

  const selectOptions = useMemo<SelectOptionItem[]>(
    () =>
      (field.options ?? []).map((opt) => ({
        value: opt.value,
        label: locale === 'tr' ? opt.labelTr : opt.labelEn,
      })),
    [field.options, locale],
  );

  if (field.type === 'textarea') {
    return (
      <Textarea
        id={`dyn-${field.key}`}
        name={field.key}
        surface="glass"
        rows={3}
        label={label}
        placeholder={placeholder}
        helperText={helperText}
        errorText={errorText}
        validationState={validationState}
        value={typeof value === 'string' ? value : ''}
        onChange={onChange}
        required={field.required}
        data-testid={`field-${field.key}`}
      />
    );
  }

  if (field.type === 'select') {
    return (
      <Select
        id={`dyn-${field.key}`}
        surface="glass"
        label={label}
        placeholder={placeholder ?? t('apply.selectPlaceholder')}
        helperText={helperText}
        errorText={errorText}
        validationState={validationState}
        options={selectOptions}
        value={typeof value === 'string' ? value : ''}
        onChange={onChange}
        required={field.required}
        data-testid={`field-${field.key}`}
      />
    );
  }

  if (field.type === 'multiselect') {
    const suggestions = (field.options ?? []).map((opt) => opt.value);
    return (
      <MultiSelectTagInput
        label={label}
        tags={Array.isArray(value) ? [...value] : []}
        suggestions={suggestions}
        placeholder={t('apply.multiselectPlaceholder')}
        surface="glass"
        validationState={validationState}
        helperText={errorText ?? helperText}
        onChange={onChange}
      />
    );
  }

  if (field.type === 'checkbox') {
    return (
      <Checkbox
        id={`dyn-${field.key}`}
        name={field.key}
        variant="box"
        label={label}
        description={helperText}
        errorText={errorText}
        value={value === true}
        onChange={onChange}
        required={field.required}
        data-testid={`field-${field.key}`}
      />
    );
  }

  const inputType =
    field.type === 'email'
      ? 'email'
      : field.type === 'number'
        ? 'number'
        : field.type === 'url' || field.type === 'github_repo'
          ? 'url'
          : 'text';

  return (
    <Input
      id={`dyn-${field.key}`}
      name={field.key}
      type={inputType}
      surface="glass"
      label={label}
      placeholder={placeholder}
      helperText={helperText}
      errorText={errorText}
      validationState={validationState}
      value={typeof value === 'string' ? value : ''}
      onChange={onChange}
      required={field.required}
      data-testid={`field-${field.key}`}
    />
  );
}

import { useMemo } from 'react';
import { Settings2 } from 'lucide-react';
import {
  Card,
  Input,
  MultiSelectTagInput,
  Select,
  Switch,
  type SelectOptionItem,
} from 'truncgil-uxigl';
import type {
  ConditionOperator,
  FormFieldDefinition,
} from '@domain/models/applicationForm';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface FieldInspectorPanelProps {
  readonly field: FormFieldDefinition | null;
  readonly allFields: readonly FormFieldDefinition[];
  readonly onChange: (updated: FormFieldDefinition) => void;
}

export function FieldInspectorPanel({
  field,
  allFields,
  onChange,
}: FieldInspectorPanelProps) {
  const { locale, t } = useLocale();

  const dependencyOptions = useMemo<SelectOptionItem[]>(() => {
    if (!field) return [];
    return [
      { value: '', label: t('forms.inspector.condNone') },
      ...allFields
        .filter((item) => item.id !== field.id)
        .map((item) => ({
          value: item.key,
          label: `${locale === 'tr' ? item.labelTr : item.labelEn} (${item.key})`,
        })),
    ];
  }, [allFields, field, locale, t]);

  const operatorOptions = useMemo<SelectOptionItem[]>(
    () => [
      { value: 'equals', label: t('forms.operator.equals') },
      { value: 'not_equals', label: t('forms.operator.not_equals') },
      { value: 'includes', label: t('forms.operator.includes') },
    ],
    [t],
  );

  if (!field) {
    return (
      <Card variant="glass" padding="md" title={t('forms.inspector.title')} headerIcon={<Settings2 size={16} />}>
        <p className="hk-fb-muted">{t('forms.inspector.empty')}</p>
      </Card>
    );
  }

  const isSelectType = field.type === 'select' || field.type === 'multiselect';
  const currentOptionValues = (field.options ?? []).map((opt) => opt.value);

  return (
    <Card
      variant="glass"
      padding="md"
      title={t('forms.inspector.title')}
      headerIcon={<Settings2 size={16} />}
      data-testid="field-inspector-panel"
    >
      <div className="hk-fb-stack">
        <Input
          id="inspector-key"
          surface="glass"
          size="sm"
          label={t('forms.inspector.keyLabel')}
          value={field.key}
          onChange={(key) => onChange({ ...field, key })}
        />
        <div className="hk-auth-two-col">
          <Input
            id="inspector-label-tr"
            surface="glass"
            size="sm"
            label={t('forms.inspector.labelTr')}
            value={field.labelTr}
            onChange={(labelTr) => onChange({ ...field, labelTr })}
          />
          <Input
            id="inspector-label-en"
            surface="glass"
            size="sm"
            label={t('forms.inspector.labelEn')}
            value={field.labelEn}
            onChange={(labelEn) => onChange({ ...field, labelEn })}
          />
        </div>
        <Switch
          id="inspector-required"
          size="sm"
          showThumbIcon
          label={t('forms.inspector.requiredSwitch')}
          value={field.required}
          onChange={(required) => onChange({ ...field, required })}
        />

        {isSelectType && (
          <MultiSelectTagInput
            label={t('forms.inspector.optionsLabel')}
            tags={currentOptionValues}
            surface="glass"
            placeholder={t('forms.inspector.optionsPlaceholder')}
            onChange={(nextValues) =>
              onChange({
                ...field,
                options: nextValues.map((val) => {
                  const prev = field.options?.find((opt) => opt.value === val);
                  return prev ?? { value: val, labelTr: val, labelEn: val };
                }),
              })
            }
          />
        )}

        <div className="hk-fb-cond-box">
          <strong className="hk-fb-cond-title">{t('forms.inspector.condTitle')}</strong>
          <Select
            id="inspector-cond-depends"
            surface="glass"
            size="sm"
            label={t('forms.inspector.condDepends')}
            value={field.visibilityRule?.dependsOnKey ?? ''}
            options={dependencyOptions}
            onChange={(dependsOnKey) =>
              onChange({
                ...field,
                visibilityRule: dependsOnKey
                  ? {
                      dependsOnKey,
                      operator: field.visibilityRule?.operator ?? 'equals',
                      expectedValue: field.visibilityRule?.expectedValue ?? '',
                    }
                  : undefined,
              })
            }
          />
          {field.visibilityRule && (
            <div className="hk-auth-two-col">
              <Select
                id="inspector-cond-op"
                surface="glass"
                size="sm"
                label={t('forms.inspector.condOperator')}
                value={field.visibilityRule.operator}
                options={operatorOptions}
                onChange={(operator) =>
                  onChange({
                    ...field,
                    visibilityRule: {
                      ...field.visibilityRule!,
                      operator: operator as ConditionOperator,
                    },
                  })
                }
              />
              <Input
                id="inspector-cond-val"
                surface="glass"
                size="sm"
                label={t('forms.inspector.condExpected')}
                value={field.visibilityRule.expectedValue}
                onChange={(expectedValue) =>
                  onChange({
                    ...field,
                    visibilityRule: {
                      ...field.visibilityRule!,
                      expectedValue,
                    },
                  })
                }
              />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { useOptionalToast } from 'truncgil-uxigl';
import type {
  ApplicationFormSchema,
  FormFieldDefinition,
  FormFieldType,
  FormSchemaValidationIssue,
  FormTemplateId,
} from '@domain/models/applicationForm';
import type { HackathonEvent } from '@domain/models/hackathonEvent';
import { moveFieldByOffset, reorderFields } from '@domain/rules/formBuilderRules';
import { buildFormTemplate } from '@infrastructure/mocks/formTemplates';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

function createDefaultField(type: FormFieldType, index: number): FormFieldDefinition {
  const id = `fld-custom-${Date.now()}-${index}`;
  const isSelect = type === 'select' || type === 'multiselect';
  return {
    id,
    key: `${type}_${index}`,
    type,
    labelTr: `Yeni ${type} alanı`,
    labelEn: `New ${type} field`,
    required: false,
    options: isSelect
      ? [
          { value: 'option_a', labelTr: 'Seçenek A', labelEn: 'Option A' },
          { value: 'option_b', labelTr: 'Seçenek B', labelEn: 'Option B' },
        ]
      : undefined,
  };
}

export function useFormBuilder() {
  const { listTenantHackathons, getApplicationForm, saveApplicationForm } = useContainer();
  const { activeTenant } = useTenant();
  const { t } = useLocale();
  const toast = useOptionalToast();

  const [events, setEvents] = useState<readonly HackathonEvent[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [schema, setSchema] = useState<ApplicationFormSchema | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [issues, setIssues] = useState<readonly FormSchemaValidationIssue[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void listTenantHackathons.execute(activeTenant.slug, { mode: 'all' }).then((items) => {
      if (!active) return;
      setEvents(items);
      setSelectedSlug(items[0]?.slug ?? '');
    });
    return () => {
      active = false;
    };
  }, [activeTenant.slug, listTenantHackathons]);

  const loadSchema = useCallback(
    async (hackathonSlug: string) => {
      if (!hackathonSlug) {
        setSchema(null);
        setSelectedFieldId(null);
        return;
      }
      const loaded = await getApplicationForm.execute(activeTenant.slug, hackathonSlug);
      setSchema(loaded);
      setSelectedFieldId(loaded?.fields[0]?.id ?? null);
      setIssues([]);
    },
    [activeTenant.slug, getApplicationForm],
  );

  useEffect(() => {
    void loadSchema(selectedSlug);
  }, [loadSchema, selectedSlug]);

  const applyTemplate = (templateId: FormTemplateId) => {
    if (!selectedSlug) return;
    const next = buildFormTemplate(templateId, activeTenant.slug, selectedSlug);
    setSchema(next);
    setSelectedFieldId(next.fields[0]?.id ?? null);
    setIssues([]);
    toast?.notify({
      title: t('forms.toast.templateTitle'),
      description: t('forms.toast.templateDesc', {
        template: t(`forms.template.${templateId}`),
      }),
      tone: 'info',
    });
  };

  const addField = (type: FormFieldType) => {
    if (!selectedSlug) return;
    const base = schema ?? {
      ...buildFormTemplate('individual', activeTenant.slug, selectedSlug),
      status: 'draft' as const,
      version: 0,
      fields: [],
    };
    const nextField = createDefaultField(type, base.fields.length + 1);
    setSchema({ ...base, fields: [...base.fields, nextField] });
    setSelectedFieldId(nextField.id);
    setIssues([]);
  };

  const updateField = (updated: FormFieldDefinition) => {
    if (!schema) return;
    setSchema({
      ...schema,
      fields: schema.fields.map((field) => (field.id === updated.id ? updated : field)),
    });
    setIssues([]);
  };

  const removeField = (fieldId: string) => {
    if (!schema) return;
    const nextFields = schema.fields.filter((field) => field.id !== fieldId);
    setSchema({ ...schema, fields: nextFields });
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(nextFields[0]?.id ?? null);
    }
    setIssues([]);
  };

  const moveField = (index: number, offset: -1 | 1) => {
    if (!schema) return;
    setSchema({ ...schema, fields: moveFieldByOffset(schema.fields, index, offset) });
  };

  const reorderByIndex = (fromIndex: number, toIndex: number) => {
    if (!schema) return;
    setSchema({ ...schema, fields: reorderFields(schema.fields, fromIndex, toIndex) });
  };

  const saveSchema = async (nextStatus: 'draft' | 'published') => {
    if (!schema) return;
    setSaving(true);
    const result = await saveApplicationForm.execute({ ...schema, status: nextStatus });
    setSaving(false);

    if (!result.ok) {
      setIssues(result.issues);
      toast?.notify({
        title: t('forms.toast.errorTitle'),
        description: t(result.issues[0].errorKey),
        tone: 'danger',
      });
      return;
    }

    setSchema(result.data);
    setIssues([]);
    toast?.notify({
      title: t('forms.toast.savedTitle'),
      description: t('forms.toast.savedDesc', {
        version: result.data.version,
        status: t(
          result.data.status === 'published' ? 'forms.status.published' : 'forms.status.draft',
        ),
      }),
      tone: 'success',
    });
  };

  const selectedField = schema?.fields.find((field) => field.id === selectedFieldId) ?? null;

  return {
    events,
    selectedSlug,
    schema,
    selectedField,
    selectedFieldId,
    issues,
    saving,
    setSelectedSlug,
    setSelectedFieldId,
    applyTemplate,
    addField,
    updateField,
    removeField,
    moveField,
    reorderByIndex,
    saveSchema,
  };
}

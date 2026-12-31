import { useMemo, useState, type FormEvent } from 'react';
import { useOptionalToast } from 'truncgil-uxigl';
import type {
  ApplicationFormSchema,
  FormFieldValue,
  FormSubmissionErrorKey,
  FormSubmissionErrors,
  FormSubmissionRecord,
  TeamParticipationMode,
} from '@domain/models/applicationForm';
import {
  evaluateFieldVisibility,
  validateFormSubmission,
} from '@domain/rules/formSubmissionRules';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface UseApplicationSubmissionOptions {
  readonly schema: ApplicationFormSchema;
  readonly mode: 'interactive' | 'preview';
  readonly onSubmitted?: (record: FormSubmissionRecord) => void;
}

export function useApplicationSubmission({
  schema,
  mode,
  onSubmitted,
}: UseApplicationSubmissionOptions) {
  const { submitApplication } = useContainer();
  const { t } = useLocale();
  const toast = useOptionalToast();

  const firstEmailField = useMemo(
    () => schema.fields.find((field) => field.type === 'email') ?? null,
    [schema.fields],
  );

  const [values, setValues] = useState<Record<string, FormFieldValue>>({});
  const [fallbackEmail, setFallbackEmail] = useState('');
  const [participationMode, setParticipationMode] = useState<TeamParticipationMode>(
    schema.allowTeamApplications ? 'create_team' : 'individual',
  );
  const [teamName, setTeamName] = useState('');
  const [teamInviteCode, setTeamInviteCode] = useState('');
  const [constitutionAccepted, setConstitutionAccepted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FormSubmissionErrors>({});
  const [formErrorKey, setFormErrorKey] = useState<FormSubmissionErrorKey | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<FormSubmissionRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visibleFields = useMemo(
    () => schema.fields.filter((field) => evaluateFieldVisibility(field, values)),
    [schema.fields, values],
  );

  const setFieldValue = (key: string, nextValue: FormFieldValue) => {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const resetForm = () => {
    setValues({});
    setFallbackEmail('');
    setTeamName('');
    setTeamInviteCode('');
    setConstitutionAccepted(false);
    setFieldErrors({});
    setFormErrorKey(null);
    setSubmittedRecord(null);
  };

  const derivedApplicantEmail = firstEmailField
    ? String(values[firstEmailField.key] ?? '').trim()
    : fallbackEmail.trim();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrorKey(null);

    const draft = {
      tenantSlug: schema.tenantSlug,
      hackathonSlug: schema.hackathonSlug,
      schemaVersion: schema.version,
      participationMode: schema.allowTeamApplications ? participationMode : 'individual',
      teamName: participationMode === 'create_team' ? teamName : undefined,
      teamInviteCode: participationMode === 'join_team' ? teamInviteCode : undefined,
      applicantEmail: derivedApplicantEmail,
      values,
      constitutionAccepted,
    };

    if (mode === 'preview') {
      const previewErrors = validateFormSubmission(schema, draft);
      setFieldErrors(previewErrors);
      if (Object.keys(previewErrors).length === 0) {
        toast?.notify({
          title: t('forms.preview.title'),
          description: t('apply.previewBanner'),
          tone: 'info',
        });
      }
      return;
    }

    setSubmitting(true);
    const result = await submitApplication.execute(draft);
    setSubmitting(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      if (result.formErrorKey) {
        setFormErrorKey(result.formErrorKey);
        toast?.notify({
          title: t('apply.toast.errorTitle'),
          description: t(result.formErrorKey),
          tone: 'danger',
        });
      }
      return;
    }

    setFieldErrors({});
    setSubmittedRecord(result.data);
    toast?.notify({
      title: t('apply.toast.successTitle'),
      description: t('apply.toast.successDesc', { reference: result.data.referenceCode }),
      tone: 'success',
    });
    onSubmitted?.(result.data);
  };

  return {
    hasEmailField: firstEmailField !== null,
    visibleFields,
    values,
    fallbackEmail,
    participationMode,
    teamName,
    teamInviteCode,
    constitutionAccepted,
    fieldErrors,
    formErrorKey,
    submittedRecord,
    submitting,
    setFieldValue,
    setFallbackEmail,
    setParticipationMode,
    setTeamName,
    setTeamInviteCode,
    setConstitutionAccepted,
    handleSubmit,
    resetForm,
  };
}

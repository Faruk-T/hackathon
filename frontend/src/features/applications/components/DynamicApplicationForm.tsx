import { Check, CheckCircle2, Copy, Mail, Send } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  useCopyToClipboard,
} from 'truncgil-uxigl';
import type {
  ApplicationFormSchema,
  FormSubmissionRecord,
} from '@domain/models/applicationForm';
import { DynamicFieldRenderer } from '@features/applications/components/DynamicFieldRenderer';
import { TeamParticipationSection } from '@features/applications/components/TeamParticipationSection';
import { useApplicationSubmission } from '@features/applications/hooks/useApplicationSubmission';
import { formatUtcTimestamp } from '@features/auth/utils/formatUtcTimestamp';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface DynamicApplicationFormProps {
  readonly schema: ApplicationFormSchema;
  readonly hackathonTitle: string;
  readonly mode?: 'interactive' | 'preview';
  readonly embedded?: boolean;
  readonly onSubmitted?: (record: FormSubmissionRecord) => void;
}

export function DynamicApplicationForm({
  schema,
  hackathonTitle,
  mode = 'interactive',
  embedded = false,
  onSubmitted,
}: DynamicApplicationFormProps) {
  const { locale, t } = useLocale();
  const { copied, copy } = useCopyToClipboard();
  const sub = useApplicationSubmission({ schema, mode, onSubmitted });

  const handleCopyCode = (code: string) => {
    void Promise.resolve(copy(code)).catch(() => false);
  };

  if (sub.submittedRecord) {
    const rec = sub.submittedRecord;
    return (
      <div className={embedded ? 'hk-apply-embedded' : undefined} data-testid="application-success-state">
        <Card variant="glass" padding="lg">
          <div className="hk-apply-success">
            <Badge variant="tonal" tone="success" size="sm" pill>
              <CheckCircle2 size={13} /> {t('apply.success.badge')}
            </Badge>
            <h2 className="hk-empty-title">{t('apply.success.title')}</h2>
            <p className="hk-empty-desc">
              {t('apply.success.desc', {
                reference: rec.referenceCode,
                submittedAt: formatUtcTimestamp(rec.submittedAtIso, locale),
              })}
            </p>
            {rec.generatedInviteCode && (
              <div className="hk-apply-invite-box">
                <span>{t('apply.success.inviteLabel')}</span>
                <code data-testid="generated-invite-code">{rec.generatedInviteCode}</code>
                <Button
                  variant="glass"
                  size="sm"
                  leadingIcon={copied ? <Check size={14} /> : <Copy size={14} />}
                  onClick={() => handleCopyCode(rec.generatedInviteCode!)}
                >
                  {copied ? t('apply.success.copied') : t('apply.success.copyCode')}
                </Button>
              </div>
            )}
            <Button variant="filled" size="md" onClick={sub.resetForm}>
              {t('apply.success.newApplication')}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={embedded ? 'hk-apply-embedded' : undefined} data-testid="dynamic-application-form">
      <Card
        variant="glass"
        padding={embedded ? 'md' : 'lg'}
        title={hackathonTitle}
        subtitle={`v${schema.version} · ${formatUtcTimestamp(schema.updatedAtIso, locale)}`}
      >
        <form className="hk-apply-form" onSubmit={(event) => void sub.handleSubmit(event)} noValidate>
          {mode === 'preview' && (
            <Alert tone="info" variant="tonal" title={t('apply.previewBanner')} />
          )}

          {sub.formErrorKey && (
            <Alert
              tone="danger"
              variant="tonal"
              title={t('apply.toast.errorTitle')}
              description={t(sub.formErrorKey)}
            />
          )}

          {schema.allowTeamApplications && (
            <TeamParticipationSection
              mode={sub.participationMode}
              teamName={sub.teamName}
              teamInviteCode={sub.teamInviteCode}
              fieldErrors={sub.fieldErrors}
              onModeChange={sub.setParticipationMode}
              onTeamNameChange={sub.setTeamName}
              onTeamInviteCodeChange={sub.setTeamInviteCode}
            />
          )}

          {!sub.hasEmailField && (
            <Input
              id="apply-fallback-email"
              name="applicantEmail"
              type="email"
              surface="glass"
              label={t('apply.fallbackEmailLabel')}
              placeholder={t('apply.fallbackEmailPlaceholder')}
              leadingIcon={<Mail size={15} />}
              value={sub.fallbackEmail}
              onChange={sub.setFallbackEmail}
              validationState={sub.fieldErrors.__applicantEmail ? 'error' : 'default'}
              errorText={
                sub.fieldErrors.__applicantEmail
                  ? t(sub.fieldErrors.__applicantEmail)
                  : undefined
              }
              required
            />
          )}

          {sub.visibleFields.map((field) => (
            <DynamicFieldRenderer
              key={field.id}
              field={field}
              value={sub.values[field.key]}
              errorKey={sub.fieldErrors[field.key]}
              onChange={(next) => sub.setFieldValue(field.key, next)}
            />
          ))}

          {schema.requireConstitutionConsent && (
            <Checkbox
              id="apply-constitution"
              name="constitutionAccepted"
              variant="box"
              value={sub.constitutionAccepted}
              onChange={sub.setConstitutionAccepted}
              label={t('apply.constitution.label')}
              description={t('apply.constitution.desc')}
              errorText={
                sub.fieldErrors.__constitution ? t(sub.fieldErrors.__constitution) : undefined
              }
              required
              data-testid="apply-constitution-checkbox"
            />
          )}

          <Button
            type="submit"
            variant="filled"
            size="md"
            fullWidth
            loading={sub.submitting}
            loadingText={t('apply.submitting')}
            leadingIcon={<Send size={15} />}
            data-testid="apply-submit-btn"
          >
            {t('apply.submit')}
          </Button>
        </form>
      </Card>
    </div>
  );
}

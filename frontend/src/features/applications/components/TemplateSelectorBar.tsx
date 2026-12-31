import { useMemo } from 'react';
import { ExternalLink, Save, Send } from 'lucide-react';
import { Button, Card, Chip, Select, type SelectOptionItem } from 'truncgil-uxigl';
import {
  FORM_TEMPLATE_IDS,
  type ApplicationFormSchema,
  type FormTemplateId,
} from '@domain/models/applicationForm';
import type { HackathonEvent } from '@domain/models/hackathonEvent';
import { formatUtcTimestamp } from '@features/auth/utils/formatUtcTimestamp';
import { StatusBadge } from '@presentation/components/shared/StatusBadge';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface TemplateSelectorBarProps {
  readonly events: readonly HackathonEvent[];
  readonly selectedSlug: string;
  readonly schema: ApplicationFormSchema | null;
  readonly saving: boolean;
  readonly onSelectEvent: (slug: string) => void;
  readonly onApplyTemplate: (templateId: FormTemplateId) => void;
  readonly onSaveDraft: () => void;
  readonly onPublish: () => void;
  readonly onOpenApply: () => void;
}

export function TemplateSelectorBar({
  events,
  selectedSlug,
  schema,
  saving,
  onSelectEvent,
  onApplyTemplate,
  onSaveDraft,
  onPublish,
  onOpenApply,
}: TemplateSelectorBarProps) {
  const { locale, t } = useLocale();

  const eventOptions = useMemo<SelectOptionItem[]>(
    () =>
      events.map((event) => ({
        value: event.slug,
        label: locale === 'tr' ? event.titleTr : event.titleEn,
        description: event.slug,
      })),
    [events, locale],
  );

  return (
    <section data-testid="form-builder-topbar">
      <Card variant="glass" padding="md" className="hk-fb-topbar">
      <div className="hk-fb-topbar-row">
        <div className="hk-fb-event-select">
          <Select
            id="builder-event-select"
            surface="glass"
            size="sm"
            label={t('forms.builder.eventLabel')}
            value={selectedSlug}
            options={eventOptions}
            onChange={onSelectEvent}
          />
        </div>

        <div className="hk-fb-actions">
          {schema && (
            <div className="hk-fb-version-meta">
              <StatusBadge
                variant={schema.status === 'published' ? 'active' : 'pending'}
                label={t(
                  schema.status === 'published' ? 'forms.status.published' : 'forms.status.draft',
                )}
              />
              <span className="hk-fb-updated">
                {t('forms.builder.versionLabel', {
                  version: schema.version,
                  updated: formatUtcTimestamp(schema.updatedAtIso, locale),
                })}
              </span>
            </div>
          )}

          <Button
            variant="glass"
            size="sm"
            leadingIcon={<ExternalLink size={14} />}
            onClick={onOpenApply}
            disabled={!selectedSlug}
            data-testid="builder-open-apply-btn"
          >
            {t('forms.builder.openApplyBtn')}
          </Button>
          <Button
            variant="outlined"
            size="sm"
            loading={saving}
            leadingIcon={<Save size={14} />}
            onClick={onSaveDraft}
            disabled={!schema}
            data-testid="builder-save-draft-btn"
          >
            {t('forms.builder.saveDraft')}
          </Button>
          <Button
            variant="filled"
            size="sm"
            loading={saving}
            loadingText={t('forms.builder.saving')}
            leadingIcon={<Send size={14} />}
            onClick={onPublish}
            disabled={!schema}
            data-testid="builder-publish-btn"
          >
            {t('forms.builder.publish')}
          </Button>
        </div>
      </div>

      <div className="hk-fb-template-strip">
        <span className="hk-fb-template-label">{t('forms.builder.templateLabel')}</span>
        <div className="hk-fb-template-chips">
          {FORM_TEMPLATE_IDS.map((templateId) => (
            <Chip
              key={templateId}
              size="sm"
              variant="glass"
              pill
              selected={schema?.templateId === templateId}
              onClick={() => onApplyTemplate(templateId)}
              data-testid={`template-chip-${templateId}`}
            >
              {t(`forms.template.${templateId}`)}
            </Chip>
          ))}
        </div>
      </div>
    </Card>
    </section>
  );
}

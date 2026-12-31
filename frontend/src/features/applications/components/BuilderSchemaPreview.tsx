import { Eye } from 'lucide-react';
import { Badge, Card } from 'truncgil-uxigl';
import type { ApplicationFormSchema } from '@domain/models/applicationForm';
import { DynamicApplicationForm } from '@features/applications/components/DynamicApplicationForm';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface BuilderSchemaPreviewProps {
  readonly schema: ApplicationFormSchema | null;
  readonly hackathonTitle: string;
}

export function BuilderSchemaPreview({ schema, hackathonTitle }: BuilderSchemaPreviewProps) {
  const { t } = useLocale();

  return (
    <aside className="hk-fb-preview-card" data-testid="builder-live-preview">
      <Card
        variant="glass"
        padding="md"
        title={t('forms.preview.title')}
        subtitle={t('forms.preview.subtitle')}
        headerIcon={<Eye size={16} />}
      >
        {!schema || schema.fields.length === 0 ? (
          <p className="hk-fb-muted">{t('forms.preview.empty')}</p>
        ) : (
          <div className="hk-fb-stack">
            <Badge variant="tonal" tone="info" size="sm" pill>
              {t('forms.preview.schemaMeta', { count: schema.fields.length })}
            </Badge>
            <DynamicApplicationForm
              schema={schema}
              hackathonTitle={hackathonTitle}
              mode="preview"
              embedded
            />
          </div>
        )}
      </Card>
    </aside>
  );
}

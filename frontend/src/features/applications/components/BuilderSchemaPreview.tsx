import { Eye } from 'lucide-react';
import { Badge, Card } from 'truncgil-uxigl';
import type { ApplicationFormSchema } from '@domain/models/applicationForm';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface BuilderSchemaPreviewProps {
  readonly schema: ApplicationFormSchema | null;
  readonly hackathonTitle: string;
}

export function BuilderSchemaPreview({ schema, hackathonTitle }: BuilderSchemaPreviewProps) {
  const { locale, t } = useLocale();

  return (
    <aside className="hk-fb-preview-card" data-testid="builder-live-preview">
      <Card
        variant="glass"
        padding="md"
        title={t('forms.preview.title')}
        subtitle={`${hackathonTitle} · ${t('forms.preview.subtitle')}`}
        headerIcon={<Eye size={16} />}
      >
      {!schema || schema.fields.length === 0 ? (
        <p className="hk-fb-muted">{t('forms.preview.empty')}</p>
      ) : (
        <div className="hk-fb-stack">
          <Badge variant="tonal" tone="info" size="sm" pill>
            {t('forms.preview.schemaMeta', { count: schema.fields.length })}
          </Badge>
          {schema.fields.map((field) => (
            <div key={field.id} className="hk-fb-preview-row">
              <strong>
                {locale === 'tr' ? field.labelTr : field.labelEn}
                {field.required ? ' *' : ''}
              </strong>
              <span className="hk-fb-muted">{t(`forms.fieldType.${field.type}`)}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
    </aside>
  );
}

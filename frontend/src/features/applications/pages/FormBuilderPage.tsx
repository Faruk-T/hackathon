import { useState } from 'react';
import { FileCode2, ShieldCheck } from 'lucide-react';
import { Alert, Card } from 'truncgil-uxigl';
import { BuilderSchemaPreview } from '@features/applications/components/BuilderSchemaPreview';
import { FieldEditorCard } from '@features/applications/components/FieldEditorCard';
import { FieldInspectorPanel } from '@features/applications/components/FieldInspectorPanel';
import { FieldPaletteBar } from '@features/applications/components/FieldPaletteBar';
import { TemplateSelectorBar } from '@features/applications/components/TemplateSelectorBar';
import { useFormBuilder } from '@features/applications/hooks/useFormBuilder';
import { AppShell } from '@presentation/components/shared/AppShell';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

export function FormBuilderPage() {
  const { activeTenant } = useTenant();
  const { locale, t } = useLocale();
  const { navigate } = useRouter();
  const builder = useFormBuilder();
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const selectedEvent = builder.events.find((event) => event.slug === builder.selectedSlug);
  const selectedEventTitle = selectedEvent
    ? locale === 'tr'
      ? selectedEvent.titleTr
      : selectedEvent.titleEn
    : builder.selectedSlug;

  return (
    <AppShell>
      <section className="hk-hero-banner" data-testid="form-builder-page">
        <div>
          <span className="hk-eyebrow">
            <ShieldCheck size={14} />
            {t('forms.builder.eyebrow')}
          </span>
          <h1 className="hk-hero-title">{t('forms.builder.title')}</h1>
          <p className="hk-hero-desc">
            {t('forms.builder.subtitle', { tenant: activeTenant.name })}
          </p>
        </div>
      </section>

      <TemplateSelectorBar
        events={builder.events}
        selectedSlug={builder.selectedSlug}
        schema={builder.schema}
        saving={builder.saving}
        onSelectEvent={builder.setSelectedSlug}
        onApplyTemplate={builder.applyTemplate}
        onSaveDraft={() => void builder.saveSchema('draft')}
        onPublish={() => void builder.saveSchema('published')}
        onOpenApply={() => navigate({ name: 'apply', hackathonSlug: builder.selectedSlug })}
      />

      {builder.issues.length > 0 && (
        <Alert
          tone="danger"
          variant="tonal"
          title={t('forms.toast.errorTitle')}
          description={t(builder.issues[0].errorKey)}
        />
      )}

      <div className="hk-fb-layout">
        <div className="hk-fb-stack">
          <FieldPaletteBar onAddField={builder.addField} />

          {!builder.schema || builder.schema.fields.length === 0 ? (
            <EmptyState
              badgeTone="info"
              icon={<FileCode2 size={24} />}
              title={t('forms.builder.noSchemaTitle')}
              description={t('forms.builder.noSchemaDesc')}
              primaryAction={{
                label: t('forms.builder.initFromTemplate'),
                onClick: () => builder.applyTemplate('team'),
                testId: 'builder-init-template-btn',
              }}
            />
          ) : (
            <Card
              variant="glass"
              padding="md"
              title={t('forms.editor.listTitle', { count: builder.schema.fields.length })}
              subtitle={t('forms.editor.dragHint')}
            >
              <div className="hk-fb-field-list" data-testid="builder-field-list">
                {builder.schema.fields.map((field, index) => (
                  <FieldEditorCard
                    key={field.id}
                    field={field}
                    index={index}
                    total={builder.schema!.fields.length}
                    selected={field.id === builder.selectedFieldId}
                    onSelect={() => builder.setSelectedFieldId(field.id)}
                    onMoveUp={() => builder.moveField(index, -1)}
                    onMoveDown={() => builder.moveField(index, 1)}
                    onRemove={() => builder.removeField(field.id)}
                    onDragStart={setDragIndex}
                    onDropOnCard={(target) => {
                      if (dragIndex !== null) {
                        builder.reorderByIndex(dragIndex, target);
                        setDragIndex(null);
                      }
                    }}
                  />
                ))}
              </div>
            </Card>
          )}

          <FieldInspectorPanel
            field={builder.selectedField}
            allFields={builder.schema?.fields ?? []}
            onChange={builder.updateField}
          />
        </div>

        <BuilderSchemaPreview schema={builder.schema} hackathonTitle={selectedEventTitle} />
      </div>
    </AppShell>
  );
}

import { ArrowDown, ArrowUp, GripVertical, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from 'truncgil-uxigl';
import type { FormFieldDefinition } from '@domain/models/applicationForm';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface FieldEditorCardProps {
  readonly field: FormFieldDefinition;
  readonly index: number;
  readonly total: number;
  readonly selected: boolean;
  readonly onSelect: () => void;
  readonly onMoveUp: () => void;
  readonly onMoveDown: () => void;
  readonly onRemove: () => void;
  readonly onDragStart: (index: number) => void;
  readonly onDropOnCard: (targetIndex: number) => void;
}

export function FieldEditorCard({
  field,
  index,
  total,
  selected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onRemove,
  onDragStart,
  onDropOnCard,
}: FieldEditorCardProps) {
  const { locale, t } = useLocale();
  const label = locale === 'tr' ? field.labelTr : field.labelEn;

  return (
    <div
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={() => onDropOnCard(index)}
      className={`hk-fb-field-wrap ${selected ? 'hk-fb-field-wrap--selected' : ''}`}
      data-testid={`builder-field-${field.key}`}
    >
      <Card
        variant={selected ? 'outlined' : 'glass'}
        padding="sm"
        interactive
        onClick={onSelect}
        className="hk-fb-field-card"
      >
        <div className="hk-fb-field-main">
          <span className="hk-fb-drag-handle" aria-hidden="true">
            <GripVertical size={15} />
          </span>
          <div className="hk-fb-field-copy">
            <strong>{label}</strong>
            <div className="hk-fb-field-meta">
              <Badge variant="glass" tone="primary" size="xs" pill>
                {t(`forms.fieldType.${field.type}`)}
              </Badge>
              <code>{field.key}</code>
              {field.required && (
                <Badge variant="tonal" tone="warning" size="xs" pill>
                  {t('forms.editor.requiredBadge')}
                </Badge>
              )}
              {field.visibilityRule && (
                <Badge variant="tonal" tone="info" size="xs" pill>
                  {t('forms.editor.conditionalBadge', {
                    key: field.visibilityRule.dependsOnKey,
                  })}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div
          className="hk-fb-field-controls"
          onClick={(event) => event.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="xs"
            iconOnly
            leadingIcon={<ArrowUp size={13} />}
            disabled={index === 0}
            aria-label={t('forms.editor.moveUp')}
            onClick={onMoveUp}
            data-testid={`move-up-${field.key}`}
          />
          <Button
            variant="ghost"
            size="xs"
            iconOnly
            leadingIcon={<ArrowDown size={13} />}
            disabled={index === total - 1}
            aria-label={t('forms.editor.moveDown')}
            onClick={onMoveDown}
            data-testid={`move-down-${field.key}`}
          />
          <Button
            variant="ghost"
            size="xs"
            iconOnly
            leadingIcon={<Trash2 size={13} />}
            aria-label={t('forms.editor.remove')}
            onClick={onRemove}
            data-testid={`remove-${field.key}`}
          />
        </div>
      </Card>
    </div>
  );
}

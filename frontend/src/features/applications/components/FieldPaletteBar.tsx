import {
  AlignLeft,
  CheckSquare,
  GitBranch,
  Hash,
  Link2,
  ListChecks,
  ListFilter,
  Mail,
  Type,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Button, Card } from 'truncgil-uxigl';
import { FORM_FIELD_TYPES, type FormFieldType } from '@domain/models/applicationForm';
import { useLocale } from '@presentation/providers/LocaleProvider';

const FIELD_ICONS: Readonly<Record<FormFieldType, ReactNode>> = {
  text: <Type size={14} />,
  textarea: <AlignLeft size={14} />,
  email: <Mail size={14} />,
  number: <Hash size={14} />,
  url: <Link2 size={14} />,
  github_repo: <GitBranch size={14} />,
  select: <ListFilter size={14} />,
  multiselect: <ListChecks size={14} />,
  checkbox: <CheckSquare size={14} />,
};

export interface FieldPaletteBarProps {
  readonly onAddField: (type: FormFieldType) => void;
}

export function FieldPaletteBar({ onAddField }: FieldPaletteBarProps) {
  const { t } = useLocale();

  return (
    <Card
      variant="tonal"
      padding="md"
      title={t('forms.palette.title')}
      subtitle={t('forms.palette.subtitle')}
      data-testid="field-palette-bar"
    >
      <div className="hk-fb-palette-grid">
        {FORM_FIELD_TYPES.map((type) => (
          <Button
            key={type}
            variant="glass"
            size="sm"
            pill
            leadingIcon={FIELD_ICONS[type]}
            onClick={() => onAddField(type)}
            data-testid={`palette-add-${type}`}
          >
            {t(`forms.fieldType.${type}`)}
          </Button>
        ))}
      </div>
    </Card>
  );
}

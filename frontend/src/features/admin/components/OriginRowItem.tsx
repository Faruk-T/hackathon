import { Globe, Trash2 } from 'lucide-react';
import { Button, Switch } from 'truncgil-uxigl';
import type { AllowedOriginEntry } from '@domain/models/tenantSettings';
import { StatusBadge } from '@presentation/components/shared/StatusBadge';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface OriginRowItemProps {
  readonly entry: AllowedOriginEntry;
  readonly disabled?: boolean;
  readonly onToggle: (originId: string, originUrl: string, active: boolean) => void;
  readonly onRemove: (originId: string, originUrl: string) => void;
}

export function OriginRowItem({ entry, disabled, onToggle, onRemove }: OriginRowItemProps) {
  const { t } = useLocale();

  return (
    <div className="hk-origin-row" data-testid={`origin-row-${entry.id}`}>
      <div className="hk-origin-meta">
        <div className="hk-origin-url">
          <Globe size={15} />
          <code>{entry.origin}</code>
        </div>
        <div className="hk-origin-sub">
          <span>{entry.label}</span>
          <StatusBadge
            variant={entry.active ? 'active' : 'offline'}
            label={entry.active ? t('tenant.origins.activeSwitch') : t('tenant.origins.inactiveLabel')}
          />
        </div>
      </div>

      <div className="hk-origin-controls">
        <Switch
          id={`origin-switch-${entry.id}`}
          size="sm"
          showThumbIcon
          value={entry.active}
          disabled={disabled}
          aria-label={`${entry.origin} ${t('tenant.origins.activeSwitch')}`}
          onChange={(next) => onToggle(entry.id, entry.origin, next)}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={disabled}
          leadingIcon={<Trash2 size={14} />}
          onClick={() => onRemove(entry.id, entry.origin)}
          aria-label={`${t('tenant.origins.removeAction')} ${entry.origin}`}
          data-testid={`origin-remove-${entry.id}`}
        >
          {t('tenant.origins.removeAction')}
        </Button>
      </div>
    </div>
  );
}

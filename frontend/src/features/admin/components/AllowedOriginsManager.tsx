import { useState, type FormEvent } from 'react';
import { Globe, Plus, ShieldCheck } from 'lucide-react';
import { Alert, Button, Card, Input } from 'truncgil-uxigl';
import type {
  AllowedOriginEntry,
  TenantSettingsErrorKey,
} from '@domain/models/tenantSettings';
import { OriginRowItem } from '@features/admin/components/OriginRowItem';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface AllowedOriginsManagerProps {
  readonly origins: readonly AllowedOriginEntry[];
  readonly errorKey: TenantSettingsErrorKey | null;
  readonly busy: boolean;
  readonly onAdd: (origin: string, label: string) => Promise<boolean>;
  readonly onToggle: (originId: string, originUrl: string, active: boolean) => void;
  readonly onRemove: (originId: string, originUrl: string) => void;
}

export function AllowedOriginsManager({
  origins,
  errorKey,
  busy,
  onAdd,
  onToggle,
  onRemove,
}: AllowedOriginsManagerProps) {
  const { t } = useLocale();
  const [newOrigin, setNewOrigin] = useState('');
  const [newLabel, setNewLabel] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await onAdd(newOrigin, newLabel);
    if (ok) {
      setNewOrigin('');
      setNewLabel('');
    }
  };

  return (
    <Card
      variant="glass"
      padding="lg"
      title={t('tenant.origins.title')}
      subtitle={t('tenant.origins.subtitle')}
      headerIcon={<Globe size={18} />}
      data-testid="allowed-origins-card"
    >
      <div className="hk-tenant-form">
        <Alert
          tone="info"
          variant="tonal"
          icon={<ShieldCheck size={17} />}
          title={t('tenant.origins.securityTitle')}
          description={t('tenant.origins.securityDesc')}
        />

        {errorKey && (
          <Alert
            tone="danger"
            variant="tonal"
            title={t('tenant.origins.errorTitle')}
            description={t(errorKey)}
          />
        )}

        <form className="hk-origin-add-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
          <Input
            id="new-allowed-origin"
            name="origin"
            type="url"
            surface="glass"
            label={t('tenant.origins.originLabel')}
            placeholder={t('tenant.origins.originPlaceholder')}
            leadingIcon={<Globe size={15} />}
            value={newOrigin}
            onChange={setNewOrigin}
            required
          />
          <Input
            id="new-origin-label"
            name="originLabel"
            surface="glass"
            label={t('tenant.origins.labelField')}
            placeholder={t('tenant.origins.labelPlaceholder')}
            value={newLabel}
            onChange={setNewLabel}
          />
          <Button
            type="submit"
            variant="filled"
            size="md"
            loading={busy}
            leadingIcon={<Plus size={15} />}
            data-testid="origin-add-btn"
          >
            {t('tenant.origins.addAction')}
          </Button>
        </form>

        {origins.length === 0 ? (
          <EmptyState
            badgeTone="info"
            title={t('tenant.origins.emptyTitle')}
            description={t('tenant.origins.emptyDesc')}
            icon={<Globe size={24} />}
          />
        ) : (
          <div className="hk-origin-list" data-testid="allowed-origins-list">
            {origins.map((entry) => (
              <OriginRowItem
                key={entry.id}
                entry={entry}
                disabled={busy}
                onToggle={onToggle}
                onRemove={onRemove}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

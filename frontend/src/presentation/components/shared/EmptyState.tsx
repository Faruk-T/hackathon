import type { ReactNode } from 'react';
import { Badge, Button, Card, type SemanticTone } from 'truncgil-uxigl';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface EmptyStateAction {
  readonly label: string;
  readonly onClick: () => void;
  readonly icon?: ReactNode;
  readonly testId?: string;
}

export interface EmptyStateProps {
  readonly badgeLabel?: string;
  readonly badgeTone?: SemanticTone;
  readonly title?: string;
  readonly description?: string;
  readonly showMascot?: boolean;
  readonly icon?: ReactNode;
  readonly primaryAction?: EmptyStateAction;
  readonly secondaryAction?: EmptyStateAction;
  readonly children?: ReactNode;
  readonly testId?: string;
}

export function EmptyState({
  badgeLabel,
  badgeTone = 'info',
  title,
  description,
  showMascot = false,
  icon,
  primaryAction,
  secondaryAction,
  children,
  testId = 'empty-state',
}: EmptyStateProps) {
  const { t } = useLocale();

  return (
    <Card variant="glass" material="regular" padding="lg" className="hk-empty-card" data-testid={testId}>
      <div className="hk-empty-state">
        {showMascot ? (
          <img
            src="/brand/hackathon-maskod.png"
            alt={t('brand.title')}
            className="hk-empty-mascot"
            width={112}
            height={112}
            decoding="async"
          />
        ) : (
          icon && <div className="hk-empty-icon">{icon}</div>
        )}

        <Badge variant="tonal" tone={badgeTone} size="sm" pill>
          {badgeLabel ?? t('empty.defaultBadge')}
        </Badge>

        <h2 className="hk-empty-title">{title ?? t('empty.defaultTitle')}</h2>
        <p className="hk-empty-desc">{description ?? t('empty.defaultDesc')}</p>

        {children}

        {(primaryAction || secondaryAction) && (
          <div className="hk-empty-actions">
            {primaryAction && (
              <Button
                variant="filled"
                size="md"
                leadingIcon={primaryAction.icon}
                onClick={primaryAction.onClick}
                data-testid={primaryAction.testId}
              >
                {primaryAction.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                variant="glass"
                size="md"
                leadingIcon={secondaryAction.icon}
                onClick={secondaryAction.onClick}
                data-testid={secondaryAction.testId}
              >
                {secondaryAction.label}
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

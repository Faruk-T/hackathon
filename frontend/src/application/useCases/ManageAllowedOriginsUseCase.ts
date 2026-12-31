import type {
  TenantOperationResult,
  TenantProfileSettings,
} from '@domain/models/tenantSettings';
import type { TenantSettingsPort } from '@domain/ports/TenantSettingsPort';
import { normalizeOrigin } from '@domain/rules/tenantRules';
import {
  hasRemainingActiveOrigin,
  validateOriginCandidate,
} from '@domain/rules/tenantSettingsRules';

export class ManageAllowedOriginsUseCase {
  constructor(private readonly tenantSettingsPort: TenantSettingsPort) {}

  async add(
    tenantSlug: string,
    rawOrigin: string,
    label: string,
  ): Promise<TenantOperationResult<TenantProfileSettings>> {
    const current = await this.tenantSettingsPort.getSettings(tenantSlug.trim().toLowerCase());
    if (!current) {
      return { ok: false, errorKey: 'tenant.error.notFound' };
    }

    const errorKey = validateOriginCandidate(rawOrigin, current.allowedOrigins);
    if (errorKey) {
      return { ok: false, errorKey };
    }

    const updated = await this.tenantSettingsPort.addOrigin(
      current.slug,
      normalizeOrigin(rawOrigin),
      label.trim(),
    );
    return { ok: true, data: updated };
  }

  async toggle(
    tenantSlug: string,
    originId: string,
    active: boolean,
  ): Promise<TenantOperationResult<TenantProfileSettings>> {
    const current = await this.tenantSettingsPort.getSettings(tenantSlug.trim().toLowerCase());
    if (!current) {
      return { ok: false, errorKey: 'tenant.error.notFound' };
    }

    if (!active && !hasRemainingActiveOrigin(current.allowedOrigins, originId)) {
      return { ok: false, errorKey: 'tenant.validation.lastActiveOriginRequired' };
    }

    const updated = await this.tenantSettingsPort.toggleOrigin(current.slug, originId, active);
    return { ok: true, data: updated };
  }

  async remove(
    tenantSlug: string,
    originId: string,
  ): Promise<TenantOperationResult<TenantProfileSettings>> {
    const current = await this.tenantSettingsPort.getSettings(tenantSlug.trim().toLowerCase());
    if (!current) {
      return { ok: false, errorKey: 'tenant.error.notFound' };
    }

    const target = current.allowedOrigins.find((entry) => entry.id === originId);
    if (target?.active && !hasRemainingActiveOrigin(current.allowedOrigins, originId)) {
      return { ok: false, errorKey: 'tenant.validation.lastActiveOriginRequired' };
    }

    const updated = await this.tenantSettingsPort.removeOrigin(current.slug, originId);
    return { ok: true, data: updated };
  }
}

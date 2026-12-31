import type { TenantProfileSettings } from '@domain/models/tenantSettings';
import type { TenantSettingsPort } from '@domain/ports/TenantSettingsPort';

export class GetTenantSettingsUseCase {
  constructor(private readonly tenantSettingsPort: TenantSettingsPort) {}

  execute(tenantSlug: string): Promise<TenantProfileSettings | null> {
    return this.tenantSettingsPort.getSettings(tenantSlug.trim().toLowerCase());
  }
}

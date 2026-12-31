import type {
  TenantProfileSettings,
  UpdateTenantProfileRequest,
} from '@domain/models/tenantSettings';

export interface TenantSettingsPort {
  getSettings(tenantSlug: string): Promise<TenantProfileSettings | null>;
  updateProfile(request: UpdateTenantProfileRequest): Promise<TenantProfileSettings>;
  addOrigin(tenantSlug: string, origin: string, label: string): Promise<TenantProfileSettings>;
  toggleOrigin(
    tenantSlug: string,
    originId: string,
    active: boolean,
  ): Promise<TenantProfileSettings>;
  removeOrigin(tenantSlug: string, originId: string): Promise<TenantProfileSettings>;
}

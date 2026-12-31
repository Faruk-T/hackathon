import type {
  TenantOperationResult,
  TenantProfileSettings,
  UpdateTenantProfileRequest,
} from '@domain/models/tenantSettings';
import type { TenantSettingsPort } from '@domain/ports/TenantSettingsPort';
import { validateTenantProfileUpdate } from '@domain/rules/tenantSettingsRules';

export class UpdateTenantProfileUseCase {
  constructor(private readonly tenantSettingsPort: TenantSettingsPort) {}

  async execute(
    request: UpdateTenantProfileRequest,
  ): Promise<TenantOperationResult<TenantProfileSettings>> {
    const fieldErrors = validateTenantProfileUpdate(request);
    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, fieldErrors };
    }

    try {
      const updated = await this.tenantSettingsPort.updateProfile({
        ...request,
        tenantSlug: request.tenantSlug.trim().toLowerCase(),
        name: request.name.trim(),
        slug: request.slug.trim().toLowerCase(),
        taglineTr: request.taglineTr.trim(),
        taglineEn: request.taglineEn.trim(),
        customSubdomain: request.customSubdomain.trim().toLowerCase(),
        primaryColor: request.primaryColor.trim().toUpperCase(),
        accentColor: request.accentColor.trim().toUpperCase(),
        logoPath: request.logoPath.trim(),
      });
      return { ok: true, data: updated };
    } catch {
      return { ok: false, errorKey: 'tenant.error.notFound' };
    }
  }
}

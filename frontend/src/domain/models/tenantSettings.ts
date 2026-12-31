export interface AllowedOriginEntry {
  readonly id: string;
  readonly origin: string;
  readonly label: string;
  readonly active: boolean;
  readonly createdAtIso: string;
}

export interface TenantProfileSettings {
  readonly tenantId: string;
  readonly slug: string;
  readonly name: string;
  readonly taglineTr: string;
  readonly taglineEn: string;
  readonly customSubdomain: string;
  readonly primaryColor: string;
  readonly accentColor: string;
  readonly logoPath: string;
  readonly allowedOrigins: readonly AllowedOriginEntry[];
}

export interface UpdateTenantProfileRequest {
  readonly tenantSlug: string;
  readonly name: string;
  readonly slug: string;
  readonly taglineTr: string;
  readonly taglineEn: string;
  readonly customSubdomain: string;
  readonly primaryColor: string;
  readonly accentColor: string;
  readonly logoPath: string;
}

export type TenantProfileField =
  | 'name'
  | 'slug'
  | 'customSubdomain'
  | 'primaryColor'
  | 'accentColor'
  | 'logoPath';

export type TenantSettingsErrorKey =
  | 'tenant.validation.nameRequired'
  | 'tenant.validation.slugInvalid'
  | 'tenant.validation.subdomainInvalid'
  | 'tenant.validation.colorInvalid'
  | 'tenant.validation.logoInvalid'
  | 'tenant.validation.originRequired'
  | 'tenant.validation.originProtocolInvalid'
  | 'tenant.validation.originPathForbidden'
  | 'tenant.validation.originWildcardInvalid'
  | 'tenant.validation.originDuplicate'
  | 'tenant.validation.lastActiveOriginRequired'
  | 'tenant.error.notFound';

export type TenantProfileFieldErrors = Readonly<
  Partial<Record<TenantProfileField, TenantSettingsErrorKey>>
>;

export type TenantOperationResult<T> =
  | { readonly ok: true; readonly data: T }
  | {
      readonly ok: false;
      readonly fieldErrors?: TenantProfileFieldErrors;
      readonly errorKey?: TenantSettingsErrorKey;
    };

export const BRAND_LOGO_PRESETS: readonly string[] = [
  '/brand/truncgil-hackathon.png',
  '/brand/hackathon-maskod.png',
  '/brand/truncgil-hackathon-fonttype.png',
] as const;

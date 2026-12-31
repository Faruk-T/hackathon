import type {
  AllowedOriginEntry,
  TenantProfileField,
  TenantProfileFieldErrors,
  TenantSettingsErrorKey,
  UpdateTenantProfileRequest,
} from '@domain/models/tenantSettings';
import { normalizeOrigin } from '@domain/rules/tenantRules';

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SUBDOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const SAFE_RELATIVE_LOGO_PATTERN = /^\/brand\/[a-zA-Z0-9._/-]+$/;
const SAFE_LOCAL_ORIGIN_PATTERN = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::(?:\*|\d{2,5}))?$/;
const SAFE_WILDCARD_HTTPS_PATTERN =
  /^https:\/\/\*\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+(?::\d{2,5})?$/;
const SAFE_EXACT_HTTPS_PATTERN =
  /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+(?::\d{2,5})?$/;

type MutableErrors = Partial<Record<TenantProfileField, TenantSettingsErrorKey>>;

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value.trim());
}

export function isValidTenantSlug(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length >= 3 && trimmed.length <= 64 && SLUG_PATTERN.test(trimmed);
}

export function isValidSubdomain(value: string): boolean {
  const trimmed = value.trim().toLowerCase();
  return trimmed.length >= 4 && trimmed.length <= 128 && SUBDOMAIN_PATTERN.test(trimmed);
}

export function isValidLogoPath(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes('..')) {
    return false;
  }
  if (SAFE_RELATIVE_LOGO_PATTERN.test(trimmed)) {
    return true;
  }
  if (/^https:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' && parsed.hostname.includes('.');
    } catch {
      return false;
    }
  }
  return false;
}

export function validateOriginCandidate(
  rawOrigin: string,
  existing: readonly AllowedOriginEntry[],
): TenantSettingsErrorKey | null {
  const normalized = normalizeOrigin(rawOrigin);
  if (!normalized) {
    return 'tenant.validation.originRequired';
  }

  if (!normalized.startsWith('https://') && !normalized.startsWith('http://')) {
    return 'tenant.validation.originProtocolInvalid';
  }

  const afterScheme = normalized.replace(/^https?:\/\//, '');
  if (/[/?#]/.test(afterScheme)) {
    return 'tenant.validation.originPathForbidden';
  }

  if (normalized.startsWith('http://')) {
    if (!SAFE_LOCAL_ORIGIN_PATTERN.test(normalized)) {
      return 'tenant.validation.originProtocolInvalid';
    }
  } else if (normalized.includes('*')) {
    if (!SAFE_WILDCARD_HTTPS_PATTERN.test(normalized)) {
      return 'tenant.validation.originWildcardInvalid';
    }
  } else if (!SAFE_EXACT_HTTPS_PATTERN.test(normalized)) {
    return 'tenant.validation.originProtocolInvalid';
  }

  const duplicate = existing.some((item) => normalizeOrigin(item.origin) === normalized);
  if (duplicate) {
    return 'tenant.validation.originDuplicate';
  }

  return null;
}

export function hasRemainingActiveOrigin(
  origins: readonly AllowedOriginEntry[],
  excludedId: string,
): boolean {
  return origins.some((entry) => entry.id !== excludedId && entry.active);
}

export function validateTenantProfileUpdate(
  input: UpdateTenantProfileRequest,
): TenantProfileFieldErrors {
  const errors: MutableErrors = {};

  if (input.name.trim().length < 2) {
    errors.name = 'tenant.validation.nameRequired';
  }
  if (!isValidTenantSlug(input.slug)) {
    errors.slug = 'tenant.validation.slugInvalid';
  }
  if (!isValidSubdomain(input.customSubdomain)) {
    errors.customSubdomain = 'tenant.validation.subdomainInvalid';
  }
  if (!isValidHexColor(input.primaryColor)) {
    errors.primaryColor = 'tenant.validation.colorInvalid';
  }
  if (!isValidHexColor(input.accentColor)) {
    errors.accentColor = 'tenant.validation.colorInvalid';
  }
  if (!isValidLogoPath(input.logoPath)) {
    errors.logoPath = 'tenant.validation.logoInvalid';
  }

  return errors;
}

import { describe, expect, it } from 'vitest';
import {
  BRAND_LOGO_PRESETS,
  type AllowedOriginEntry,
  type UpdateTenantProfileRequest,
} from '@domain/models/tenantSettings';
import {
  hasRemainingActiveOrigin,
  isValidHexColor,
  isValidLogoPath,
  isValidSubdomain,
  isValidTenantSlug,
  validateOriginCandidate,
  validateTenantProfileUpdate,
} from '@domain/rules/tenantSettingsRules';

const EXISTING_ORIGINS: readonly AllowedOriginEntry[] = [
  {
    id: 'o-1',
    origin: 'https://hackathon.truncgil.com',
    label: 'Primary',
    active: true,
    createdAtIso: '2027-01-01T00:00:00.000Z',
  },
  {
    id: 'o-2',
    origin: 'http://localhost:*',
    label: 'Local',
    active: false,
    createdAtIso: '2027-01-01T00:00:00.000Z',
  },
];

const BASE_UPDATE: UpdateTenantProfileRequest = {
  tenantSlug: 'truncgil-teknoloji',
  name: 'Trunçgil Teknoloji',
  slug: 'truncgil-teknoloji',
  taglineTr: 'TR slogan',
  taglineEn: 'EN slogan',
  customSubdomain: 'truncgil.hackathon.truncgil.com',
  primaryColor: '#0EA5E9',
  accentColor: '#F59E0B',
  logoPath: BRAND_LOGO_PRESETS[0],
};

describe('Domain Tenant Settings & Allowed Origins Rules', () => {
  it('validates HEX colors, tenant slugs, subdomains, and safe logo paths', () => {
    expect(isValidHexColor('#0EA5E9')).toBe(true);
    expect(isValidHexColor('#123')).toBe(false);
    expect(isValidTenantSlug('gaziantep-teknopark')).toBe(true);
    expect(isValidTenantSlug('Bad_Slug')).toBe(false);
    expect(isValidSubdomain('akademi.hackathon.truncgil.com')).toBe(true);
    expect(isValidSubdomain('localhost')).toBe(false);

    expect(isValidLogoPath('/brand/truncgil-hackathon.png')).toBe(true);
    expect(isValidLogoPath('https://cdn.truncgil.com/logo.png')).toBe(true);
    expect(isValidLogoPath('javascript:alert(1)')).toBe(false);
    expect(isValidLogoPath('data:image/svg+xml;base64,abc')).toBe(false);
    expect(isValidLogoPath('http://insecure.example.com/logo.png')).toBe(false);
    expect(isValidLogoPath('/brand/../secret.png')).toBe(false);
  });

  it('validates allowed_origins security rules (protocol, path, wildcard, duplicate)', () => {
    expect(validateOriginCandidate('', EXISTING_ORIGINS)).toBe('tenant.validation.originRequired');
    expect(validateOriginCandidate('ftp://kurum.org.tr', EXISTING_ORIGINS)).toBe(
      'tenant.validation.originProtocolInvalid',
    );
    expect(validateOriginCandidate('http://prod.kurum.org.tr', EXISTING_ORIGINS)).toBe(
      'tenant.validation.originProtocolInvalid',
    );
    expect(validateOriginCandidate('https://kurum.org.tr/app', EXISTING_ORIGINS)).toBe(
      'tenant.validation.originPathForbidden',
    );
    expect(validateOriginCandidate('https://*', EXISTING_ORIGINS)).toBe(
      'tenant.validation.originWildcardInvalid',
    );
    expect(validateOriginCandidate('https://*.com', EXISTING_ORIGINS)).toBe(
      'tenant.validation.originWildcardInvalid',
    );
    expect(validateOriginCandidate('https://hackathon.truncgil.com/', EXISTING_ORIGINS)).toBe(
      'tenant.validation.originDuplicate',
    );

    expect(validateOriginCandidate('https://*.akademi.org.tr', EXISTING_ORIGINS)).toBeNull();
    expect(validateOriginCandidate('http://127.0.0.1:5173', EXISTING_ORIGINS)).toBeNull();
    expect(validateOriginCandidate('https://portal.kurum.org.tr/', EXISTING_ORIGINS)).toBeNull();
  });

  it('detects remaining active origins and validates full profile updates', () => {
    expect(hasRemainingActiveOrigin(EXISTING_ORIGINS, 'o-1')).toBe(false);
    expect(hasRemainingActiveOrigin(EXISTING_ORIGINS, 'o-2')).toBe(true);

    expect(validateTenantProfileUpdate(BASE_UPDATE)).toEqual({});
    const invalid = validateTenantProfileUpdate({
      ...BASE_UPDATE,
      name: 'A',
      slug: 'X',
      customSubdomain: 'bad',
      primaryColor: 'red',
      accentColor: '#ZZZ',
      logoPath: 'javascript:void(0)',
    });
    expect(invalid).toEqual({
      name: 'tenant.validation.nameRequired',
      slug: 'tenant.validation.slugInvalid',
      customSubdomain: 'tenant.validation.subdomainInvalid',
      primaryColor: 'tenant.validation.colorInvalid',
      accentColor: 'tenant.validation.colorInvalid',
      logoPath: 'tenant.validation.logoInvalid',
    });
  });
});

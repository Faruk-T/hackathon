import type {
  TenantProfileSettings,
  UpdateTenantProfileRequest,
} from '@domain/models/tenantSettings';
import type { TenantSettingsPort } from '@domain/ports/TenantSettingsPort';
import { MOCK_TENANTS } from '@infrastructure/mocks/mockTenants';

const SUBDOMAIN_MAP: Readonly<Record<string, string>> = {
  'truncgil-teknoloji': 'truncgil.hackathon.truncgil.com',
  'anadolu-yazilim-akademisi': 'akademi.hackathon.truncgil.com',
  'gaziantep-teknopark': 'gaziantep.hackathon.truncgil.com',
};

function buildInitialSettings(): TenantProfileSettings[] {
  return MOCK_TENANTS.map((tenant) => ({
    tenantId: tenant.id,
    slug: tenant.slug,
    name: tenant.name,
    taglineTr: tenant.taglineTr,
    taglineEn: tenant.taglineEn,
    customSubdomain: SUBDOMAIN_MAP[tenant.slug] ?? `${tenant.slug}.hackathon.truncgil.com`,
    primaryColor: tenant.primaryColor,
    accentColor: tenant.accentColor,
    logoPath: tenant.logoPath,
    allowedOrigins: tenant.allowedOrigins.map((origin, idx) => ({
      id: `${tenant.id}-orig-${idx + 1}`,
      origin,
      label: idx === 0 ? 'Primary Portal' : origin.includes('localhost') ? 'Local Dev' : 'Partner Site',
      active: !(tenant.slug === 'anadolu-yazilim-akademisi' && idx === 1),
      createdAtIso: '2027-01-10T09:00:00.000Z',
    })),
  }));
}

export class MockTenantSettingsAdapter implements TenantSettingsPort {
  private readonly store: Map<string, TenantProfileSettings>;
  private sequence = 100;

  constructor(seed: readonly TenantProfileSettings[] = buildInitialSettings()) {
    this.store = new Map(
      seed.map((item) => [
        item.slug,
        { ...item, allowedOrigins: item.allowedOrigins.map((o) => ({ ...o })) },
      ]),
    );
  }

  async getSettings(tenantSlug: string): Promise<TenantProfileSettings | null> {
    const found = this.store.get(tenantSlug.trim().toLowerCase());
    return found
      ? { ...found, allowedOrigins: found.allowedOrigins.map((entry) => ({ ...entry })) }
      : null;
  }

  async updateProfile(request: UpdateTenantProfileRequest): Promise<TenantProfileSettings> {
    const currentKey = request.tenantSlug.trim().toLowerCase();
    const existing = this.store.get(currentKey);
    if (!existing) {
      throw new Error('TENANT_NOT_FOUND');
    }

    const updated: TenantProfileSettings = {
      ...existing,
      name: request.name,
      slug: request.slug,
      taglineTr: request.taglineTr,
      taglineEn: request.taglineEn,
      customSubdomain: request.customSubdomain,
      primaryColor: request.primaryColor,
      accentColor: request.accentColor,
      logoPath: request.logoPath,
    };

    if (currentKey !== updated.slug) {
      this.store.delete(currentKey);
    }
    this.store.set(updated.slug, updated);
    return { ...updated, allowedOrigins: updated.allowedOrigins.map((o) => ({ ...o })) };
  }

  async addOrigin(
    tenantSlug: string,
    origin: string,
    label: string,
  ): Promise<TenantProfileSettings> {
    const key = tenantSlug.trim().toLowerCase();
    const existing = this.store.get(key);
    if (!existing) {
      throw new Error('TENANT_NOT_FOUND');
    }

    this.sequence += 1;
    const updated: TenantProfileSettings = {
      ...existing,
      allowedOrigins: [
        ...existing.allowedOrigins,
        {
          id: `${existing.tenantId}-orig-${this.sequence}`,
          origin,
          label: label || 'Web Embed Origin',
          active: true,
          createdAtIso: '2027-03-01T12:00:00.000Z',
        },
      ],
    };

    this.store.set(key, updated);
    return { ...updated, allowedOrigins: updated.allowedOrigins.map((o) => ({ ...o })) };
  }

  async toggleOrigin(
    tenantSlug: string,
    originId: string,
    active: boolean,
  ): Promise<TenantProfileSettings> {
    const key = tenantSlug.trim().toLowerCase();
    const existing = this.store.get(key);
    if (!existing) {
      throw new Error('TENANT_NOT_FOUND');
    }

    const updated: TenantProfileSettings = {
      ...existing,
      allowedOrigins: existing.allowedOrigins.map((entry) =>
        entry.id === originId ? { ...entry, active } : entry,
      ),
    };

    this.store.set(key, updated);
    return { ...updated, allowedOrigins: updated.allowedOrigins.map((o) => ({ ...o })) };
  }

  async removeOrigin(tenantSlug: string, originId: string): Promise<TenantProfileSettings> {
    const key = tenantSlug.trim().toLowerCase();
    const existing = this.store.get(key);
    if (!existing) {
      throw new Error('TENANT_NOT_FOUND');
    }

    const updated: TenantProfileSettings = {
      ...existing,
      allowedOrigins: existing.allowedOrigins.filter((entry) => entry.id !== originId),
    };

    this.store.set(key, updated);
    return { ...updated, allowedOrigins: updated.allowedOrigins.map((o) => ({ ...o })) };
  }
}

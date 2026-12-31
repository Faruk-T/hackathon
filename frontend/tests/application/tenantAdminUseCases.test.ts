import { describe, expect, it } from 'vitest';
import { GetTenantSettingsUseCase } from '@application/useCases/GetTenantSettingsUseCase';
import { ManageAllowedOriginsUseCase } from '@application/useCases/ManageAllowedOriginsUseCase';
import { UpdateTenantProfileUseCase } from '@application/useCases/UpdateTenantProfileUseCase';
import { MockTenantSettingsAdapter } from '@infrastructure/mocks/MockTenantSettingsAdapter';

describe('Application Tenant Admin Use Cases', () => {
  it('GetTenantSettingsUseCase and UpdateTenantProfileUseCase validate and persist profile', async () => {
    const adapter = new MockTenantSettingsAdapter();
    const getUseCase = new GetTenantSettingsUseCase(adapter);
    const updateUseCase = new UpdateTenantProfileUseCase(adapter);

    const initial = await getUseCase.execute('truncgil-teknoloji');
    expect(initial?.name).toBe('Trunçgil Teknoloji');

    const badLogo = await updateUseCase.execute({
      tenantSlug: 'truncgil-teknoloji',
      name: 'Trunçgil Lab',
      slug: 'truncgil-teknoloji',
      taglineTr: 'TR',
      taglineEn: 'EN',
      customSubdomain: 'lab.hackathon.truncgil.com',
      primaryColor: '#10B981',
      accentColor: '#F59E0B',
      logoPath: 'data:image/png;base64,123',
    });
    expect(badLogo.ok).toBe(false);
    if (!badLogo.ok) {
      expect(badLogo.fieldErrors?.logoPath).toBe('tenant.validation.logoInvalid');
    }

    const updated = await updateUseCase.execute({
      tenantSlug: 'truncgil-teknoloji',
      name: 'Trunçgil Lab',
      slug: 'truncgil-teknoloji',
      taglineTr: 'TR Yeni',
      taglineEn: 'EN New',
      customSubdomain: 'lab.hackathon.truncgil.com',
      primaryColor: '#10b981',
      accentColor: '#f59e0b',
      logoPath: 'https://cdn.truncgil.com/emblem.png',
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data.name).toBe('Trunçgil Lab');
      expect(updated.data.primaryColor).toBe('#10B981');
    }

    const missing = await updateUseCase.execute({
      tenantSlug: 'unknown-tenant',
      name: 'Missing',
      slug: 'missing-tenant',
      taglineTr: 'TR',
      taglineEn: 'EN',
      customSubdomain: 'm.hackathon.truncgil.com',
      primaryColor: '#10B981',
      accentColor: '#F59E0B',
      logoPath: '/brand/truncgil-hackathon.png',
    });
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.errorKey).toBe('tenant.error.notFound');
    }
  });

  it('ManageAllowedOriginsUseCase enforces valid origins, toggle, remove, and last-active guard', async () => {
    const adapter = new MockTenantSettingsAdapter();
    const manageUseCase = new ManageAllowedOriginsUseCase(adapter);

    const invalid = await manageUseCase.add(
      'anadolu-yazilim-akademisi',
      'https://anadolu.org.tr/embed',
      'Bad Path',
    );
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.errorKey).toBe('tenant.validation.originPathForbidden');
    }

    const current = await adapter.getSettings('anadolu-yazilim-akademisi');
    const soleActive = current!.allowedOrigins.find((o) => o.active)!;

    const blockedToggle = await manageUseCase.toggle(
      'anadolu-yazilim-akademisi',
      soleActive.id,
      false,
    );
    expect(blockedToggle.ok).toBe(false);
    if (!blockedToggle.ok) {
      expect(blockedToggle.errorKey).toBe('tenant.validation.lastActiveOriginRequired');
    }

    const blockedRemove = await manageUseCase.remove('anadolu-yazilim-akademisi', soleActive.id);
    expect(blockedRemove.ok).toBe(false);

    const added = await manageUseCase.add(
      'anadolu-yazilim-akademisi',
      'https://*.anadolu-akademi.org.tr',
      'Subdomains',
    );
    expect(added.ok).toBe(true);
    if (added.ok) {
      expect(added.data.allowedOrigins).toHaveLength(3);
    }

    const toggled = await manageUseCase.toggle('anadolu-yazilim-akademisi', soleActive.id, false);
    expect(toggled.ok).toBe(true);

    const removed = await manageUseCase.remove('anadolu-yazilim-akademisi', soleActive.id);
    expect(removed.ok).toBe(true);
  });
});

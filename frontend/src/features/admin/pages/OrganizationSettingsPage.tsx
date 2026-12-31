import { useMemo, useState } from 'react';
import { Building2, Globe, Palette, ShieldCheck } from 'lucide-react';
import { Badge, Card, Tabs, type TabItem } from 'truncgil-uxigl';
import { AllowedOriginsManager } from '@features/admin/components/AllowedOriginsManager';
import { TenantBrandingForm } from '@features/admin/components/TenantBrandingForm';
import { useTenantAdmin } from '@features/admin/hooks/useTenantAdmin';
import { AppShell } from '@presentation/components/shared/AppShell';
import { useLocale } from '@presentation/providers/LocaleProvider';

export function OrganizationSettingsPage() {
  const { t } = useLocale();
  const admin = useTenantAdmin();
  const [activeTab, setActiveTab] = useState('branding');

  const origins = admin.settings?.allowedOrigins ?? [];
  const activeOriginsCount = origins.filter((item) => item.active).length;

  const tabs = useMemo<TabItem[]>(
    () => [
      {
        id: 'branding',
        label: t('tenant.settings.tabBranding'),
        icon: <Palette size={15} />,
      },
      {
        id: 'origins',
        label: t('tenant.settings.tabOrigins'),
        icon: <Globe size={15} />,
        count: activeOriginsCount,
      },
    ],
    [activeOriginsCount, t],
  );

  return (
    <AppShell>
      <section className="hk-hero-banner" data-testid="organization-settings-page">
        <div>
          <span className="hk-eyebrow">
            <ShieldCheck size={14} />
            {t('tenant.settings.eyebrow')}
          </span>
          <h1 className="hk-hero-title">{t('tenant.settings.title')}</h1>
          <p className="hk-hero-desc">{t('tenant.settings.subtitle')}</p>
        </div>

        <Card variant="tonal" padding="md" className="hk-tenant-preview-card">
          <div className="hk-tenant-preview-head">
            <img
              src={admin.logoPath}
              alt={admin.name}
              className="hk-tenant-preview-logo"
              width={42}
              height={42}
            />
            <div>
              <strong data-testid="preview-tenant-name">{admin.name}</strong>
              <span className="hk-tenant-preview-sub">
                {t('tenant.settings.previewSubdomain')}: {admin.customSubdomain}
              </span>
            </div>
          </div>
          <div className="hk-tenant-preview-badges">
            <Badge variant="glass" tone="primary" size="sm" pill>
              <span className="hk-swatch" style={{ backgroundColor: admin.primaryColor }} />
              {admin.primaryColor}
            </Badge>
            <Badge variant="glass" tone="warning" size="sm" pill>
              <span className="hk-swatch" style={{ backgroundColor: admin.accentColor }} />
              {admin.accentColor}
            </Badge>
            <Badge variant="tonal" tone="success" size="sm" pill data-testid="active-origins-badge">
              <Building2 size={12} /> {t('tenant.settings.previewOriginsCount')}: {activeOriginsCount}
            </Badge>
          </div>
        </Card>
      </section>

      <Tabs
        items={tabs}
        activeId={activeTab}
        onChange={setActiveTab}
        variant="pill"
        data-testid="tenant-settings-tabs"
      />

      {activeTab === 'branding' ? (
        <TenantBrandingForm
          name={admin.name}
          slug={admin.slug}
          customSubdomain={admin.customSubdomain}
          taglineTr={admin.taglineTr}
          taglineEn={admin.taglineEn}
          primaryColor={admin.primaryColor}
          accentColor={admin.accentColor}
          logoPath={admin.logoPath}
          fieldErrors={admin.fieldErrors}
          saving={admin.savingProfile}
          onNameChange={admin.setName}
          onSlugChange={admin.setSlug}
          onSubdomainChange={admin.setCustomSubdomain}
          onTaglineTrChange={admin.setTaglineTr}
          onTaglineEnChange={admin.setTaglineEn}
          onPrimaryColorChange={admin.setPrimaryColor}
          onAccentColorChange={admin.setAccentColor}
          onLogoPathChange={admin.setLogoPath}
          onSubmit={(event) => void admin.handleSaveProfile(event)}
        />
      ) : (
        <AllowedOriginsManager
          origins={origins}
          errorKey={admin.originErrorKey}
          busy={admin.mutatingOrigin}
          onAdd={admin.handleAddOrigin}
          onToggle={(id, url, next) => void admin.handleToggleOrigin(id, url, next)}
          onRemove={(id, url) => void admin.handleRemoveOrigin(id, url)}
        />
      )}
    </AppShell>
  );
}

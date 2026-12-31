import { useMemo, type FormEvent } from 'react';
import { Building2, Globe, Image, Palette, Save } from 'lucide-react';
import { Button, Card, Input, Select, type SelectOptionItem } from 'truncgil-uxigl';
import {
  BRAND_LOGO_PRESETS,
  type TenantProfileFieldErrors,
} from '@domain/models/tenantSettings';
import { useLocale } from '@presentation/providers/LocaleProvider';

export interface TenantBrandingFormProps {
  readonly name: string;
  readonly slug: string;
  readonly customSubdomain: string;
  readonly taglineTr: string;
  readonly taglineEn: string;
  readonly primaryColor: string;
  readonly accentColor: string;
  readonly logoPath: string;
  readonly fieldErrors: TenantProfileFieldErrors;
  readonly saving: boolean;
  readonly onNameChange: (v: string) => void;
  readonly onSlugChange: (v: string) => void;
  readonly onSubdomainChange: (v: string) => void;
  readonly onTaglineTrChange: (v: string) => void;
  readonly onTaglineEnChange: (v: string) => void;
  readonly onPrimaryColorChange: (v: string) => void;
  readonly onAccentColorChange: (v: string) => void;
  readonly onLogoPathChange: (v: string) => void;
  readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function TenantBrandingForm({
  name,
  slug,
  customSubdomain,
  taglineTr,
  taglineEn,
  primaryColor,
  accentColor,
  logoPath,
  fieldErrors,
  saving,
  onNameChange,
  onSlugChange,
  onSubdomainChange,
  onTaglineTrChange,
  onTaglineEnChange,
  onPrimaryColorChange,
  onAccentColorChange,
  onLogoPathChange,
  onSubmit,
}: TenantBrandingFormProps) {
  const { t } = useLocale();

  const logoOptions = useMemo<SelectOptionItem[]>(
    () => [
      { value: BRAND_LOGO_PRESETS[0], label: t('tenant.form.logoPresetMain') },
      { value: BRAND_LOGO_PRESETS[1], label: t('tenant.form.logoPresetMascot') },
      { value: BRAND_LOGO_PRESETS[2], label: t('tenant.form.logoPresetWordmark') },
    ],
    [t],
  );

  return (
    <Card
      variant="glass"
      padding="lg"
      title={t('tenant.form.title')}
      subtitle={t('tenant.form.subtitle')}
      headerIcon={<Building2 size={18} />}
      data-testid="tenant-branding-form-card"
    >
      <form className="hk-tenant-form" onSubmit={onSubmit} noValidate>
        <div className="hk-auth-two-col">
          <Input
            id="tenant-name"
            name="name"
            surface="glass"
            label={t('tenant.form.nameLabel')}
            placeholder={t('tenant.form.namePlaceholder')}
            leadingIcon={<Building2 size={15} />}
            value={name}
            onChange={onNameChange}
            validationState={fieldErrors.name ? 'error' : 'default'}
            errorText={fieldErrors.name ? t(fieldErrors.name) : undefined}
            required
          />
          <Input
            id="tenant-slug"
            name="slug"
            surface="glass"
            label={t('tenant.form.slugLabel')}
            placeholder={t('tenant.form.slugPlaceholder')}
            value={slug}
            onChange={onSlugChange}
            validationState={fieldErrors.slug ? 'error' : 'default'}
            errorText={fieldErrors.slug ? t(fieldErrors.slug) : undefined}
            required
          />
        </div>

        <Input
          id="tenant-subdomain"
          name="customSubdomain"
          surface="glass"
          label={t('tenant.form.subdomainLabel')}
          placeholder={t('tenant.form.subdomainPlaceholder')}
          leadingIcon={<Globe size={15} />}
          value={customSubdomain}
          onChange={onSubdomainChange}
          validationState={fieldErrors.customSubdomain ? 'error' : 'default'}
          errorText={fieldErrors.customSubdomain ? t(fieldErrors.customSubdomain) : undefined}
          required
        />

        <div className="hk-auth-two-col">
          <Input
            id="tenant-tagline-tr"
            name="taglineTr"
            surface="glass"
            label={t('tenant.form.taglineTrLabel')}
            value={taglineTr}
            onChange={onTaglineTrChange}
          />
          <Input
            id="tenant-tagline-en"
            name="taglineEn"
            surface="glass"
            label={t('tenant.form.taglineEnLabel')}
            value={taglineEn}
            onChange={onTaglineEnChange}
          />
        </div>

        <div className="hk-auth-two-col">
          <Input
            id="tenant-primary-color"
            name="primaryColor"
            surface="glass"
            label={t('tenant.form.primaryColorLabel')}
            leadingIcon={<Palette size={15} />}
            value={primaryColor}
            onChange={onPrimaryColorChange}
            validationState={fieldErrors.primaryColor ? 'error' : 'default'}
            errorText={fieldErrors.primaryColor ? t(fieldErrors.primaryColor) : undefined}
            required
          />
          <Input
            id="tenant-accent-color"
            name="accentColor"
            surface="glass"
            label={t('tenant.form.accentColorLabel')}
            leadingIcon={<Palette size={15} />}
            value={accentColor}
            onChange={onAccentColorChange}
            validationState={fieldErrors.accentColor ? 'error' : 'default'}
            errorText={fieldErrors.accentColor ? t(fieldErrors.accentColor) : undefined}
            required
          />
        </div>

        <div className="hk-auth-two-col">
          <Select
            id="tenant-logo-preset"
            surface="glass"
            label={t('tenant.form.logoPresetLabel')}
            value={BRAND_LOGO_PRESETS.includes(logoPath) ? logoPath : BRAND_LOGO_PRESETS[0]}
            options={logoOptions}
            onChange={onLogoPathChange}
            leadingIcon={<Image size={15} />}
          />
          <Input
            id="tenant-logo-path"
            name="logoPath"
            surface="glass"
            label={t('tenant.form.logoPathLabel')}
            placeholder={t('tenant.form.logoPathPlaceholder')}
            value={logoPath}
            onChange={onLogoPathChange}
            validationState={fieldErrors.logoPath ? 'error' : 'default'}
            errorText={fieldErrors.logoPath ? t(fieldErrors.logoPath) : undefined}
            required
          />
        </div>

        <Button
          type="submit"
          variant="filled"
          size="md"
          loading={saving}
          loadingText={t('tenant.form.saving')}
          leadingIcon={<Save size={16} />}
          data-testid="tenant-save-profile-btn"
        >
          {t('tenant.form.saveAction')}
        </Button>
      </form>
    </Card>
  );
}

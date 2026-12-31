import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useOptionalToast } from 'truncgil-uxigl';
import type { Tenant } from '@domain/models/tenant';
import type {
  TenantProfileFieldErrors,
  TenantProfileSettings,
  TenantSettingsErrorKey,
} from '@domain/models/tenantSettings';
import { useContainer } from '@presentation/providers/ContainerProvider';
import { useLocale } from '@presentation/providers/LocaleProvider';
import { useTenant } from '@presentation/providers/TenantProvider';

function toTenantModel(settings: TenantProfileSettings, current: Tenant): Tenant {
  return {
    ...current,
    id: settings.tenantId,
    slug: settings.slug,
    name: settings.name,
    taglineTr: settings.taglineTr,
    taglineEn: settings.taglineEn,
    primaryColor: settings.primaryColor,
    accentColor: settings.accentColor,
    logoPath: settings.logoPath,
    allowedOrigins: settings.allowedOrigins.filter((item) => item.active).map((item) => item.origin),
  };
}

export function useTenantAdmin() {
  const { getTenantSettings, updateTenantProfile, manageAllowedOrigins } = useContainer();
  const { activeTenant, refreshActiveTenant } = useTenant();
  const { t } = useLocale();
  const toast = useOptionalToast();

  const [settings, setSettings] = useState<TenantProfileSettings | null>(null);
  const [name, setName] = useState(activeTenant.name);
  const [slug, setSlug] = useState(activeTenant.slug);
  const [customSubdomain, setCustomSubdomain] = useState('');
  const [taglineTr, setTaglineTr] = useState(activeTenant.taglineTr);
  const [taglineEn, setTaglineEn] = useState(activeTenant.taglineEn);
  const [primaryColor, setPrimaryColor] = useState(activeTenant.primaryColor);
  const [accentColor, setAccentColor] = useState(activeTenant.accentColor);
  const [logoPath, setLogoPath] = useState(activeTenant.logoPath);
  const [fieldErrors, setFieldErrors] = useState<TenantProfileFieldErrors>({});
  const [originErrorKey, setOriginErrorKey] = useState<TenantSettingsErrorKey | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [mutatingOrigin, setMutatingOrigin] = useState(false);

  const hydrate = useCallback((loaded: TenantProfileSettings) => {
    setSettings(loaded);
    setName(loaded.name);
    setSlug(loaded.slug);
    setCustomSubdomain(loaded.customSubdomain);
    setTaglineTr(loaded.taglineTr);
    setTaglineEn(loaded.taglineEn);
    setPrimaryColor(loaded.primaryColor);
    setAccentColor(loaded.accentColor);
    setLogoPath(loaded.logoPath);
    setFieldErrors({});
    setOriginErrorKey(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getTenantSettings.execute(activeTenant.slug).then((loaded) => {
      if (!cancelled && loaded) {
        hydrate(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeTenant.slug, getTenantSettings, hydrate]);

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);

    const result = await updateTenantProfile.execute({
      tenantSlug: activeTenant.slug,
      name,
      slug,
      taglineTr,
      taglineEn,
      customSubdomain,
      primaryColor,
      accentColor,
      logoPath,
    });
    setSavingProfile(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors ?? {});
      if (result.errorKey) {
        toast?.notify({
          title: t('tenant.origins.errorTitle'),
          description: t(result.errorKey),
          tone: 'danger',
        });
      }
      return;
    }

    hydrate(result.data);
    refreshActiveTenant(toTenantModel(result.data, activeTenant));
    toast?.notify({
      title: t('tenant.form.savedTitle'),
      description: t('tenant.form.savedDesc', { tenant: result.data.name }),
      tone: 'success',
    });
  };

  const handleAddOrigin = async (rawOrigin: string, label: string): Promise<boolean> => {
    setMutatingOrigin(true);
    setOriginErrorKey(null);
    const result = await manageAllowedOrigins.add(activeTenant.slug, rawOrigin, label);
    setMutatingOrigin(false);

    if (!result.ok) {
      const err = result.errorKey ?? 'tenant.error.notFound';
      setOriginErrorKey(err);
      toast?.notify({ title: t('tenant.origins.errorTitle'), description: t(err), tone: 'danger' });
      return false;
    }

    setSettings(result.data);
    refreshActiveTenant(toTenantModel(result.data, activeTenant));
    toast?.notify({
      title: t('tenant.origins.addedTitle'),
      description: t('tenant.origins.addedDesc', { origin: rawOrigin.trim() }),
      tone: 'success',
    });
    return true;
  };

  const handleToggleOrigin = async (originId: string, originUrl: string, active: boolean) => {
    setMutatingOrigin(true);
    setOriginErrorKey(null);
    const result = await manageAllowedOrigins.toggle(activeTenant.slug, originId, active);
    setMutatingOrigin(false);

    if (!result.ok) {
      const err = result.errorKey ?? 'tenant.error.notFound';
      setOriginErrorKey(err);
      toast?.notify({ title: t('tenant.origins.errorTitle'), description: t(err), tone: 'danger' });
      return;
    }

    setSettings(result.data);
    refreshActiveTenant(toTenantModel(result.data, activeTenant));
    toast?.notify({
      title: t('tenant.origins.toggledTitle'),
      description: t('tenant.origins.toggledDesc', {
        origin: originUrl,
        state: active ? t('tenant.origins.activeSwitch') : t('tenant.origins.inactiveLabel'),
      }),
      tone: 'info',
    });
  };

  const handleRemoveOrigin = async (originId: string, originUrl: string) => {
    setMutatingOrigin(true);
    setOriginErrorKey(null);
    const result = await manageAllowedOrigins.remove(activeTenant.slug, originId);
    setMutatingOrigin(false);

    if (!result.ok) {
      const err = result.errorKey ?? 'tenant.error.notFound';
      setOriginErrorKey(err);
      toast?.notify({ title: t('tenant.origins.errorTitle'), description: t(err), tone: 'danger' });
      return;
    }

    setSettings(result.data);
    refreshActiveTenant(toTenantModel(result.data, activeTenant));
    toast?.notify({
      title: t('tenant.origins.removedTitle'),
      description: t('tenant.origins.removedDesc', { origin: originUrl }),
      tone: 'warning',
    });
  };

  return {
    settings,
    name,
    slug,
    customSubdomain,
    taglineTr,
    taglineEn,
    primaryColor,
    accentColor,
    logoPath,
    fieldErrors,
    originErrorKey,
    savingProfile,
    mutatingOrigin,
    setName,
    setSlug,
    setCustomSubdomain,
    setTaglineTr,
    setTaglineEn,
    setPrimaryColor,
    setAccentColor,
    setLogoPath,
    handleSaveProfile,
    handleAddOrigin,
    handleToggleOrigin,
    handleRemoveOrigin,
  };
}

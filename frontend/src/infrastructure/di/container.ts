import { AcceptInvitationUseCase } from '@application/useCases/AcceptInvitationUseCase';
import { CreateHackathonUseCase } from '@application/useCases/CreateHackathonUseCase';
import { DeclineInvitationUseCase } from '@application/useCases/DeclineInvitationUseCase';
import { GetApplicationFormUseCase } from '@application/useCases/GetApplicationFormUseCase';
import { GetAuthSessionUseCase } from '@application/useCases/GetAuthSessionUseCase';
import { GetTenantSettingsUseCase } from '@application/useCases/GetTenantSettingsUseCase';
import { ListTenantHackathonsUseCase } from '@application/useCases/ListTenantHackathonsUseCase';
import { LoginWithEmailUseCase } from '@application/useCases/LoginWithEmailUseCase';
import { ManageAllowedOriginsUseCase } from '@application/useCases/ManageAllowedOriginsUseCase';
import { RegisterAccountUseCase } from '@application/useCases/RegisterAccountUseCase';
import { RequestPasswordResetUseCase } from '@application/useCases/RequestPasswordResetUseCase';
import { ResolveActiveTenantUseCase } from '@application/useCases/ResolveActiveTenantUseCase';
import { ResolveInvitationUseCase } from '@application/useCases/ResolveInvitationUseCase';
import { SaveApplicationFormUseCase } from '@application/useCases/SaveApplicationFormUseCase';
import { SubmitApplicationUseCase } from '@application/useCases/SubmitApplicationUseCase';
import { SwitchLocaleUseCase } from '@application/useCases/SwitchLocaleUseCase';
import { SwitchTenantUseCase } from '@application/useCases/SwitchTenantUseCase';
import { ToggleThemeUseCase } from '@application/useCases/ToggleThemeUseCase';
import { UpdateTenantProfileUseCase } from '@application/useCases/UpdateTenantProfileUseCase';
import { VerifyEmailCodeUseCase } from '@application/useCases/VerifyEmailCodeUseCase';
import type { ApiPort } from '@domain/ports/ApiPort';
import type { ApplicationFormPort } from '@domain/ports/ApplicationFormPort';
import type { AuthFlowPort } from '@domain/ports/AuthFlowPort';
import type { AuthPort } from '@domain/ports/AuthPort';
import type { HackathonCalendarPort } from '@domain/ports/HackathonCalendarPort';
import type { InvitationPort } from '@domain/ports/InvitationPort';
import type { LocaleStoragePort } from '@domain/ports/LocaleStoragePort';
import type { TenantPort } from '@domain/ports/TenantPort';
import type { TenantSettingsPort } from '@domain/ports/TenantSettingsPort';
import type { ThemeStoragePort } from '@domain/ports/ThemeStoragePort';
import { MockApiAdapter } from '@infrastructure/mocks/MockApiAdapter';
import { MockApplicationFormAdapter } from '@infrastructure/mocks/MockApplicationFormAdapter';
import { MockAuthAdapter } from '@infrastructure/mocks/MockAuthAdapter';
import { MockAuthFlowAdapter } from '@infrastructure/mocks/MockAuthFlowAdapter';
import { MockHackathonCalendarAdapter } from '@infrastructure/mocks/MockHackathonCalendarAdapter';
import { MockInvitationAdapter } from '@infrastructure/mocks/MockInvitationAdapter';
import { MockTenantAdapter } from '@infrastructure/mocks/MockTenantAdapter';
import { MockTenantSettingsAdapter } from '@infrastructure/mocks/MockTenantSettingsAdapter';
import { BrowserLocaleStorage } from '@infrastructure/storage/BrowserLocaleStorage';
import { BrowserThemeStorage } from '@infrastructure/storage/BrowserThemeStorage';

export interface AppContainerOverrides {
  readonly apiPort?: ApiPort;
  readonly authPort?: AuthPort;
  readonly authFlowPort?: AuthFlowPort;
  readonly invitationPort?: InvitationPort;
  readonly tenantPort?: TenantPort;
  readonly tenantSettingsPort?: TenantSettingsPort;
  readonly hackathonCalendarPort?: HackathonCalendarPort;
  readonly applicationFormPort?: ApplicationFormPort;
  readonly themeStorage?: ThemeStoragePort;
  readonly localeStorage?: LocaleStoragePort;
}

export interface AppContainer {
  readonly ports: {
    readonly api: ApiPort;
    readonly auth: AuthPort;
    readonly authFlow: AuthFlowPort;
    readonly invitation: InvitationPort;
    readonly tenant: TenantPort;
    readonly tenantSettings: TenantSettingsPort;
    readonly hackathonCalendar: HackathonCalendarPort;
    readonly applicationForm: ApplicationFormPort;
    readonly themeStorage: ThemeStoragePort;
    readonly localeStorage: LocaleStoragePort;
  };
  readonly resolveActiveTenant: ResolveActiveTenantUseCase;
  readonly switchTenant: SwitchTenantUseCase;
  readonly toggleTheme: ToggleThemeUseCase;
  readonly switchLocale: SwitchLocaleUseCase;
  readonly getAuthSession: GetAuthSessionUseCase;
  readonly loginWithEmail: LoginWithEmailUseCase;
  readonly registerAccount: RegisterAccountUseCase;
  readonly requestPasswordReset: RequestPasswordResetUseCase;
  readonly verifyEmailCode: VerifyEmailCodeUseCase;
  readonly resolveInvitation: ResolveInvitationUseCase;
  readonly acceptInvitation: AcceptInvitationUseCase;
  readonly declineInvitation: DeclineInvitationUseCase;
  readonly getTenantSettings: GetTenantSettingsUseCase;
  readonly updateTenantProfile: UpdateTenantProfileUseCase;
  readonly manageAllowedOrigins: ManageAllowedOriginsUseCase;
  readonly listTenantHackathons: ListTenantHackathonsUseCase;
  readonly createHackathon: CreateHackathonUseCase;
  readonly getApplicationForm: GetApplicationFormUseCase;
  readonly saveApplicationForm: SaveApplicationFormUseCase;
  readonly submitApplication: SubmitApplicationUseCase;
}

export function createContainer(overrides: AppContainerOverrides = {}): AppContainer {
  const api = overrides.apiPort ?? new MockApiAdapter();
  const auth = overrides.authPort ?? new MockAuthAdapter();
  const authFlow = overrides.authFlowPort ?? new MockAuthFlowAdapter();
  const invitation = overrides.invitationPort ?? new MockInvitationAdapter();
  const tenant = overrides.tenantPort ?? new MockTenantAdapter();
  const tenantSettings = overrides.tenantSettingsPort ?? new MockTenantSettingsAdapter();
  const hackathonCalendar = overrides.hackathonCalendarPort ?? new MockHackathonCalendarAdapter();
  const applicationForm = overrides.applicationFormPort ?? new MockApplicationFormAdapter();
  const themeStorage = overrides.themeStorage ?? new BrowserThemeStorage();
  const localeStorage = overrides.localeStorage ?? new BrowserLocaleStorage();

  return {
    ports: {
      api,
      auth,
      authFlow,
      invitation,
      tenant,
      tenantSettings,
      hackathonCalendar,
      applicationForm,
      themeStorage,
      localeStorage,
    },
    resolveActiveTenant: new ResolveActiveTenantUseCase(tenant),
    switchTenant: new SwitchTenantUseCase(tenant),
    toggleTheme: new ToggleThemeUseCase(themeStorage),
    switchLocale: new SwitchLocaleUseCase(localeStorage),
    getAuthSession: new GetAuthSessionUseCase(auth),
    loginWithEmail: new LoginWithEmailUseCase(auth),
    registerAccount: new RegisterAccountUseCase(authFlow),
    requestPasswordReset: new RequestPasswordResetUseCase(authFlow),
    verifyEmailCode: new VerifyEmailCodeUseCase(authFlow),
    resolveInvitation: new ResolveInvitationUseCase(invitation),
    acceptInvitation: new AcceptInvitationUseCase(invitation),
    declineInvitation: new DeclineInvitationUseCase(invitation),
    getTenantSettings: new GetTenantSettingsUseCase(tenantSettings),
    updateTenantProfile: new UpdateTenantProfileUseCase(tenantSettings),
    manageAllowedOrigins: new ManageAllowedOriginsUseCase(tenantSettings),
    listTenantHackathons: new ListTenantHackathonsUseCase(hackathonCalendar),
    createHackathon: new CreateHackathonUseCase(hackathonCalendar),
    getApplicationForm: new GetApplicationFormUseCase(applicationForm),
    saveApplicationForm: new SaveApplicationFormUseCase(applicationForm),
    submitApplication: new SubmitApplicationUseCase(applicationForm),
  };
}

export const container: AppContainer = createContainer();

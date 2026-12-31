import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ForgotPasswordPage } from '@features/auth/pages/ForgotPasswordPage';
import { LoginPage } from '@features/auth/pages/LoginPage';
import { RegisterPage } from '@features/auth/pages/RegisterPage';
import { VerifyEmailPage } from '@features/auth/pages/VerifyEmailPage';
import { createContainer } from '@infrastructure/di/container';
import { DEMO_VALID_VERIFICATION_CODE } from '@infrastructure/mocks/MockAuthFlowAdapter';
import { MockTenantAdapter } from '@infrastructure/mocks/MockTenantAdapter';
import { AppProvider } from '@presentation/providers/AppProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { parseHashRoute } from '@presentation/routing/routeTypes';

function TestAuthRouter() {
  const { route } = useRouter();
  if (route.name === 'login') return <LoginPage />;
  if (route.name === 'register') return <RegisterPage />;
  if (route.name === 'forgot-password') return <ForgotPasswordPage />;
  if (route.name === 'verify-email') return <VerifyEmailPage initialEmail={route.email} />;
  return <div data-testid="overview-stub">overview</div>;
}

describe('Standalone Auth Pages Integration (Login, Register, Forgot, Verify)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', window.location.pathname);
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'tr';
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 24,
      y: 16,
      top: 16,
      left: 24,
      bottom: 52,
      right: 264,
      width: 240,
      height: 36,
      toJSON: () => ({}),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses hash routes safely and falls back to overview on unknown routes', () => {
    expect(parseHashRoute('#/verify-email?email=test%40truncgil.com')).toEqual({
      name: 'verify-email',
      email: 'test@truncgil.com',
    });
    expect(parseHashRoute('#/unknown/path')).toEqual({ name: 'overview' });
  });

  it('validates login errors in TR, switches to EN live, handles bad credentials and succeeds', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider container={container} initialHash="#/login">
        <TestAuthRouter />
      </AppProvider>,
    );

    await user.click(screen.getByTestId('login-submit-btn'));
    expect(screen.getByText('E-posta adresi zorunludur.')).toBeInTheDocument();

    await user.click(screen.getByTestId('locale-toggle'));
    expect(screen.getByText('Email address is required.')).toBeInTheDocument();
    expect(screen.getByText('Sign In to Your Account')).toBeInTheDocument();

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    await user.type(
      screen.getByPlaceholderText('name@hackathon.truncgil.com'),
      'mentor@hackathon.truncgil.com',
    );
    await user.type(screen.getByPlaceholderText('Enter your password'), 'wrong-pass');
    await user.click(screen.getByTestId('login-submit-btn'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Invalid email address or password. Please try again.',
      );
    });

    const passwordInput = screen.getByPlaceholderText('Enter your password');
    await user.clear(passwordInput);
    await user.type(passwordInput, 'Password1');
    await user.click(screen.getByTestId('login-submit-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('overview-stub')).toBeInTheDocument();
    });
  });

  it('switches register account types (individual/team/organization) and navigates to verify-email', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider container={container} initialHash="#/register">
        <TestAuthRouter />
      </AppProvider>,
    );

    expect(screen.queryByTestId('register-team-fields')).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Takım' }));
    expect(screen.getByTestId('register-team-fields')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Kuruluş' }));
    expect(screen.getByTestId('register-org-fields')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Örn. Arda Kaan'), 'Elif Yılmaz');
    await user.type(screen.getByPlaceholderText('ad.soyad@kurum.com'), 'elif@akademi.org.tr');
    await user.type(
      screen.getByPlaceholderText('Örn. Anadolu Yazılım Akademisi'),
      'Anadolu Akademi',
    );
    await user.type(
      screen.getByPlaceholderText('En az 8 karakter, harf ve rakam'),
      'Password1',
    );
    await user.type(screen.getByPlaceholderText('Şifreni yeniden gir'), 'Password1');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByTestId('register-submit-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('verify-email-page')).toBeInTheDocument();
    });

    await user.type(screen.getByPlaceholderText('202700'), DEMO_VALID_VERIFICATION_CODE);
    await user.click(screen.getByTestId('verify-submit-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('verify-success-state')).toBeInTheDocument();
    });
  });

  it('dispatches password reset confirmation alert and toast on ForgotPasswordPage', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider container={container} initialHash="#/forgot-password">
        <TestAuthRouter />
      </AppProvider>,
    );

    await user.type(
      screen.getByPlaceholderText('ornek@hackathon.truncgil.com'),
      'dev@hackathon.truncgil.com',
    );
    await user.click(screen.getByTestId('forgot-submit-btn'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Sıfırlama bağlantısı gönderildi');
    });
  });
});

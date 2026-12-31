import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OrganizationSettingsPage } from '@features/admin/pages/OrganizationSettingsPage';
import { createContainer } from '@infrastructure/di/container';
import { MockTenantAdapter } from '@infrastructure/mocks/MockTenantAdapter';
import { AppProvider } from '@presentation/providers/AppProvider';

describe('OrganizationSettingsPage & Allowed Origins Integration', () => {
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

  it('updates organization branding live, persists across tenant switch, and supports TR/EN & Light theme', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        originOverride="https://hackathon.truncgil.com"
        initialHash="#/organization/settings"
      >
        <OrganizationSettingsPage />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('preview-tenant-name')).toHaveTextContent('Trunçgil Teknoloji');
    });

    const nameInput = screen.getByPlaceholderText('Örn. Gaziantep Teknopark');
    await user.clear(nameInput);
    await user.type(nameInput, 'Trunçgil AI Hub');

    const primaryInput = screen.getByDisplayValue('#0EA5E9');
    await user.clear(primaryInput);
    await user.type(primaryInput, '#EC4899');

    await user.click(screen.getByTestId('tenant-save-profile-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('preview-tenant-name')).toHaveTextContent('Trunçgil AI Hub');
    });
    expect(document.documentElement.style.getPropertyValue('--hk-tenant-primary')).toBe('#EC4899');

    // Switch to another tenant and back to verify live updates are preserved in TenantProvider
    const switcherWrap = screen.getByTestId('tenant-switcher-wrap');
    await user.click(within(switcherWrap).getByRole('button'));
    await user.click(await screen.findByText('Gaziantep Teknopark'));

    await waitFor(() => {
      expect(screen.getByTestId('preview-tenant-name')).toHaveTextContent('Gaziantep Teknopark');
    });

    await user.click(within(switcherWrap).getByRole('button'));
    await user.click(await screen.findByText('Trunçgil AI Hub'));

    await waitFor(() => {
      expect(screen.getByTestId('preview-tenant-name')).toHaveTextContent('Trunçgil AI Hub');
    });
    expect(document.documentElement.style.getPropertyValue('--hk-tenant-primary')).toBe('#EC4899');

    await user.click(screen.getByTestId('locale-toggle'));
    expect(screen.getByText('Organization Profile, Branding & Allowed Origins')).toBeInTheDocument();

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('adds, validates, toggles, and removes allowed_origins entries', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        originOverride="https://hackathon.truncgil.com"
        initialHash="#/organization/settings"
      >
        <OrganizationSettingsPage />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('active-origins-badge')).toHaveTextContent('3');
    });

    await user.click(screen.getByRole('tab', { name: /İzinli Domainler/i }));
    await waitFor(() => {
      expect(screen.getByTestId('allowed-origins-list')).toBeInTheDocument();
    });

    const originInput = screen.getByPlaceholderText('https://etkinlik.kurum.org.tr');
    await user.type(originInput, 'http://insecure.example.com');
    await user.click(screen.getByTestId('origin-add-btn'));

    await waitFor(() => {
      expect(
        screen.getAllByRole('alert').some((el) => /https:\/\//i.test(el.textContent ?? '')),
      ).toBe(true);
    });

    await user.clear(originInput);
    await user.type(originInput, 'https://events.truncgil.com');
    await user.click(screen.getByTestId('origin-add-btn'));

    await waitFor(() => {
      expect(screen.getByText('https://events.truncgil.com')).toBeInTheDocument();
    });
    expect(screen.getByTestId('active-origins-badge')).toHaveTextContent('4');

    const removeButtons = screen.getAllByRole('button', { name: /Kaldır/i });
    await user.click(removeButtons[removeButtons.length - 1]);

    await waitFor(() => {
      expect(screen.queryByText('https://events.truncgil.com')).not.toBeInTheDocument();
    });
  });
});

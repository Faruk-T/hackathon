import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ParticipantApplyPage } from '@features/applications/pages/ParticipantApplyPage';
import { createContainer } from '@infrastructure/di/container';
import { MockTenantAdapter } from '@infrastructure/mocks/MockTenantAdapter';
import { AppProvider } from '@presentation/providers/AppProvider';

describe('ParticipantApplyPage & DynamicApplicationForm Integration', () => {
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

  it('renders JSON-schema team form, toggles conditional field, submits with generated invite code, and supports TR/EN & Light theme', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        originOverride="https://hackathon.truncgil.com"
        initialHash="#/apply/truncgil-ai-2027"
      >
        <ParticipantApplyPage initialHackathonSlug="truncgil-ai-2027" />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('dynamic-application-form')).toBeInTheDocument();
    });

    // Conditional hardware field should start hidden
    expect(screen.queryByPlaceholderText('Örn. Raspberry Pi 5, sensör kiti')).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Örn. Yıldız Geliştiriciler'), 'Yıldız Ekip');
    await user.type(
      screen.getByPlaceholderText('kaptan@hackathon.truncgil.com'),
      'captain@yildiz.dev',
    );
    await user.type(
      screen.getByPlaceholderText('Çözdüğünüz problem ve hedef mimari...'),
      'Şeffaf hackathon yönetim platformu.',
    );
    await user.type(
      screen.getByPlaceholderText('https://github.com/takim/proje'),
      'https://github.com/yildiz/hackathon',
    );

    // Select Primary Track
    const trackPlaceholders = screen.getAllByText('Seçim yapınız...', { selector: 'span' });
    await user.click(trackPlaceholders[0]);
    await user.click(await screen.findByText('Yapay Zeka Ajanları'));

    // Add tech stack tag
    const stackInput = screen.getByPlaceholderText('Seçenek ekleyip Enter tuşuna basın');
    await user.type(stackInput, 'react{Enter}');

    // Select hardware = no (keeps conditional field hidden)
    await user.click(screen.getByText('Seçim yapınız...', { selector: 'span' }));
    await user.click(await screen.findByText('Hayır, gerekmiyor'));

    // Constitution checkbox
    await user.click(screen.getByRole('checkbox'));

    await user.click(screen.getByTestId('apply-submit-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('application-success-state')).toBeInTheDocument();
    });
    expect(screen.getByTestId('generated-invite-code')).toHaveTextContent(/^HK27-/);

    await user.click(screen.getByTestId('locale-toggle'));
    expect(screen.getByText('Your Application Has Been Recorded')).toBeInTheDocument();

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  }, 15000);

  it('shows EmptyState when selected hackathon schema is draft/unpublished', async () => {
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        originOverride="https://gaziantepteknopark.com.tr"
        initialHash="#/apply/gaziantep-industry5-2027"
      >
        <ParticipantApplyPage initialHackathonSlug="gaziantep-industry5-2027" />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Başvuru Formu Henüz Yayında Değil')).toBeInTheDocument();
    });
  });
});

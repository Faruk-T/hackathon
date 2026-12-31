import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HackathonCalendarPage } from '@features/landing/pages/HackathonCalendarPage';
import {
  buildMonthGridCells,
  formatUtcWindow,
} from '@features/landing/utils/calendarDateUtils';
import { createContainer } from '@infrastructure/di/container';
import { MockTenantAdapter } from '@infrastructure/mocks/MockTenantAdapter';
import { AppProvider } from '@presentation/providers/AppProvider';

describe('HackathonCalendarPage & 3-Step Creation Wizard Integration', () => {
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

  it('builds deterministic UTC calendar grid and window labels', () => {
    const cells = buildMonthGridCells('2027-04');
    expect(cells.length % 7).toBe(0);
    expect(
      formatUtcWindow('2027-04-10T09:00:00.000Z', '2027-04-12T18:00:00.000Z', 'en'),
    ).toContain('UTC');
  });

  it('switches Month/List views, filters modes, isolates tenants, and supports TR/EN & Light mode', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        originOverride="https://hackathon.truncgil.com"
        initialHash="#/events"
      >
        <HackathonCalendarPage />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('hackathon-month-grid')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /Liste Görünümü/i }));
    await waitFor(() => {
      expect(screen.getByTestId('event-card-truncgil-ai-2027')).toBeInTheDocument();
      expect(screen.getByTestId('event-card-truncgil-cloud-sec-2027')).toBeInTheDocument();
    });
    expect(screen.getByTestId('tz-truncgil-ai-2027')).toHaveTextContent('UTC · Europe/Istanbul');

    const filterBar = screen.getByTestId('calendar-filter-bar');
    await user.click(within(filterBar).getByText('Uzaktan (Remote)'));
    await waitFor(() => {
      expect(screen.queryByTestId('event-card-truncgil-ai-2027')).not.toBeInTheDocument();
      expect(screen.getByTestId('event-card-truncgil-cloud-sec-2027')).toBeInTheDocument();
    });

    // Switch tenant to Gaziantep Teknopark and reset mode filter to All
    await user.click(within(filterBar).getByText('Tümü'));
    const switcherWrap = screen.getByTestId('tenant-switcher-wrap');
    await user.click(within(switcherWrap).getByRole('button'));
    await user.click(await screen.findByText('Gaziantep Teknopark'));

    await waitFor(() => {
      expect(screen.getByTestId('event-card-gaziantep-industry5-2027')).toBeInTheDocument();
    });
    expect(screen.queryByTestId('event-card-truncgil-ai-2027')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('locale-toggle'));
    expect(screen.getByText('Hackathon Calendar & Event Management')).toBeInTheDocument();

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('completes the 3-step Hackathon Creation Wizard with validation and renders new event', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        originOverride="https://hackathon.truncgil.com"
        initialHash="#/events"
      >
        <HackathonCalendarPage />
      </AppProvider>,
    );

    await user.click(screen.getByRole('tab', { name: /Liste Görünümü/i }));
    await user.click(screen.getByTestId('open-hackathon-wizard-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('wizard-step-basics')).toBeInTheDocument();
    });

    // Step 1 validation check before filling
    await user.click(screen.getByTestId('wizard-next-btn'));
    expect(screen.getByText('Hackathon başlığı en az 3 karakter olmalıdır.')).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText('Örn. Ulusal Açık Kaynak AI Hackathonu 2027'),
      'Yeni Yazılım Maratonu 2027',
    );
    await user.type(screen.getByPlaceholderText('ulusal-ai-2027'), 'yeni-yazilim-2027');
    await user.type(
      screen.getByPlaceholderText('Hackathon kapsamı, hedef kitle ve beklentiler...'),
      'Tüm katılımcılar için 48 saatlik hibrit açık kaynak maratonu.',
    );

    await user.click(screen.getByTestId('wizard-next-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('wizard-step-schedule')).toBeInTheDocument();
    });

    await user.type(
      screen.getByPlaceholderText('Örn. Gaziantep Teknopark Salon B'),
      'İstanbul Merkez Salon',
    );
    await user.type(
      screen.getByPlaceholderText('https://meet.hackathon.truncgil.com/etkinlik'),
      'https://meet.hackathon.truncgil.com/yeni-2027',
    );

    await user.click(screen.getByTestId('wizard-next-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('wizard-step-tracks')).toBeInTheDocument();
    });

    await user.click(screen.getByTestId('wizard-publish-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('event-card-yeni-yazilim-2027')).toBeInTheDocument();
    });
  }, 12000);
});

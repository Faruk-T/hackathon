import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatUtcTimestamp } from '@features/auth/utils/formatUtcTimestamp';
import { ForbiddenPage } from '@features/auth/pages/ForbiddenPage';
import { InviteAcceptPage } from '@features/auth/pages/InviteAcceptPage';
import { createContainer } from '@infrastructure/di/container';
import { DEMO_INVITE_TOKENS } from '@infrastructure/mocks/MockInvitationAdapter';
import { MockTenantAdapter } from '@infrastructure/mocks/MockTenantAdapter';
import { EmptyState } from '@presentation/components/shared/EmptyState';
import { AppProvider } from '@presentation/providers/AppProvider';
import { useRouter } from '@presentation/providers/RouterProvider';
import { parseHashRoute } from '@presentation/routing/routeTypes';

function TestInviteForbiddenRouter() {
  const { route } = useRouter();
  if (route.name === 'invite') return <InviteAcceptPage token={route.token} />;
  if (route.name === 'forbidden') return <ForbiddenPage requiredRole={route.requiredRole} />;
  return <div data-testid="route-stub">{route.name}</div>;
}

describe('Signed Invitation Accept, 403 Forbidden & EmptyState Integration', () => {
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

  it('parses invite and 403 hash routes safely and formats UTC dates deterministically', () => {
    expect(parseHashRoute('#/invite')).toEqual({
      name: 'invite',
      token: DEMO_INVITE_TOKENS.validMentor,
    });
    expect(parseHashRoute('#/invite/jury-2027-coi')).toEqual({
      name: 'invite',
      token: 'jury-2027-coi',
    });
    expect(parseHashRoute('#/403?required=jury')).toEqual({
      name: 'forbidden',
      requiredRole: 'jury',
    });
    expect(parseHashRoute('#/invite/%E0%A4%A').name).toBe('invite');

    expect(formatUtcTimestamp('2028-04-15T20:59:00.000Z', 'en')).toContain('UTC');
    expect(formatUtcTimestamp('2028-04-15T20:59:00.000Z', 'tr')).toContain('UTC');
  });

  it('accepts valid mentor invitation after role & 1:1 confirmations and formats UTC timestamp', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider container={container} initialHash={`#/invite/${DEMO_INVITE_TOKENS.validMentor}`}>
        <TestInviteForbiddenRouter />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('invite-valid-state')).toBeInTheDocument();
    });
    expect(screen.getByTestId('invite-expires-utc').textContent).toContain('UTC');

    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);
    await user.click(checkboxes[1]);
    await user.click(screen.getByTestId('invite-accept-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('invite-accepted-state')).toBeInTheDocument();
    });
  });

  it('blocks jury invitation until COI is checked, then accepts and supports expired/invalid states', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        initialHash={`#/invite/${DEMO_INVITE_TOKENS.validJuryCoi}`}
      >
        <TestInviteForbiddenRouter />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('invite-valid-state')).toBeInTheDocument();
    });

    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);
    await user.click(screen.getByTestId('invite-accept-btn'));

    await waitFor(() => {
      expect(screen.getAllByRole('alert').some((el) => /COI/i.test(el.textContent ?? ''))).toBe(
        true,
      );
    });

    await user.click(checkboxes[1]);
    await user.click(screen.getByTestId('invite-accept-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('invite-accepted-state')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Süresi Dolmuş'));
    await waitFor(() => {
      expect(screen.getByTestId('invite-expired-state')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Geçersiz Token'));
    await waitFor(() => {
      expect(screen.getByTestId('invite-invalid-state')).toBeInTheDocument();
    });
  });

  it('renders mascot-branded 403 Forbidden screen and standalone EmptyState across TR/EN and themes', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider container={container} initialHash="#/403?required=jury">
        <TestInviteForbiddenRouter />
      </AppProvider>,
    );

    expect(screen.getByTestId('forbidden-page')).toBeInTheDocument();
    const mascots = screen.getAllByAltText('Truncgil Hackathon');
    expect(mascots.some((img) => img.getAttribute('src') === '/brand/hackathon-maskod.png')).toBe(
      true,
    );

    await user.click(screen.getByTestId('locale-toggle'));
    expect(
      screen.getByRole('heading', { name: 'You Do Not Have Permission to Access This Area' }),
    ).toBeInTheDocument();

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    await user.click(screen.getByTestId('forbidden-login-btn'));
    expect(screen.getByTestId('route-stub')).toHaveTextContent('login');
  });

  it('renders reusable EmptyState with default localized copy when props are omitted', () => {
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });
    render(
      <AppProvider container={container}>
        <EmptyState />
      </AppProvider>,
    );

    expect(screen.getByText('Henüz Gösterilecek Kayıt Yok')).toBeInTheDocument();
  });
});

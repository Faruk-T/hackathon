import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FormBuilderPage } from '@features/applications/pages/FormBuilderPage';
import { createContainer } from '@infrastructure/di/container';
import { MockTenantAdapter } from '@infrastructure/mocks/MockTenantAdapter';
import { AppProvider } from '@presentation/providers/AppProvider';

describe('FormBuilderPage Integration', () => {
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

  it('loads team template, adds/reorders/removes fields, updates live preview, and switches TR/EN & Light mode', async () => {
    const user = userEvent.setup();
    const container = createContainer({ tenantPort: new MockTenantAdapter(undefined, false) });

    render(
      <AppProvider
        container={container}
        originOverride="https://hackathon.truncgil.com"
        initialHash="#/admin/form-builder"
      >
        <FormBuilderPage />
      </AppProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('builder-field-list')).toBeInTheDocument();
    });

    await user.click(screen.getByTestId('palette-add-number'));
    await waitFor(() => {
      expect(screen.getByTestId('builder-field-number_8')).toBeInTheDocument();
    });

    expect(
      within(screen.getByTestId('builder-live-preview')).getByText(/Yeni number alanı/i),
    ).toBeInTheDocument();

    await user.click(screen.getByTestId('move-up-number_8'));
    await user.click(screen.getByTestId('remove-number_8'));
    await waitFor(() => {
      expect(screen.queryByTestId('builder-field-number_8')).not.toBeInTheDocument();
    });

    await user.click(screen.getByTestId('builder-publish-btn'));
    await waitFor(() => {
      expect(
        within(screen.getByTestId('form-builder-topbar')).getByText(/Sürüm v2/i),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByText('Mentör Başvurusu'));
    await waitFor(() => {
      expect(screen.getByTestId('builder-field-mentor_commitment')).toBeInTheDocument();
    });

    await user.click(screen.getByTestId('locale-toggle'));
    expect(screen.getByText('Dynamic Application Form Builder')).toBeInTheDocument();

    await user.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});

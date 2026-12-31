import { OrganizationSettingsPage } from '@features/admin/pages/OrganizationSettingsPage';
import { ForbiddenPage } from '@features/auth/pages/ForbiddenPage';
import { ForgotPasswordPage } from '@features/auth/pages/ForgotPasswordPage';
import { InviteAcceptPage } from '@features/auth/pages/InviteAcceptPage';
import { LoginPage } from '@features/auth/pages/LoginPage';
import { RegisterPage } from '@features/auth/pages/RegisterPage';
import { VerifyEmailPage } from '@features/auth/pages/VerifyEmailPage';
import { BootstrapOverviewPage } from '@presentation/pages/BootstrapOverviewPage';
import { AppProvider } from '@presentation/providers/AppProvider';
import { useRouter } from '@presentation/providers/RouterProvider';

function AppRoutes() {
  const { route } = useRouter();

  switch (route.name) {
    case 'login':
      return <LoginPage />;
    case 'register':
      return <RegisterPage />;
    case 'forgot-password':
      return <ForgotPasswordPage />;
    case 'verify-email':
      return <VerifyEmailPage initialEmail={route.email} />;
    case 'invite':
      return <InviteAcceptPage token={route.token} />;
    case 'forbidden':
      return <ForbiddenPage requiredRole={route.requiredRole} />;
    case 'tenant-settings':
      return <OrganizationSettingsPage />;
    case 'overview':
    default:
      return <BootstrapOverviewPage />;
  }
}

export function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'truncgil-uxigl/styles';
import '@presentation/styles/tokens.css';
import '@presentation/styles/shell.css';
import '@presentation/styles/overview.css';
import '@features/auth/styles/auth.css';
import '@features/auth/styles/invite-forbidden.css';
import '@features/admin/styles/tenant-admin.css';
import '@features/landing/styles/hackathon-calendar.css';
import '@features/applications/styles/form-builder.css';
import '@features/applications/styles/application-form.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

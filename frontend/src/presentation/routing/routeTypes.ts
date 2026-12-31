export type AppRoute =
  | { readonly name: 'overview' }
  | { readonly name: 'login' }
  | { readonly name: 'register' }
  | { readonly name: 'forgot-password' }
  | { readonly name: 'verify-email'; readonly email?: string };

export function parseHashRoute(rawHash: string): AppRoute {
  const withoutHash = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const trimmed = withoutHash.trim();
  if (!trimmed || trimmed === '/') {
    return { name: 'overview' };
  }

  const queryIndex = trimmed.indexOf('?');
  const rawPath = queryIndex >= 0 ? trimmed.slice(0, queryIndex) : trimmed;
  const rawQuery = queryIndex >= 0 ? trimmed.slice(queryIndex + 1) : '';
  const normalizedPath = `/${rawPath.replace(/^\/+|\/+$/g, '').toLowerCase()}`;
  const params = new URLSearchParams(rawQuery);

  if (normalizedPath === '/login') {
    return { name: 'login' };
  }
  if (normalizedPath === '/register') {
    return { name: 'register' };
  }
  if (normalizedPath === '/forgot-password') {
    return { name: 'forgot-password' };
  }
  if (normalizedPath === '/verify-email') {
    const emailParam = params.get('email')?.trim();
    return emailParam ? { name: 'verify-email', email: emailParam } : { name: 'verify-email' };
  }

  return { name: 'overview' };
}

export function buildHashPath(route: AppRoute): string {
  switch (route.name) {
    case 'overview':
      return '#/';
    case 'login':
      return '#/login';
    case 'register':
      return '#/register';
    case 'forgot-password':
      return '#/forgot-password';
    case 'verify-email': {
      if (route.email && route.email.trim().length > 0) {
        const params = new URLSearchParams({ email: route.email.trim() });
        return `#/verify-email?${params.toString()}`;
      }
      return '#/verify-email';
    }
  }
}

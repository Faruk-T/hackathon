import { USER_ROLES, type UserRole } from '@domain/models/auth';
import { DEMO_INVITE_TOKENS } from '@infrastructure/mocks/MockInvitationAdapter';

export type AppRoute =
  | { readonly name: 'overview' }
  | { readonly name: 'login' }
  | { readonly name: 'register' }
  | { readonly name: 'forgot-password' }
  | { readonly name: 'verify-email'; readonly email?: string }
  | { readonly name: 'invite'; readonly token: string }
  | { readonly name: 'forbidden'; readonly requiredRole?: UserRole }
  | { readonly name: 'tenant-settings' }
  | { readonly name: 'events-calendar' }
  | { readonly name: 'form-builder' }
  | { readonly name: 'apply'; readonly hackathonSlug?: string };

function isUserRole(value: string | null): value is UserRole {
  return value !== null && (USER_ROLES as readonly string[]).includes(value);
}

function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment).trim();
  } catch {
    return segment.trim();
  }
}

export function parseHashRoute(rawHash: string): AppRoute {
  const withoutHash = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const trimmed = withoutHash.trim();
  if (!trimmed || trimmed === '/') {
    return { name: 'overview' };
  }

  const queryIndex = trimmed.indexOf('?');
  const rawPath = queryIndex >= 0 ? trimmed.slice(0, queryIndex) : trimmed;
  const rawQuery = queryIndex >= 0 ? trimmed.slice(queryIndex + 1) : '';
  const cleanedPath = rawPath.replace(/^\/+|\/+$/g, '');
  const segments = cleanedPath.split('/');
  const rootSegment = segments[0]?.toLowerCase() ?? '';
  const params = new URLSearchParams(rawQuery);

  if (rootSegment === 'login' && segments.length === 1) {
    return { name: 'login' };
  }
  if (rootSegment === 'register' && segments.length === 1) {
    return { name: 'register' };
  }
  if (rootSegment === 'forgot-password' && segments.length === 1) {
    return { name: 'forgot-password' };
  }
  if (rootSegment === 'verify-email' && segments.length === 1) {
    const emailParam = params.get('email')?.trim();
    return emailParam ? { name: 'verify-email', email: emailParam } : { name: 'verify-email' };
  }
  if (rootSegment === 'invite' && segments.length <= 2) {
    const rawToken = segments[1] ? safeDecodeSegment(segments[1]) : '';
    return {
      name: 'invite',
      token: rawToken || DEMO_INVITE_TOKENS.validMentor,
    };
  }
  if (rootSegment === '403' && segments.length === 1) {
    const requiredParam = params.get('required')?.trim().toLowerCase() ?? null;
    return isUserRole(requiredParam)
      ? { name: 'forbidden', requiredRole: requiredParam }
      : { name: 'forbidden' };
  }
  if (
    rootSegment === 'organization' &&
    segments[1]?.toLowerCase() === 'settings' &&
    segments.length === 2
  ) {
    return { name: 'tenant-settings' };
  }
  if (rootSegment === 'events' && segments.length === 1) {
    return { name: 'events-calendar' };
  }
  if (
    rootSegment === 'admin' &&
    segments[1]?.toLowerCase() === 'form-builder' &&
    segments.length === 2
  ) {
    return { name: 'form-builder' };
  }
  if (rootSegment === 'apply' && segments.length <= 2) {
    const slug = segments[1] ? safeDecodeSegment(segments[1]).toLowerCase() : '';
    return slug ? { name: 'apply', hackathonSlug: slug } : { name: 'apply' };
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
    case 'invite':
      return `#/invite/${encodeURIComponent(route.token)}`;
    case 'forbidden':
      return route.requiredRole ? `#/403?required=${route.requiredRole}` : '#/403';
    case 'tenant-settings':
      return '#/organization/settings';
    case 'events-calendar':
      return '#/events';
    case 'form-builder':
      return '#/admin/form-builder';
    case 'apply':
      return route.hackathonSlug
        ? `#/apply/${encodeURIComponent(route.hackathonSlug)}`
        : '#/apply';
  }
}

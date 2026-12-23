/**
 * Multi-tenant resolution utilities.
 * Supports:
 *  - Production subdomains: apollo-care.mediconnect.in
 *  - Localhost subdomains: apollo-care.localhost:5173
 *  - Local dev path fallbacks: /store/:slug and /:slug
 */

export const PLATFORM_DOMAIN = 'mediconnect.in';

export const RESERVED_ROUTES = new Set([
  '',
  'pharmacies',
  'medicines',
  'plans',
  'register',
  'login',
  'about',
  'contact',
  'dashboard',
  'admin',
  'store',
  'api',
  'assets',
  'static',
  'health',
  'www',
]);

export function resolveSubdomainSlug(hostname: string = window.location.hostname): string | null {
  const host = hostname.toLowerCase().trim();

  // Direct localhost or IP address -> central website
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === PLATFORM_DOMAIN ||
    host === `www.${PLATFORM_DOMAIN}` ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host)
  ) {
    return null;
  }

  // Handle *.mediconnect.in
  if (host.endsWith(`.${PLATFORM_DOMAIN}`)) {
    const sub = host.slice(0, -(PLATFORM_DOMAIN.length + 1));
    if (!sub || sub === 'www' || sub.includes('.')) return null;
    return RESERVED_ROUTES.has(sub) ? null : sub;
  }

  // Handle *.localhost in local development
  if (host.endsWith('.localhost')) {
    const sub = host.slice(0, -'.localhost'.length);
    if (!sub || sub === 'www' || sub.includes('.')) return null;
    return RESERVED_ROUTES.has(sub) ? null : sub;
  }

  return null;
}

export function slugifyPharmacyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
}

export function getPharmacySubdomain(slug: string): string {
  return `${slug}.${PLATFORM_DOMAIN}`;
}

export function getPharmacyPublicUrl(slug: string): string {
  return `https://${getPharmacySubdomain(slug)}`;
}

export function getPharmacyPreviewPath(slug: string): string {
  return `/store/${slug}`;
}

export function isLocalEnvironment(hostname: string = window.location.hostname): boolean {
  const host = hostname.toLowerCase().trim();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.localhost') ||
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)
  );
}

/**
 * Generates the URL embedded inside a pharmacy's QR code.
 * - 'production': permanent subdomain https://<slug>.mediconnect.in
 * - 'local': reachable dev/preview path <origin>/store/<slug>
 * - 'auto': picks 'local' on localhost/LAN so phone scans don't hit NXDOMAIN
 */
export function getPharmacyQrTargetUrl(
  slug: string,
  mode: 'auto' | 'local' | 'production' = 'auto',
  originOverride?: string
): string {
  const useLocal = mode === 'local' || (mode === 'auto' && isLocalEnvironment());
  if (useLocal) {
    const base = (originOverride?.trim() || window.location.origin).replace(/\/+$/, '');
    return `${base}${getPharmacyPreviewPath(slug)}`;
  }
  return getPharmacyPublicUrl(slug);
}

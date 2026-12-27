import type { Language, ThemeMode } from '../types/showroom';

export const GALLERY_PAGE_ID = '1195646127';

function extractExternalParentUrl(): URL | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const explicit = params.get('storeBase') || params.get('storeUrl') || params.get('parentUrl') || params.get('parentOrigin');
  const candidates: string[] = [];

  if (explicit) candidates.push(explicit);
  if (document.referrer) candidates.push(document.referrer);

  const ancestors = (window.location as Location & { ancestorOrigins?: DOMStringList }).ancestorOrigins;
  if (ancestors && ancestors.length > 0) {
    candidates.push(ancestors[0]);
  }

  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      if (parsed.origin === window.location.origin) continue;
      return parsed;
    } catch {
      // Ignore malformed candidate URL
    }
  }

  return null;
}

function resolveStoreRoot(parentUrl: URL): string {
  const host = parentUrl.hostname.toLowerCase();
  const segments = parentUrl.pathname.split('/').filter(Boolean);

  // When hosted under *.salla.sa/<storeSlug>/..., preserve the store slug prefix
  if (host === 'salla.sa' || host.endsWith('.salla.sa')) {
    const first = segments[0] || '';
    const nonSlug = /^(en|ar|redirect|gallery|pages|-|store)$/i.test(first);
    if (first && !nonSlug) {
      return `${parentUrl.origin}/${first}`;
    }
    const slugParam = new URLSearchParams(window.location.search).get('storeSlug');
    if (slugParam) {
      return `${parentUrl.origin}/${slugParam.replace(/^\/+|\/+$/g, '')}`;
    }
    return `${parentUrl.origin}/MDCHomeFurnishing`;
  }

  // Optional custom storeBase path (e.g. if storeBase param already included a subpath)
  if (segments.length > 0 && new URLSearchParams(window.location.search).get('storeBase')) {
    return `${parentUrl.origin}/${segments.join('/')}`;
  }

  return parentUrl.origin;
}

/**
 * Resolves the target gallery URL for a room without hardcoding a store domain.
 * Uses the parent storefront URL/origin when embedded, or local gallery.html when standalone.
 */
export function resolveRoomGalleryUrl(
  roomSlug: string,
  lang: Language,
  theme: ThemeMode = 'light',
  baseGalleryPath = '/mdc-html/gallery.html'
): { url: string; isExternalStore: boolean } {
  const parentUrl = extractExternalParentUrl();

  if (parentUrl) {
    const host = parentUrl.hostname.toLowerCase();
    const isSallaHost = host === 'salla.sa' || host.endsWith('.salla.sa');
    const storeRoot = resolveStoreRoot(parentUrl);
    const pageSegment = isSallaHost ? `page-${GALLERY_PAGE_ID}` : `gallery/page-${GALLERY_PAGE_ID}`;
    const query = new URLSearchParams();
    if (parentUrl.searchParams.get('preview') === 'true') {
      query.set('preview', 'true');
    }
    query.set('room', roomSlug);
    return {
      url: `${storeRoot}/${lang}/${pageSegment}?${query.toString()}`,
      isExternalStore: true
    };
  }

  const localQuery = new URLSearchParams();
  localQuery.set('room', roomSlug);
  localQuery.set('lang', lang);
  if (theme === 'dark') localQuery.set('theme', 'dark');
  return {
    url: `${baseGalleryPath}?${localQuery.toString()}`,
    isExternalStore: false
  };
}

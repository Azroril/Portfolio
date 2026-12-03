export function parseRoute(pathname) {
  const raw = typeof pathname === 'string' ? pathname : '/';
  const clean = raw.replace(/\/+$/, '') || '/';

  if (clean === '/' || clean === '/index.html') {
    return { view: 'home', slug: null, pathname: clean };
  }
  if (clean === '/blog') {
    return { view: 'blog', slug: null, pathname: clean };
  }
  if (clean.startsWith('/blog/')) {
    const rawSlug = clean.slice('/blog/'.length);
    try {
      const slug = decodeURIComponent(rawSlug);
      if (!slug || slug.includes('/') || slug.length > 160) {
        return { view: 'notfound', slug: null, pathname: clean };
      }
      return { view: 'blog', slug, pathname: clean };
    } catch {
      return { view: 'notfound', slug: null, pathname: clean };
    }
  }
  return { view: 'notfound', slug: null, pathname: clean };
}

export function sanitizeText(value, maxLength = 500, allowNewlines = false) {
  const str = String(value ?? '');
  let cleaned = '';
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (allowNewlines && (code === 10 || code === 13)) {
      cleaned += '\n';
    } else if (code >= 32 && code !== 127) {
      cleaned += str[i];
    }
  }
  return cleaned.trim().slice(0, maxLength);
}

export function isSafeHref(href) {
  if (typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

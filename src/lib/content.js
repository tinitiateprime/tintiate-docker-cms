const contentBase = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/content`;

export async function fetchContentManifest() {
  const response = await fetch(`${contentBase}/manifest.json`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Run npm run content:local or npm run content:github before starting the app.');
  }

  return response.json();
}

export async function fetchMarkdownFile(path) {
  const response = await fetch(contentFileUrl(path), { cache: import.meta.env.DEV ? 'no-store' : 'default' });

  if (!response.ok) {
    throw new Error(`Unable to load Markdown file: ${path}`);
  }

  return response.text();
}

export function resolveContentUrl(value, pagePath) {
  if (!value || isExternalUrl(value) || value.startsWith('#') || value.startsWith('/')) {
    return value;
  }

  const normalized = resolveRelativePath(value, pagePath);
  const { pathPart, suffix } = splitUrlSuffix(normalized);
  return `${contentFileUrl(pathPart)}${suffix}`;
}

export function resolveMarkdownLink(value, pagePath) {
  if (!value || isExternalUrl(value) || value.startsWith('#')) {
    return { type: 'external', href: value };
  }

  if (value.startsWith('/')) {
    return { type: 'route', href: value };
  }

  const normalized = resolveRelativePath(value, pagePath);
  const { pathPart, suffix } = splitUrlSuffix(normalized);

  if (/\.m(?:arkdown|d)$/i.test(pathPart)) {
    return {
      type: 'route',
      href: `${routeFromMarkdownPath(pathPart)}${suffix}`,
    };
  }

  return {
    type: 'asset',
    href: `${contentFileUrl(pathPart)}${suffix}`,
  };
}

function contentFileUrl(path) {
  return `${contentBase}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

function isExternalUrl(value) {
  return /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(value) || /^(mailto|tel|data):/i.test(value);
}

function normalizePath(value) {
  const normalized = [];

  for (const segment of value.replaceAll('\\', '/').split('/')) {
    if (!segment || segment === '.') {
      continue;
    }

    if (segment === '..') {
      normalized.pop();
      continue;
    }

    normalized.push(segment);
  }

  return normalized.join('/');
}

function resolveRelativePath(value, pagePath) {
  const pageDir = pagePath?.includes('/') ? pagePath.split('/').slice(0, -1).join('/') : '';
  return normalizePath(`${pageDir}/${value}`);
}

function splitUrlSuffix(value) {
  const match = value.match(/^([^?#]*)([?#].*)?$/);
  return {
    pathPart: match?.[1] ?? value,
    suffix: match?.[2] ?? '',
  };
}

function routeFromMarkdownPath(filePath) {
  const cleanPath = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const withoutExtension = cleanPath.replace(/\.m(?:arkdown|d)$/i, '');
  const parts = withoutExtension.split('/').filter(Boolean);
  const last = parts.at(-1)?.toLowerCase();

  if (parts.length === 1 && last === 'readme') {
    return '/';
  }

  if (last === 'readme' || last === 'index') {
    parts.pop();
  }

  return `/${parts.join('/')}`.replace(/\/+/g, '/') || '/';
}

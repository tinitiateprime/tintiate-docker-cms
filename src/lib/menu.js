export function buildMenuTree(pages) {
  const root = [];
  const folderMap = new Map();

  for (const page of pages.filter((item) => !item.hidden)) {
    const pathSegments = markdownPathSegments(page.path);

    if (page.route === '/') {
      root.push(createPageNode(page, 'HOME'));
      continue;
    }

    const basename = pathSegments.at(-1)?.toLowerCase();
    const isIndexPage = basename === 'readme' || basename === 'index';
    const folderSegments = isIndexPage ? pathSegments.slice(0, -1) : pathSegments.slice(0, -1);
    const level = ensureFolderChain(root, folderMap, folderSegments);

    if (isIndexPage && folderSegments.length > 0) {
      const folder = folderMap.get(folderSegments.join('/'));
      folder.route = page.route;
      folder.page = page;
      folder.label = page.title || folder.label;
    } else {
      level.push(createPageNode(page, page.title || labelFromSegment(basename)));
    }
  }

  return sortTree(root);
}

export function findPageByRoute(pages, pathname) {
  const normalized = normalizeRoute(pathname);
  return pages.find((page) => normalizeRoute(page.route) === normalized) ?? null;
}

function createPageNode(page, label) {
  return {
    key: `page:${page.path}`,
    label,
    route: page.route,
    page,
    children: [],
    sortPath: page.path,
  };
}

function ensureFolderChain(root, folderMap, segments) {
  let level = root;
  let folderKey = '';

  for (const segment of segments) {
    folderKey = folderKey ? `${folderKey}/${segment}` : segment;
    let folder = folderMap.get(folderKey);

    if (!folder) {
      folder = {
        key: `folder:${folderKey}`,
        label: labelFromSegment(segment),
        route: null,
        children: [],
        page: null,
        sortPath: folderKey,
      };
      folderMap.set(folderKey, folder);
      level.push(folder);
    }

    level = folder.children;
  }

  return level;
}

function sortTree(items) {
  return items
    .map((item) => ({
      ...item,
      children: sortTree(item.children),
    }))
    .sort((a, b) => {
      if (a.route === '/') return -1;
      if (b.route === '/') return 1;

      const orderA = a.page?.order ?? Number.POSITIVE_INFINITY;
      const orderB = b.page?.order ?? Number.POSITIVE_INFINITY;

      if (orderA !== orderB) {
        return orderA - orderB;
      }

      return a.sortPath.localeCompare(b.sortPath, undefined, { numeric: true, sensitivity: 'base' });
    });
}

function markdownPathSegments(filePath) {
  return filePath
    .replace(/\\/g, '/')
    .replace(/\.m(?:arkdown|d)$/i, '')
    .split('/')
    .filter(Boolean);
}

function normalizeRoute(value) {
  const route = decodeURI(value).replace(/\/+$/, '');
  return route || '/';
}

function labelFromSegment(segment) {
  return segment
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

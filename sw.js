/* Cache the application shell only. Business data stays in IndexedDB. */
const VERSION = '1.3.0';
const BASE = new URL('./', self.location.href);
const PREFIX = 'camshop-shell-' + encodeURIComponent(BASE.pathname) + '-';
const CACHE = PREFIX + VERSION + '-20261122-b4';
const SHELL_FILES = [
  './', './index.html', './app.js', './styles.css', './domain.js',
  './chart.js', './input-numbers.js', './photos.js', './zip.js', './backups.js', './decimal.js', './editors.js', './storage.js', './vault.js', './access-config.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];
const SHELL_URLS = new Set(SHELL_FILES.map(path => new URL(path, BASE).href));
const INDEX = new URL('./index.html', BASE).href;

function isIndex(url) {
  return url === BASE.href || url === INDEX;
}
async function cacheable(response, url) {
  if (!response || response.status !== 200 || response.type === 'opaque') return false;
  // A redirect to a login page must never replace a cached application file.
  if (response.url && new URL(response.url).origin !== BASE.origin) return false;
  const type = response.headers.get('content-type') || '';
  if (isIndex(url)) {
    if (!type.includes('text/html')) return false;
    const html = await response.clone().text();
    return /<meta\s+name=["']camshop-shell["']\s+content=["']1["']/i.test(html);
  }
  if (url.endsWith('.js')) return /(?:javascript|ecmascript)/i.test(type);
  if (url.endsWith('.css')) return type.includes('text/css');
  if (url.endsWith('.webmanifest')) return /(?:json|manifest)/i.test(type);
  if (url.endsWith('.png')) return type.includes('image/png');
  return false;
}

self.addEventListener('install', event => {
  // Deliberately do not call skipWaiting: the UI offers a user-controlled update.
  event.waitUntil((async () => {
    const staged = [];
    for (const path of SHELL_FILES) {
      const url = new URL(path, BASE).href;
      const response = await fetch(url, {cache: 'reload', credentials: 'same-origin'});
      if (!await cacheable(response, url)) throw new Error(`Không thể lưu offline: ${path}`);
      staged.push([url, response]);
    }
    const cache = await caches.open(CACHE);
    await Promise.all(staged.map(([url, response]) => cache.put(url, response)));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Ignore APIs, cross-origin resources, downloads and query-bearing assets.
  if (url.origin !== BASE.origin || url.search || !SHELL_URLS.has(url.href)) return;
  if (request.mode === 'navigate' && isIndex(url.href)) {
    event.respondWith((async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(request, {signal: controller.signal});
        // Authentication and error responses are returned without caching them.
        if (await cacheable(response, url.href)) {
          const html = await response.clone().text();
          const release = html.match(/<meta\s+name=["']camshop-version["']\s+content=["']([^"']+)["']/i)?.[1];
          const cache = await caches.open(CACHE);
          if (release && release !== VERSION) {
            const matching = await cache.match(INDEX) || await cache.match(BASE.href);
            if (matching) return matching;
          }
          await cache.put(INDEX, response.clone());
          await cache.put(BASE.href, response.clone());
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE);
        return await cache.match(INDEX) || await cache.match(BASE.href) || new Response(
          'Chưa có bản offline. Kết nối mạng và mở Sổ bán hàng một lần trước.',
          {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}}
        );
      } finally { clearTimeout(timer); }
    })());
    return;
  }
  if (isIndex(url.href)) return; // Non-navigation HTML is never treated as an asset.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (await cacheable(response, url.href)) await cache.put(request, response.clone());
    return response;
  })());
});

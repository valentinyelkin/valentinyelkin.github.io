// Vite replaces these identifiers with the paths and revision of the build.
const shellFiles = __SHELL_FILES__
const revision = __SHELL_REVISION__
const scope = self.registration.scope
const shellPrefix = 'praktikum-shell:' + scope + ':'
const shellCache = shellPrefix + revision
const sectionCache = 'praktikum-sections:' + scope
const index = new URL('index.html', scope)
const rootPath = new URL(scope).pathname
const shellURLs = new Set(shellFiles.map(file => new URL(file, scope).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(shellCache).then(cache => cache.addAll([...shellURLs])))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(shellPrefix) && name !== shellCache).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return

  const { pathname } = new URL(request.url)
  if (request.mode === 'navigate' && [rootPath, index.pathname].includes(pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(shellCache)).match(index.href)))
  } else if (shellURLs.has(request.url)) {
    // These versioned files are identical for normal and crossorigin requests.
    event.respondWith(caches.open(shellCache).then(cache => cache.match(request, { ignoreVary: true })).then(response => response ?? fetch(request)))
  } else if (pathname.endsWith('.txt')) {
    event.respondWith(caches.open(sectionCache).then(cache => cache.match(request)).then(response => response ?? fetch(request)))
  }
})

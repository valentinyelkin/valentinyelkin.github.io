const appBase = new URL(import.meta.env.BASE_URL, location.href)
const cacheName = 'praktikum-sections:' + appBase.href

export const supportsOffline = import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator && 'caches' in window

export async function isSectionSaved(url: string) {
  if (!supportsOffline) return false
  return Boolean(await (await caches.open(cacheName)).match(new URL(url, location.href)))
}

export async function changeOfflineSection(url: string, save: boolean) {
  const key = new URL(url, location.href)
  if (!save) {
    await (await caches.open(cacheName)).delete(key)
    return
  }

  const registration = await navigator.serviceWorker.register(new URL('service-worker.js', appBase))
  if (!registration.active) {
    // An install error would otherwise leave serviceWorker.ready pending indefinitely.
    let timeout: ReturnType<typeof setTimeout> | undefined
    try {
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(new Error('Offline setup timed out')), 30_000)
        }),
      ])
    } finally {
      clearTimeout(timeout)
    }
  }

  const response = await fetch(key, { cache: 'reload' })
  if (!response.ok || !response.headers.get('content-type')?.includes('text/plain')) {
    throw new Error('Section download failed')
  }
  await (await caches.open(cacheName)).put(key, response)
}

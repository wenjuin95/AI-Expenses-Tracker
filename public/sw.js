const CACHE_PREFIX = "ai-expenses-tracker-";
const CACHE_NAME = `${CACHE_PREFIX}v8.1`;

const BASE_URL = self.registration.scope;

const APP_SHELL = [BASE_URL, `${BASE_URL}index.html`];

async function precacheAssets() {
  const cache = await caches.open(CACHE_NAME);

  console.log("[Service Worker] Starting precaching...");

  // Cache application shell.
  for (const url of APP_SHELL) {
    try {
      await cache.add(url);
      console.log("[Service Worker] Cached:", url);
    } catch (error) {
      console.error("[Service Worker] Failed to cache:", url, error);
      throw error;
    }
  }

  // Retrieve generated asset manifest.
  const manifestUrl = `${BASE_URL}precache-manifest.json`;

  console.log("[Service Worker] Loading:", manifestUrl);

  const manifestResponse = await fetch(manifestUrl);

  if (!manifestResponse.ok) {
    throw new Error(`Failed to load manifest: ${manifestResponse.status}`);
  }

  const assets = await manifestResponse.json();

  console.log("[Service Worker] Assets:", assets);

  // Cache generated production assets.
  for (const asset of assets) {
    const assetUrl = `${BASE_URL}${asset}`;

    try {
      await cache.add(assetUrl);

      console.log("[Service Worker] Cached:", assetUrl);
    } catch (error) {
      console.error("[Service Worker] Failed to cache:", assetUrl, error);

      throw error;
    }
  }

  console.log("[Service Worker] Precaching completed!");
}

// Install event.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        await precacheAssets();

        console.log("[Service Worker] Installation completed.");

        // Activate the new Service Worker immediately.
        await self.skipWaiting();
      } catch (error) {
        console.error("[Service Worker] Installation failed:", error);
        throw error;
      }
    })(),
  );
});

// Activate event.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      console.log("[Service Worker] Activating:", CACHE_NAME);

      const cacheNames = await caches.keys();

      // Delete outdated application caches.
      await Promise.all(
        cacheNames
          .filter(
            (name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME,
          )
          .map(async (name) => {
            console.log("[Service Worker] Deleting old cache:", name);
            await caches.delete(name);
          }),
      );

      // Take control of existing pages.
      await self.clients.claim();

      console.log("[Service Worker] Activation completed.");
    })(),
  );
});

// Fetch event.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle same-origin GET requests.
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  // Navigation: Network First.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);

            await cache.put(`${BASE_URL}index.html`, response.clone());
          }

          return response;
        } catch {
          const cachedPage = await caches.match(`${BASE_URL}index.html`);

          if (cachedPage) {
            return cachedPage;
          }

          const offlinePage = await caches.match(`${BASE_URL}offline.html`);

          return offlinePage || Response.error();
        }
      })(),
    );

    return;
  }

  // Static resources: Cache First.
  const isStaticAsset =
    /\.(js|css|png|jpg|jpeg|svg|webp|ico|woff2?|json)$/i.test(url.pathname);

  if (!isStaticAsset) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Ignore Vary headers when matching pre-cached static assets.
      const cachedResponse = await cache.match(request, {
        ignoreVary: true,
      });

      if (cachedResponse) {
        console.log("[Service Worker] Cache hit:", request.url);
        return cachedResponse;
      }

      console.warn("[Service Worker] Cache miss:", request.url);

      const response = await fetch(request);

      if (response.ok) {
        await cache.put(request, response.clone());
      }

      return response;
    })(),
  );
});

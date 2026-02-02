// Import Workbox loader (self-hosted)
importScripts("/workbox-sw.js");

// Configure Workbox to load modules from local path
workbox.setConfig({
  modulePathPrefix: "/workbox/",
  debug: true
});

if (workbox) {
  console.log("Workbox loaded successfully");

  const { registerRoute } = workbox.routing;
  const { StaleWhileRevalidate } = workbox.strategies;
  const { CacheableResponsePlugin } = workbox.cacheableResponse;
  const { ExpirationPlugin } = workbox.expiration;
  const { BroadcastUpdatePlugin } = workbox.broadcastUpdate;

  // Debug: Log fetch events to see what Turbo sends (excluding images and manifest)
  self.addEventListener("fetch", (event) => {
    const { request } = event;
    // Skip images and manifest files
    if (request.destination === "image" || request.destination === "manifest") {
      return;
    }
    console.log("[SW Debug] Fetch event:", {
      url: request.url,
      destination: request.destination,
      mode: request.mode,
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      isTurboFrame: request.headers.has("Turbo-Frame"),
      acceptHeader: request.headers.get("Accept")
    });
  });

  // Stale-While-Revalidate for CSS and JavaScript files
  registerRoute(
    ({ request }) => request.destination === "style" || request.destination === "script",
    new StaleWhileRevalidate({
      cacheName: "static-resources",
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 })
      ]
    })
  );

  // Stale-While-Revalidate for images
  registerRoute(
    ({ request }) => request.destination === "image",
    new StaleWhileRevalidate({
      cacheName: "images",
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 })
      ]
    })
  );

  // Stale-While-Revalidate for fonts
  registerRoute(
    ({ request }) => request.destination === "font",
    new StaleWhileRevalidate({
      cacheName: "fonts",
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 365 * 24 * 60 * 60 })
      ]
    })
  );

  // Stale-While-Revalidate for HTML pages with BroadcastUpdatePlugin
  // Debug: Custom match function with logging
  const documentMatcher = ({ request, url }) => {
    const isDocument = request.destination === "document";
    const acceptsHtml = request.headers.get("Accept")?.includes("text/html");
    const isTurboNavigation = request.destination === "" &&
                              request.headers.has("x-turbo-request-id") &&
                              acceptsHtml;
    const isTurboFrame = request.headers.has("Turbo-Frame") && acceptsHtml;

    // Match regular document requests, Turbo Drive navigations, OR Turbo Frame requests
    const willMatch = (isDocument || isTurboNavigation) && !isTurboFrame;

    console.log("[SW Debug] Document route check:", {
      url: url.href,
      destination: request.destination,
      isDocument,
      acceptsHtml,
      isTurboNavigation,
      isTurboFrame,
      willMatch
    });

    return willMatch;
  };

  // Custom plugin for logging cache operations
  const DebugPlugin = {
    cacheWillUpdate: async ({ request, response }) => {
      console.log("[SW Debug] cacheWillUpdate:", {
        url: request.url,
        status: response.status,
        headers: Object.fromEntries(response.headers.entries())
      });
      return response;
    },
    cachedResponseWillBeUsed: async ({ cacheName, request, cachedResponse }) => {
      console.log("[SW Debug] cachedResponseWillBeUsed:", {
        cacheName,
        url: request.url,
        hasCachedResponse: !!cachedResponse,
        cachedStatus: cachedResponse?.status
      });
      return cachedResponse;
    },
    fetchDidSucceed: async ({ request, response }) => {
      console.log("[SW Debug] fetchDidSucceed:", {
        url: request.url,
        status: response.status
      });
      return response;
    },
    fetchDidFail: async ({ request, error }) => {
      console.log("[SW Debug] fetchDidFail:", {
        url: request.url,
        error: error.message
      });
    }
  };

  registerRoute(
    documentMatcher,
    new StaleWhileRevalidate({
      cacheName: "pages",
      matchOptions: { ignoreVary: true }, // Turbo requests have different Accept headers
      plugins: [
        DebugPlugin,
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 24 * 60 * 60 }),
        new BroadcastUpdatePlugin()
      ]
    })
  );


} else {
  console.error("Workbox failed to load");
}

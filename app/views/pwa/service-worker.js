// Import Workbox loader (self-hosted)
importScripts("/workbox-sw.js");

// Configure Workbox to load modules from local path
workbox.setConfig({
  modulePathPrefix: "/workbox/",
  debug: false
});

if (workbox) {
  console.log("Workbox loaded successfully");

  const { registerRoute } = workbox.routing;
  const { StaleWhileRevalidate } = workbox.strategies;
  const { CacheableResponsePlugin } = workbox.cacheableResponse;
  const { ExpirationPlugin } = workbox.expiration;
  const { BroadcastUpdatePlugin } = workbox.broadcastUpdate;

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
  registerRoute(
    ({ request }) => request.destination === "document",
    new StaleWhileRevalidate({
      cacheName: "pages",
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 24 * 60 * 60 }),
        new BroadcastUpdatePlugin({
          headersToCheck: ["ETag", "Last-Modified", "Content-Length"]
        })
      ]
    })
  );

} else {
  console.error("Workbox failed to load");
}

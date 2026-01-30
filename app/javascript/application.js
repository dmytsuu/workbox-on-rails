// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails
// import "@hotwired/turbo-rails"

// Turbo.session.drive = false;

// Listen for Workbox BroadcastUpdatePlugin messages
// IMPORTANT: Must be added before DOMContentLoaded to receive queued messages
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", async (event) => {
    if (event.data && event.data.meta === "workbox-broadcast-update") {
      const { cacheName, updatedURL } = event.data.payload;
      console.log(`Cache "${cacheName}" updated for: ${updatedURL}`);

      if (cacheName === "pages" && updatedURL === window.location.href) {
        const cache = await caches.open(cacheName);
        const updatedResponse = await cache.match(updatedURL);
        const updatedText = await updatedResponse.text();

        const parser = new DOMParser();
        const newDoc = parser.parseFromString(updatedText, "text/html");
        document.body.innerHTML = newDoc.body.innerHTML;
      }
    }
  });
}

// Register service worker for PWA caching
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js")
      .then((registration) => {
        console.log("Service Worker registered with scope:", registration.scope);
      })
      .catch((error) => {
        console.error("Service Worker registration failed:", error);
      });
  });
}

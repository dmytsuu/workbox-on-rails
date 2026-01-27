// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails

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

  // Listen for Workbox BroadcastUpdatePlugin messages
  navigator.serviceWorker.addEventListener("message", (event) => {
    if (event.data && event.data.meta === "workbox-broadcast-update") {
      const { cacheName, updatedURL } = event.data.payload;
      console.log(`Cache "${cacheName}" updated for: ${updatedURL}`);

      // Refresh if current page was updated
      if (cacheName === "pages" && updatedURL === window.location.href) {
        console.log("Page content updated, refreshing...");
        Turbo.visit(window.location.href, { action: "replace" });
      }
    }
  });
}
import "@hotwired/turbo-rails"

const CACHE_NAME = "haccp-cache-v1";

const FILES = [
  "./",
  "./index.html",
  "./review.html",
  "./style.css",
  "./app.js",
  "./review.js",
  "./supabase.js",
  "./pdf.js"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES);
    })
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => {
      return res || fetch(e.request);
    })
  );
});
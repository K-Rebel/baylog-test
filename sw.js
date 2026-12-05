/* BayLog Pro offline support. Online: always fetches the newest copy. Offline: uses the last saved one. */
var CACHE = "baylog-v1";
var page = new URL(self.location).searchParams.get("page") || "baylog_pro.html";
var FILES = [page, "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  var cacheable = url.origin === self.location.origin || /(^|\.)(jsdelivr\.net|googleapis\.com|gstatic\.com)$/.test(url.hostname);
  if (e.request.method !== "GET" || !cacheable) return; /* never cache your cloud data */
  e.respondWith(fetch(e.request).then(function (res) {
    if (res.ok || res.type === "opaque") {
      var keep = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, keep); });
    }
    return res;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" });
  }));
});

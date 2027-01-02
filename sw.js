// Lets the app open without internet. Network first, so updates arrive.
const CACHE = "school-app-v4-setup8";
const FILES = ["./", "nepali-date.js", "views-setup.js", "views-setup2.js", "read-excel.js", "app.js", "assets/school-logo.jpg", "config.js", "data.js", "icons.js", "index.html", "login.css", "login.js", "manifest.webmanifest", "styles.css", "views-academics.js", "views-campus.js", "views-core.js", "views-profile.js", "views-roles.js", "views-exams.js", "views-papers.js", "views-super.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});

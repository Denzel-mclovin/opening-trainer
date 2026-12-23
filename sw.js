/* Opening Trainer service worker.
   - The page (index.html) is NETWORK-FIRST, so whenever the phone is online it
     always loads the latest version you've pushed; offline it falls back to cache.
   - Static assets (icons, manifest) are cache-first.
   - CDN libs (chess.js, Stockfish) are stale-while-revalidate (offline after first use).
   Bump CACHE on a deploy only if you want to force-drop old cached assets. */
const CACHE = "opening-trainer-v7";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./board/wood4.jpg",
  "./pieces/maestro/wK.svg","./pieces/maestro/wQ.svg","./pieces/maestro/wR.svg",
  "./pieces/maestro/wB.svg","./pieces/maestro/wN.svg","./pieces/maestro/wP.svg",
  "./pieces/maestro/bK.svg","./pieces/maestro/bQ.svg","./pieces/maestro/bR.svg",
  "./pieces/maestro/bB.svg","./pieces/maestro/bN.svg","./pieces/maestro/bP.svg",
  "./sounds/Move.mp3","./sounds/Capture.mp3","./sounds/Check.mp3"
];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // Lichess API: never cache, always fresh.
  if (url.hostname.indexOf("lichess.org") >= 0) return;

  var sameOrigin = url.origin === self.location.origin;
  var isDoc = req.mode === "navigate" || req.destination === "document" ||
              url.pathname === "/" || url.pathname.endsWith("/index.html");

  if (sameOrigin && isDoc) {
    // Network-first for the app page -> updates apply automatically when online.
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put("./index.html", copy); });
        return res;
      }).catch(function () {
        return caches.match("./index.html").then(function (h) { return h || caches.match("./"); });
      })
    );
  } else if (sameOrigin) {
    // Static assets: cache-first.
    e.respondWith(
      caches.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
          return res;
        });
      })
    );
  } else {
    // CDN libs: stale-while-revalidate.
    e.respondWith(
      caches.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      })
    );
  }
});

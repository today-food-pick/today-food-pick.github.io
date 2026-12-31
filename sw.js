/* =========================================================
   오늘수저 — 서비스워커 (22차 PWA · 폴리시4 v25)
   ---------------------------------------------------------
   · HTML(문서 요청): network-first — 배포 즉시 새 화면을 받고,
     오프라인이면 마지막으로 본 화면(캐시) → 없으면 offline.html 안내.
   · 같은 출처의 정적 자산(JS·CSS·이미지·webmanifest): 캐시 우선 + 백그라운드 갱신.
   · 외부 광고·애드센스(googlesyndication)·쿠팡 배너 등 다른 출처 요청은
     가로채지도, 캐시하지도 않습니다(return; → 브라우저 기본 처리).
   · CACHE_VERSION을 올리면 activate에서 이전 foodpick-* 캐시를 삭제합니다.
   ========================================================= */
var CACHE_VERSION = "foodpick-pwa-v25-2026-12-31";
var CACHE_PREFIX = "foodpick-";
var OFFLINE_URL = "offline.html";
var PRECACHE = [
  "offline.html",
  "manifest.webmanifest",
  "assets/style.css",
  "assets/theme.js",
  "assets/icon-180.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/icon-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      /* 개별 실패가 있어도 설치는 계속 진행 */
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE_VERSION && k.indexOf(CACHE_PREFIX) === 0;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isHtmlRequest(request, url) {
  if (request.mode === "navigate") return true;
  var accept = request.headers && request.headers.get ? (request.headers.get("accept") || "") : "";
  return accept.indexOf("text/html") > -1 || /\.html?$/i.test(url.pathname);
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (!request || request.method !== "GET") return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  /* 다른 출처(광고·애드센스·쿠팡·CDN 폰트 등)는 절대 가로채거나 캐시하지 않습니다. */
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  /* 서비스워커 파일 자체는 항상 네트워크에서 */
  if (url.pathname === "/sw.js" || /\/sw\.js$/.test(url.pathname)) return;

  if (isHtmlRequest(request, url)) {
    /* HTML: network-first → 오프라인 시 캐시 → offline.html */
    event.respondWith(
      fetch(request).then(function (res) {
        if (res && res.ok && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) { cache.put(request, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match(request, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match(OFFLINE_URL);
        });
      })
    );
    return;
  }

  /* 정적 자산: 캐시 우선 + 백그라운드 갱신(stale-while-revalidate) */
  event.respondWith(
    caches.match(request).then(function (hit) {
      var network = fetch(request).then(function (res) {
        if (res && res.ok && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) { cache.put(request, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});

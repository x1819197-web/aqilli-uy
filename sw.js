'use strict';

/* Minimal network-first Service Worker — FastAPI (/) va GitHub Pages (/repo/) da ishlaydi */
const CACHE_NAME = 'aqilli-uy-v3';
const SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon.svg',
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function (c) {
      return c.addAll(SHELL).catch(function () {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/api/') !== -1 || url.pathname.endsWith('/ws')) return;

  /* 3D WebP rasmlar uchun cache-first */
  if (url.pathname.indexOf('/assets/') !== -1) {
    e.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, clone); });
          return res;
        });
      })
    );
    return;
  }

  /* HTML/CSS/JS uchun network-first (F5 darhol yangilanadi) */
  e.respondWith(
    fetch(req)
      .then(function (res) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(req, clone); });
        return res;
      })
      .catch(function () {
        return caches.match(req);
      })
  );
});

// Erst Netz, dann Cache: Updates kommen sofort an, offline läuft die App weiter.
var CACHE = 'morgenkraft-1';
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png']); }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  // Alle Seiten unter derselben github.io-Adresse teilen sich den Speicher: nur eigene alte Caches löschen.
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf('morgenkraft-')===0 && k!==CACHE; }).map(function(k){ return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function(r){
    if(r.ok){ var c = r.clone(); caches.open(CACHE).then(function(x){ x.put(e.request, c); }); }
    return r;
  }).catch(function(){ return caches.match(e.request, {ignoreSearch:true}); }));
});

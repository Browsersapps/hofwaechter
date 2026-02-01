self.addEventListener('install', e => {
  e.waitUntil(
    caches.open('hofwaechter-v1')
      .then(cache => cache.addAll([
        './',
        './index.html',
        './app.js'
      ]))
  );
});

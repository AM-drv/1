// اسم ذاكرة التخزين المؤقت (Cache)
const CACHE_NAME = 'choice-game-cache-v1';

// قائمة بالملفات الأساسية (App Shell) اللي نحتاج نخزنها
// ملاحظة: الـ CDN حق Tailwind والخطوط ما تتخزن هنا، لكنها بتتخزن تلقائيًا في ذاكرة التخزين المؤقت للمتصفح.
const urlsToCache = [
  '/',
  '/f.html',
  '/manifest.json',
  '/sw.js'
];

// 1. مرحلة التثبيت (Install): تخزين الملفات
self.addEventListener('install', event => {
  console.log('[Service Worker] Install Event: Caching App Shell');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

// 2. مرحلة الجلب (Fetch): اعتراض طلبات الشبكة واستخدام الذاكرة المؤقتة
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          console.log(`[Service Worker] Serving from cache: ${event.request.url}`);
          return response;
        }
        console.log(`[Service Worker] Fetching from network: ${event.request.url}`);
        return fetch(event.request);
      })
      .catch(error => {
        console.error('Fetch failed:', error);
        // يمكنك إرجاع صفحة Offline هنا إذا أردت
      })
  );
});

// 3. مرحلة التفعيل (Activate): تنظيف النسخ القديمة من الـ Cache
self.addEventListener('activate', event => {
  console.log('[Service Worker] Activate Event: Cleaning old caches');
  const cacheWhitelist = [CACHE_NAME];
   
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log(`[Service Worker] Deleting old cache: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

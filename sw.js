const CACHE = 'loyalty-v1.33'; // غيّره مع كل نشر (مع APP_VERSION في index.html)
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
    './app.js', './styles.css', './mascot.png', './cairo-arabic.woff2', './cairo-latin.woff2'];
const TIMEOUT = 4000; // نت ضعيف: بعد 4 ثواني نعرض آخر نسخة محفوظة

self.addEventListener('install', (e) => e.waitUntil(
    caches.open(CACHE)
        // تخزين مسبق للملفات الأساسية: الأوفلاين يشتغل من أول زيارة (لا يفشل التثبيت لو ملف ناقص)
        .then((c) => Promise.allSettled(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })))))
        .then(() => self.skipWaiting())
));

self.addEventListener('activate', (e) => e.waitUntil(
    caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
        .then(() => self.clients.claim())
));

function networkFirst(req) {
    return new Promise((resolve) => {
        let done = false;
        const isNav = req.mode === 'navigate';
        const fromCache = () => caches.match(req, { ignoreSearch: isNav })
            .then((r) => r || (isNav ? caches.match('./index.html') : undefined));
        const timer = setTimeout(() => {
            fromCache().then((r) => { if (r && !done) { done = true; resolve(r); } });
        }, TIMEOUT);
        // no-cache: تجاوز كاش المتصفح (GitHub Pages يرسل max-age=600) عشان التحديث يوصل فورًا
        fetch(req, { cache: 'no-cache' }).then((res) => {
            clearTimeout(timer);
            if (res.status === 200) caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {});
            if (!done) { done = true; resolve(res); }
        }).catch(() => {
            clearTimeout(timer);
            if (done) return;
            fromCache().then((r) => { done = true; resolve(r || Response.error()); });
        });
    });
}

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET' || req.headers.has('range') || new URL(req.url).origin !== location.origin) return;
    e.respondWith(networkFirst(req));
});

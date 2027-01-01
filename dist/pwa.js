(() => {
  // Explicit, same-origin app asset list: never cache login or account endpoints.
  if (!('serviceWorker' in navigator) || !window.isSecureContext || !('caches' in window)) return;
  const CACHE = 'kotoba-offline-20270101-v2';
  const root = new URL('./', document.currentScript.src);
  const paths = [
    './','./index.html','./style.css?v=12','./collections.js?v=3',
    './notebook.js?v=4','./app.js?v=13','./pwa.js','./manifest.webmanifest',
    './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png',
    './mondai/','./mondai/index.html','./mondai/app.js','./mondai/data.js'
  ];
  async function prepare() {
    const registration = await navigator.serviceWorker.register(new URL('sw.js', root));
    const cache = await caches.open(CACHE);
    const urls = paths.map(path => new URL(path, root));
    const existing = await Promise.all(urls.map(url => cache.match(url.href)));
    if (existing.some(response => !response)) {
      const responses = await Promise.all(urls.map(async url => {
        const response = await fetch(url.href, {cache:'reload',credentials:'same-origin'});
        const type = response.headers.get('content-type') || '';
        if (!response.ok || response.redirected || new URL(response.url).origin !== root.origin) throw Error('Không tải được ' + url.pathname);
        if (url.pathname.endsWith('.js') && !/javascript|ecmascript/i.test(type)) throw Error('Invalid JS');
        if (url.pathname.endsWith('.css') && !/text\/css/i.test(type)) throw Error('Invalid CSS');
        if (url.pathname.endsWith('.png') && !/image\/png/i.test(type)) throw Error('Invalid PNG');
        if (type.includes('text/html')) {
          const body = await response.clone().text();
          if (!body.includes('Từ vựng Dojo') && !body.includes('Ôn Kaiwa')) throw Error('Unexpected HTML');
        }
        return response;
      }));
      await Promise.all(responses.map((response,i) => cache.put(urls[i].href,response)));
      for (const key of await caches.keys()) if (key.startsWith('kotoba-offline-') && key !== CACHE) await caches.delete(key);
    }
    return registration;
  }
  window.kotobaOfflineReady = prepare().then(() => true).catch(error => {console.warn('KOTOBA offline chưa khả dụng:', error);return false});
})();

// Increment this version whenever any application-shell file changes.
const CACHE='ritmo-v2-20261217';
const SHELL=['./','./index.html','./style.css','./app.mjs','./model.mjs','./app.webmanifest','./180.png','./192.png','./512.png'];
const root=new URL('./',self.location.href);
const urls=new Set(SHELL.map(path=>new URL(path,root).href));
self.addEventListener('install',event=>{
  // Install a complete, consistent release before any old cache is removed.
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL.map(path=>new Request(path,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  // No skipWaiting: older tabs finish using their original app shell.
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ritmo-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
  if(request.mode==='navigate'){
    event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(new URL('./index.html',root).href)||fetch(request)));
  }else if(urls.has(url.href)){
    event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(request)||fetch(request)));
  }
});

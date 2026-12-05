const CACHE='bcc-202612041901';
// Must list every script index.html loads, or a first load with no network
// comes up with those features missing.
const ASSETS=[
  './',
  './index.html',
  './styles.css',
  './core.js',
  './data.js',
  './calendar.js',
  './tasks.js',
  './features.js',
  './studyplan-data.js',
  './classes-data.js',
  './studyplan.js',
  './pocket-data.js',
  './pocket.js',
  './sync.js',
  './sync-config.js',
  './breaks.js',
  './parked.js',
  './ideas.js',
  './ical-sync.js',
  './class-links.js',
  './tracker.html',
  './everyday.html',
  './manifest.json'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  const isAsset=/\.(html|js|css|json)(\?.*)?$/.test(url.pathname)||url.pathname.endsWith('/');
  if(isAsset){
    e.respondWith(
      fetch(e.request,{cache:'no-store'}).then(resp=>{
        const clone=resp.clone();
        caches.open(CACHE).then(c=>c.put(e.request,clone));
        return resp;
      }).catch(()=>caches.match(e.request))
    );
  } else {
    e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));
  }
});

self.addEventListener('message',e=>{
  if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();
});

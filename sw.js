const version='haze-4'
const assets=['./','index.html','style.css','app.js','app.webmanifest','192.png','512.png','forest.jpg','rain.mp3','thunder.mp3','birds.mp3','cuckoo.mp3','small-birds.mp3','nightingale.mp3']
self.addEventListener('install',event=>event.waitUntil(
  caches.open(version).then(cache=>cache.addAll(assets.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith('haze-') && key!==version) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method==='GET')event.respondWith((async()=>{
    const cache=await caches.open(version)
    return await cache.match(event.request,{ignoreSearch:true}) || fetch(event.request)
  })())
})

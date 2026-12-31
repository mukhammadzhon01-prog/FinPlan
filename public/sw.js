const root=self.registration.scope
const prefix='finplan:'+root+':'
const key=prefix+'local-v1'
const files=['','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png']
async function loadAsset(path){
 const url=new URL(path,root)
 const response=await fetch(url,{cache:'reload',redirect:'error',credentials:'same-origin'})
 if(response.status!==200||response.redirected)throw Error('Unexpected response')
 if(path===''){
 const html=await response.text()
 if(!html.includes('function balanceCard(')||!html.includes('FinPlan'))throw Error('Not FinPlan')
 // A synthetic response has no redirect chain, including for legacy /index.html launches.
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 }
 return response
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await Promise.all(files.map(async path=>cache.put(new URL(path,root).href,await loadAsset(path))))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==key)await caches.delete(old)
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const name=req.url.slice(root.length).split('?')[0]
 const path=name==='index.html'?'':name
 if(!files.includes(path))return
 event.respondWith((async()=>{
 const cache=await caches.open(key)
 const url=new URL(path,root).href
 const hit=await cache.match(url)
 if(hit&&!hit.redirected)return hit
 const fresh=await loadAsset(path)
 await cache.put(url,fresh.clone()).catch(()=>{})
 return fresh
 })())
})

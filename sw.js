self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.mode !== 'navigate' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(req, {cache:'no-store'}).catch(() => new Response(
    `<!doctype html><html lang="vi"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>NearLove · Mất kết nối</title>
    <style>body{background:#fffaf5;color:#302823;font:18px system-ui;margin:15vh auto;padding:24px;max-width:30em}a,h1{color:#9a3412}a{display:inline-block;padding:14px 0}</style>
    <h1>NearLove</h1><p>Không kết nối được với máy chủ. Hãy kiểm tra mạng rồi thử lại.</p>
    <a href="">Thử lại</a></html>`,
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});
self.addEventListener('push',event=>{
 const kind=event.data?.text()
 const call=kind==='call',group=kind==='group'
 event.waitUntil(self.registration.showNotification('NearLove',{
  body:call?'Bạn có cuộc gọi đến':group?'Bạn có tin nhắn nhóm mới':'Bạn có tin nhắn mới',
  tag:call?'nearlove-call':group?'nearlove-group':'nearlove-message',
  icon:'./icon-192.png?v=1225',badge:'./nl-badge.png?v=1225',data:{kind}
 }))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil((async()=>{
  const scope=self.registration.scope
  const tabs=await clients.matchAll({type:'window',includeUncontrolled:true})
  const app=tabs.find(c=>c.url.startsWith(scope)&&['','index.html'].includes(c.url.slice(scope.length).split(/[?#]/)[0]))
  if(app){await app.focus();app.postMessage('nl-messages');return}
  await clients.openWindow(new URL('index.html?alerts=messages',scope).href)
 })())
})

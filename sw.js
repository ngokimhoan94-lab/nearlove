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
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?(cs.find(c=>c.url.startsWith(self.registration.scope))?.focus()||clients.openWindow('./')):clients.openWindow('./')))});

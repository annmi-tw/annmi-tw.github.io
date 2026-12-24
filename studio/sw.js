/* 只負責手機通知，不存任何網頁或客人資料 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(x){}
  e.waitUntil(Promise.all([self.registration.showNotification(m.t||'工作室後台',{body:m.b||'有新的通知',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'n'+(m.id||Date.now()),data:{u:m.u||'./'}}),
    self.clients.matchAll({type:'window'}).then(L=>L.forEach(c=>c.postMessage('new')))]))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data.u,self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window'}).then(L=>{const c=u===self.registration.scope&&L.find(c=>c.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow(u)}))});

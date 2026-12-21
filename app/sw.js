/* يحفظ ملفات الواجهة فقط (الشاشات والشعار) لتفتح فورًا، ويتحقق من النسخة الجديدة في الخلفية.
   لا يحفظ أي طلب إلى النظام ولا أي بيانات طلاب: الطلبات تذهب إلى Google مباشرة. */
var C='dar-app-v40-1',SHELL=['./','./index.html','./logo.jpg','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(C).then(function(c){return c.match(e.request,{ignoreSearch:true}).then(function(hit){var net=fetch(e.request).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(function(){return hit});return hit||net})}))});

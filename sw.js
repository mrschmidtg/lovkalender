/* Gör att sidan öppnas utan nät. Lovdatumen hämtas nya när nätet finns. */
const V='lovkalender-b1863c281ac6',F=['./','motor.js?v=b1863c281ac6','motor1.bin?v=b1863c281ac6','motor2.bin?v=b1863c281ac6','wasm_exec.js?v=b1863c281ac6','inter.woff2','ikon-180.png','manifest.webmanifest','lov.json'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lovkalender-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.ics'))return;
  const sida=e.request.mode==='navigate',nyast=sida||u.pathname.endsWith('/lov.json');
  if(!nyast){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
  const nyckel=sida?'./':'lov.json',natet=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(V)).put(nyckel,r.clone());return r});
  /* långsamt nät: visa det sparade efter tre sekunder */
  e.respondWith(Promise.race([natet.catch(()=>null),new Promise(r=>setTimeout(r,3000))]).then(async r=>r&&r.ok?r:(await caches.match(nyckel))||natet));e.waitUntil(natet.catch(()=>{}));
});

/* Kör Lovkalenders räknemotor i webbläsaren. Inget som skrivs in skickas härifrån. */
window.WEBB=true;
const motor=(async()=>{
  if(!window.DecompressionStream||!window.WebAssembly)throw Error('gammal');
  const [lov,kod]=await Promise.all([fetch('lov.json').then(r=>{if(!r.ok)throw Error('lov');return r.text()}),Promise.all(['motor1.bin','motor2.bin'].map(f=>fetch(f+'?v=b1863c281ac6').then(r=>{if(!r.ok)throw Error('motor');return r.blob()}))).then(d=>new Response(new Blob(d).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]);
  const d=JSON.parse(lov);window.LOVPREN=d.pren||{};
  const go=new Go(),redo=new Promise(r=>window.lovkalenderKlar=r),{instance}=await WebAssembly.instantiate(kod,go.importObject);
  go.run(instance);await redo;
  let sparat=null;try{sparat=localStorage.getItem('lovkalender')}catch{}
  return lovkalenderStart(lov,sparat,s=>{try{localStorage.setItem('lovkalender',s)}catch{alert('Webbläsaren tillåter inte att något sparas. Stäng privat läge och försök igen.')}});
})();
motor.catch(e=>document.addEventListener('DOMContentLoaded',()=>{const p=document.createElement('p');p.style.cssText='position:fixed;inset:0;z-index:99;margin:0;padding:25vh 32px;background:Canvas;font-size:18px;text-align:center';p.textContent=e.message==='gammal'?'Lovkalender behöver en nyare webbläsare. Uppdatera telefonen och försök igen.':'Lovkalender kunde inte laddas. Kontrollera nätet och öppna sidan igen.';document.body.append(p)}));
const natet=window.fetch.bind(window);
window.fetch=async(u,o={})=>{
  if(typeof u!=='string'||!u.startsWith('/api/'))return natet(u,o);
  const fraga=await motor,b=o.body==null?new Uint8Array():typeof o.body==='string'?new TextEncoder().encode(o.body):new Uint8Array(await o.body.arrayBuffer()),s=fraga(o.method||'GET',u,b);
  return new Response(s.data,{status:s.status,headers:{'Content-Type':s.typ,'Content-Disposition':encodeURIComponent(s.namn)}});
};
window.WEBB_LADDA=async u=>{const r=await fetch(u),n=decodeURIComponent(r.headers.get('Content-Disposition')||''),x=n.match(/filename\*=UTF-8''([^;]+)/),y=n.match(/filename="([^"]+)"/),a=document.createElement('a');
  a.href=URL.createObjectURL(await r.blob());a.download=x?decodeURIComponent(x[1]):y?y[1]:'lovkalender';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

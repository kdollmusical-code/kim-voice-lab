/* 金仁馨工作坊 오프라인 사용(v1.7, Kim 요청 2026-12-06). 설정에서 '오프라인에서도 쓰기'를 켠 기기에서만 등록됨(끄면 등록·저장 모두 지움).
   앱 화면(HTML)·teacher.js: 인터넷 먼저(받으면 저장본도 새로), 안 되면 저장본. 6초 넘게 응답이 없고 저장본이 있으면 저장본을 먼저 보여 줌.
   drums.js·piano.js(?v=버전)·글꼴 파일: 저장본 먼저(정상 응답만 저장), 글꼴 CSS: 인터넷 먼저(버전이 바뀌면 주소가 달라져 새로 받음). 로그인·서버(Supabase·jsDelivr)는 건드리지 않음. */
const C='kw-off-v1',CORE=['./','./zh-TW/','./drums.js?v=1','./piano.js?v=1'];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('kw-off-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data!=='cache')return;const port=e.ports&&e.ports[0];
 e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>port&&port.postMessage('cached'),()=>port&&port.postMessage('fail')))});
async function cacheFirst(r){const c=await caches.open(C),h=await c.match(r);if(h)return h;const res=await fetch(r);if(res.ok)c.put(r,res.clone()).catch(()=>{});return res}
/* 글꼴 CSS(no-cors라 응답 내용을 확인할 수 없음): 인터넷 먼저, 안 되면 저장본 */
async function fontCss(r){const c=await caches.open(C);try{const res=await fetch(r);c.put(r,res.clone()).catch(()=>{});return res}catch(e){const h=await c.match(r);if(h)return h;throw e}}
async function netFirst(r){const c=await caches.open(C),f=fetch(r);
 const old=()=>c.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?c.match(new URL(/\/zh-TW\//.test(new URL(r.url).pathname)?'./zh-TW/':'./',self.registration.scope).href):null));
 const save=f.then(res=>{if(res.ok&&res.type==='basic')c.put(r,res.clone()).catch(()=>{});return res});
 try{return await Promise.race([save,new Promise((_,j)=>setTimeout(()=>j(0),6000))])}
 catch(e){const h=await old();if(h)return h;return save}}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='fonts.googleapis.com')return e.respondWith(fontCss(r));
 if(u.hostname==='fonts.gstatic.com')return e.respondWith(cacheFirst(r));
 if(u.origin!==location.origin)return;
 if(/\/(drums|piano)\.js$/.test(u.pathname)&&u.search)return e.respondWith(cacheFirst(r));
 e.respondWith(netFirst(r))});

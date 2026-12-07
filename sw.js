/* 金仁馨工作坊 오프라인 사용(v1.7, Kim 요청 2026-12-06). 설정에서 '오프라인에서도 쓰기'를 켠 기기에서만 등록됨(끄면 등록·저장 모두 지움).
   앱 화면(HTML)·teacher.js: 인터넷 먼저(받으면 저장본도 새로), 안 되면 저장본. 6초 넘게 응답이 없고 저장본이 있으면 저장본을 먼저 보여 줌.
   drums.js·piano.js·music_config.js(?v=버전)·글꼴 파일: 저장본 먼저(정상 응답만 저장), 글꼴 CSS: 인터넷 먼저(버전이 바뀌면 주소가 달라져 새로 받음). 로그인·서버(Supabase·jsDelivr)는 건드리지 않음. */
const C='kw-off-v3',CORE=['./','./zh-TW/','./drums.js?v=1','./piano.js?v=1','./music_config.js?v=1'];/* v3(v1.11): 발성기관 그림이 화면 안 SVG가 되어 예전 그림 파일은 안 받음(옛 저장본에서도 옮기지 않음), 음악 설정 music_config.js 추가 */
self.addEventListener('install',()=>self.skipWaiting());
/* 새 버전으로 넘어갈 때(C 숫자를 올렸을 때): 옛 저장본을 새 저장본으로 옮기고(버전이 바뀐 소리·그림 파일은 빼고), 빠진 CORE만 받은 뒤 옛것을 지움.
   이 sw는 '오프라인에서도 쓰기'를 켠 기기에서만 등록되므로 여기서 받는 것은 켠 기기뿐. 받기 실패는 넘어감(다음에 인터넷 될 때 화면을 열면 채워짐) */
const VER=/\/((drums|piano|music_config)\.js|organ\.jpg)$/;/* organ.jpg는 옛 저장본을 거르려고 남김 */
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(C),core=new Set(CORE.map(x=>new URL(x,self.registration.scope).href));
 for(const k of await caches.keys()){if(!k.startsWith('kw-off-')||k===C)continue;const o=await caches.open(k);
  for(const r of await o.keys()){const u=new URL(r.url);if(u.origin===location.origin&&VER.test(u.pathname)&&!core.has(r.url))continue;if(await c.match(r))continue;const res=await o.match(r);if(res)await c.put(r,res).catch(()=>{})}
  await caches.delete(k)}
 for(const h of core)if(!(await c.match(h)))await c.add(h).catch(()=>{});
 await self.clients.claim()})()));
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
 if(VER.test(u.pathname)&&u.search)return e.respondWith(cacheFirst(r));
 e.respondWith(netFirst(r))});

/* 金仁馨工作坊 선생님 대시보드 (Kim 전용, 한국어)
   index.html의 '선생님' 버튼을 누를 때만 불러온다. 권한은 Supabase RLS(is_teacher)가 서버에서 막으므로,
   이 파일이 공개돼 있어도 학생은 데이터를 볼 수 없다.
   의존: window.KW(분석 화면), window.KWA(로그인·공용 도구) */
(()=>{
if(window.KWT)return;
const KW=window.KW,KA=window.KWA,sb=()=>KA.sb(),esc=KA.esc,fmtD=KA.fmtD,fmtDur=KA.fmtDur;
const $=s=>document.querySelector(s);
const won=n=>'NT$'+(+n||0).toLocaleString();
const T={view:'queue',filter:'pending',sel:null,stu:null,names:{},settings:{},raf:0,stopRec:null};

const st=document.createElement('style');st.id='tch-css';st.textContent=`
#tchPanel .seg{margin-bottom:14px}
.tfig{position:relative;height:190px;margin:8px 0;border-radius:18px;overflow:hidden;background:var(--paper);box-shadow:var(--shadow);cursor:crosshair;touch-action:manipulation}
.tfig.sp{height:150px}
.tfig canvas{position:absolute;inset:0;width:100%;height:100%}
.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:0 0 12px}
.tgrid div{background:var(--card);border-radius:16px;padding:10px 14px;box-shadow:var(--shadow)}
.tgrid span{display:block;font-size:12px;color:var(--mut)}.tgrid b{font-size:20px;white-space:nowrap}
.ttab{width:100%;border-collapse:collapse;font-size:14px}.ttab th,.ttab td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)}.ttab td.n{text-align:right;font-variant-numeric:tabular-nums}
.amb{color:var(--amb);font-weight:700}
`;document.head.appendChild(st);

const P=document.createElement('div');P.className='panel sheet';P.id='tchPanel';P.hidden=true;
P.innerHTML=`<div class="pcard" role="dialog" aria-modal="true" aria-labelledby="tchH"><div class="shd"><h2 id="tchH">선생님 대시보드</h2><button type="button" class="pclose" id="tClose">닫기</button></div>
<div class="seg" role="group" id="tTabs"><button type="button" data-v="queue">녹음 대기열</button><button type="button" data-v="pay">입금 확인</button><button type="button" data-v="stu">학생</button><button type="button" data-v="money">매출·설정</button></div><div id="tView"></div></div>`;
document.body.appendChild(P);
P.addEventListener('click',e=>{if(e.target===P||e.target.closest('#tClose'))P.hidden=true});
new MutationObserver(()=>{if(P.hidden)cleanup()}).observe(P,{attributes:true,attributeFilter:['hidden']});
function cleanup(){if(T.burl){URL.revokeObjectURL(T.burl);T.burl=null}cancelAnimationFrame(T.raf);T.raf=0;if(T.stopRec){T.stopRec();T.stopRec=null}P.querySelectorAll('audio').forEach(a=>a.pause())}
$('#tTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;T.view=b.dataset.v;T.sel=null;T.stu=null;render()};
const msg=(x,err)=>KA.msg(x,err,'tMsg');
const errT=KA.errT;
const loading=v=>{v.innerHTML='<p class="amsg">불러오는 중…</p>'};

async function loadNames(){const{data}=await sb().from('profiles').select('id,name,line_id,role,deletion_requested_at');T.names=Object.fromEntries((data||[]).map(p=>[p.id,p]));
 const{data:s}=await sb().from('settings').select('key,value');T.settings=Object.fromEntries((s||[]).map(r=>[r.key,r.value]))}
const nm=id=>esc(T.names[id]?.name||'(이름 없음)');

function render(){cleanup();$('#tView').onclick=null;P.querySelectorAll('#tTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===T.view));const v=$('#tView');
 if(KA.prof()?.role!=='teacher'){v.innerHTML='<p class="amsg err">선생님 계정으로 로그인해야 볼 수 있어요.</p>';return}
 if(T.sel)return vDetail(v,T.sel);if(T.stu)return vStudent(v,T.stu);
 ({queue:vQueue,pay:vPay,stu:vStudents,money:vMoney})[T.view](v);
 const del=Object.values(T.names).filter(p=>p.deletion_requested_at);if(del.length){const b=document.createElement('p');b.className='warnT';b.textContent=`계정 삭제 요청 ${del.length}건 (${del.map(p=>p.name||'').join(', ')}) — 요청일로부터 30일 안에 처리해 주세요. ‘학생’ 탭에서 방법을 볼 수 있어요.`;v.before(b);T.banner&&T.banner.remove();T.banner=b}else if(T.banner){T.banner.remove();T.banner=null}}

/* ---------- 녹음 대기열 ---------- */
async function vQueue(v){loading(v);
 let q=sb().from('recordings').select('*').order('created_at',{ascending:T.filter==='pending'}).limit(200);if(T.filter!=='all')q=q.eq('status',T.filter);
 const[{data:recs,error},{data:cms}]=await Promise.all([q,sb().from('comments').select('recording_id')]);
 if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 const cnt={};(cms||[]).forEach(c=>cnt[c.recording_id]=(cnt[c.recording_id]||0)+1);
 const F=[['pending','새로 옴'],['done','답변 완료'],['all','전체']];
 v.innerHTML=`<div class="seg" role="group" id="tF">${F.map(([k,l])=>`<button type="button" data-f="${k}" aria-pressed="${T.filter===k}">${l}</button>`).join('')}</div>
 ${recs.length?`<ul class="acList">${recs.map(r=>`<li class="go" tabindex="0" role="button" data-id="${esc(r.id)}"><div class="lrow"><b>${nm(r.user_id)}</b><span class="pill${r.status==='done'?' ok':''}">${r.status==='done'?'답변 완료':'새로 옴'}</span></div>
  <div class="acMeta">${fmtD(r.created_at)} · ${fmtDur(r.duration_s)} · 이용권 ${r.credits_used}회 · 코멘트 ${cnt[r.id]||0}개</div>${r.note?`<p class="pre acMeta">${esc(r.note.slice(0,120))}</p>`:''}</li>`).join('')}</ul>`:'<p class="acMeta">해당하는 녹음이 없어요.</p>'}`;
 $('#tF').onclick=e=>{const b=e.target.closest('button');if(!b)return;T.filter=b.dataset.f;vQueue(v)};
 const go=e=>{const li=e.target.closest('li[data-id]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.back=T.view;T.sel=li.dataset.id;render()};
 const ul=v.querySelector('.acList');if(ul){ul.onclick=go;ul.onkeydown=go}}

/* ---------- 녹음 보기: 재생·음높이·스펙트로그램·시간 지점 코멘트·음성 답장 ---------- */
async function vDetail(v,id){loading(v);
 const[{data:r,error},{data:cms}]=await Promise.all([sb().from('recordings').select('*').eq('id',id).maybeSingle(),sb().from('comments').select('*').eq('recording_id',id)]);
 if(error||!r){v.innerHTML=`<p class="amsg err">녹음을 찾지 못했어요.</p>`;return}
 const urls=await KA.signed('recordings',[r.storage_path]),src=urls[r.storage_path]||'';
 const rurls=await KA.signed('replies',(cms||[]).map(c=>c.audio_path)),list=KA.sortCm(cms||[]);
 const unit=+(T.settings.credit_unit_seconds??180);
 v.innerHTML=`<div class="earBtns lft"><button type="button" id="tBack">← 목록</button><button type="button" id="tDone" class="${r.status==='done'?'':'pri'}">${r.status==='done'?'다시 ‘새로 옴’으로':'답변 완료로 표시'}</button></div>
 <div class="ac"><div class="lrow"><b>${nm(r.user_id)}</b><span class="pill${r.status==='done'?' ok':''}">${r.status==='done'?'답변 완료':'새로 옴'}</span></div>
 <p class="acMeta">${fmtD(r.created_at)} · 신고 길이 ${fmtDur(r.duration_s)} · 이용권 ${r.credits_used}회</p><p class="amsg" id="tDur"></p>
 ${r.note?`<p class="acMeta">학생 메모</p><p class="pre">${esc(r.note)}</p>`:''}
 <audio controls preload="metadata" id="tAud" src="${esc(src)}"></audio>
 <div class="tfig" id="tfP"><canvas id="tcP"></canvas></div><div class="tfig sp" id="tfS"><canvas id="tcS"></canvas></div>
 <p class="acMeta" id="tAnaNote">그래프를 누르면 그 위치로 이동해요. 보라색 세로선 = 코멘트 위치, 진한 선 = 지금 위치.</p>
 <div class="earBtns lft"><button type="button" id="tBig">분석 화면에서 크게 보기</button></div></div>
 <div class="ac"><h3>코멘트 쓰기</h3>
 <label class="chk"><input type="checkbox" id="tAt" checked><span>지금 위치 <b id="tAtT">00:00</b>에 붙이기 (끄면 전체 코멘트)</span></label>
 <label class="fld">글 코멘트<textarea id="tBody" rows="3" maxlength="4000" placeholder="예: 여기서 턱에 힘이 들어가요. 숨을 조금 더 일찍 준비해 볼까요?"></textarea></label>
 <div class="earBtns lft"><button type="button" class="pri" id="tSaveTxt">글 코멘트 저장</button></div>
 <h3 style="margin-top:14px">음성 답장</h3><p class="acMeta">녹음(일시정지·다시 녹음 가능) 또는 음성 파일을 올린 뒤 미리 듣고 보내요. 위 ‘지금 위치에 붙이기’와 글 코멘트도 함께 저장돼요.</p>
 <div id="tRec"></div><div class="earBtns lft"><label class="btn">음성 파일 올리기<input type="file" id="tFile" accept="audio/*,.m4a,.mp3,.wav,.aac"></label></div>
 <div id="tVoice" hidden><audio controls id="tVAud"></audio><div class="earBtns lft" style="margin-top:8px"><button type="button" class="pri" id="tSendV">음성 답장 보내기</button></div></div>
 <p class="amsg" id="tMsg"></p></div>
 <div class="ac"><h3>보낸 코멘트 (${list.length})</h3><div id="tList">${list.length?KA.commentsHTML(list,rurls):'<p class="acMeta">아직 없어요.</p>'}</div></div>`;
 /* 코멘트마다 삭제 버튼 */
 v.querySelectorAll('#tList .cm').forEach((el,i)=>{const b=document.createElement('button');b.type='button';b.className='sm';b.textContent='삭제';b.onclick=()=>delComment(list[i],v,id);el.querySelector('.lrow').appendChild(b)});
 const aud=$('#tAud');
 v.querySelectorAll('#tList .ts').forEach(b=>b.onclick=()=>{aud.currentTime=+b.dataset.t;aud.play().catch(()=>{})});
 $('#tBack').onclick=()=>{T.sel=null;render()};
 $('#tDone').onclick=async()=>{const{error}=await sb().from('recordings').update({status:r.status==='done'?'pending':'done'}).eq('id',r.id);if(error)return msg(errT(error),1);render()};
 $('#tBig').onclick=()=>{P.hidden=true;if(!aud.paused)aud.pause()};
 /* 분석(앞 3분) */
 let anaDur=0,total=+r.duration_s||0;
 const marks=list.filter(c=>c.t_sec!=null).map(c=>+c.t_sec);
 function draw(){const now=aud.currentTime||0,tot=Math.max(total,aud.duration||0,anaDur,.1),C=KW.colors();
  {const cv=$('#tcP');if(!cv)return;KW.drawTrace(cv,anaDur?KW.frames():[],0,tot,{});const{w,h,d,x}=KW.fit(cv),L=34*d,X=t=>L+t/tot*(w-L-6*d);
   x.strokeStyle=C.lav;x.lineWidth=2*d;marks.forEach(t=>{x.beginPath();x.moveTo(X(t),0);x.lineTo(X(t),h);x.stroke()});
   x.strokeStyle=C.ink;x.lineWidth=2*d;x.beginPath();x.moveTo(X(now),0);x.lineTo(X(now),h);x.stroke();cv._X=[L,6*d,tot]}
  {const cv=$('#tcS'),{w,h,d,x}=KW.fit(cv),sp=KW.spectro();x.fillStyle=C.paper;x.fillRect(0,0,w,h);if(sp&&anaDur)x.drawImage(sp,0,0,anaDur/tot*w,h);
   x.strokeStyle=C.lav;x.lineWidth=2*d;marks.forEach(t=>{x.beginPath();x.moveTo(t/tot*w,0);x.lineTo(t/tot*w,h);x.stroke()});
   x.strokeStyle=C.ink;x.beginPath();x.moveTo(now/tot*w,0);x.lineTo(now/tot*w,h);x.stroke();cv._X=[0,0,tot]}
  $('#tAtT').textContent=KW.mmss(now).slice(0,7)}
 const seek=e=>{const cv=e.currentTarget.querySelector('canvas'),r0=cv.getBoundingClientRect(),[L,R,tot]=cv._X||[0,0,1],d=devicePixelRatio||1;
  const px=(e.clientX-r0.left)*d,w=r0.width*d,t=Math.max(0,Math.min(tot,(px-L)/(w-L-R)*tot));if(isFinite(t)){aud.currentTime=t;draw()}};
 $('#tfP').onclick=seek;$('#tfS').onclick=seek;
 let last=0;const loop=()=>{if(P.hidden||!$('#tcP'))return;const n=performance.now();if(!aud.paused&&n-last>80){last=n;draw()}T.raf=requestAnimationFrame(loop)};
 aud.addEventListener('seeked',draw);aud.addEventListener('loadedmetadata',()=>{total=Math.max(total,aud.duration||0);draw()});
 draw();loop();
 if(src){try{const blob=await (await fetch(src)).blob();if(aud.paused&&$('#tAud')===aud){const t0=aud.currentTime;if(T.burl)URL.revokeObjectURL(T.burl);T.burl=URL.createObjectURL(blob);aud.src=T.burl;aud.addEventListener('loadedmetadata',()=>{aud.currentTime=t0},{once:true})}const full=await KW.loadBlob(blob,`${T.names[r.user_id]?.name||''} ${fmtD(r.created_at)}`,'teacher');
   if(full){anaDur=KW.fileDur();total=Math.max(total,full);const need=Math.max(1,Math.ceil(full/unit));
    $('#tDur').innerHTML=need>r.credits_used?`<span class="warnT">실제 길이 ${fmtDur(full)} → 이용권 ${need}회가 맞는데 ${r.credits_used}회만 차감됐어요. 필요하면 학생 화면에서 이용권을 조정하세요.</span>`:`실제 길이 ${fmtDur(full)}`;
    if(full>anaDur+1)$('#tAnaNote').textContent=`음높이·스펙트로그램은 앞 ${Math.round(anaDur/60)}분까지만 그려요(재생과 코멘트는 끝까지 돼요). 그래프를 누르면 그 위치로 이동해요.`;draw()}}catch(e){$('#tDur').textContent='분석용으로 불러오지 못했어요(재생은 위 플레이어로 가능).'}}
 /* 글 코멘트 */
 const tsec=()=>$('#tAt').checked?Math.round((aud.currentTime||0)*10)/10:null;
 $('#tSaveTxt').onclick=async()=>{const body=$('#tBody').value.trim();if(!body)return msg('코멘트 내용을 적어 주세요.',1);$('#tSaveTxt').disabled=true;
  const{error}=await sb().from('comments').insert({recording_id:r.id,t_sec:tsec(),body});$('#tSaveTxt').disabled=false;if(error)return msg(errT(error),1);render()};
 /* 음성 답장 */
 let vb=null,vurl=null;const setV=b=>{vb=b;if(vurl){URL.revokeObjectURL(vurl);vurl=null}$('#tVoice').hidden=!b;if(b){vurl=URL.createObjectURL(b);$('#tVAud').src=vurl}};
 const rec=KA.recorder($('#tRec'),b=>setV(b),10);T.stopRec=()=>{rec.cancel();if(vurl)URL.revokeObjectURL(vurl)};
 $('#tFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>KA.MAXB)return msg('파일이 너무 커요(최대 50MB).',1);if(f.type&&!f.type.startsWith('audio/'))return msg('음성 파일만 올릴 수 있어요.',1);setV(f)};
 $('#tSendV').onclick=async()=>{if(!vb)return;$('#tSendV').disabled=true;msg('올리는 중…');const path=`${r.user_id}/${r.id}/${Date.now()}.${KA.extOf(vb)}`;
  const up=await sb().storage.from('replies').upload(path,vb,{contentType:KA.ctOf(vb),upsert:false});if(up.error){$('#tSendV').disabled=false;return msg(errT(up.error),1)}
  const{error}=await sb().from('comments').insert({recording_id:r.id,t_sec:tsec(),body:$('#tBody').value.trim()||null,audio_path:path});
  if(error){await sb().storage.from('replies').remove([path]);$('#tSendV').disabled=false;return msg(errT(error),1)}render()}}
async function delComment(c,v,id){if(!confirm('이 코멘트를 지울까요?'))return;if(c.audio_path)await sb().storage.from('replies').remove([c.audio_path]);const{error}=await sb().from('comments').delete().eq('id',c.id);if(error)return msg(errT(error),1);render()}

/* ---------- 입금 확인 ---------- */
async function vPay(v){loading(v);
 const[{data:pend,error},{data:hist}]=await Promise.all([sb().from('payment_requests').select('*').eq('status','pending').order('created_at'),sb().from('payment_requests').select('*').neq('status','pending').order('decided_at',{ascending:false}).limit(40)]);
 if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 const row=q=>`<div class="lrow"><b>${nm(q.user_id)}</b><span class="pill${q.status==='confirmed'?' ok':q.status==='rejected'?' no':''}">${q.status==='confirmed'?'확인됨':q.status==='rejected'?'반려':'대기'}</span></div>
  <div class="acMeta">${won(q.amount_twd)} · 이용권 ${q.credits}회 · ${q.method==='bank'?'계좌이체':'LINE Pay'} · 송금자 ${esc(q.payer_name)} · 신청 ${fmtD(q.created_at)}${q.decided_at?' · 처리 '+fmtD(q.decided_at):''}</div>${q.memo?`<p class="pre acMeta">${esc(q.memo)}</p>`:''}`;
 v.innerHTML=`<h3 class="h3">확인 기다리는 입금 (${pend.length})</h3><p class="acMeta">통장·LINE Pay에서 금액과 송금자를 확인한 뒤 누르세요. ‘입금 확인’을 누르면 바로 이용권이 충전돼요.</p>
 ${pend.length?`<ul class="acList">${pend.map(q=>`<li data-id="${esc(q.id)}">${row(q)}<div class="earBtns lft" style="margin:8px 0 0"><button type="button" class="pri" data-ok="1">입금 확인</button><button type="button" data-ok="0">반려</button></div></li>`).join('')}</ul>`:'<p class="acMeta">대기 중인 신청이 없어요.</p>'}
 <p class="amsg" id="tMsg"></p><h3 class="h3">최근 처리 내역</h3>${(hist||[]).length?`<ul class="acList">${hist.map(q=>`<li>${row(q)}</li>`).join('')}</ul>`:'<p class="acMeta">없어요.</p>'}`;
 v.onclick=async e=>{const b=e.target.closest('[data-ok]');if(!b)return;const li=b.closest('li'),q=pend.find(x=>x.id===li.dataset.id),ok=b.dataset.ok==='1';
  if(!confirm(ok?`${T.names[q.user_id]?.name||''} · ${won(q.amount_twd)} 입금을 확인하고 이용권 ${q.credits}회를 넣을까요?`:`이 입금 신청을 반려할까요?`))return;
  b.disabled=true;const{error}=await sb().rpc('decide_payment',{p_request:q.id,p_confirm:ok});if(error){b.disabled=false;return msg(errT(error),1)}v.onclick=null;vPay(v)}}

/* ---------- 학생 ---------- */
async function vStudents(v){loading(v);const{data,error}=await sb().rpc('student_overview');if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 v.innerHTML=data.length?`<ul class="acList">${data.map(s=>`<li class="go" tabindex="0" role="button" data-id="${esc(s.id)}"><div class="lrow"><b>${esc(s.name||'(이름 없음)')}</b>${s.deletion_requested_at?'<span class="pill no">삭제 요청</span>':''}${!s.privacy_consent_at?'<span class="pill no">동의 전</span>':''}${s.pending_recordings?`<span class="pill new">새 녹음 ${s.pending_recordings}</span>`:''}<span class="pill">이용권 ${s.balance}회</span></div>
  <div class="acMeta">${s.line_id?'LINE '+esc(s.line_id)+' · ':''}가입 ${fmtD(s.created_at)} · 마지막 연습 ${s.last_practice?fmtD(s.last_practice):'없음'}${s.guardian_consent?' · 미성년(보호자 동의)':''}</div></li>`).join('')}</ul>`:'<p class="acMeta">아직 가입한 학생이 없어요.</p>';
 const ul=v.querySelector('.acList');if(ul){const go=e=>{const li=e.target.closest('li[data-id]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.stu=li.dataset.id;render()};ul.onclick=go;ul.onkeydown=go}}
async function vStudent(v,id){loading(v);
 const[{data:ov},{data:prac},{data:recs},{data:bal}]=await Promise.all([sb().rpc('student_overview'),sb().from('practice_sessions').select('id,started_at,duration_s,stats').eq('user_id',id).order('started_at',{ascending:false}).limit(200),sb().from('recordings').select('*').eq('user_id',id).order('created_at',{ascending:false}).limit(100),sb().rpc('credit_balance',{p_user:id})]);
 const s=(ov||[]).find(x=>x.id===id)||{};
 v.innerHTML=`<div class="earBtns lft"><button type="button" id="tBack">← 학생 목록</button></div>
 <div class="ac"><h3>${esc(s.name||'(이름 없음)')}</h3><p class="acMeta">${s.line_id?'LINE '+esc(s.line_id)+' · ':''}가입 ${s.created_at?fmtD(s.created_at):'–'} · 동의 ${s.privacy_consent_at?fmtD(s.privacy_consent_at):'아직'}${s.guardian_consent?' · 미성년(보호자 동의)':''}</p>
 ${s.deletion_requested_at?`<p class="warnT">계정 삭제 요청 (${fmtD(s.deletion_requested_at)}) · 30일 안에 처리: Supabase 대시보드 → Authentication → Users에서 이 학생을 삭제하면 연습·녹음·코멘트 기록이 지워지고, 입금 기록(금액·송금자 이름)은 세무용으로 계정 연결 없이 남아요. 녹음 파일은 먼저 Storage의 recordings·replies 버킷에서 ${esc(id)} 폴더를 지우세요.</p>`:''}</div>
 <div class="ac"><h3>이용권</h3><p class="big2">${bal??0}회</p><div class="earBtns lft"><input type="number" id="tAdj" step="1" value="1" aria-label="더하거나 뺄 횟수" style="max-width:120px"><input type="text" id="tAdjMemo" maxlength="200" placeholder="사유 (예: 레슨 보너스, 길이 차이 조정)"></div>
 <div class="earBtns lft" style="margin-top:8px"><button type="button" class="pri" id="tAdjGo">이용권 조정</button></div><p class="acMeta">양수는 더하기, 음수는 빼기. 입금 확인은 ‘입금 확인’ 탭에서 하세요(매출에 잡혀요).</p><p class="amsg" id="tMsg"></p></div>
 <h3 class="h3">보낸 녹음</h3>${(recs||[]).length?`<ul class="acList" id="tRecs">${recs.map(r=>`<li class="go" tabindex="0" role="button" data-id="${esc(r.id)}"><div class="lrow"><b>${fmtD(r.created_at)}</b><span class="pill${r.status==='done'?' ok':''}">${r.status==='done'?'답변 완료':'새로 옴'}</span></div><div class="acMeta">${fmtDur(r.duration_s)}${r.note?' · '+esc(r.note.slice(0,60)):''}</div></li>`).join('')}</ul>`:'<p class="acMeta">없어요.</p>'}
 <h3 class="h3">연습 기록</h3><div id="tPrac"></div>`;
 KA.practiceView($('#tPrac'),prac||[]);
 $('#tBack').onclick=()=>{T.stu=null;render()};
 $('#tAdjGo').onclick=async()=>{const d=Math.trunc(+$('#tAdj').value);if(!d)return msg('0이 아닌 숫자를 넣어 주세요.',1);if(!confirm(`이용권을 ${d>0?'+':''}${d}회 조정할까요?`))return;
  const{error}=await sb().from('credit_tx').insert({user_id:id,delta:d,reason:'adjust',memo:$('#tAdjMemo').value.trim()||null});if(error)return msg(errT(error),1);render()};
 const ul=$('#tRecs');if(ul){const go=e=>{const li=e.target.closest('li[data-id]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.sel=li.dataset.id;render()};ul.onclick=go;ul.onkeydown=go}}

/* ---------- 매출·설정 ---------- */
async function vMoney(v){loading(v);const[{data:rev,error}]=await Promise.all([sb().rpc('monthly_revenue'),loadNames()]);
 if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 const S=T.settings,alert=+(S.business_tax_alert_twd??50000),ym=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit'}).format(new Date()).slice(0,7);
 const cur=(rev||[]).find(x=>x.month===ym),now=+(cur?.revenue_twd||0),ratio=alert?now/alert:0;
 v.innerHTML=`<div class="tgrid"><div><span>이번 달(${ym}) 확인된 입금</span><b>${won(now)}</b></div><div><span>영업세 기준(용역) 알림선</span><b>${won(alert)}</b></div><div><span>이번 달 건수</span><b>${cur?.requests||0}건</b></div></div>
 ${ratio>=1?`<p class="warnT">이번 달 입금이 알림선에 도달했어요. 稅籍登記·영업세 신고 대상인지 국세국이나 회계사에게 확인하세요.</p>`:ratio>=.8?`<p class="amb">이번 달 입금이 알림선의 ${Math.round(ratio*100)}%예요. 기준에 가까워지고 있어요.</p>`:''}
 <p class="acMeta">‘입금 확인’을 누른 날짜(대만 시간) 기준 합계예요. 세무 자문이 아니니 신고 여부는 국세국·회계사에게 확인하세요.</p>
 <div class="ac"><h3>월별 매출</h3>${(rev||[]).length?`<table class="ttab"><thead><tr><th>월</th><th>건수</th><th style="text-align:right">합계</th></tr></thead><tbody>${rev.map(x=>`<tr><td>${esc(x.month)}</td><td>${x.requests}</td><td class="n">${won(x.revenue_twd)}</td></tr>`).join('')}</tbody></table>`:'<p class="acMeta">아직 확인된 입금이 없어요.</p>'}</div>
 <div class="ac"><h3>가격·입금 안내 설정</h3>
 <label class="fld">이용권 1회 가격 (NT$)<input type="number" id="sP" min="1" step="10" value="${+(S.price_per_credit_twd??200)}"></label>
 <label class="fld">이용권 1회 = 녹음 몇 분까지<select id="sU">${[60,120,180,240,300,600].map(x=>`<option value="${x}"${+(S.credit_unit_seconds??180)===x?' selected':''}>${x/60}분</option>`).join('')}</select></label>
 <label class="fld">영업세 알림선 (NT$/월)<input type="number" id="sA" min="0" step="1000" value="${alert}"></label>
 <label class="fld">학생에게 보이는 입금 안내 (LINE Pay ID, 은행·계좌번호 등)<textarea id="sI" rows="5" maxlength="2000" placeholder="예) LINE Pay: (ID)\n계좌이체: (은행명·지점) (계좌번호) (예금주)\n입금 후 ‘입금했어요’를 눌러 주세요.">${esc(S.payment_instructions||'')}</textarea></label>
 <p class="acMeta">이 안내는 로그인한 모든 학생에게 보여요.</p>
 <div class="earBtns lft"><button type="button" class="pri" id="sSave">설정 저장</button></div><p class="amsg" id="tMsg"></p></div>`;
 $('#sSave').onclick=async()=>{const p=Math.round(+$('#sP').value),a=Math.round(+$('#sA').value);if(!(p>0))return msg('가격을 확인해 주세요.',1);
  const ups=[['price_per_credit_twd',p],['credit_unit_seconds',+$('#sU').value],['business_tax_alert_twd',a>0?a:50000],['payment_instructions',$('#sI').value.trim()]];
  for(const[k,val]of ups){const{error}=await sb().from('settings').update({value:val}).eq('key',k);if(error)return msg(errT(error),1)}await loadNames();msg('저장했어요.',2)}}

window.KWT={open:async()=>{P.hidden=false;$('#tView').innerHTML='<p class="amsg">불러오는 중…</p>';$('#tClose').focus();await loadNames();render()}};
})();

/* 金仁馨工作坊 선생님 대시보드 (Kim 전용, 한국어)
   index.html의 '선생님' 버튼을 누를 때만 불러온다. 권한은 Supabase RLS(is_teacher)가 서버에서 막으므로,
   이 파일이 공개돼 있어도 학생은 데이터를 볼 수 없다.
   의존: window.KW(분석 화면), window.KWA(로그인·공용 도구) */
(()=>{
if(window.KWT)return;
const KW=window.KW,KA=window.KWA,sb=()=>KA.sb(),esc=KA.esc,fmtD=KA.fmtD,fmtDur=KA.fmtDur;
const $=s=>document.querySelector(s);
const won=n=>'NT$'+(+n||0).toLocaleString();
const LOCN={'zh-TW':'번체판',en:'영어판',ja:'일본어판',ko:'한국어판'};/* v1.33 학생이 가입한 언어판 */
/* 결제·녹음 코멘트가 꺼져 있으면(index.html PAYMENTS=false, Kim 요청 2026-12-05) 녹음 대기열·입금 확인 탭과 매출·가격·이용권 부분을 숨김(data-pay). 코드는 그대로 */
const PAY=!!window.KW_PAYMENTS;const PTS=!!window.KW_POINTS;/* v1.30 포인트 */
const T={mat:null,les:null,lesStu:null,lesBack:'les',ntc:null,stuList:null,view:PAY?'queue':'stu',filter:'pending',sel:null,stu:null,names:{},settings:{},raf:0,stopRec:null};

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
.stuPick{max-height:240px;overflow:auto;background:var(--soft);border-radius:14px;padding:4px 12px;margin:-6px 0 14px}
.nprev{border-left:4px solid var(--acc);padding:4px 0 4px 12px}
.nopay [data-pay]{display:none!important}
.enHeat{border-collapse:separate;border-spacing:3px;font-size:12px;width:100%;table-layout:fixed}.enHeat th{color:var(--mut);font-weight:400;text-align:center}.enHeat th.h{text-align:right;width:44px;padding-right:4px}
.enHeat td{padding:0}.enHeat button{width:100%;min-height:44px;padding:0;border:0;border-radius:6px;box-shadow:none;justify-content:center;color:var(--ink);font-size:12px;font-variant-numeric:tabular-nums;background:var(--soft)}
.enHeat button[aria-pressed=true]{outline:3px solid var(--ink);outline-offset:-1px}.enHeat button.tk{box-shadow:inset 0 -3px 0 var(--teal)}
.enDays{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:0 0 10px;text-align:center;font-size:12px}.enDays div{background:var(--card);border-radius:10px;padding:6px 2px;box-shadow:var(--shadow)}.enDays b{display:block;font-size:15px}.enDays .full b{color:var(--red)}
.enKv{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:14px;margin:0}.enKv dt{color:var(--mut)}.enKv dd{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.tAvt{width:40px;height:40px;border-radius:50%;object-fit:cover;background:var(--soft);flex:none;display:inline-block;vertical-align:middle}.tAvt.big{width:96px;height:96px}.lrow .tAvt{margin-right:2px}.tHead{display:flex;align-items:center;gap:14px}.tHead h3{margin:0}
`;document.head.appendChild(st);

const P=document.createElement('div');P.className='panel sheet';P.id='tchPanel';P.hidden=true;
P.innerHTML=`<div class="pcard" role="dialog" aria-modal="true" aria-labelledby="tchH"><div class="shd"><h2 id="tchH">선생님 대시보드</h2><button type="button" class="pclose" id="tClose">닫기</button></div>
<div class="seg" role="group" id="tTabs"><button type="button" data-v="queue" data-pay>녹음 대기열</button><button type="button" data-v="pay" data-pay>입금 확인</button><button type="button" data-v="stu">학생</button><button type="button" data-v="les">레슨 기록</button><button type="button" data-v="lib">자료실</button><button type="button" data-v="ntc">공지</button><button type="button" data-v="en">수강신청</button><button type="button" data-v="money">${PAY?'매출·설정':'설정'}</button></div><div id="tView"></div></div>`;
P.classList.toggle('nopay',!PAY);document.body.appendChild(P);
P.addEventListener('click',e=>{if(e.target===P||e.target.closest('#tClose'))P.hidden=true});
new MutationObserver(()=>{if(P.hidden)cleanup()}).observe(P,{attributes:true,attributeFilter:['hidden']});
function cleanup(){if(T.burl){URL.revokeObjectURL(T.burl);T.burl=null}cancelAnimationFrame(T.raf);T.raf=0;if(T.stopRec){T.stopRec();T.stopRec=null}P.querySelectorAll('audio').forEach(a=>a.pause())}
$('#tTabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;T.view=b.dataset.v;T.sel=null;T.stu=null;T.ntc=null;T.les=null;T.mat=null;T.enSel=null;T.enEdit=null;render()};
const msg=(x,err)=>KA.msg(x,err,'tMsg');
const errT=KA.errT;
const loading=v=>{v.innerHTML='<p class="amsg">불러오는 중…</p>'};

async function loadNames(){const{data}=await sb().from('profiles').select('id,name,line_id,role,locale,deletion_requested_at');T.names=Object.fromEntries((data||[]).map(p=>[p.id,p]));
 const{data:s}=await sb().from('settings').select('key,value');T.settings=Object.fromEntries((s||[]).map(r=>[r.key,r.value]))}
const nm=id=>esc(T.names[id]?.name||'(이름 없음)');

function render(){cleanup();$('#tView').onclick=null;P.querySelectorAll('#tTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===T.view));const v=$('#tView');
 if(KA.prof()?.role!=='teacher'){v.innerHTML='<p class="amsg err">선생님 계정으로 로그인해야 볼 수 있어요.</p>';return}
 if(T.sel)return vDetail(v,T.sel);if(T.les)return vLesEdit(v,T.les);if(T.stu)return vStudent(v,T.stu);
 ({queue:vQueue,pay:vPay,stu:vStudents,les:vLes,lib:vLib,ntc:vNtc,money:vMoney,en:vEnroll})[T.view](v);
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
/* 학생 얼굴 사진(avatars 버킷, 서명 주소 1시간) — 사진 없으면 빈 동그라미 */
const avt=(u,big)=>u?`<img class="tAvt${big?' big':''}" src="${esc(u)}" alt="">`:`<span class="tAvt${big?' big':''}" aria-hidden="true"></span>`;
const lesPill=v=>v===true?'<span class="pill ok">1:1 레슨</span>':v==null?'<span class="pill">레슨 여부 모름</span>':'';
async function vStudents(v){loading(v);const{data,error}=await sb().rpc('student_overview');if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 const U=await KA.signed('avatars',data.map(s=>s.avatar_path)).catch(()=>({}));
 v.innerHTML=data.length?`<ul class="acList">${data.map(s=>`<li class="go" tabindex="0" role="button" data-id="${esc(s.id)}"><div class="lrow">${avt(U[s.avatar_path])}<b>${esc(s.name||'(이름 없음)')}</b>${lesPill(s.lesson_student)}${s.deletion_requested_at?'<span class="pill no">삭제 요청</span>':''}${!s.privacy_consent_at?'<span class="pill no">동의 전</span>':''}${s.pending_recordings?`<span class="pill new" data-pay>새 녹음 ${s.pending_recordings}</span>`:''}<span class="pill" data-pay>이용권 ${s.balance}회</span></div>
  <div class="acMeta">${s.line_id?'LINE '+esc(s.line_id)+' · ':''}가입 ${fmtD(s.created_at)} · 마지막 연습 ${s.last_practice?fmtD(s.last_practice):'없음'}${s.guardian_consent?' · 미성년(보호자 동의)':''}</div></li>`).join('')}</ul>`:'<p class="acMeta">아직 가입한 학생이 없어요.</p>';
 const ul=v.querySelector('.acList');if(ul){const go=e=>{const li=e.target.closest('li[data-id]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.stu=li.dataset.id;render()};ul.onclick=go;ul.onkeydown=go}}
/* 학생 수업 노트(v1.7): 학생이 쓰고 선생님은 읽기만 */
/* 가입 정보(v1.8): 배우려는 목적·연령대·생물학적 성별 — 광고·제휴용으로는 member_stats()의 이름 없는 통계만 */
const PURK={musical:'뮤지컬 배우',singer:'가수',teacher:'음악 선생님',instrument:'악기 연주자',hobby:'취미',exam:'입시·오디션',health:'목 건강·말하기',other:'그 밖의 목적'};
const AGEK={u13:'13세 미만','13_17':'13~17세','18_24':'18~24세','25_34':'25~34세','35_44':'35~44세','45_54':'45~54세','55p':'55세 이상'};
const SEXK={f:'여성(生理女)',m:'남성(生理男)',na:'답하지 않음'};
const infoLine=f=>f&&(f.purposes?.length||f.age_band||f.sex)?`<p class="acMeta">목적 ${(f.purposes||[]).map(k=>esc(PURK[k]||k)).join(', ')||'–'} · 연령대 ${esc(AGEK[f.age_band]||'–')} · 성별 ${esc(SEXK[f.sex]||'–')}</p>`:'<p class="acMeta">목적·연령대·성별: 아직 안 적음(새 동의서 전)</p>';
const JNL=[['songs','배운 곡'],['vocal','발성'],['learned','그 밖에 배운 것'],['good','잘된 점'],['improve','더 발전할 수 있는 점']];
async function vStudent(v,id){loading(v);
 const[{data:ov},{data:prac},{data:recs},{data:bal},{data:lvR},{data:lesR},{data:jnl},{data:pf}]=await Promise.all([sb().rpc('student_overview'),sb().from('practice_sessions').select('id,started_at,duration_s,stats').eq('user_id',id).order('started_at',{ascending:false}).limit(200),sb().from('recordings').select('*').eq('user_id',id).order('created_at',{ascending:false}).limit(100),sb().rpc('credit_balance',{p_user:id}),sb().from('student_levels').select('level').eq('user_id',id).maybeSingle().then(r=>({data:r.data})),lesWithCounts(sb().from('lessons').select('id,student_id,lesson_date,no,goal,shared').eq('student_id',id).order('lesson_date',{ascending:false}).order('created_at',{ascending:false}).limit(100)).then(r=>({data:r.data||[]})),sb().from('student_journals').select('*').eq('user_id',id).order('lesson_date',{ascending:false}).order('created_at',{ascending:false}).limit(30),sb().from('profiles').select('purposes,age_band,sex').eq('id',id).maybeSingle()]);
 const s=(ov||[]).find(x=>x.id===id)||{},U=await KA.signed('avatars',[s.avatar_path]).catch(()=>({}));
 v.innerHTML=`<div class="earBtns lft"><button type="button" id="tBack">← 학생 목록</button></div>
 <div class="ac"><div class="tHead">${avt(U[s.avatar_path],1)}<h3>${esc(s.name||'(이름 없음)')}</h3></div><p class="acMeta">${s.line_id?'LINE '+esc(s.line_id)+' · ':''}가입 ${s.created_at?fmtD(s.created_at):'–'} · 동의 ${s.privacy_consent_at?fmtD(s.privacy_consent_at):'아직'}${s.guardian_consent?' · 미성년(보호자 동의)':''}</p>${infoLine(pf)}
 ${s.deletion_requested_at?`<p class="warnT">계정 삭제 요청 (${fmtD(s.deletion_requested_at)}) · 30일 안에 처리: Supabase 대시보드 → Authentication → Users에서 이 학생을 삭제하면 연습·녹음·코멘트 기록이 지워지고, 입금 기록(금액·송금자 이름)은 세무용으로 계정 연결 없이 남아요. 녹음·사진 파일은 먼저 Storage의 recordings·replies·avatars·board(노래 게시판) 버킷에서 ${esc(id)} 폴더를 지우세요.</p>`:''}
 <div class="earBtns lft" style="margin-top:8px"><select id="tLesSt" aria-label="1:1 레슨 여부"><option value="1"${s.lesson_student===true?' selected':''}>1:1 레슨생</option><option value="0"${s.lesson_student===false?' selected':''}>레슨생 아님</option><option value=""${s.lesson_student==null?' selected':''}>모름(학생이 안 고름)</option></select><button type="button" id="tLesStGo">레슨 여부 저장</button></div><p class="acMeta">학생이 가입할 때 고른 값이에요. 틀렸으면 여기서 바꿔요.</p><p class="amsg" id="lsMsg"></p><div class="earBtns lft" style="margin-top:8px"><select id="tRet" aria-label="수강신청 기존생 여부" disabled><option value="1">기존생(재수강 할인 가능)</option><option value="0">기존생 아님</option><option value="" selected>모름(앱이 판단)</option></select><button type="button" id="tRetGo" disabled>기존생 저장</button></div><p class="acMeta">수강신청 재수강 할인(한 사람 한 번)용. ‘모름’이면 앱이 레슨 기록·지난 기수 확정으로 판단해요. 앱에 레슨 기록이 없는 오래된 학생은 여기서 ‘기존생’으로 해 두면 신청 화면에 할인이 바로 보여요.</p><p class="amsg" id="rtMsg"></p></div>
 ${PTS?`<div class="ac" id="tPts"><h3>포인트</h3><p class="big2" id="tPtBal">…</p><div class="earBtns lft"><input type="number" id="tPtAdj" step="10" value="50" aria-label="더하거나 뺄 포인트" style="max-width:120px"><button type="button" class="pri" id="tPtGo">포인트 조정</button></div><p class="acMeta">양수는 더하기(받은 날부터 1년), 음수는 빼기. 학생은 포인트를 프로 기간으로 바꿔 써요.</p><p class="amsg" id="tPtMsg"></p><ul class="acList" id="tPtHist"></ul></div>`:''}
 <div class="ac" data-pay><h3>이용권</h3><p class="big2">${bal??0}회</p><div class="earBtns lft"><input type="number" id="tAdj" step="1" value="1" aria-label="더하거나 뺄 횟수" style="max-width:120px"><input type="text" id="tAdjMemo" maxlength="200" placeholder="사유 (예: 레슨 보너스, 길이 차이 조정)"></div>
 <div class="earBtns lft" style="margin-top:8px"><button type="button" class="pri" id="tAdjGo">이용권 조정</button></div><p class="acMeta">양수는 더하기, 음수는 빼기. 입금 확인은 ‘입금 확인’ 탭에서 하세요(매출에 잡혀요).</p><p class="amsg" id="tMsg"></p></div>
 <div class="ac"><h3>레벨</h3><div class="earBtns lft"><select id="tLv" aria-label="레벨">${[...Array(10)].map((_,i)=>`<option value="${i+1}"${i+1===(lvR?.level||1)?' selected':''}>Lv.${i+1} ${esc(lvNm(i+1))}</option>`).join('')}</select><button type="button" class="pri" id="tLvGo">레벨 저장</button></div>
 <p class="acMeta">${lvR?'':'아직 정하지 않았어요 — 레벨을 저장하거나 레슨 점수를 매기면 학생 화면에 레벨 카드가 보여요. '}올릴 때는 보통 레슨 기록의 ‘올리기’ 버튼(조건 확인)을 쓰고, 처음 정할 때·내릴 때 여기서 바꿔요.</p><p class="amsg" id="lvMsg"></p></div>
 <h3 class="h3">레슨 기록</h3><div class="earBtns lft"><button type="button" class="pri" id="tLesNew">이 학생 레슨 기록 쓰기</button></div>${lesR.length?`<ul class="acList" id="tLes">${lesR.map(l=>lesItem(l,false)).join('')}</ul>`:'<p class="acMeta">아직 없어요.</p>'}
 <h3 class="h3">학생이 쓴 수업 노트</h3>${(jnl||[]).length?`<ul class="acList">${jnl.map(j=>`<li class="ac"><div class="lrow"><b>${esc(j.lesson_date)}</b>${j.updated_at&&j.updated_at.slice(0,16)!==j.created_at.slice(0,16)?'<span class="pill">고침</span>':''}</div>${JNL.filter(([k])=>j[k]).map(([k,h])=>`<h4>${h}</h4><p class="pre">${esc(j[k])}</p>`).join('')}</li>`).join('')}</ul>`:'<p class="acMeta">아직 없어요. 학생이 계정의 ‘수업 노트’에서 써요.</p>'}
 <div data-pay><h3 class="h3">보낸 녹음</h3>${(recs||[]).length?`<ul class="acList" id="tRecs">${recs.map(r=>`<li class="go" tabindex="0" role="button" data-id="${esc(r.id)}"><div class="lrow"><b>${fmtD(r.created_at)}</b><span class="pill${r.status==='done'?' ok':''}">${r.status==='done'?'답변 완료':'새로 옴'}</span></div><div class="acMeta">${fmtDur(r.duration_s)}${r.note?' · '+esc(r.note.slice(0,60)):''}</div></li>`).join('')}</ul>`:'<p class="acMeta">없어요.</p>'}</div>
 <h3 class="h3">연습 기록</h3><div id="tPrac"></div>`;
 KA.practiceView($('#tPrac'),prac||[]);
 $('#tBack').onclick=()=>{T.stu=null;render()};
 sb().from('profiles').select('returning_student').eq('id',id).maybeSingle().then(({data})=>{const r=$('#tRet');if(!r)return;r.value=data?.returning_student===true?'1':data?.returning_student===false?'0':'';r.disabled=false;$('#tRetGo').disabled=false});
 $('#tRetGo').onclick=async()=>{const v=$('#tRet').value;$('#tRetGo').disabled=true;const{error}=await sb().rpc('enroll_set_returning',{p_user:id,p_val:v===''?null:v==='1'});$('#tRetGo').disabled=false;if(error)return KA.msg(errT(error),1,'rtMsg');KA.msg(v==='0'?'저장했어요. 배정 전 재수강 할인 신청이 있었다면 신규생 통합으로 바뀌었어요(학생에게 LINE으로 알려 주세요).':'저장했어요.',2,'rtMsg')};
 $('#tLesStGo').onclick=async()=>{const v=$('#tLesSt').value,val=v===''?null:v==='1';$('#tLesStGo').disabled=true;const{error}=await sb().rpc('set_lesson_student',{p_user:id,p_val:val});$('#tLesStGo').disabled=false;if(error)return KA.msg(errT(error),1,'lsMsg');KA.msg('저장했어요.',2,'lsMsg')};
 $('#tLvGo').onclick=async()=>{const n=+$('#tLv').value;if(!confirm(`Lv.${n}(${lvNm(n)})${ro(n)} 저장할까요? 학생 화면에 바로 보여요.`))return;$('#tLvGo').disabled=true;try{await setLevel(id,n);KA.msg('저장했어요.',2,'lvMsg')}catch(e){KA.msg(errT(e),1,'lvMsg')}$('#tLvGo').disabled=false};
 $('#tLesNew').onclick=()=>{T.les='new';T.lesStu=id;T.lesBack='stu';render()};bindLes($('#tLes'),'stu');
 if(PTS){const PR={signup:'오픈 기간 가입',invite:'친구 초대',invited:'초대받아 가입',daily:'출석',streak7:'7일 연속 출석',streak30:'30일 연속 출석',course:'6회 과정 수강',single:'한 번 레슨 수강',adjust:'선생님 조정',pro:'프로 기간 받기'};
  const ptShow=async()=>{const{data,error}=await sb().rpc('points_hist',{p_user:id});if(!$('#tPtBal'))return;if(error||!data){$('#tPtBal').textContent='–';return}$('#tPtBal').textContent=data.balance+'P';
   $('#tPtHist').innerHTML=(data.hist||[]).slice(0,20).map(h=>`<li><div class="lrow"><b>${esc(PR[h.reason]||h.reason)}</b><span class="pill${h.delta>0?' ok':''}">${h.delta>0?'+':'−'}${Math.abs(h.delta)}P</span></div><div class="acMeta">${fmtD(h.at)}</div></li>`).join('')};ptShow();
  $('#tPtGo').onclick=async()=>{const d=Math.trunc(+$('#tPtAdj').value);if(!d)return KA.msg('0이 아닌 숫자를 넣어 주세요.',1,'tPtMsg');if(!confirm(`포인트를 ${d>0?'+':''}${d}P 조정할까요?`))return;
   const{error}=await sb().rpc('points_adjust',{p_user:id,p_delta:d,p_memo:null});if(error)return KA.msg(errT(error),1,'tPtMsg');KA.msg('조정했어요.',2,'tPtMsg');ptShow()}}
 $('#tAdjGo').onclick=async()=>{const d=Math.trunc(+$('#tAdj').value);if(!d)return msg('0이 아닌 숫자를 넣어 주세요.',1);if(!confirm(`이용권을 ${d>0?'+':''}${d}회 조정할까요?`))return;
  const{error}=await sb().from('credit_tx').insert({user_id:id,delta:d,reason:'adjust',memo:$('#tAdjMemo').value.trim()||null});if(error)return msg(errT(error),1);render()};
 const ul=$('#tRecs');if(ul){const go=e=>{const li=e.target.closest('li[data-id]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.sel=li.dataset.id;render()};ul.onclick=go;ul.onkeydown=go}}

/* ---------- 자료실 ---------- */
const CATK={vocal:'발성 연습',sight:'시창',song:'곡',etc:'기타'};
const MT=/^(application\/pdf|image\/(png|jpeg|webp)|audio\/.+)$/;
const fsz=b=>b>=1048576?(b/1048576).toFixed(1)+'MB':Math.max(1,Math.round(b/1024))+'KB';
const ftp=m=>/pdf/.test(m)?'PDF':/^image/.test(m)?'이미지':/^audio/.test(m)?'음원':'파일';
const scopeK=(m,n)=>m.audience==='all'?'전체 학생':m.audience==='level'?`Lv.${m.level_min}~${m.level_max}`:`고른 학생 ${n||0}명`;
function audHTML(m,tg,stus){const lv=k=>[...Array(10)].map((_,i)=>`<option${m[k]===i+1?' selected':''}>${i+1}</option>`).join('');
 return`<label class="fld">공개 범위<select id="mA"><option value="some"${m.audience==='some'?' selected':''}>특정 학생</option><option value="level"${m.audience==='level'?' selected':''}>레벨 범위</option><option value="all"${m.audience==='all'?' selected':''}>전체 학생</option></select></label>
 <div class="earBtns lft" id="mLv"${m.audience==='level'?'':' hidden'}><label class="fld">Lv. 부터<select id="mL1">${lv('level_min')}</select></label><label class="fld">Lv. 까지<select id="mL2">${lv('level_max')}</select></label></div>
 <div class="stuPick" id="mS"${m.audience==='some'?'':' hidden'}>${stus.length?stus.map(x=>`<label class="chk"><input type="checkbox" value="${esc(x.id)}"${tg.includes(x.id)?' checked':''}><span>${esc(x.name||'(이름 없음)')}</span></label>`).join(''):'<p class="acMeta">동의를 마친 학생이 아직 없어요.</p>'}</div>
 <p class="warnT acMeta" id="mCopy"${m.audience==='some'?' hidden':''}>시판 악보·편곡은 저작권 때문에 ‘전체 학생’이나 넓은 레벨 범위로 올리지 말고, 수업하는 학생에게만 공개해 주세요.</p>`}
/* 공개 범위가 넓어지면(특정 학생→레벨·전체, 레벨→전체, 레벨 범위 확대) 저작권 확인 */
const widens=(o,a)=>a.audience==='all'?o.audience!=='all':a.audience==='level'?(o.audience==='some'||(o.audience==='level'&&(a.level_min<o.level_min||a.level_max>o.level_max))):false;
const pubAsk=a=>confirm(`${a.audience==='all'?'전체 학생':`Lv.${a.level_min}~${a.level_max} 학생`}에게 공개할까요? 시판 악보·편곡이면 ‘특정 학생’으로 바꿔 주세요.`);
function bindAud(v){const a=$('#mA');a.onchange=()=>{$('#mLv').hidden=a.value!=='level';$('#mS').hidden=a.value!=='some';$('#mCopy').hidden=a.value==='some'}}
function readAud(v){const audience=$('#mA').value,ids=[...v.querySelectorAll('#mS input:checked')].map(x=>x.value);let level_min=+$('#mL1').value,level_max=+$('#mL2').value;
 if(level_min>level_max)[level_min,level_max]=[level_max,level_min];if(audience==='some'&&!ids.length)return{err:'자료를 받을 학생을 한 명 이상 골라 주세요.'};return{audience,level_min,level_max,ids}}
async function setTargets(id,a){const{error:e1}=await sb().from('material_targets').delete().eq('material_id',id);if(e1)throw e1;
 if(a.audience==='some'){const{error:e2}=await sb().from('material_targets').insert(a.ids.map(u=>({material_id:id,user_id:u})));if(e2)throw e2}}
async function vLib(v){if(T.mat)return vMatEdit(v,T.mat);loading(v);
 const[{data,error},{data:tg}]=await Promise.all([sb().from('materials').select('*').order('created_at',{ascending:false}).limit(300),sb().from('material_targets').select('material_id')]);
 if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 if(!T.stuList)T.stuList=(await sb().rpc('student_overview')).data||[];
 const stus=T.stuList.filter(x=>x.privacy_consent_at),cnt={};(tg||[]).forEach(x=>cnt[x.material_id]=(cnt[x.material_id]||0)+1);
 const used=data.reduce((s,m)=>s+(+m.size_bytes||0),0);
 v.innerHTML=`<div class="ac"><h3>자료 올리기</h3>
 <label class="fld">파일 (PDF·이미지·음원, 50MB까지)<input type="file" id="mF" accept="application/pdf,image/png,image/jpeg,image/webp,audio/*"></label>
 <label class="fld">제목<input type="text" id="mT" maxlength="120" placeholder="예: ‘아’ 5음 음계 악보"></label>
 <label class="fld">분류<select id="mC">${Object.entries(CATK).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
 ${audHTML({audience:'some',level_min:1,level_max:10},[],stus)}
 <label class="fld">설명 (선택)<textarea id="mN" rows="2" maxlength="1000"></textarea></label>
 <div class="earBtns lft"><button type="button" class="pri" id="mUp">올리기</button></div><p class="amsg" id="tMsg"></p>
 <p class="acMeta">저장 공간: 자료 ${fsz(used)} 사용 중 (무료 플랜은 녹음·답장·자료를 합쳐 1GB)</p></div>
 <h3 class="h3">올린 자료 ${data.length}개</h3>${data.length?`<ul class="acList" id="mList">${data.map(m=>`<li class="go" tabindex="0" role="button" data-id="${esc(m.id)}"><div class="lrow"><span class="pill">${ftp(m.mime)}</span><b>${esc(m.title)}</b><span class="pill${m.audience==='all'?' no':''}">${esc(scopeK(m,cnt[m.id]))}</span></div><div class="acMeta">${CATK[m.category]||m.category} · ${fmtD(m.created_at)} · ${fsz(m.size_bytes)}</div></li>`).join('')}</ul>`:'<p class="acMeta">아직 올린 자료가 없어요.</p>'}`;
 bindAud(v);
 $('#mF').onchange=()=>{const f=$('#mF').files[0];if(f&&!$('#mT').value)$('#mT').value=f.name.replace(/\.[^.]+$/,'').slice(0,120)};
 $('#mUp').onclick=async()=>{const f=$('#mF').files[0];if(!f)return msg('파일을 골라 주세요.',1);if(f.size>50*1024*1024)return msg('50MB보다 큰 파일은 올릴 수 없어요.',1);
  const mime=f.type||'';if(!MT.test(mime))return msg('PDF, PNG·JPG·WEBP 이미지, 음원 파일만 올릴 수 있어요.',1);
  const title=$('#mT').value.trim();if(!title)return msg('제목을 써 주세요.',1);const a=readAud(v);if(a.err)return msg(a.err,1);
  if(a.audience!=='some'&&!pubAsk(a))return;
  const ext=(f.name.match(/\.([a-z0-9]{1,5})$/i)?.[1]||(mime.split('/')[1]||'bin')).toLowerCase().replace(/[^a-z0-9]/g,''),path=`${crypto.randomUUID()}.${ext}`;
  $('#mUp').disabled=true;msg('올리는 중…');
  const{error:ue}=await sb().storage.from('materials').upload(path,f,{contentType:mime,upsert:false});if(ue){$('#mUp').disabled=false;return msg(errT(ue),1)}
  const{data:m,error}=await sb().from('materials').insert({title,category:$('#mC').value,storage_path:path,mime,size_bytes:f.size,audience:a.audience==='some'?'some':a.audience,level_min:a.level_min,level_max:a.level_max,note:$('#mN').value.trim()}).select('id').single();
  if(error){await sb().storage.from('materials').remove([path]);$('#mUp').disabled=false;return msg(errT(error),1)}
  try{await setTargets(m.id,a)}catch(e){alert('자료는 올렸지만 학생 지정에 실패했어요. 자료 화면에서 받을 학생을 다시 골라 저장해 주세요.\n'+errT(e));T.mat=m.id;return render()}
  render()};
 const ul=$('#mList');if(ul){const go=e=>{const li=e.target.closest('li[data-id]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.mat=li.dataset.id;render()};ul.onclick=go;ul.onkeydown=go}}
async function vMatEdit(v,id){loading(v);
 const[{data:m,error},{data:tg},{data:lf}]=await Promise.all([sb().from('materials').select('*').eq('id',id).maybeSingle(),sb().from('material_targets').select('user_id').eq('material_id',id),sb().from('lesson_files').select('lesson_id').eq('material_id',id)]);
 if(error||!m){v.innerHTML=`<p class="amsg err">${esc(error?errT(error):'자료를 찾지 못했어요.')}</p>`;return}
 if(!T.stuList)T.stuList=(await sb().rpc('student_overview')).data||[];
 const ids=(tg||[]).map(x=>x.user_id),stus=T.stuList.filter(x=>x.privacy_consent_at||ids.includes(x.id));
 v.innerHTML=`<div class="earBtns lft"><button type="button" id="mBack">← 자료 목록</button></div>
 <div class="ac"><h3>${esc(m.title)}</h3><p class="acMeta">${ftp(m.mime)} · ${fsz(m.size_bytes)} · ${fmtD(m.created_at)}${(lf||[]).length?` · 레슨 기록 ${lf.length}개에 붙어 있음(그 학생은 공개 범위와 상관없이 볼 수 있어요)`:''}</p>
 <div class="earBtns lft"><button type="button" id="mOpen">열어 보기</button></div>
 <label class="fld">제목<input type="text" id="mT" maxlength="120" value="${esc(m.title)}"></label>
 <label class="fld">분류<select id="mC">${Object.entries(CATK).map(([k,l])=>`<option value="${k}"${m.category===k?' selected':''}>${l}</option>`).join('')}</select></label>
 ${audHTML(m,ids,stus)}
 <label class="fld">설명 (선택)<textarea id="mN" rows="2" maxlength="1000">${esc(m.note)}</textarea></label>
 <div class="earBtns lft"><button type="button" class="pri" id="mSave">저장</button><button type="button" class="sm" id="mDel">지우기</button></div><p class="amsg" id="tMsg"></p></div>`;
 bindAud(v);$('#mBack').onclick=()=>{T.mat=null;render()};
 $('#mOpen').onclick=async()=>{const{data,error}=await sb().storage.from('materials').createSignedUrl(m.storage_path,600);if(error)return msg(errT(error),1);window.open(data.signedUrl,'_blank','noopener')};
 $('#mSave').onclick=async()=>{const title=$('#mT').value.trim();if(!title)return msg('제목을 써 주세요.',1);const a=readAud(v);if(a.err)return msg(a.err,1);
  if(widens(m,a)&&!pubAsk(a))return;
  $('#mSave').disabled=true;try{await setTargets(id,a);const{error}=await sb().from('materials').update({title,category:$('#mC').value,audience:a.audience,level_min:a.level_min,level_max:a.level_max,note:$('#mN').value.trim()}).eq('id',id);if(error)throw error;T.mat=null;render()}catch(e){$('#mSave').disabled=false;msg(errT(e),1)}};
 $('#mDel').onclick=async()=>{if(!confirm('이 자료를 지울까요? 학생 화면과 레슨 기록에서도 사라지고 되돌릴 수 없어요.'))return;
  const{error}=await sb().from('materials').delete().eq('id',id);if(error)return msg(errT(error),1);
  const{data:rm,error:se}=await sb().storage.from('materials').remove([m.storage_path]);if(se||!rm?.length)alert('자료는 지웠지만 저장소 파일을 지우지 못했어요(학생은 받을 수 없어요). Supabase Storage › materials에서 '+m.storage_path+' 파일을 지워 주세요.');T.mat=null;render()}}

/* ---------- 레벨 ---------- */
const AXK={pitch:'음정',rhythm:'박자·리듬',voice:'발성·호흡',style:'스타일',expr:'연기·표현'};
const lvT=()=>Array.isArray(T.settings.level_table)?T.settings.level_table:[];
const lvNm=lv=>lvT().find(x=>x.lv===lv)?.ko||'';
const ro=n=>[3,6,10].includes(+n)?'으로':'로';/* Lv.3으로·Lv.4로 */
async function stuLevel(id){const{data}=await sb().from('student_levels').select('level').eq('user_id',id).maybeSingle();return data?.level||1}
/* 학생의 레슨별 점수 중 축마다 가장 최근 값 (skip 레슨 제외) */
async function latestAll(id,skip){const{data:ls}=await sb().from('lessons').select('id').eq('student_id',id).order('lesson_date',{ascending:false}).order('created_at',{ascending:false}).limit(200);
 const ids=(ls||[]).map(l=>l.id).filter(x=>x!==skip),S={};if(ids.length){const{data:sc}=await sb().from('lesson_scores').select('lesson_id,axis,score').in('lesson_id',ids);const ord=new Map(ids.map((x,i)=>[x,i]));
  (sc||[]).filter(s=>ord.has(s.lesson_id)).sort((a,b)=>ord.get(a.lesson_id)-ord.get(b.lesson_id)).forEach(s=>{if(S[s.axis]==null)S[s.axis]=s.score})}return S}
async function appRef(id){const since=new Date(Date.now()-28*864e5).toISOString();const{data}=await sb().from('practice_sessions').select('duration_s,stats').eq('user_id',id).gte('started_at',since).limit(500);
 const r=data||[],sec=r.reduce((s,x)=>s+(+x.duration_s||0),0),acc=r.map(x=>x.stats?.in25).filter(Number.isFinite),lo=r.map(x=>x.stats?.lo).filter(Number.isFinite),hi=r.map(x=>x.stats?.hi).filter(Number.isFinite);
 const a=acc.length?Math.round(acc.reduce((p,q)=>p+q,0)/acc.length*100)+'%':'–',rg=lo.length&&hi.length?`${KW.nName(Math.min(...lo))}~${KW.nName(Math.max(...hi))} (${Math.max(...hi)-Math.min(...lo)}반음)`:'–';
 return`앱 측정 참고(최근 4주, 연습 ${r.length}회 · ${Math.floor(sec/3600)}시간 ${Math.round(sec%3600/60)}분): 음정 ±25센트 안 ${a} · 음역 ${rg}`}
function nextInfo(cur,S){const nx=lvT().find(x=>x.lv===cur+1);if(!nx)return{nx:null,need:[]};return{nx,need:Object.keys(AXK).filter(a=>(nx.req?.[a]||0)>(S[a]||0))}}
async function setLevel(id,lv){const{error}=await sb().from('student_levels').upsert({user_id:id,level:lv,updated_at:new Date().toISOString()});if(error)throw error}
const scoreHTML=sc=>`<h3 class="h3s">레벨 평가 (이번 레슨)</h3><p class="acMeta">항목마다 1~5점(– = 이번엔 평가 안 함). 학생에게 공유한 기록의 점수만 학생 화면에 보여요.</p>
 ${Object.entries(AXK).map(([a,l])=>`<div class="lvSeg"><span>${l}</span><div class="seg" role="group" aria-label="${l}" data-ax="${a}">${['',1,2,3,4,5].map(n=>`<button type="button" data-n="${n}" aria-pressed="${(sc[a]||'')===n}">${n||'–'}</button>`).join('')}</div></div>`).join('')}
 <div id="lLvInfo" class="lvInfo"></div>`;

/* ---------- 레슨 기록 ---------- */
const LESF=[['warmup','오늘 발성','예: 립트릴 사이렌 · ‘아’ 5음 음계 · 빨대 발성'],['songs','배운 곡 (어디까지)','예: [곡 제목] — 브리지까지'],['good','잘된 부분',''],['todo','아직 어려운 부분',''],['goal','다음 레슨까지 목표','예: 사이렌 하루 10분 · 후렴 녹음 1개 보내기']];
const tpeToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const lesItem=(l,showName)=>`<li class="go" tabindex="0" role="button" data-les="${esc(l.id)}"><div class="lrow"><b>${showName?nm(l.student_id)+' · ':''}${esc(l.lesson_date)}${l.no?` · ${l.no}회차`:''}</b><span class="pill${l.shared?' ok':''}">${l.shared?'학생에게 공유됨':'나만 보기'}</span>${l.nc?`<span class="pill new">학생 메모 ${l.nc}</span>`:''}</div>${l.goal?`<div class="acMeta">목표: ${esc(l.goal.slice(0,60))}</div>`:''}</li>`;
function bindLes(ul,from){if(!ul)return;const go=e=>{const li=e.target.closest('li[data-les]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.les=li.dataset.les;T.lesBack=from;T.view='les';render()};ul.onclick=go;ul.onkeydown=go}
async function lesWithCounts(q){const{data,error}=await q;if(error)return{error};const ids=data.map(l=>l.id);let nc={};
 if(ids.length){const{data:ns}=await sb().from('lesson_student_notes').select('lesson_id').in('lesson_id',ids);(ns||[]).forEach(n=>nc[n.lesson_id]=(nc[n.lesson_id]||0)+1)}
 return{data:data.map(l=>({...l,nc:nc[l.id]||0}))}}
async function vLes(v){if(T.les)return vLesEdit(v,T.les);loading(v);
 const{data,error}=await lesWithCounts(sb().from('lessons').select('id,student_id,lesson_date,no,goal,shared').order('lesson_date',{ascending:false}).order('created_at',{ascending:false}).limit(100));
 if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 v.innerHTML=`<div class="earBtns lft"><button type="button" class="pri" id="lNew">새 레슨 기록</button></div>${data.length?`<ul class="acList" id="lList">${data.map(l=>lesItem(l,true)).join('')}</ul>`:'<p class="acMeta">아직 레슨 기록이 없어요. ‘학생’ 탭의 학생 화면에서도 쓸 수 있어요.</p>'}`;
 $('#lNew').onclick=()=>{T.les='new';T.lesStu=null;T.lesBack='les';render()};bindLes($('#lList'),'les')}
async function vLesEdit(v,id){loading(v);
 let l={student_id:T.lesStu||'',lesson_date:tpeToday(),no:null,warmup:'',songs:'',good:'',todo:'',goal:'',shared:false},pv='',notes=[],files=[],sc0={};
 const{data:mats}=await sb().from('materials').select('id,title,mime,category,audience,level_min,level_max').order('created_at',{ascending:false}).limit(200);
 if(!T.stuList)T.stuList=(await sb().rpc('student_overview')).data||[];
 if(id!=='new'){const[{data,error},{data:p},{data:ns}]=await Promise.all([sb().from('lessons').select('*').eq('id',id).maybeSingle(),sb().from('lesson_private').select('note').eq('lesson_id',id).maybeSingle(),sb().from('lesson_student_notes').select('body,created_at').eq('lesson_id',id).order('created_at'),sb().from('lesson_files').select('material_id').eq('lesson_id',id),sb().from('lesson_scores').select('axis,score').eq('lesson_id',id)]).then(r=>{files=(r[3].data||[]).map(x=>x.material_id);(r[4].data||[]).forEach(x=>sc0[x.axis]=x.score);return r});
  if(error||!data){v.innerHTML=`<p class="amsg err">${esc(error?errT(error):'기록을 찾지 못했어요.')}</p>`;return}l=data;pv=p?.note||'';notes=ns||[]}
 else if(l.student_id){const{data:last}=await sb().from('lessons').select('no').eq('student_id',l.student_id).order('no',{ascending:false,nullsFirst:false}).limit(1);l.no=(last?.[0]?.no||0)+1}
 const stus=T.stuList.filter(x=>x.privacy_consent_at||x.id===l.student_id);
 v.innerHTML=`<div class="earBtns lft"><button type="button" id="lBack">← ${T.lesBack==='stu'?'학생 화면':'레슨 기록 목록'}</button></div>
 <div class="ac"><h3>레슨 기록${l.student_id&&id!=='new'?' · '+nm(l.student_id):''}${id!=='new'?` <span class="pill${l.shared?' ok':''}">${l.shared?'학생에게 공유됨':'나만 보기'}</span>`:''}</h3>
 ${id==='new'?`<label class="fld">학생<select id="lStu"><option value="">학생 고르기…</option>${stus.map(x=>`<option value="${esc(x.id)}"${x.id===l.student_id?' selected':''}>${esc(x.name||'(이름 없음)')}</option>`).join('')}</select></label>`:''}
 <div class="earBtns lft"><label class="fld" style="flex:1">날짜<input type="date" id="lDate" value="${esc(l.lesson_date)}"></label><label class="fld" style="width:110px">회차<input type="number" id="lNo" min="1" max="10000" value="${l.no??''}"></label></div>
 ${LESF.map(([k,lab,ph])=>`<label class="fld">${lab}<textarea id="lf_${k}" rows="${k==='warmup'||k==='songs'?2:3}" maxlength="2000" placeholder="${esc(ph)}">${esc(l[k])}</textarea></label>`).join('')}
 <p class="acMeta">오늘 쓴 자료 (붙이면 공유한 기록에서 이 학생이 받을 수 있어요 — 자료의 공개 범위와 상관없이)</p><div class="stuPick" id="lMat">${(mats||[]).length?mats.map(m=>`<label class="chk"><input type="checkbox" value="${esc(m.id)}"${files.includes(m.id)?' checked':''}><span>${esc(m.title)} <span class="acMeta">${ftp(m.mime)} · ${CATK[m.category]||''}</span></span></label>`).join(''):'<p class="acMeta">자료실에 올린 자료가 아직 없어요.</p>'}</div>
 ${scoreHTML(sc0)}
 <label class="fld">나만 보기 메모 (학생에게 안 보여요)<textarea id="lPriv" rows="3" maxlength="4000">${esc(pv)}</textarea></label>
 <div class="earBtns lft"><button type="button" class="pri" id="lShare">학생에게 공유</button><button type="button" id="lMine">${l.shared?'공유 내리고 나만 보기':'나만 보기로 저장'}</button>${id!=='new'?'<button type="button" class="sm" id="lDel">지우기</button>':''}</div><p class="amsg" id="tMsg"></p></div>
 ${id!=='new'?`<div class="ac"><h3>학생 메모</h3>${notes.length?notes.map(n=>`<div class="cm"><p class="pre">${esc(n.body)}</p><p class="acMeta">${fmtD(n.created_at)}</p></div>`).join(''):'<p class="acMeta">아직 없어요. 공유한 기록에 학생이 느낀 점·질문을 남길 수 있어요.</p>'}</div>`:''}`;
 if($('#lStu'))$('#lStu').onchange=async()=>{const s=$('#lStu').value;updLv();if(!s)return;const{data:last}=await sb().from('lessons').select('no').eq('student_id',s).order('no',{ascending:false,nullsFirst:false}).limit(1);$('#lNo').value=(last?.[0]?.no||0)+1};
 const readSc=()=>Object.fromEntries([...v.querySelectorAll('.lvSeg .seg')].map(g=>[g.dataset.ax,+(g.querySelector('[aria-pressed=true]')?.dataset.n||0)||null]));
 const lvc={};/* 학생별: 현재 레벨·다른 레슨 점수·앱 참고 */
 const updLv=async()=>{const box=v.querySelector('#lLvInfo'),sid=id==='new'?v.querySelector('#lStu')?.value:l.student_id;if(!box)return;
  if(!sid){box.innerHTML='<p class="acMeta">학생을 고르면 현재 레벨과 다음 단계 조건이 보여요.</p>';return}
  if(!lvc[sid]){box.innerHTML='<p class="acMeta">불러오는 중…</p>';const[cur,old,ref]=await Promise.all([stuLevel(sid),latestAll(sid,id),appRef(sid)]);lvc[sid]={cur,old,ref}}
  const c=lvc[sid],now=readSc(),S={...c.old};for(const a in now)if(now[a])S[a]=now[a];const{nx,need}=nextInfo(c.cur,S);
  if(!v.contains(box))return;
  box.innerHTML=`<p class="acMeta">${esc(c.ref)}</p><p>현재 <b>Lv.${c.cur} ${esc(lvNm(c.cur))}</b></p>
  ${nx?`<p class="acMeta">Lv.${nx.lv} ${esc(nx.ko||'')} 조건(이번 점수 + 다른 레슨의 최근 점수): ${Object.keys(AXK).filter(a=>nx.req?.[a]).map(a=>`${AXK[a]} ${S[a]||'–'}/${nx.req[a]}`).join(' · ')||'점수 조건 없음'}</p>
  ${need.length?`<p class="acMeta">모자란 항목: ${need.map(a=>AXK[a]).join(' · ')}</p>`:`<div class="earBtns lft"><button type="button" class="pri" id="lUp">Lv.${nx.lv}${ro(nx.lv)} 올리기 (선생님 확인)</button></div>`}`:'<p class="acMeta">가장 높은 단계예요.</p>'}
  <p class="acMeta">조건 계산에는 ‘나만 보기’ 레슨 점수도 들어가요(학생 화면엔 공유한 레슨 점수만 보여요). 조건과 상관없이 바꾸려면 ‘학생’ 탭의 학생 상세에서.</p>`;
  const up=box.querySelector('#lUp');if(up)up.onclick=async()=>{const q=`${nm(sid)} 학생을 Lv.${nx.lv}(${lvNm(nx.lv)})${ro(nx.lv)} 올릴까요? 학생 화면에 바로 보여요.`;
   /* 저장 안 된 점수·공유 안 된 기록이면 레슨을 먼저 공유 저장한 뒤 올림(학생 화면 근거 점수와 맞추기) */
   const dirty=id==='new'||!l.shared||Object.keys(AXK).some(a=>(now[a]||null)!==(sc0[a]||null));
   if(dirty){if(!confirm(q+'\n\n이번 점수가 아직 학생에게 공유 저장되지 않았어요. 레슨 기록을 ‘학생에게 공유’로 저장하고 올릴게요.'))return;return save(true,()=>setLevel(sid,nx.lv))}
   if(!confirm(q))return;up.disabled=true;try{await setLevel(sid,nx.lv);c.cur=nx.lv;updLv()}catch(e){up.disabled=false;msg(errT(e),1)}}};
 v.querySelectorAll('.lvSeg .seg').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));updLv()});
 updLv();
 const back=()=>{T.les=null;if(T.lesBack==='stu'){T.view='stu';T.stu=l.student_id}render()};$('#lBack').onclick=back;
 const save=async(shared,after)=>{const sid=id==='new'?$('#lStu').value:l.student_id;if(!sid)return msg('학생을 골라 주세요.',1);const d=$('#lDate').value;if(!d)return msg('날짜를 넣어 주세요.',1);
  const no=$('#lNo').value?Math.trunc(+$('#lNo').value):null;if(no!=null&&!(no>=1&&no<=10000))return msg('회차를 확인해 주세요.',1);
  const row={lesson_date:d,no,shared};LESF.forEach(([k])=>row[k]=$('#lf_'+k).value.trim());
  if(shared&&!LESF.some(([k])=>row[k]))return msg('공유할 내용을 한 칸 이상 써 주세요.',1);
  v.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{let lid=id;if(id==='new'){const{data,error}=await sb().from('lessons').insert({...row,student_id:sid}).select('id').single();if(error)throw error;lid=data.id;id=lid;T.les=lid;Object.assign(l,row,{student_id:sid})}
   else if(Object.keys(row).some(k=>(row[k]??'')!==(l[k]??''))){const{error}=await sb().from('lessons').update(row).eq('id',id);if(error)throw error;Object.assign(l,row)}
   const fsel=[...v.querySelectorAll('#lMat input:checked')].map(x=>x.value);if(fsel.slice().sort().join()!==files.slice().sort().join()){const{error:fe}=await sb().from('lesson_files').delete().eq('lesson_id',lid);if(fe)throw fe;if(fsel.length){const{error:fe2}=await sb().from('lesson_files').insert(fsel.map(m=>({lesson_id:lid,material_id:m})));if(fe2)throw fe2}files=fsel}
   const want=readSc(),ups=Object.keys(AXK).filter(a=>want[a]&&want[a]!==sc0[a]).map(a=>({lesson_id:lid,axis:a,score:want[a]})),dels=Object.keys(AXK).filter(a=>!want[a]&&sc0[a]);
   if(ups.length){const{error:se}=await sb().from('lesson_scores').upsert(ups);if(se)throw se}
   if(dels.length){const{error:se}=await sb().from('lesson_scores').delete().eq('lesson_id',lid).in('axis',dels);if(se)throw se}sc0={};Object.keys(AXK).forEach(a=>{if(want[a])sc0[a]=want[a]});
   const note=$('#lPriv').value.trim();if(note||pv){const{error}=await sb().from('lesson_private').upsert({lesson_id:lid,note});if(error)throw error}
   if(after)await after();l.student_id=sid;back()}catch(e){v.querySelectorAll('button').forEach(b=>b.disabled=false);msg(errT(e),1)}};
 $('#lShare').onclick=()=>save(true);$('#lMine').onclick=()=>{if(l.shared&&notes.length&&!confirm(`공유를 내리면 이 기록과 학생 메모 ${notes.length}개가 학생 화면에서 안 보이게 돼요(학생은 ‘내 정보’의 ‘모두 지우기’로만 메모를 지울 수 있어요). 계속할까요?`))return;save(false)};
 if($('#lDel'))$('#lDel').onclick=async()=>{if(!confirm('이 레슨 기록을 지울까요? 학생 메모도 함께 지워지고 되돌릴 수 없어요.'))return;const{error}=await sb().from('lessons').delete().eq('id',id);if(error)return msg(errT(error),1);back()}}

/* ---------- 공지 ---------- */
const KIND={important:'중요',practice:'연습',info:'안내'};
const tpeDate=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d));
function audienceIds(n,tg){let s=(T.stuList||[]).filter(x=>x.privacy_consent_at);
 if(n.audience==='some'){const ids=new Set(tg.filter(x=>x.notice_id===n.id).map(x=>x.user_id));s=s.filter(x=>ids.has(x.id))}
 if(n.lang!=='all')s=s.filter(x=>{const l=T.names[x.id]?.locale;return n.lang==='zh'?l==='zh-TW':!['zh-TW','en','ja'].includes(l)});/* v1.33: 영어·일본어판 학생은 '모든 학생' 공지만 */return new Set(s.map(x=>x.id))}
function ntcState(n){if(n.status==='draft')return['임시 저장',''];if(n.visible_until&&Date.parse(n.visible_until)<Date.now())return['기간 끝남',' no'];return['게시 중',' ok']}
async function vNtc(v){if(T.ntc)return vNtcEdit(v,T.ntc);loading(v);
 const[{data:ns,error},{data:rd},{data:tg},{data:ov}]=await Promise.all([sb().from('notices').select('*').order('created_at',{ascending:false}).limit(200),sb().from('notice_reads').select('notice_id,user_id'),sb().from('notice_targets').select('notice_id,user_id'),sb().rpc('student_overview')]);
 if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}T.stuList=ov||[];
 const pub=ns.filter(n=>n.status==='published').length;
 v.innerHTML=`<div class="earBtns lft"><button type="button" class="pri" id="nNew">새 공지 쓰기</button></div><p class="acMeta">게시한 공지 ${pub}개 · 읽은 학생 수 / 받는 학생 수(동의를 마친 학생 기준)가 옆에 보여요.</p><p class="amsg" id="tMsg" role="status"></p>
 ${ns.length?`<ul class="acList">${ns.map(n=>{const[st,c]=ntcState(n),aud=audienceIds(n,tg||[]),r=(rd||[]).filter(x=>x.notice_id===n.id&&aud.has(x.user_id)).length;
  return`<li class="go" tabindex="0" role="button" data-id="${esc(n.id)}"><div class="lrow"><span class="pill${n.kind==='important'?' no':n.kind==='practice'?' ok':''}">${KIND[n.kind]||n.kind}</span><b>${esc(n.title)}</b><span class="pill${c}">${st}</span></div>
  <div class="acMeta">${n.status==='published'?`게시 ${fmtD(n.published_at)} · 읽음 ${r}/${aud.size}명`:`저장 ${fmtD(n.updated_at)}`}${n.audience==='some'?' · 고른 학생':' · 전체'}${n.lang==='zh'?' · 번체판만':n.lang==='ko'?' · 한국어판만':''}${n.visible_until?` · ${tpeDate(n.visible_until)}까지`:''}</div></li>`}).join('')}</ul>`:'<p class="acMeta">아직 공지가 없어요.</p>'}`;
 $('#nNew').onclick=()=>{T.ntc='new';render()};
 const ul=v.querySelector('.acList');if(ul){const go=e=>{const li=e.target.closest('li[data-id]');if(!li||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();T.ntc=li.dataset.id;render()};ul.onclick=go;ul.onkeydown=go}}
async function vNtcEdit(v,id){loading(v);
 let n={title:'',body:'',kind:'info',audience:'all',lang:'all',visible_until:null,status:'draft'},tg=[];
 if(id!=='new'){const[{data,error},{data:t2}]=await Promise.all([sb().from('notices').select('*').eq('id',id).maybeSingle(),sb().from('notice_targets').select('user_id').eq('notice_id',id)]);
  if(error||!data){v.innerHTML=`<p class="amsg err">${esc(error?errT(error):'공지를 찾지 못했어요.')}</p>`;return}n=data;tg=(t2||[]).map(x=>x.user_id)}
 if(!T.stuList)T.stuList=(await sb().rpc('student_overview')).data||[];
 const stus=T.stuList.filter(x=>x.privacy_consent_at||tg.includes(x.id));let K=n.kind;
 v.innerHTML=`<div class="earBtns lft"><button type="button" id="nBack">← 공지 목록</button></div>
 <div class="ac"><h3>${id==='new'?'새 공지 쓰기':'공지 고치기'}${id!=='new'?` <span class="pill${ntcState(n)[1]}">${ntcState(n)[0]}</span>`:''}</h3>
 <label class="fld">제목<input type="text" id="nT" maxlength="120" value="${esc(n.title)}"></label>
 <label class="fld">내용<textarea id="nB" rows="6" maxlength="4000">${esc(n.body)}</textarea></label>
 <p class="acMeta">종류</p><div class="seg" role="group" id="nK" style="margin-bottom:14px">${Object.entries(KIND).map(([k,l])=>`<button type="button" data-k="${k}" aria-pressed="${K===k}">${l}</button>`).join('')}</div>
 <label class="fld">받는 학생<select id="nA"><option value="all">전체 학생</option><option value="some"${n.audience==='some'?' selected':''}>학생 고르기…</option></select></label>
 <div class="stuPick" id="nS"${n.audience==='some'?'':' hidden'}>${stus.length?stus.map(x=>`<label class="chk"><input type="checkbox" value="${esc(x.id)}"${tg.includes(x.id)?' checked':''}><span>${esc(x.name||'(이름 없음)')}</span></label>`).join(''):'<p class="acMeta">동의를 마친 학생이 아직 없어요.</p>'}</div>
 <label class="fld">보이는 기간<select id="nP"><option value="none">지울 때까지</option><option value="7">오늘부터 7일</option><option value="date"${n.visible_until?' selected':''}>날짜 정하기…</option></select></label>
 <label class="fld" id="nDW"${n.visible_until?'':' hidden'}>이 날까지 보여요(대만 시간)<input type="date" id="nD" value="${n.visible_until?tpeDate(n.visible_until):''}"></label>
 <label class="fld">보이는 화면<select id="nL"><option value="all">모든 학생 (모든 언어판)</option><option value="zh"${n.lang==='zh'?' selected':''}>번체판 학생만</option><option value="ko"${n.lang==='ko'?' selected':''}>한국어판 학생만</option></select></label>
 <p class="acMeta">자동 번역은 안 돼요. 번체판 학생에게 보낼 공지는 번체로 써 주세요.${n.status==='published'?' 고쳐서 다시 게시해도 이미 읽은 학생에게는 ‘안 읽음’으로 다시 뜨지 않아요. 꼭 알려야 하는 변경이면 새 공지로 올려 주세요.':''}</p>
 <label class="chk"><input type="checkbox" id="nPush"${n.status==='published'?'':' checked'}><span>게시할 때 학생 폰에도 알림 보내기 (알림을 켠 학생만)</span></label>
 ${T.settings?.notify_email_on===true?'<label class="chk"><input type="checkbox" id="nMail"><span>이메일로도 보내기 (꼭 알려야 할 때만 — 무료로 하루 100통까지)</span></label>':''}${n.status==='published'?'<p class="acMeta">이미 게시한 공지예요. 폰 알림은 공지마다 한 번만 가요 — 처음 알리는 것이면 체크하세요.</p>':''}
 <div class="earBtns lft"><button type="button" class="pri" id="nPub">${n.status==='published'?'고쳐서 게시':'게시하기'}</button><button type="button" id="nDraft">${n.status==='published'?'게시 내리고 임시 저장':'임시 저장'}</button>${id!=='new'?'<button type="button" class="sm" id="nDel">지우기</button>':''}</div><p class="amsg" id="tMsg"></p></div>
 <div class="ac"><h3>학생 화면 미리보기</h3><div class="nprev" id="nPrev"></div><p class="acMeta">제목·내용을 바꾸면 바로 바뀌어요.</p></div>`;
 const prev=()=>{$('#nPrev').innerHTML=`<div class="lrow"><span class="pill${K==='important'?' new':K==='practice'?' ok':''}">${KIND[K]}</span><span class="acMeta">오늘</span></div><p><b>${esc($('#nT').value||'(제목)')}</b></p><p class="pre">${esc($('#nB').value)}</p><p class="acMeta">— 金仁馨</p>`};prev();
 $('#nT').oninput=prev;$('#nB').oninput=prev;
 $('#nK').onclick=e=>{const b=e.target.closest('button');if(!b)return;K=b.dataset.k;$('#nK').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));prev()};
 $('#nA').onchange=()=>{$('#nS').hidden=$('#nA').value!=='some'};
 $('#nP').onchange=()=>{$('#nDW').hidden=$('#nP').value!=='date'};
 $('#nBack').onclick=()=>{T.ntc=null;render()};
 const save=async status=>{const title=$('#nT').value.trim();if(!title)return msg('제목을 써 주세요.',1);
  const aud=$('#nA').value,ids=[...v.querySelectorAll('#nS input:checked')].map(x=>x.value);if(aud==='some'&&!ids.length)return msg('받을 학생을 한 명 이상 골라 주세요.',1);
  let until=null;const p=$('#nP').value;if(p==='7')until=new Date(Date.now()+7*864e5).toISOString();
  else if(p==='date'){const d=$('#nD').value;if(!d)return msg('날짜를 골라 주세요.',1);until=new Date(d+'T23:59:59+08:00').toISOString();if(Date.parse(until)<Date.now())return msg('오늘이나 그 뒤 날짜를 골라 주세요.',1)}
  if(status==='published'&&!confirm(aud==='some'?`고른 학생 ${ids.length}명에게 게시할까요?`:'전체 학생에게 게시할까요?'))return;
  v.querySelectorAll('button').forEach(b=>b.disabled=true);
  const row={title,body:$('#nB').value.trim(),kind:K,audience:aud,lang:$('#nL').value,visible_until:until};
  try{let nid=id;
   if(id==='new'){const{data,error}=await sb().from('notices').insert({...row,status:'draft'}).select('id').single();if(error)throw error;nid=data.id;id=nid;T.ntc=nid}
   const{error:e1}=await sb().from('notice_targets').delete().eq('notice_id',nid);if(e1)throw e1;
   if(aud==='some'){const{error:e2}=await sb().from('notice_targets').insert(ids.map(u=>({notice_id:nid,user_id:u})));if(e2)throw e2}
   const{error:e3}=await sb().from('notices').update({...row,status}).eq('id',nid);if(e3)throw e3;
   const o={push:$('#nPush').checked,email:!!($('#nMail')&&$('#nMail').checked)};let nx='';if(status==='published'&&(o.push||o.email))nx=await ntfSend(nid,o);
   T.ntc=null;render();if(status==='published')setTimeout(()=>msg('게시했어요.'+nx,2),400)}catch(e){v.querySelectorAll('button').forEach(b=>b.disabled=false);msg(errT(e),1)}};
 $('#nPub').onclick=()=>save('published');$('#nDraft').onclick=()=>save('draft');
 if($('#nDel'))$('#nDel').onclick=async()=>{if(!confirm('이 공지를 지울까요? 학생 화면에서도 사라지고 되돌릴 수 없어요.'))return;const{error}=await sb().from('notices').delete().eq('id',id);if(error)return msg(errT(error),1);T.ntc=null;render()}}

/* ---------- 매출·설정 ---------- */
async function vMoney(v){loading(v);const[{data:rev,error},{data:ms}]=await Promise.all([PAY?sb().rpc('monthly_revenue'):Promise.resolve({data:[]}),sb().rpc('member_stats'),loadNames()]);
 if(error){v.innerHTML=`<p class="amsg err">${esc(errT(error))}</p>`;return}
 const MS=ms||[],tot=+(MS.find(x=>x.kind==='total')?.n||0),pc=n=>tot?Math.round(n*100/tot)+'%':'–',
  msT=(k,L,ttl,note)=>`<h4 class="h4">${ttl}${note?` <small class="acMeta">${note}</small>`:''}</h4><table class="ttab"><tbody>${Object.entries(L).map(([key,lab])=>{const n=+(MS.find(x=>x.kind===k&&x.val===key)?.n||0);return`<tr><td>${esc(lab)}</td><td class="n">${n}명</td><td class="n">${pc(n)}</td></tr>`}).join('')}</tbody></table>`;
 const S=T.settings,alert=+(S.business_tax_alert_twd??50000),ym=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit'}).format(new Date()).slice(0,7);
 const cur=(rev||[]).find(x=>x.month===ym),now=+(cur?.revenue_twd||0),ratio=alert?now/alert:0;
 v.innerHTML=`<div data-pay><div class="tgrid"><div><span>이번 달(${ym}) 확인된 입금</span><b>${won(now)}</b></div><div><span>영업세 기준(용역) 알림선</span><b>${won(alert)}</b></div><div><span>이번 달 건수</span><b>${cur?.requests||0}건</b></div></div>
 ${ratio>=1?`<p class="warnT">이번 달 입금이 알림선에 도달했어요. 稅籍登記·영업세 신고 대상인지 국세국이나 회계사에게 확인하세요.</p>`:ratio>=.8?`<p class="amb">이번 달 입금이 알림선의 ${Math.round(ratio*100)}%예요. 기준에 가까워지고 있어요.</p>`:''}
 <p class="acMeta">‘입금 확인’을 누른 날짜(대만 시간) 기준 합계예요. 세무 자문이 아니니 신고 여부는 국세국·회계사에게 확인하세요.</p>
 <div class="ac"><h3>월별 매출</h3>${(rev||[]).length?`<table class="ttab"><thead><tr><th>월</th><th>건수</th><th style="text-align:right">합계</th></tr></thead><tbody>${rev.map(x=>`<tr><td>${esc(x.month)}</td><td>${x.requests}</td><td class="n">${won(x.revenue_twd)}</td></tr>`).join('')}</tbody></table>`:'<p class="acMeta">아직 확인된 입금이 없어요.</p>'}</div>
 </div>
 <div class="ac" data-pay><h3>가격·입금 안내 설정</h3>
 <label class="fld">이용권 1회 가격 (NT$)<input type="number" id="sP" min="1" step="10" value="${+(S.price_per_credit_twd??200)}"></label>
 <label class="fld">이용권 1회 = 녹음 몇 분까지<select id="sU">${[60,120,180,240,300,600].map(x=>`<option value="${x}"${+(S.credit_unit_seconds??180)===x?' selected':''}>${x/60}분</option>`).join('')}</select></label>
 <label class="fld">영업세 알림선 (NT$/월)<input type="number" id="sA" min="0" step="1000" value="${alert}"></label>
 <label class="fld">학생에게 보이는 입금 안내 (LINE Pay ID, 은행·계좌번호 등)<textarea id="sI" rows="5" maxlength="2000" placeholder="예) LINE Pay: (ID)\n계좌이체: (은행명·지점) (계좌번호) (예금주)\n입금 후 ‘입금했어요’를 눌러 주세요.">${esc(S.payment_instructions||'')}</textarea></label>
 <p class="acMeta">이 안내는 로그인한 모든 학생에게 보여요.</p>
 <div class="earBtns lft"><button type="button" class="pri" id="sSave">설정 저장</button></div><p class="amsg" id="tMsg"></p></div>
 <div class="ac" id="msCard"><h3>회원 통계 (이름 없는 전체 통계)</h3><p class="acMeta">새 동의서(목적·연령대·성별)에 동의한 학생 ${tot}명 기준. 광고·제휴 회사에는 이 표의 숫자·비율만 보여 주세요 — 이름·이메일·사진·기록은 동의서상 줄 수 없어요. 학생 수가 적을 때(예: 칸마다 5명 미만)는 누구인지 짐작될 수 있으니 묶어서 말해 주세요.</p>
 ${tot?msT('purpose',PURK,'배우려는 목적','여러 개 고를 수 있어 합이 100%를 넘어요')+msT('age',AGEK,'연령대')+msT('sex',SEXK,'생물학적 성별'):'<p class="acMeta">아직 새 동의서에 동의한 학생이 없어요.</p>'}</div>
 <div class="ac"><h3>레벨 표 (Lv.1~10)</h3><p class="acMeta">이름·설명은 학생 화면에 그대로 보여요. 조건 = 그 레벨로 올라가려면 필요한 항목별 최소 점수(0 = 조건 없음). 처음 값은 Claude 제안이니 고쳐 주세요.</p>
 ${lvT().length?lvT().map(x=>`<details class="lvEd" data-lv="${x.lv}"><summary>Lv.${x.lv} ${esc(x.ko)} · ${esc(x.zh)}</summary>
 <label class="fld">이름 (한국어)<input type="text" data-k="ko" maxlength="30" value="${esc(x.ko)}"></label><label class="fld">이름 (번체)<input type="text" data-k="zh" maxlength="30" value="${esc(x.zh)}"></label>
 <label class="fld">설명 (한국어)<textarea data-k="dko" rows="2" maxlength="300">${esc(x.dko)}</textarea></label><label class="fld">설명 (번체)<textarea data-k="dzh" rows="2" maxlength="300">${esc(x.dzh)}</textarea></label>
 ${x.lv>1?`<p class="acMeta">Lv.${x.lv}${ro(x.lv)} 올라가는 조건</p><div class="lvReq">${Object.entries(AXK).map(([a,l])=>`<label class="fld">${l}<select data-r="${a}">${[0,1,2,3,4,5].map(n=>`<option${(x.req?.[a]||0)===n?' selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div>`:''}</details>`).join(''):'<p class="acMeta">레벨 표가 없어요.</p>'}
 <div class="earBtns lft"><button type="button" class="pri" id="lvSave">레벨 표 저장</button></div><p class="amsg" id="lvMsg"></p></div>`;
 $('#lvSave').onclick=async()=>{const arr=[...v.querySelectorAll('.lvEd')].map(d=>{const o={lv:+d.dataset.lv};d.querySelectorAll('[data-k]').forEach(e=>o[e.dataset.k]=e.value.trim());o.req={};d.querySelectorAll('[data-r]').forEach(e=>{if(+e.value)o.req[e.dataset.r]=+e.value});return o});
  if(!arr.length)return;if(arr.some(o=>!o.ko||!o.zh))return KA.msg('레벨 이름(한국어·번체)은 비울 수 없어요.',1,'lvMsg');
  $('#lvSave').disabled=true;const{error}=await sb().from('settings').update({value:arr}).eq('key','level_table');$('#lvSave').disabled=false;if(error)return KA.msg(errT(error),1,'lvMsg');T.settings.level_table=arr;KA.msg('저장했어요.',2,'lvMsg')};
 $('#sSave').onclick=async()=>{const p=Math.round(+$('#sP').value),a=Math.round(+$('#sA').value);if(!(p>0))return msg('가격을 확인해 주세요.',1);
  const ups=[['price_per_credit_twd',p],['credit_unit_seconds',+$('#sU').value],['business_tax_alert_twd',a>0?a:50000],['payment_instructions',$('#sI').value.trim()]];
  for(const[k,val]of ups){const{error}=await sb().from('settings').update({value:val}).eq('key',k);if(error)return msg(errT(error),1)}await loadNames();msg('저장했어요.',2)}}

/* ---------- 수강신청 (v1.15, 2026-12-09 — CLAUDE.md 30절) ----------
   목록(기존생 먼저) · 요일×시간 희망 지도 · 요일별 배정 수/하루 최대 · 학생 상세에서 ① 시간·장소 배정 ② 입금 확인 → 학생에게 맞춤 공지(주소는 여기서만 적음).
   서버 RPC enroll_admin/assign/set_status/confirm/set_returning/set_plan/term_save(setup/enroll_migration.sql) */
const EN_DAY=['월','화','수','목','금','토','일'],EN_DAYZ=['一','二','三','四','五','六','日'];
const EN_PL={dx:'頂溪역 근처',cks:'中正紀念堂역 근처',online:'화상',any:'어디든'},EN_PLZ={dx:'頂溪站附近',cks:'中正紀念堂站附近',online:'視訊'};
const EN_PLAN={old:'기존생 재수강',new:'신규생 통합',single:'한 번 레슨'};
const EN_ST={applied:'배정 대기',waitlist:'대기 명단',assigned:'입금 기다림',paid_reported:'입금 확인 필요',confirmed:'확정',cancelled:'취소'};
const EN_ACT=['assigned','paid_reported','confirmed'];
const EN_ADDR='【정확한 주소를 적어 주세요】',EN_ADDRZ='【請填寫詳細地址】';
const enMD=s=>{const[y,m,d]=String(s).slice(0,10).split('-').map(Number);return{m,d,w:(new Date(Date.UTC(y,m-1,d)).getUTCDay()+6)%7}};
const enD=(s,zh)=>{if(!s)return'';const q=enMD(s);return zh?`${q.m}/${q.d}（${EN_DAYZ[q.w]}）`:`${q.m}/${q.d}(${EN_DAY[q.w]})`};
const enDs=s=>{const q=enMD(s);return`${q.m}/${q.d}`};
const enTpe=ts=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date(ts));
const enSlot=k=>`${EN_DAY[Math.floor(k/100)-1]} ${k%100}:00`;
const enAs=e=>!e.a_place?'':(e.a_date?`${enD(e.a_date)} ${e.a_hour}:00`:`매주 ${EN_DAY[e.a_dow-1]} ${e.a_hour}:00`)+' · '+EN_PL[e.a_place];
const enRet=e=>e.ret==='verified'?2:e.ret==='self'?1:0;
function enErr(e){const m=String(e?.message||e||'');
 if(/slot taken/.test(m))return'그 시간에는 이미 다른 학생이 배정돼 있어요.';if(/day full/.test(m))return'그 요일(날)은 이미 하루 최대 인원이 찼어요. 기수 설정에서 하루 최대를 늘리거나 다른 요일로 배정해 주세요.';
 if(/bad hour/.test(m))return'수업 시간을 골라 주세요.';if(/need date/.test(m))return'한 번 레슨은 날짜를 골라 주세요.';if(/bad place/.test(m))return'장소를 골라 주세요.';
 if(/not ready/.test(m))return'시간·장소를 먼저 배정해야 입금 확인을 할 수 있어요.';if(/unassign first/.test(m))return'한 번 레슨 ↔ 6회 과정으로 바꾸려면 먼저 배정을 취소해 주세요.';
 if(/locked/.test(m))return'확정됐거나 취소된 신청은 바꿀 수 없어요.';if(/other active/.test(m))return'이 학생에게 이미 진행 중인 다른 신청이 있어요.';if(/bad status/.test(m))return'확정된 신청은 취소할 수 없어요. 환불이 필요하면 Supabase에서 직접 처리해 주세요.';
 if(/duplicate key|course_terms_code/.test(m))return'같은 이름의 기수가 이미 있어요.';return errT(e)}
async function enNotice(e,title,body){/* 그 학생 한 명에게만 보이는 '중요' 공지(60일). 언어판 상관없이 보이게 lang=all */
 const{data,error}=await sb().from('notices').insert({title,body,kind:'important',audience:'some',lang:'all',status:'draft',visible_until:new Date(Date.now()+60*864e5).toISOString()}).select('id').single();if(error)throw error;
 const{error:e2}=await sb().from('notice_targets').insert({notice_id:data.id,user_id:e.user_id});if(e2){await sb().from('notices').delete().eq('id',data.id);throw e2}/* 받는 사람을 못 넣으면 임시 공지를 남기지 않음 */
 const{error:e3}=await sb().from('notices').update({status:'published'}).eq('id',data.id);if(e3)throw e3;return data.id}
/* v1.16 폰 알림(웹 푸시)·이메일 — Edge Function 'notify'. 실패해도 공지는 이미 올라가 있음(앱 안 알림함) */
async function ntfSend(nid,o){try{const{data,error}=await sb().functions.invoke('notify',{body:{action:'notice',notice:nid,push:o.push!==false,email:!!o.email,hash:o.hash||'home'}});if(error)throw error;return ntfTxt(data,o)}
 catch(e){console.warn(e);return' (폰·이메일 알림은 보내지 못했어요 — 앱 안 알림함에는 올라갔어요)'}}
function ntfTxt(d,o){if(!d)return'';if(d.already)return' (이 공지는 이미 폰·이메일 알림을 보냈어요)';let s='';
 if(o.push!==false)s+=` · 폰 알림 ${d.push_sent}대${d.people&&!d.push_sent?'(알림을 켠 학생이 없어요)':''}`;
 if(o.email)s+=d.email_note==='off'?' · 이메일 알림은 꺼져 있어요(동의서 결정 전)':d.email_note==='no_key'?' · 이메일은 아직 설정 전이라 못 보냈어요':` · 이메일 ${d.email_sent}명`+(d.email_note==='too_many'?'(한 번에 80명까지)':/^send_fail/.test(d.email_note||'')?'(보내기 실패 — 잠시 뒤 다시)':'');return s}
function enFirst(T0,dow){/* 6회 과정 첫 수업 날짜 = 개강일부터 그 요일 첫날(쉬는 기간이면 건너뜀) */
 const s=new Date(T0.class_start+'T00:00:00Z');for(let i=0;i<60;i++){const d=new Date(s.getTime()+i*864e5),k=d.toISOString().slice(0,10),w=(d.getUTCDay()+6)%7+1;
  if(w===dow&&!(T0.break_start&&k>=T0.break_start&&k<=T0.break_end))return k}return T0.class_start}
function enTplAssign(e,T0,a){if(EN_X[e.locale])return enTplX(e,T0,a,0);const zh=e.locale==='zh-TW',pl=a.place,addr=pl==='online'?(zh?'（視訊連結會在上課前傳給您）':'(화상 링크는 수업 전에 보내 드려요)'):(zh?'－'+EN_ADDRZ:' — '+EN_ADDR);
 const per=zh?`（${enDs(T0.class_start)} ～ ${enDs(T0.class_end)}${T0.break_start?`，${enDs(T0.break_start)} ～ ${enDs(T0.break_end)} 休息`:''}）`:` (${enDs(T0.class_start)} ~ ${enDs(T0.class_end)}${T0.break_start?`, ${enDs(T0.break_start)} ~ ${enDs(T0.break_end)} 쉼`:''})`;
 const when=e.plan==='single'?(zh?`${enD(a.date,1)} ${a.hour}:00（單堂 50 分鐘）`:`${enD(a.date)} ${a.hour}:00 (한 번 레슨 50분)`):(zh?`每週${EN_DAYZ[a.dow-1]} ${a.hour}:00${per}`:`매주 ${EN_DAY[a.dow-1]}요일 ${a.hour}:00${per}`);
 const pay=String(T0.pay_info||'').trim();
 return zh?{title:'排課通知｜一對一歌唱課',body:`${e.name} 您好，您的上課時間排好了。\n\n・上課：${when}\n・地點：${EN_PLZ[pl]}${addr}\n・金額：NT$${(+e.price).toLocaleString('en-US')}\n\n請匯款（轉帳・LINE PAY）後，到網站「一對一歌唱課報名」頁面輸入帳號後五碼。${pay?'\n\n'+pay:''}\n\n有任何問題請私訊老師的 Instagram：@v_for_musical`}
 :{title:'1:1 보컬 레슨 배정 안내',body:`${e.name}님, 수업 시간이 정해졌어요.\n\n· 수업: ${when}\n· 장소: ${EN_PL[pl]}${addr}\n· 금액: NT$${(+e.price).toLocaleString('en-US')}\n\n입금(계좌이체·LINE PAY) 후 웹사이트 '1:1 보컬 레슨 수강신청' 화면에 계좌 끝 5자리를 적어 주세요.${pay?'\n\n'+pay:''}\n\n문제가 있으면 Instagram @v_for_musical 메시지로 연락해 주세요.`}}
function enTplConfirm(e,T0,r){if(EN_X[e.locale])return enTplX(e,T0,r,1);const zh=e.locale==='zh-TW',single=e.plan==='single';
 const when=single?(zh?`${enD(e.a_date,1)} ${e.a_hour}:00・${EN_PLZ[e.a_place]}`:`${enD(e.a_date)} ${e.a_hour}:00 · ${EN_PL[e.a_place]}`):(zh?`每週${EN_DAYZ[e.a_dow-1]} ${e.a_hour}:00・${EN_PLZ[e.a_place]}`:`매주 ${EN_DAY[e.a_dow-1]}요일 ${e.a_hour}:00 · ${EN_PL[e.a_place]}`);
 const first=single?'':(zh?`\n・第一堂：${enD(enFirst(T0,e.a_dow),1)}`:`\n· 첫 수업: ${enD(enFirst(T0,e.a_dow))}`);
 const app=r.app_until?(zh?`\n・自主訓練網站：可以免費使用到 ${enD(r.app_until,1)}`:`\n· 자율 훈련 웹사이트: ${enD(r.app_until)}까지 무료 이용`):'';
 return zh?{title:'報名完成｜一對一歌唱課',body:`${e.name} 您好，已確認收到匯款，報名完成！\n\n・上課：${when}${first}${app}\n\n有任何問題請私訊老師的 Instagram：@v_for_musical`}
 :{title:'1:1 보컬 레슨 신청 완료',body:`${e.name}님, 입금을 확인했어요. 신청이 끝났어요!\n\n· 수업: ${when}${first}${app}\n\n문제가 있으면 Instagram @v_for_musical 메시지로 연락해 주세요.`}}

/* v1.33 영어·일본어판 학생 알림 초안(주소 자리 【…】는 선생님이 채우는 곳이라 한국어 그대로 — 보내기 전 검사도 같은 글자) */
const EN_X={
 en:{day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],pl:{dx:'Near Dingxi Station (頂溪)',cks:'Near Chiang Kai-shek Memorial Hall Station (中正紀念堂)',online:'Online (video call)'},
  d:(q,w)=>`${q.m}/${q.d} (${w})`,on:' — we’ll send you the link before the lesson',per:(s,e,b)=>` (${s} – ${e}${b?`, no lessons ${b}`:''})`,brk:(a,b)=>`${a} – ${b}`,
  one:(d,h)=>`${d} ${h}:00 (single lesson, 50 min)`,wk:(w,h)=>`Every ${w} ${h}:00`,sep:' · ',
  aT:'1:1 vocal lesson: your schedule',a:(n,w,pl,pr,pay)=>`Hi ${n}, your lesson time is set.\n\n· Lessons: ${w}\n· Place: ${pl}\n· Amount: ${pr}\n\nAfter paying (bank transfer or LINE PAY), please enter the last 5 digits of your account on the website’s “1:1 vocal lesson sign-up” page.${pay}\n\nIf you have any questions, message the teacher on Instagram: @v_for_musical`,
  cT:'1:1 vocal lesson: sign-up complete',c:(n,w)=>`Hi ${n}, we’ve received your payment. Your sign-up is complete!\n\n· Lessons: ${w}\n\nIf you have any questions, message the teacher on Instagram: @v_for_musical`,
  first:d=>`\n· First lesson: ${d}`,app:d=>`\n· Self-practice website: free until ${d}`},
 ja:{day:['月','火','水','木','金','土','日'],pl:{dx:'頂溪駅の近く',cks:'中正紀念堂駅の近く',online:'オンライン（ビデオ通話）'},
  d:(q,w)=>`${q.m}/${q.d}（${w}）`,on:'。リンクはレッスン前にお送りします',per:(s,e,b)=>`（${s}〜${e}${b?`、${b}はお休み`:''}）`,brk:(a,b)=>`${a}〜${b}`,
  one:(d,h)=>`${d} ${h}:00（単発レッスン50分）`,wk:(w,h)=>`毎週${w}曜日 ${h}:00`,sep:'・',
  aT:'日程決定のお知らせ｜1対1ボーカルレッスン',a:(n,w,pl,pr,pay)=>`${n}さん、レッスンの日時が決まりました。\n\n・レッスン：${w}\n・場所：${pl}\n・金額：${pr}\n\nお振り込み（銀行振込・LINE PAY）のあと、サイトの「1対1レッスン申し込み」画面に口座番号の下5桁を入力してください。${pay}\n\nご不明な点は、先生のInstagram（@v_for_musical）にメッセージをお送りください。`,
  cT:'申し込み完了｜1対1ボーカルレッスン',c:(n,w)=>`${n}さん、ご入金を確認しました。お申し込みが完了しました！\n\n・レッスン：${w}\n\nご不明な点は、先生のInstagram（@v_for_musical）にメッセージをお送りください。`,
  first:d=>`\n・初回レッスン：${d}`,app:d=>`\n・自主練習サイト：${d}まで無料でご利用いただけます`}};
function enTplX(e,T0,a,done){const X=EN_X[e.locale],dd=s=>{if(!s)return'';const q=enMD(s);return X.d(q,X.day[q.w])};
 if(!done){const pl=a.place,addr=pl==='online'?X.on:' — '+EN_ADDR,per=X.per(enDs(T0.class_start),enDs(T0.class_end),T0.break_start?X.brk(enDs(T0.break_start),enDs(T0.break_end)):'');
  const when=e.plan==='single'?X.one(dd(a.date),a.hour):X.wk(X.day[a.dow-1],a.hour)+per,pay=String(T0.pay_info||'').trim();
  return{title:X.aT,body:X.a(e.name,when,X.pl[pl]+addr,'NT$'+(+e.price).toLocaleString('en-US'),pay?'\n\n'+pay:'')}}
 const single=e.plan==='single',when=(single?`${dd(e.a_date)} ${e.a_hour}:00`:X.wk(X.day[e.a_dow-1],e.a_hour))+X.sep+X.pl[e.a_place];
 return{title:X.cT,body:X.c(e.name,when+(single?'':X.first(dd(enFirst(T0,e.a_dow))))+(a.app_until?X.app(dd(a.app_until)):''))}}

async function vEnroll(v){loading(v);
 const{data:D,error}=await sb().rpc('enroll_admin',{p_term:T.enT||null});if(error){v.innerHTML=`<p class="amsg err">${esc(enErr(error))}</p>`;return}
 T.enD=D;const T0=D.term;if(T.enEdit)return vEnTerm(v,T.enEdit==='new'?null:T0);
 if(!T0){v.innerHTML=`<p class="amsg">아직 기수가 없어요.</p><div class="earBtns lft"><button type="button" class="pri" id="enNew">새 기수 만들기</button></div>`;$('#enNew').onclick=()=>{T.enEdit='new';render()};return}
 T.enT=T0.id;if(T.enSel){const e=D.rows.find(r=>r.id===T.enSel);if(e)return vEnDetail(v,e,T0);T.enSel=null}
 const R=D.rows,act=R.filter(r=>r.status!=='cancelled'),F=T.enF||'all',cell=T.enCell||null,H=T0.hours||[];
 const cnt={};act.filter(r=>r.status!=='confirmed').forEach(r=>(r.slots||[]).forEach(k=>cnt[k]=(cnt[k]||0)+1));
 const taken={};act.filter(r=>EN_ACT.includes(r.status)&&r.plan!=='single'&&r.a_dow).forEach(r=>taken[r.a_dow*100+r.a_hour]=r);
 const perDay=[1,2,3,4,5,6,7].map(d=>act.filter(r=>EN_ACT.includes(r.status)&&r.plan!=='single'&&r.a_dow===d).length),mx=Math.max(1,...Object.values(cnt));
 let list=R.filter(r=>F==='all'?r.status!=='cancelled':r.status===F);if(cell)list=list.filter(r=>(r.slots||[]).includes(cell));
 list.sort((a,b)=>enRet(b)-enRet(a)||String(a.created_at).localeCompare(String(b.created_at)));
 const dl=enTpe(T0.deadline),open=T0.accepting;
 v.innerHTML=`<div class="ac"><div class="lrow"><b>${esc(T0.code)}</b><span class="pill${open?' ok':''}">${open?'신청 받는 중':'신청 닫힘'}</span>${D.terms.length>1?`<select id="enTerm" aria-label="기수 고르기">${D.terms.map(x=>`<option value="${esc(x.id)}"${x.id===T0.id?' selected':''}>${esc(x.code)}</option>`).join('')}</select>`:''}</div>
 <p class="acMeta">수업 ${enD(T0.class_start)} ~ ${enD(T0.class_end)}${T0.break_start?` · 쉼 ${enD(T0.break_start)} ~ ${enD(T0.break_end)}`:''} · 마감 ${enD(dl)} 23:59(대만) · 하루 최대 ${T0.cap_per_day}명 · 재수강 ${won(T0.price_old)} / 신규 ${won(T0.price_new)} / 한 번 ${won(T0.price_single)}</p>
 <div class="earBtns lft"><button type="button" class="sm" id="enSet">기수 설정</button><button type="button" class="sm" id="enNew">새 기수</button><button type="button" class="sm" id="enCsv">CSV 내보내기</button></div></div>
 <div class="tgrid"><div><span>신청</span><b>${act.length}명</b></div><div><span>기존생(확인·본인 표시)</span><b>${act.filter(r=>r.ret==='verified').length} · ${act.filter(r=>r.ret==='self').length}</b></div><div><span>한 번 레슨</span><b>${act.filter(r=>r.plan==='single').length}명</b></div><div><span>입금 확인 필요</span><b class="${act.some(r=>r.status==='paid_reported')?'amb':''}">${act.filter(r=>r.status==='paid_reported').length}명</b></div><div><span>확정</span><b>${act.filter(r=>r.status==='confirmed').length}명</b></div></div>
 <h4 class="h4">요일별 배정 (6회 과정, 하루 최대 ${T0.cap_per_day}명)</h4><div class="enDays">${perDay.map((n,i)=>`<div class="${n>=T0.cap_per_day?'full':''}"><span>${EN_DAY[i]}</span><b>${n}/${T0.cap_per_day}</b></div>`).join('')}</div>
 <h4 class="h4">희망 시간 지도 <small class="acMeta">숫자 = 그 시간이 된다는 학생 수(확정 제외) · 아래 민트 줄 = 이미 배정 · 누르면 그 시간 학생만</small></h4>
 <table class="enHeat"><thead><tr><th class="h"></th>${EN_DAY.map(d=>`<th>${d}</th>`).join('')}</tr></thead><tbody>${H.map(h=>`<tr><th class="h">${h}:00</th>${[1,2,3,4,5,6,7].map(d=>{const k=d*100+h,n=cnt[k]||0,tk=taken[k];return`<td><button type="button" data-k="${k}" class="${tk?'tk':''}" aria-pressed="${cell===k}" aria-label="${EN_DAY[d-1]} ${h}:00 희망 ${n}명${tk?', 배정 '+esc(tk.name):''}" style="background:${n?`color-mix(in srgb,var(--acc) ${Math.round(12+43*n/mx)}%,var(--card))`:'var(--soft)'}">${n||''}</button></td>`}).join('')}</tr>`).join('')}</tbody></table>
 ${cell?`<p class="acMeta">${enSlot(cell)}이 되는 학생 ${list.length}명 <button type="button" class="sm" id="enCellX">전체 보기</button></p>`:''}
 <div class="seg" role="group" id="enF">${[['all','전체'],['applied','배정 대기'],['waitlist','대기 명단'],['assigned','입금 기다림'],['paid_reported','입금 확인 필요'],['confirmed','확정'],['cancelled','취소']].map(([k,l])=>`<button type="button" data-f="${k}" aria-pressed="${F===k}">${l}</button>`).join('')}</div>
 ${list.length?`<ul class="acList">${list.map(r=>`<li class="go" tabindex="0" role="button" data-id="${esc(r.id)}"><div class="lrow"><b>${esc(r.name)}</b>${r.ret==='verified'?'<span class="pill ok">기존생</span>':r.ret==='self'?'<span class="pill new">기존생? 확인 필요</span>':''}<span class="pill">${EN_PLAN[r.plan]}</span><span class="pill${r.status==='paid_reported'?' new':r.status==='confirmed'?' ok':''}">${EN_ST[r.status]}</span></div>
  <p class="acMeta">${r.a_place?esc(enAs(r)):`희망 ${(r.slots||[]).length}칸 · ${EN_PL[r.place_pref]||''}`} · ${LOCN[r.locale]||'한국어판'} · 신청 ${esc(fmtD(r.created_at))}${r.user_id?'':' · 계정 삭제됨'}</p></li>`).join('')}</ul>`:'<p class="acMeta">해당하는 신청이 없어요.</p>'}`;
 const op=id=>{T.enSel=id;render()};
 v.querySelectorAll('.acList li').forEach(li=>{li.onclick=()=>op(li.dataset.id);li.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();op(li.dataset.id)}}});
 $('#enF').onclick=e=>{const b=e.target.closest('button');if(!b)return;T.enF=b.dataset.f;render()};
 v.querySelector('.enHeat').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=+b.dataset.k;T.enCell=T.enCell===k?null:k;render()};
 if($('#enCellX'))$('#enCellX').onclick=()=>{T.enCell=null;render()};
 if($('#enTerm'))$('#enTerm').onchange=e=>{T.enT=e.target.value;T.enCell=null;render()};
 $('#enSet').onclick=()=>{T.enEdit='cur';render()};$('#enNew').onclick=()=>{T.enEdit='new';render()};
 $('#enCsv').onclick=()=>{const q=x=>{let v=String(x??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'},/* 학생이 쓴 칸이 =·+·-·@로 시작하면 엑셀이 수식으로 실행 → 앞에 ' */hd=['신청일','이름','LINE','화면','방안','금액','기존생','상태','선호 장소','가능한 시간','배정','끝 5자리','고치고 싶은 점','배경','영상'];
  const rows=R.slice().sort((a,b)=>enRet(b)-enRet(a)||String(a.created_at).localeCompare(String(b.created_at))).map(r=>[fmtD(r.created_at),r.name,r.line_id,(LOCN[r.locale]||'한국어판').replace('판',''),EN_PLAN[r.plan],r.price,r.ret==='verified'?'확인':r.ret==='self'?'본인 표시':'',EN_ST[r.status],EN_PL[r.place_pref]||'',(r.slots||[]).slice().sort((a,b)=>a-b).map(enSlot).join(' / '),enAs(r),r.pay_last5||'',r.improve,r.background,r.video_url]);
  const csv='﻿'+[hd,...rows].map(r=>r.map(q).join(',')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`수강신청_${T0.code.replace(/[^\w#-]+/g,'')}_${enTpe(Date.now())}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}}

function vEnDetail(v,e,T0){const zh=e.locale==='zh-TW',single=e.plan==='single',canAs=['applied','waitlist','assigned','paid_reported'].includes(e.status)&&!!e.user_id,H=T0.hours||[];
 const rows=T.enD.rows.filter(r=>r.id!==e.id&&EN_ACT.includes(r.status));
 const dayN=d=>rows.filter(r=>r.plan!=='single'&&r.a_dow===d).length,wish=new Set(e.slots||[]);
 const byDay=[1,2,3,4,5,6,7].map(d=>[d,(e.slots||[]).filter(k=>Math.floor(k/100)===d).map(k=>k%100).sort((a,b)=>a-b)]).filter(x=>x[1].length);
 const w0=(e.slots||[]).slice().sort((a,b)=>a-b).find(k=>!rows.some(r=>r.plan!=='single'&&r.a_dow*100+r.a_hour===k)&&dayN(Math.floor(k/100))<T0.cap_per_day)||(e.slots||[])[0]||110;
 const A={dow:e.a_dow||Math.floor(w0/100),hour:e.a_hour||w0%100,date:e.a_date||'',place:e.a_place||(e.place_pref&&e.place_pref!=='any'?e.place_pref:'')};
 const vid=/^https:\/\/\S+$/.test(e.video_url||'')?`<a href="${esc(e.video_url)}" target="_blank" rel="noopener noreferrer">${esc(e.video_url)}</a>`:esc(e.video_url||'');
 v.innerHTML=`<div class="earBtns lft"><button type="button" class="sm" id="enBack">← 목록</button></div>
 <div class="ac"><div class="lrow"><h3 style="margin:0">${esc(e.name)}</h3><span class="pill">${EN_ST[e.status]}</span><span class="acMeta">${LOCN[e.locale]||LOCN.ko}</span></div>
 <dl class="enKv"><dt>방안</dt><dd>${EN_PLAN[e.plan]} ${won(e.price)}</dd><dt>기존생</dt><dd>${e.ret==='verified'?'확인됨':e.ret==='self'?'학생이 기존생이라고 표시 — 확인해 주세요':'아님(앱 판단)'}${e.ret_mark===true?' · 선생님 표시: 기존생':e.ret_mark===false?' · 선생님 표시: 아님':''}${e.old_used&&e.plan==='old'?' · ⚠ 재수강 할인을 이미 쓴 학생':''}</dd>
 <dt>LINE ID</dt><dd>${esc(e.line_id)}</dd>${e.prof_name&&e.prof_name!==e.name?`<dt>계정 이름</dt><dd>${esc(e.prof_name)}</dd>`:''}<dt>선호 장소</dt><dd>${EN_PL[e.place_pref]||''}</dd>
 <dt>가능한 시간</dt><dd>${byDay.map(([d,hs])=>`${EN_DAY[d-1]} ${hs.map(h=>h+'시').join(', ')}`).join('\n')||'–'}</dd>
 <dt>고치고 싶은 점</dt><dd>${esc(e.improve)}</dd>${e.background?`<dt>배운 경험</dt><dd>${esc(e.background)}</dd>`:''}${e.video_url?`<dt>영상</dt><dd>${vid}</dd>`:''}
 <dt>결석 규정</dt><dd>${e.absence_ok?'읽었음':'–'}</dd><dt>신청</dt><dd>${esc(fmtD(e.created_at))}</dd>${e.a_place?`<dt>배정</dt><dd><b>${esc(enAs(e))}</b></dd>`:''}
 ${e.pay_last5?`<dt>계좌 끝 5자리</dt><dd><b>${esc(e.pay_last5)}</b> (${esc(fmtD(e.pay_reported_at))})</dd>`:''}${e.app_until?`<dt>앱 이용</dt><dd>${enD(e.app_until)}까지</dd>`:''}</dl>
 ${e.user_id?`<div class="earBtns lft"><span class="acMeta">기존생인가요?</span><button type="button" class="sm" data-rt="1" aria-pressed="${e.ret_mark===true}">맞음</button><button type="button" class="sm" data-rt="0" aria-pressed="${e.ret_mark===false}">아님</button><button type="button" class="sm" data-rt="" aria-pressed="${e.ret_mark==null}">모름(앱이 판단)</button></div>`:''}
 ${!['confirmed','cancelled'].includes(e.status)?`<label class="fld">방안 바꾸기<select id="enPlan">${Object.entries(EN_PLAN).map(([k,l])=>`<option value="${k}"${e.plan===k?' selected':''}>${l} ${won(T0['price_'+k])}</option>`).join('')}</select></label>`:''}
 <p class="amsg" id="tMsg"></p></div>
 ${canAs?`<div class="ac"><h3>${e.a_place?'배정 바꾸기':'시간·장소 배정'}</h3>
 ${single?`<label class="fld">날짜<input type="date" id="enDt" value="${esc(A.date)}"></label>`:`<label class="fld">요일<select id="enDw">${[1,2,3,4,5,6,7].map(d=>`<option value="${d}"${A.dow===d?' selected':''}>${EN_DAY[d-1]}요일 (${dayN(d)}/${T0.cap_per_day}명)${byDay.some(x=>x[0]===d)?' · 학생 가능':''}</option>`).join('')}</select></label>`}
 <label class="fld">시간<select id="enHr">${H.map(h=>`<option value="${h}"${A.hour===h?' selected':''}>${h}:00</option>`).join('')}</select></label><p class="acMeta" id="enFit"></p>
 <label class="fld">장소<select id="enPl"><option value="">고르기…</option>${['dx','cks','online'].map(p=>`<option value="${p}"${A.place===p?' selected':''}>${EN_PL[p]}</option>`).join('')}</select></label>
 <label class="chk"><input type="checkbox" id="enNt" checked><span>학생에게 알림 보내기 (학생 화면 종 · 이 학생만)</span></label><p class="amsg err" id="enNtOld" hidden>알림 내용을 고친 뒤 시간·장소를 바꿨어요. 알림 속 날짜·시간·장소가 맞는지 확인해 주세요. <button type="button" class="sm" id="enNtRe">초안 다시 만들기</button></p>
 <div id="enNtW"><label class="fld">알림 제목<input type="text" id="enNtT" maxlength="120"></label><label class="fld">알림 내용 <small class="acMeta">${zh?'번체판 학생 — 번체로 보내요':e.locale==='en'?'영어판 학생 — 영어로 보내요':e.locale==='ja'?'일본어판 학생 — 일본어로 보내요':'한국어판 학생'} · 정확한 주소는 여기에만 적어요(웹에는 안 올라감)</small><textarea id="enNtB" rows="11" maxlength="4000"></textarea></label></div>
 <div class="earBtns lft"><button type="button" class="pri" id="enAs">${e.a_place?'배정 바꾸기':'배정하기'}</button></div><p class="amsg" id="enAsMsg"></p></div>`:''}
 ${['assigned','paid_reported'].includes(e.status)&&!e.user_id?'<div class="ac"><h3>입금 확인</h3><p class="acMeta">계정이 삭제된 학생이라 앱에서 입금 확인을 할 수 없어요. 환불·정리는 Supabase에서 직접 해 주세요.</p></div>':''}
 ${['assigned','paid_reported'].includes(e.status)&&e.user_id?`<div class="ac"><h3>입금 확인</h3>${e.plan==='old'&&e.ret!=='verified'?'<p class="amsg err">⚠ 재수강 할인(13,800)인데 기존생 확인이 아직 안 됐어요. 위에서 기존생 여부·방안을 먼저 확인해 주세요.</p>':''}<p class="acMeta">${e.pay_last5?`학생이 보낸 계좌 끝 5자리: <b>${esc(e.pay_last5)}</b>. 통장·LINE PAY 내역과 맞는지 확인해 주세요.`:'학생이 아직 끝 5자리를 안 보냈어요. 다른 방법으로 입금을 확인했다면 그대로 눌러도 돼요.'} ${single?'한 번 레슨은 앱 이용이 열리지 않아요.':'누르면 개강일(오늘이 개강일보다 늦으면 오늘)부터 3개월 동안 앱(회원 기능)을 쓸 수 있게 기록되고 1:1 레슨생으로 표시돼요.'}</p>
 <label class="chk"><input type="checkbox" id="enCfN" checked><span>학생에게 '신청 완료' 알림 보내기 (앱 알림함 + 폰 알림${T.settings?.notify_email_on===true?' + 이메일':''})</span></label>
 <div class="earBtns lft"><button type="button" class="pri" id="enCf">입금 확인 · ${won(e.price)}</button></div><p class="amsg" id="enCfMsg"></p></div>`:''}
 <div class="earBtns lft">${['applied','assigned','paid_reported'].includes(e.status)?'<button type="button" class="sm" data-st="waitlist">대기 명단으로</button>':''}${['assigned','paid_reported','waitlist'].includes(e.status)?'<button type="button" class="sm" data-st="applied">배정 취소(배정 대기로)</button>':''}${e.status==='cancelled'&&e.user_id?'<button type="button" class="sm" data-st="applied">다시 살리기</button>':''}${!['confirmed','cancelled'].includes(e.status)?'<button type="button" class="sm" data-st="cancelled">신청 취소</button>':''}</div>`;
 $('#enBack').onclick=()=>{T.enSel=null;render()};
 const reload=async(m)=>{render();if(m)setTimeout(()=>msg(m,2),400)};
 v.querySelectorAll('[data-rt]').forEach(b=>b.onclick=async()=>{const val=b.dataset.rt===''?null:b.dataset.rt==='1';const{error}=await sb().rpc('enroll_set_returning',{p_user:e.user_id,p_val:val});if(error)return msg(enErr(error),1);
  reload(val===false&&e.plan==='old'?(['applied','waitlist'].includes(e.status)?'저장했어요. 재수강 할인 신청은 신규생 통합으로 바뀌었어요(학생에게 LINE으로 알려 주세요).':'저장했어요. 이미 배정된 신청이라 방안은 그대로예요 — 위 ‘방안 바꾸기’로 바꿔 주세요.'):'저장했어요.')});
 if($('#enPlan'))$('#enPlan').onchange=async ev=>{const p=ev.target.value;if(!confirm(`${EN_PLAN[p]}(${won(T0['price_'+p])})으로 바꿀까요?`)){ev.target.value=e.plan;return}const{error}=await sb().rpc('enroll_set_plan',{p_id:e.id,p_plan:p});if(error){ev.target.value=e.plan;return msg(enErr(error),1)}reload('방안을 바꿨어요.')};
 v.querySelectorAll('[data-st]').forEach(b=>b.onclick=async()=>{const s=b.dataset.st;if(s==='cancelled'&&!confirm(`${e.name}님의 신청을 취소할까요? (학생에게 자동 알림은 안 가요)`))return;
  const{error}=await sb().rpc('enroll_set_status',{p_id:e.id,p_status:s});if(error)return msg(enErr(error),1);reload('바꿨어요. 필요하면 공지 탭이나 LINE으로 학생에게 알려 주세요.')});
 if(canAs){let edited=false;const cur=()=>({dow:single?null:+$('#enDw').value,hour:+$('#enHr').value,date:single?$('#enDt').value:null,place:$('#enPl').value});
  const fit=()=>{const a=cur(),k=(a.dow||0)*100+a.hour,clash=single?null:rows.find(r=>r.plan!=='single'&&r.a_dow===a.dow&&r.a_hour===a.hour);
   $('#enFit').textContent=single?'':(clash?`⚠ 그 시간에는 ${clash.name}님이 배정돼 있어요.`:wish.has(k)?'✓ 학생이 된다고 한 시간이에요.':'학생이 고른 시간은 아니에요(LINE으로 확인해 주세요).');
   if(edited)$('#enNtOld').hidden=false;/* 고친 초안은 덮어쓰지 않되, 바뀐 시간이 빠지지 않게 알림 */
   if(!edited){$('#enNtOld').hidden=true;if(a.place&&(single?a.date:1)){const tp=enTplAssign(e,T0,a);$('#enNtT').value=tp.title;$('#enNtB').value=tp.body}else{$('#enNtT').value='';$('#enNtB').value=''}}};
  fit();['#enDw','#enHr','#enPl','#enDt'].forEach(s=>{const el=$(s);if(el)el.onchange=fit});$('#enNtB').oninput=$('#enNtT').oninput=()=>{edited=true};$('#enNtRe').onclick=()=>{edited=false;fit()};
  $('#enNt').onchange=()=>{$('#enNtW').hidden=!$('#enNt').checked};
  $('#enAs').onclick=async()=>{const a=cur(),am=(x,err)=>KA.msg(x,err,'enAsMsg');if(!a.place)return am('장소를 골라 주세요.',1);if(single&&!a.date)return am('날짜를 골라 주세요.',1);
   const send=$('#enNt').checked,tt=$('#enNtT').value.trim(),tb=$('#enNtB').value.trim();
   if(send){if(!tt||!tb)return am('알림 제목·내용을 확인해 주세요.',1);if(tb.includes(EN_ADDR)||tb.includes(EN_ADDRZ))return am('알림 내용의 【 】 자리에 정확한 주소를 적어 주세요.',1);if(!$('#enNtOld').hidden&&!confirm('알림 내용을 고친 뒤 시간·장소를 바꿨어요. 알림 속 날짜·시간·장소가 맞나요?'))return}
   $('#enAs').disabled=true;const{error}=await sb().rpc('enroll_assign',{p_id:e.id,p_dow:a.dow,p_hour:a.hour,p_date:a.date||null,p_place:a.place});
   if(error){$('#enAs').disabled=false;return am(enErr(error),1)}
   let nx='';if(send){let nid;try{nid=await enNotice(e,tt,tb)}catch(x){$('#enAs').disabled=false;return am('배정은 됐지만 알림을 못 보냈어요: '+errT(x)+' — 공지 탭에서 이 학생에게 따로 보내 주세요.',1)}nx=await ntfSend(nid,{email:T.settings?.notify_email_on===true,hash:'enroll'})}
   reload(send?'배정하고 학생에게 알림을 보냈어요.'+nx:'배정했어요. (알림은 안 보냈어요)')}}
 if($('#enCf'))$('#enCf').onclick=async()=>{const cm=(x,err)=>KA.msg(x,err,'enCfMsg');if(!confirm(`${e.name}님 ${won(e.price)} 입금을 확인할까요?${single?'':' 앱 3개월 이용이 열려요.'}`))return;
  $('#enCf').disabled=true;const{data:r,error}=await sb().rpc('enroll_confirm',{p_id:e.id});if(error){$('#enCf').disabled=false;return cm(enErr(error),1)}
  let nx='';if($('#enCfN').checked){const tp=enTplConfirm(e,T0,r||{});let nid;try{nid=await enNotice(e,tp.title,tp.body)}catch(x){return cm('확정은 됐지만 알림을 못 보냈어요: '+errT(x),1)}nx=await ntfSend(nid,{email:T.settings?.notify_email_on===true,hash:'enroll'})}
  reload('입금을 확인했어요.'+(single?'':' 앱 이용이 열렸어요.')+nx)}}

function vEnTerm(v,T0){const N=!T0,x=T0||{code:'',class_start:'',class_end:'',break_start:'',break_end:'',deadline:'',price_old:13800,price_new:14400,price_single:3000,cap_per_day:5,open:false};
 const inp=(id,l,type,val,extra='')=>`<label class="fld">${l}<input type="${type}" id="${id}" value="${esc(val??'')}"${extra}></label>`;
 v.innerHTML=`<div class="earBtns lft"><button type="button" class="sm" id="enBack">← 수강신청</button></div><div class="ac"><h3>${N?'새 기수 만들기':esc(x.code)+' 설정'}</h3>
 ${inp('etC','기수 이름 (예: VFV #17)','text',x.code,' maxlength="40"')}${inp('etS','수업 시작','date',x.class_start)}${inp('etE','수업 끝','date',x.class_end)}
 ${inp('etBs','쉬는 기간 시작 (없으면 비움)','date',x.break_start)}${inp('etBe','쉬는 기간 끝','date',x.break_end)}${inp('etD','신청 마감 (그날 23:59, 대만 시간)','date',x.deadline?enTpe(x.deadline):'')}
 ${inp('etPo','기존생 재수강 가격 (NT$)','number',x.price_old,' min="0" step="100"')}${inp('etPn','신규생 가격 (NT$)','number',x.price_new,' min="0" step="100"')}${inp('etPs','한 번 레슨 가격 (NT$)','number',x.price_single,' min="0" step="100"')}${inp('etCap','하루 최대 인원','number',x.cap_per_day,' min="1" max="11"')}
 <label class="chk"><input type="checkbox" id="etO"${x.open?' checked':''}><span>신청 받기 (켜 두면 마감일까지 학생이 신청할 수 있어요)</span></label>
 <label class="fld">학생에게 보이는 입금 안내 (계좌·LINE PAY 방법)<textarea id="etPay" rows="5" maxlength="2000" placeholder="예) 계좌이체: (은행·지점) (계좌번호) (예금주)\nLINE PAY: …">${esc(x.pay_info||'')}</textarea></label>
 <p class="acMeta">입금 안내는 시간이 배정된 학생에게만 보여요(4단계 화면·배정 알림 초안). 수업 주소는 여기 적지 말고 배정 알림에만 적어 주세요. 학생 화면 첫 카드·방문자 안내의 날짜·가격(index.html ENROLL_UNTIL·cat_enroll_d, enroll.js TERM0)은 새 기수 때 코드에서 바꿔야 해요.</p>
 <div class="earBtns lft"><button type="button" class="pri" id="etSave">저장</button></div><p class="amsg" id="tMsg"></p></div>`;
 $('#enBack').onclick=()=>{T.enEdit=null;render()};
 $('#etSave').onclick=async()=>{const g=id=>$('#'+id).value.trim(),n=id=>Math.round(+$('#'+id).value);
  const p={id:N?null:x.id,code:g('etC'),class_start:g('etS'),class_end:g('etE'),break_start:g('etBs'),break_end:g('etBe'),deadline:g('etD')?g('etD')+'T23:59:59+08:00':'',price_old:n('etPo'),price_new:n('etPn'),price_single:n('etPs'),cap_per_day:n('etCap'),open:$('#etO').checked,pay_info:$('#etPay').value.trim()};
  if(!p.code||!p.class_start||!p.class_end||!p.deadline)return msg('기수 이름·수업 시작·끝·마감을 채워 주세요.',1);if(p.class_end<p.class_start)return msg('수업 끝이 시작보다 앞이에요.',1);
  if(!!p.break_start!==!!p.break_end||(p.break_start&&p.break_end<p.break_start))return msg('쉬는 기간은 시작·끝을 함께, 끝이 시작 뒤로 적어 주세요.',1);
  if(!(p.cap_per_day>=1&&p.cap_per_day<=11)||[p.price_old,p.price_new,p.price_single].some(z=>!(z>=0)))return msg('가격·하루 최대 인원을 확인해 주세요.',1);
  $('#etSave').disabled=true;const{data:id,error}=await sb().rpc('enroll_term_save',{p});if(error){$('#etSave').disabled=false;return msg(enErr(error),1)}
  T.enT=id;T.enEdit=null;render()}}

window.KWT={open:async()=>{P.hidden=false;$('#tView').innerHTML='<p class="amsg">불러오는 중…</p>';$('#tClose').focus();await loadNames();render()}};
})();

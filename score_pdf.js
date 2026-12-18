/* 金仁馨工作坊 — 악보 PDF 읽기(v1.26, 2026-12-14 Kim 선택 'PDF 속 음표를 직접 읽기, Logic·Sibelius부터')
   악보 프로그램이 내보낸 PDF(음표가 글꼴 글자·선·도형으로 들어 있는 것)에서 오선·음표 머리·줄기·빔·꼬리·쉼표·임시표·점·붙임줄·가사 위치를 읽어
   songs.js의 '내 악보'와 같은 모양으로 돌려줌. 이 기기 안에서만 계산(서버·AI로 안 보냄). 스캔·사진 PDF는 못 읽음(글자가 없음).
   한계: 한 줄에 한 성부(화음은 맨 위 음), 음표 글꼴은 아래 FT 표에 있는 것만, 박자가 바뀌어도 첫 박자로 마디를 다시 나눔, 셋잇단·꾸밈음·도돌이표·코드 기호는 안 읽음.
   리듬은 추정이라 마디 길이가 안 맞는 마디 번호를 warn으로 돌려줌. */
(()=>{'use strict';
/* 글꼴 → 글자 뜻. q 채운 머리 · x ✕ 머리 · h 2분 머리 · w 온음표 머리 · rN 쉼표(박) · rw 온쉼표(한 마디) · f1/f2 꼬리(8분/16분) · dot 점 · # b n 임시표 · G G8 F 음자리표 · 8 음자리표 아래 8 · tN 박자표 숫자 */
const FT=[
 {id:'logic',re:/AScore/i,m:{'.':'q','0':'x','-':'h','E':'r.5','D':'r1','!':'f1','"':'f1','#':'dot','Q':'#','P':'n','O':'b','&':'G',')':'8','?':'F','\\':'t4','^':'t6','`':'t8'}},
 {id:'sibelius',re:/(Helsinki|Opus|Inkpen2?|Reprise)(Special)?(Std)?$/i,no:/Text|Chords|Figured|Metronome|Roman/i,m:{'œ':'q','¿':'x','˙':'h','w':'w','‰':'r.5','Œ':'r1','Ó':'r2','∑':'rw','≈':'r.25','j':'f1','J':'f1','r':'f2','R':'f2','.':'dot','™':'dot','#':'#','b':'b','n':'n','&':'G','‹':'8','?':'F','2':'t2','3':'t3','4':'t4','6':'t6','8':'t8'}}];
const RAD={'\u2E9F':'\u6BCD','\u2EC4':'\u897F','\u2ED1':'\u9577','\u2ED8':'\u9752','\u2EDD':'\u98DF','\u2EE4':'\u9B3C','\u2EE9':'\u9EC3','\u2EED':'\u9F52'},nch=c=>{const t=String(c||'').normalize('NFKC');return t.replace(/[\u2E80-\u2EFF]/g,m=>RAD[m]||m)};/* 강희 부수·부수 보충 글자로 내보내는 글꼴(Iansui 등) */
const MUSF=/AScore|Helsinki|Opus|Inkpen|Reprise|Maestro|Petrucci|Bravura|Leland|Emmentaler/i;
const ftOf=f=>{const n=String(f||'').replace(/^[A-Z]{6}\+/,'');return FT.find(t=>t.re.test(n)&&!(t.no&&t.no.test(n)))||null};
const med=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2};
const bbox=p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(q=>{if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]});return{x0,y0,x1,y1,w:x1-x0,h:y1-y0}};
/* 다각형을 세로선 x로 잘랐을 때의 y 범위 */
function polyY(p,x){let lo=1e9,hi=-1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(Math.abs(a[0]-b[0])<1e-6){if(Math.abs(a[0]-x)<.6){lo=Math.min(lo,a[1],b[1]);hi=Math.max(hi,a[1],b[1])}continue}
  const t=(x-a[0])/(b[0]-a[0]);if(t<-1e-6||t>1+1e-6)continue;const y=a[1]+t*(b[1]-a[1]);if(y<lo)lo=y;if(y>hi)hi=y}return hi>=lo?[lo,hi]:null}
/* 한 쪽: 오선·시스템·도형 분류 */
function pageModel(P){const W=P.w,hs=[],V=[];
 P.L.forEach(l=>{const dx=Math.abs(l[0]-l[2]),dy=Math.abs(l[1]-l[3]);if(dy<.4&&dx>W*.25)hs.push({y:(l[1]+l[3])/2,x0:Math.min(l[0],l[2]),x1:Math.max(l[0],l[2])});else if(dx<.5&&dy>1)V.push({x:(l[0]+l[2])/2,y0:Math.min(l[1],l[3]),y1:Math.max(l[1],l[3])})});
 const polys=[],curves=[];P.F.forEach(f=>{const b=bbox(f.p);if(f.c){curves.push(b);return}if(f.s)return;
  if(b.h<.9&&b.w>W*.25)hs.push({y:(b.y0+b.y1)/2,x0:b.x0,x1:b.x1});/* 채운 얇은 사각형으로 그린 오선 */else if(b.w<3&&b.h>1.5)V.push({x:(b.x0+b.x1)/2,y0:b.y0,y1:b.y1});else polys.push({p:f.p,b})});
 hs.sort((a,b)=>a.y-b.y);const ys=[];hs.forEach(h=>{const l=ys[ys.length-1];if(l&&Math.abs(l.y-h.y)<.6){l.x0=Math.min(l.x0,h.x0);l.x1=Math.max(l.x1,h.x1)}else ys.push({...h})});
 const staves=[];for(let i=0;i+4<ys.length;){const g=ys.slice(i,i+5),d=g[1].y-g[0].y;if(d>2&&d<14&&[1,2,3].every(k=>Math.abs(g[k+1].y-g[k].y-d)<d*.12)){staves.push({y:g.map(v=>v.y),top:g[0].y,bot:g[4].y,sp:(g[4].y-g[0].y)/4,x0:Math.min(...g.map(v=>v.x0)),x1:Math.max(...g.map(v=>v.x1))});i+=5}else i++}
 /* 시스템: 왼쪽 긴 세로선(또는 마디줄)이 함께 꿰는 오선끼리 */
 const par=staves.map((_,i)=>i),find=i=>par[i]===i?i:(par[i]=find(par[i]));
 V.forEach(v=>{let f=-1;staves.forEach((s,i)=>{if(v.x>=s.x0-4*s.sp&&v.x<=s.x1+s.sp&&v.y0<=s.top+s.sp&&v.y1>=s.bot-s.sp){if(f<0)f=i;else par[find(i)]=find(f)}})});
 /* 큰보표(피아노): 오선 안쪽의 마디줄이 두 오선을 꿰면 한 묶음 */
 staves.forEach((s,i)=>{s.sys=find(i);s.gr=-1});
 V.forEach(v=>{const hit=[];staves.forEach((s,i)=>{if(v.x>s.x0+3*s.sp&&v.x<=s.x1+.5&&v.y0<=s.top+.4*s.sp&&v.y1>=s.bot-.4*s.sp)hit.push(i)});if(hit.length>1)hit.forEach(i=>{staves[i].gr=hit[0]})});
 const systems=[];staves.forEach((s,i)=>{let g=systems.find(x=>x.id===s.sys);if(!g){g={id:s.sys,st:[]};systems.push(g)}g.st.push(s)});
 return{W,staves,systems,V,polys,curves,G:P.G}}
function readStaff(M,S,st,ctx){const sp=S.sp,hw=1.18*sp,inX=x=>x>=S.x0-.5&&x<=S.x1+.5;
 /* 이 오선에 가장 가까운 음악 글자 */
 const near=g=>{const y=g[3];let best=null,bd=1e9;M.staves.forEach(o=>{if(g[2]<o.x0-6*o.sp||g[2]>o.x1+o.sp)return;const d=y<o.top?o.top-y:y>o.bot?y-o.bot:0;if(d<bd){bd=d;best=o}});return best===S&&bd<6.5*sp};
 const mg=[];M.G.forEach(g=>{const t=ftOf(g[0]);if(!t)return;const k=t.m[g[1]];if(!near(g))return;if(!k){ctx.unk[g[1]]=(ctx.unk[g[1]]||0)+1;return}mg.push({k,x:g[2],y:g[3],sz:g[4]})});
 const szs=mg.filter(g=>'qxhw'.includes(g.k)).map(g=>g.sz),msz=med(szs)||0;
 const heads=mg.filter(g=>'qxhw'.includes(g.k)&&g.sz>=msz*.85&&inX(g.x));/* 작은 머리(꾸밈음)는 뺌 */
 const small=mg.filter(g=>'qxhw'.includes(g.k)&&g.sz<msz*.85).map(g=>({x:g.x,cy:g.y,w:hw*g.sz/msz}));
 /* 머리 글자의 기준선 보정: 줄·칸에서 벗어난 정도의 중앙값 */
 const fr=heads.map(h=>{const p=(S.bot-h.y)/(sp/2);return p-Math.round(p)}),off=med(fr);heads.forEach(h=>{h.st=Math.round((S.bot-h.y)/(sp/2)-off);h.cy=S.bot-h.st*sp/2});
 /* 마디줄 */
 const isStem=v=>heads.some(h=>(Math.abs(v.x-h.x)<.4*sp||Math.abs(v.x-(h.x+hw))<.4*sp)&&(Math.abs(h.cy-v.y0)<.7*sp||Math.abs(h.cy-v.y1)<.7*sp))||small.some(h=>v.x>h.x-.4*sp&&v.x<h.x+h.w+.4*sp&&h.cy>v.y0-.7*sp&&h.cy<v.y1+.7*sp&&v.y1-v.y0<7*sp);/* 오선을 다 가로지르는 긴 줄기는 마디줄이 아님 */
 let bl=M.V.filter(v=>v.x>S.x0+sp&&v.x<=S.x1+.6&&v.y0<=S.top+.3*sp&&v.y1>=S.bot-.3*sp&&!isStem(v)).map(v=>v.x).sort((a,b)=>a-b);bl=bl.filter((x,i)=>i===0||x-bl[i-1]>1.6*sp);if(!bl.length||S.x1-bl[bl.length-1]>3*sp)bl.push(S.x1);
 /* 줄기 */
 const stems=M.V.filter(v=>inX(v.x)&&v.y1-v.y0>=1.8*sp&&v.y1-v.y0<9*sp&&(isStem(v)||!(v.y0<=S.top+.3*sp&&v.y1>=S.bot-.3*sp)));
 const beams=M.polys.filter(p=>p.b.w>=.7*sp&&p.b.x1>=S.x0&&p.b.x0<=S.x1);
 heads.forEach(h=>{let best=null,bd=1e9;stems.forEach(s=>{const d=Math.min(Math.abs(s.x-h.x),Math.abs(s.x-(h.x+hw)));if(d>.4*sp)return;if(h.cy<s.y0-.5*sp||h.cy>s.y1+.5*sp)return;const e=Math.min(Math.abs(h.cy-s.y0),Math.abs(h.cy-s.y1));if(e<bd){bd=e;best=s}});
  h.lv=0;if(!best)return;h.stem=best;h.sx=best.x;(best.hd=best.hd||[]).push(h)});
 /* 줄기마다: 머리가 없는 쪽 끝이 줄기 끝. 그 끝에 닿는 빔 줄 수·꼬리 = 8분(1)·16분(2) */
 stems.forEach(s=>{if(!s.hd)return;const lo=Math.min(...s.hd.map(h=>h.cy)),hi=Math.max(...s.hd.map(h=>h.cy)),up=lo-s.y0>s.y1-hi,tip=up?s.y0:s.y1,cs=[];s.up=up;
  beams.forEach(p=>{if(s.x<p.b.x0-.35*sp||s.x>p.b.x1+.35*sp)return;const r=polyY(p.p,Math.max(p.b.x0,Math.min(p.b.x1,s.x)));if(!r)return;const th=r[1]-r[0],c=(r[0]+r[1])/2;if(th<.25*sp||th>.9*sp)return;
   if(up?(c<tip-.5*sp||c>tip+2.1*sp):(c>tip+.5*sp||c<tip-2.1*sp))return;if(up?c>lo-.8*sp:c<hi+.8*sp)return;if(!cs.some(v=>Math.abs(v-c)<.3*sp))cs.push(c)});
  s.lv=cs.length});
 mg.filter(g=>g.k==='f1'||g.k==='f2').forEach(f=>{let best=null,bd=.9*sp;stems.forEach(s=>{if(!s.hd)return;const d=Math.abs(f.x-s.x);if(d<bd&&f.y>s.y0-1.2*sp&&f.y<s.y1+1.2*sp){bd=d;best=s}});
  if(best){best.lv=Math.max(best.lv,f.k==='f2'?2:1);return}
  let bh=null;bd=.5*sp;heads.forEach(h=>{if(h.stem||h.k==='w'||h.k==='h')return;const d=Math.min(Math.abs(f.x-h.x),Math.abs(f.x-(h.x+hw)));if(d<bd&&Math.abs(f.y-h.cy)<5*sp){bd=d;bh=h}});if(bh)bh.lv=Math.max(bh.lv,f.k==='f2'?2:1)});
 heads.forEach(h=>{if(h.stem)h.lv=h.stem.lv});
 const dots=mg.filter(g=>g.k==='dot'),accs=mg.filter(g=>g.k==='#'||g.k==='b'||g.k==='n');
 heads.forEach(h=>{h.d=(h.k==='w'?4:h.k==='h'?2:1)/Math.pow(2,h.k==='w'||h.k==='h'?0:Math.min(3,h.lv));
  if(dots.some(d=>d.x>h.x+hw+.05*sp&&d.x<h.x+hw+1.7*sp&&Math.abs(d.y-h.cy)<.8*sp&&!(d.u=0)))h.d*=1.5;
});
 /* 쉼표 */
 const rests=mg.filter(g=>g.k[0]==='r'&&inX(g.x)&&g.sz>=msz*.85).map(g=>({r:1,x:g.x,full:g.k==='rw',d:g.k==='rw'?0:+g.k.slice(1)}));
 rests.forEach(r=>{if(!r.full&&dots.some(d=>d.x>r.x+.6*sp&&d.x<r.x+2.2*sp&&d.y>S.top&&d.y<S.bot))r.d*=1.5});
 M.polys.forEach(p=>{const b=p.b;if(b.w<.9*sp||b.w>1.9*sp||b.h<.35*sp||b.h>.75*sp||b.y0<S.top-.2*sp||b.y1>S.bot+.2*sp||!inX(b.x0))return;if(p.p.some(q=>Math.abs(q[1]-b.y0)>.05&&Math.abs(q[1]-b.y1)>.05))return;
  if(stems.some(s=>s.x>b.x0-.5*sp&&s.x<b.x1+.5*sp))return;if(Math.abs(b.y0-S.y[1])<.25*sp)rests.push({r:1,x:b.x0,full:true,d:0});else if(Math.abs(b.y1-S.y[2])<.25*sp)rests.push({r:1,x:b.x0,d:2})});
 /* 음자리표·조표·박자표 */
 const clef=mg.filter(g=>(g.k==='G'||g.k==='F')&&g.x<S.x0+7*sp)[0];if(clef){ctx.clef=clef.k==='G'&&mg.some(g=>g.k==='8'&&Math.abs(g.x-clef.x)<3*sp&&g.y>clef.y)?'G8':clef.k}
 if(ctx.clef==='G8')ctx.g8=true;const base={G:30,G8:30,F:18}[ctx.clef||'G'];/* 8 붙은 높은음자리표는 적힌 높이대로(실제 소리는 한 옥타브 아래) — 같은 곡 안에서 8이 붙었다 안 붙었다 하는 악보가 있음 */
 /* 조표: 음자리표 바로 뒤에, 표준 차례·자리(♭ B E A D G C F / ♯ F C G D A E B)로 촘촘히 놓인 임시표. 음에 붙이기보다 먼저 읽음(줄 첫 음이 조표에 가까우면 조표가 그 음의 임시표로 먹히던 것 — 검토자 2026-12-14) */
 const accL=a=>(((base+Math.round((S.bot-a.y)/(sp/2)-off))%7)+7)%7,ORD={b:[6,2,5,1,4,0,3],'#':[3,0,4,1,5,2,6]},byHead=a=>heads.some(h=>{const dx=h.x-a.x;return dx>.2*sp&&dx<2.8*sp&&Math.abs(a.y-h.cy)<.6*sp});
 const ksAt=(x,gap,prev)=>{const c=accs.filter(a=>!a.used&&a.x>x).sort((a,b)=>a.x-b.x),ks=[];let px=x,kind=null,n=0;
  for(const a of c){if(a.x-px>gap||ks.length>=14)break;if(a.k!=='n'){if(kind&&a.k!==kind)break;if(accL(a)!==ORD[a.k][n])break;kind=a.k;n++}else if(kind)break;ks.push(a);px=a.x;gap=1.6*sp}
  if(!ks.length)return null;const val=k=>{const r=k.filter(a=>a.k!=='n');return !r.length?0:r[0].k==='#'?r.length:-r.length};
  /* 마지막 것이 바로 뒤 음의 임시표일 수도 있음: 빼야 앞 줄의 조와 같아질 때만 뺌 */
  if(prev!=null&&val(ks)!==prev&&byHead(ks[ks.length-1])&&val(ks.slice(0,-1))===prev)ks.pop();
  if(!ks.length)return null;ks.forEach(a=>{a.used=1});return val(ks)};
 if(clef){const f=ksAt(clef.x,6*sp,ctx.fif==null?null:ctx.cur);ctx.cur=f==null?0:f;if(ctx.fif==null)ctx.fif=ctx.cur}
 heads.forEach(h=>{let a=null,ad=1e9;accs.forEach(c=>{if(c.used)return;const dx=h.x-c.x;if(dx>.2*sp&&dx<2.8*sp&&Math.abs(c.y-h.cy)<.6*sp&&dx<ad){ad=dx;a=c}});if(a){h.acc=a.k;a.used=1}});
 /* 줄 중간에서 조가 바뀜: 마디줄 바로 뒤, 음에 붙지 않은 임시표 묶음 */
 const kch=[];bl.forEach(x=>{const f=ksAt(x,2.4*sp,null);if(f!=null)kch.push({x,f})});
 const tg=mg.filter(g=>g.k[0]==='t'&&g.y>=S.top-.5*sp&&g.y<=S.bot+.5*sp).sort((a,b)=>a.x-b.x),ts=[];
 tg.forEach(g=>{const p=ts.find(t=>Math.abs(t.x-g.x)<1.2*sp);if(p)p.g.push(g);else ts.push({x:g.x,g:[g]})});
 ts.forEach(t=>{if(t.g.length!==2)return;t.g.sort((a,b)=>a.y-b.y);t.nb=+t.g[0].k.slice(1);t.den=+t.g[1].k.slice(1)});
 /* 마디마다 음·쉼표 */
 const tup=M.G.filter(g=>g[1]==='3'&&/AScore|Helsinki|Opus|Inkpen|Reprise/i.test(g[0])&&g[4]<msz*.75&&g[3]>S.top-5*sp&&g[3]<S.bot+5*sp&&near(g));
 const ev=[];const used=new Set();
 heads.sort((a,b)=>a.x-b.x||a.cy-b.cy).forEach((h,i)=>{if(used.has(i))return;let top=h;heads.forEach((o,j)=>{if(j<=i||used.has(j))return;if((h.stem&&o.stem===h.stem)||Math.abs(o.x-h.x)<.45*sp){used.add(j);if(o.cy<top.cy)top=o}});ev.push(top)});
 rests.forEach(r=>ev.push(r));ev.sort((a,b)=>a.x-b.x);
 const bars=[];let x0=S.x0;bl.forEach(x1=>{const b={ev:ev.filter(e=>e.x>=x0-.2&&e.x<x1-.2),x0,x1};const t=ts.find(t=>t.nb&&t.x>=x0-2.5*sp&&t.x<x1-.2);if(t){b.ts=[t.nb,t.den]}
  /* 셋잇단: 작은 '3' 아래(위)에 가운데가 오는, 길이 합이 3/4·1.5·3박인 이어진 음들 → 2/3 길이 */
  tup.filter(g=>g[2]>=x0&&g[2]<x1).forEach(g=>{const cx=g[2]+g[4]*.25;let best=null,bd=1.6*sp;for(let i=0;i<b.ev.length;i++){let sum=0;for(let j=i;j<b.ev.length&&j<i+6;j++){const e=b.ev[j];if(e.tu||e.full)break;sum+=e.d;if(j===i)continue;if(![.75,1.5,3].some(v=>Math.abs(sum-v)<1e-6))continue;
     const d=Math.abs((b.ev[i].x+e.x+hw)/2-cx)+(j-i===2?0:.01);if(d<bd){bd=d;best=[i,j]}}}
   if(best)for(let i=best[0];i<=best[1];i++){b.ev[i].tu=1;b.ev[i].d*=2/3}});
  const kc=kch.find(k=>Math.abs(k.x-x0)<.5);if(kc)b.key=kc.f;bars.push(b);x0=x1});
 if(bars.length&&!bars[0].ev.length&&bars[0].x1-bars[0].x0<12*sp&&!heads.some(h=>h.x<bars[0].x1))bars.shift();/* 음자리표만 있는 첫 칸 */
 {const lb=bars[bars.length-1];if(bars.length>1&&lb&&!lb.ev.length&&lb.x1-lb.x0<12*sp&&(lb.key!=null||lb.ts||accs.some(a=>a.x>lb.x0&&a.x<lb.x1)))bars.pop()}/* 줄 끝 겹세로줄 뒤 '다음 줄 조표·박자표 예고'만 있는 좁은 칸(Sibelius). 쉼표도 안 그린 진짜 빈 마디(Logic)는 남김 — 마디로 세면 빈 마디가 끼어듦(검토자 2차) */
 /* 가사: 오선 아래 가장 가까운 큰 글자 줄 */
 const below=M.staves.filter(o=>o.top>S.bot&&o.x0<S.x1&&o.x1>S.x0).sort((a,b)=>a.top-b.top)[0],lim=Math.min(S.bot+11*sp,below?below.top-1.5*below.sp:1e9);
 const tx=M.G.filter(g=>!MUSF.test(g[0])&&g[3]>S.bot+1.2*sp&&g[3]<lim&&g[2]>S.x0&&g[2]<S.x1+sp).map(g=>[g[0],nch(g[1]),g[2],g[3],g[4]]).filter(g=>/[\p{L}\p{N}\u2E80-\u2FDF]/u.test(g[1])),lines=[];
 tx.forEach(g=>{let l=lines.find(l=>Math.abs(l.y-g[3])<1.2);if(!l){l={y:g[3],g:[],sz:g[4]};lines.push(l)}l.g.push(g)});
 lines.forEach(l=>{l.sz=med(l.g.map(g=>g[4]))});const cand=lines.filter(l=>!/^[\d\s.,()\-]+$/.test(l.g.map(g=>g[1]).join(''))),/* 숫자뿐인 줄 = 다음 줄 위 마디 번호 */mx=Math.max(0,...cand.map(l=>l.sz)),ln=cand.filter(l=>l.sz>=mx*.9).sort((a,b)=>a.y-b.y)[0];
 const lyr=[];if(ln){const cjk=/[぀-ヿ㐀-鿿가-힣ｦ-ﾟ]/;let cur=null;ln.g.sort((a,b)=>a[2]-b[2]).forEach(g=>{const w=g[4]*(cjk.test(g[1])?1:.5);if(cur&&!cjk.test(g[1])&&!cur.c&&g[2]-cur.x1<g[4]*.3){cur.s+=g[1];cur.x1=g[2]+w;return}cur={s:g[1],x0:g[2],x1:g[2]+w,c:cjk.test(g[1])};lyr.push(cur)})}
 const fif0=ctx.cur;if(kch.length)ctx.cur=kch[kch.length-1].f;
 return{bars,base,lyr,hw,sp,fif:fif0,curves:M.curves}}
/* 전체: pages = [{w,h,L:[[x1,y1,x2,y2,굵기]],F:[{p:[[x,y]…],c:곡선?,s:선만?}],G:[[글꼴,글자,x,y,크기]]}] */
function analyze(pages,fname){const Ms=pages.map(pageModel),sysAll=[];Ms.forEach(M=>M.systems.forEach(g=>{g.st.sort((a,b)=>a.top-b.top);g.M=M}));
 Ms.forEach(M=>M.systems.sort((a,b)=>a.st[0].top-b.st[0].top).forEach(g=>sysAll.push(g)));
 if(!sysAll.length)throw 'noscore';
 /* 파트: 혼자 선 줄은 왼쪽 이름으로(쉬는 줄을 숨기는 악보는 줄마다 구성이 달라짐), 이름이 없으면 앞 줄의 같은 자리 이름을 잇고, 마디줄로 묶인 줄은 자리 차례로 */
 const nm=(M,S)=>M.G.filter(g=>!ftOf(g[0])&&g[2]<S.x0-1&&g[3]>S.top-S.sp&&g[3]<S.bot+1.5*S.sp).sort((a,b)=>a[2]-b[2]).map(g=>nch(g[1])).join('').trim().slice(0,30);
 const keys=[],names={};let prevS=[];
 sysAll.forEach(g=>{let gi=0,si=0;const curS=[];g.keys=g.st.map(S=>{const n=nm(g.M,S);let k;if(S.gr>=0){k='g'+gi++;if(n&&!names[k])names[k]=n}else{k=n?'n:'+n:prevS[si]||'s'+si;if(n)names[k]=n;curS.push(k);si++}return k});
  if(curS.length)prevS=curS;g.keys.forEach(k=>{if(!keys.includes(k))keys.push(k)})});
 const K=keys.length;
 const parts=[];let anyGlyph=false,ts0=null;const unk={};
 for(let k=0;k<K;k++){const ctx={clef:null,fif:null,cur:0,unk:{}},notes=[],warn=[];let t=0,nb=0,nbCur=0,bi=0,acc={},lastNote=null,carry=null,name='',mc=0;const all=[];
  sysAll.forEach(g=>{const idx=g.keys.indexOf(keys[k]);if(idx<0){const r=readStaff(g.M,g.st[0],0,{clef:null,fif:0,unk:{}});all.push({bars:r.bars.map(b=>({ev:[],x0:b.x0,x1:b.x1,ts:b.ts})),lyr:[],curves:[],sp:1,hw:1,base:30,empty:1});return}
   all.push(readStaff(g.M,g.st[idx],idx,ctx))});name=names[keys[k]]||'';
  /* 박자: 박자표 숫자, 없으면 마디 길이에서 */
  const first=all.flatMap(r=>r.bars).find(b=>b.ts);if(first){nb=first.ts[0]*4/first.ts[1];if(first.ts[1]!==4&&!(first.ts[0]===2&&first.ts[1]===2))ts0=first.ts}
  if(!first||!(nb>=1&&nb<=8)){/* 박자표를 못 찾았을 때만 마디 길이에서 어림(v1.44: 5/4·6/8·12/8은 박자표 그대로) */const c={};all.forEach(r=>r.bars.forEach(b=>{const s=b.ev.reduce((a,e)=>a+(e.full?0:e.d),0);if([2,3,4].includes(s))c[s]=(c[s]||0)+1}));nb=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||4}
  nbCur=nb;let kf=0;const keyAlt=L=>{const f=kf,sh=[3,0,4,1,5,2,6],fl=[6,2,5,1,4,0,3];return f>0&&sh.slice(0,f).includes(L)?1:f<0&&fl.slice(0,-f).includes(L)?-1:0};
  all.forEach(r=>{const sung=[];if(!r.empty)kf=r.fif||0;r.bars.forEach(b=>{bi++;if(b.key!=null)kf=b.key;if(b.ts){const q=b.ts[0]*4/b.ts[1];if(Math.abs(q-nbCur)>1e-6&&bi>1)mc++;if(q>0&&q<=8)nbCur=q}acc={};let p=0,sum=0,has=false;
    b.ev.forEach(e=>{if(e.r){if(e.full){p=nbCur;sum=nbCur}else{p+=e.d;sum+=e.d}return}has=true;anyGlyph=true;const s=r.base+e.st,L=((s%7)+7)%7,o=Math.floor(s/7),on=t+Math.min(p,nbCur);p+=e.d;sum+=e.d;
     /* 붙임줄: 같은 자리의 음 사이에 작은 호. 임시표 결정보다 먼저 봄 — 마디가 바뀌면 임시표가 풀리지만 붙임줄로 이어진 음은 앞 음 그대로(검토자 2차) */
     const c0=carry||lastNote;if(c0&&c0.s===s&&!e.acc&&Math.abs(c0.on+c0.d-on)<1e-6){const A=carry?null:lastNote,tie=r.curves.some(c=>c.h<2.2*r.sp&&Math.abs((c.y0+c.y1)/2-e.cy)<2.6*r.sp&&c.x1>e.x-1.2*r.sp&&c.x1<e.x+r.hw+.3*r.sp&&(A?c.x0>A.hx+.2*r.sp&&c.x0<A.hx+r.hw+1.4*r.sp:c.x0<e.x-1.5*r.sp));if(tie){c0.d+=e.d;carry=null;lastNote=c0;lastNote.hx=e.x;return}}
     let a;if(e.acc){a=e.acc==='#'?1:e.acc==='b'?-1:0;acc[s]=a}else a=s in acc?acc[s]:keyAlt(L);
     const n={on,d:e.d,L,a,o,ly:'',hx:e.x,lx:e.x,cy:e.cy,s};
     carry=null;notes.push(n);sung.push(n);lastNote=n});
    if(has&&Math.abs(sum-nbCur)>1e-3)warn.push(bi);t+=nbCur});
   /* 줄 끝에서 다음 줄로 넘어가는 붙임줄 */
   carry=null;if(lastNote&&r.bars.length){const xe=r.bars[r.bars.length-1].x1;if(r.curves.some(c=>c.h<2.2*r.sp&&Math.abs((c.y0+c.y1)/2-lastNote.cy)<2.6*r.sp&&c.x0>lastNote.hx+.2*r.sp&&c.x0<lastNote.hx+r.hw+1.4*r.sp&&c.x1>xe-1.2*r.sp))carry=lastNote}
   /* 가사를 가장 가까운 음에 */
   r.lyr.forEach(w=>{const cx=(w.x0+Math.min(w.x1,w.x0+r.sp*2.4))/2;let best=null,bd=2.6*r.sp;sung.forEach(n=>{const d=Math.abs(n.lx+r.hw/2-cx);if(d<bd){bd=d;best=n}});if(best)best.ly+=w.s})});
  Object.keys(ctx.unk).forEach(c=>unk[c]=(unk[c]||0)+ctx.unk[c]);
  if(notes.length)parts.push({name:(name||'').slice(0,30)||('Part '+(k+1)),notes:notes.map(n=>({on:n.on,d:n.d,L:n.L,a:n.a,o:n.o,ly:n.ly.replace(/\s+/g,'')})),lyr:notes.filter(n=>n.ly).length,harm:[],warn,bars:bi,nb,fif:ctx.fif||0,mc,g8:!!ctx.g8})}
 if(!parts.length)throw anyGlyph?'empty':'noglyph';
 const p0=parts[0];if(ts0)return{t:fname||'',by:'',nb:ts0[0],den:ts0[1],fif:0,minor:false,pk:0,harm:[],parts,unk,pdf:1};return{t:fname||'',by:'',nb:p0.nb,den:4,fif:p0.fif,minor:false,pk:0,harm:[],parts,unk,pdf:1}}
/* ── 브라우저: pdf.js로 쪽마다 선·도형·글자를 꺼냄(선생님이 PDF를 고를 때만 받음) ── */
/* pdf.js 3.11.174(Mozilla, Apache-2.0) — 선생님 로그인 토큰이 있는 화면에서 도는 외부 스크립트라 두 파일 모두 해시로 고정. 버전을 바꾸면 해시도 함께 */
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/',SRI_MAIN='sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',SRI_WORK='SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2';let libP=null;
const lib=()=>libP||(libP=new Promise((ok,no)=>{const fail=()=>{libP=null;no('lib')},tm=setTimeout(fail,20000),s=document.createElement('script');s.src=PDFJS+'pdf.min.js';s.integrity=SRI_MAIN;s.crossOrigin='anonymous';
 s.onload=async()=>{try{const L=window.pdfjsLib;if(!L||!(window.crypto&&crypto.subtle))throw 0;const buf=await (await fetch(PDFJS+'pdf.worker.min.js',{credentials:'omit'})).arrayBuffer(),h=new Uint8Array(await crypto.subtle.digest('SHA-384',buf));let b='';h.forEach(v=>b+=String.fromCharCode(v));if(btoa(b)!==SRI_WORK)throw 0;
   L.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([buf],{type:'text/javascript'}));clearTimeout(tm);ok(L)}catch(e){clearTimeout(tm);fail()}};
 s.onerror=()=>{clearTimeout(tm);s.remove();fail()};document.head.appendChild(s)}));
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
async function extract(buf,maxPages){const L=await lib(),doc=await L.getDocument({data:buf,isEvalSupported:false,disableFontFace:true,useSystemFonts:false}).promise,out=[],O=L.OPS,N=Math.min(doc.numPages,maxPages||200);
 for(let pn=1;pn<=N;pn++){const pg=await doc.getPage(pn),vp=pg.getViewport({scale:1}),ops=await pg.getOperatorList(),P={w:vp.width,h:vp.height,L:[],F:[],G:[]};
  const base=vp.transform;let ctm=[1,0,0,1,0,0],lw=1,stack=[],path=[],cur=null,hasC=false,font=null,fsz=1,tm=[1,0,0,1,0,0],tlm=[1,0,0,1,0,0],lead=0,csp=0,wsp=0,hsc=1,rise=0;
  const pt=(x,y)=>{const m=mul(base,ctm);return[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]};
  const flush=(fill,stroke)=>{path.forEach(sub=>{if(sub.length<2)return;const p=sub.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2)]);if(stroke&&!fill){if(sub.c)P.F.push({p,c:true,s:1});else for(let i=0;i+1<p.length;i++)P.L.push([p[i][0],p[i][1],p[i+1][0],p[i+1][1],lw])}if(fill)P.F.push({p,c:!!sub.c});if(fill&&stroke&&!sub.c)for(let i=0;i+1<p.length;i++)P.L.push([p[i][0],p[i][1],p[i+1][0],p[i+1][1],lw])});path=[];cur=null};
  for(let i=0;i<ops.fnArray.length;i++){const fn=ops.fnArray[i],a=ops.argsArray[i];
   if(fn===O.save)stack.push({ctm,lw,font,fsz,lead,csp,wsp,hsc,rise});else if(fn===O.restore){const s=stack.pop();if(s)({ctm,lw,font,fsz,lead,csp,wsp,hsc,rise}=s)}
   else if(fn===O.paintFormXObjectBegin){stack.push({ctm,lw,font,fsz,lead,csp,wsp,hsc,rise});if(a&&a[0]&&a[0].length===6)ctm=mul(ctm,a[0])}else if(fn===O.paintFormXObjectEnd){const s=stack.pop();if(s)({ctm,lw,font,fsz,lead,csp,wsp,hsc,rise}=s)}
   else if(fn===O.beginAnnotation){/* PDF 편집기로 얹은 글자(가사를 주석으로 적은 악보) */stack.push({ctm,lw,font,fsz,lead,csp,wsp,hsc,rise});ctm=[1,0,0,1,0,0];if(a&&a[2]&&a[2].length===6)ctm=mul(ctm,a[2]);if(a&&a[3]&&a[3].length===6)ctm=mul(ctm,a[3]);lw=1;csp=wsp=rise=0;hsc=1}else if(fn===O.endAnnotation){const s=stack.pop();if(s)({ctm,lw,font,fsz,lead,csp,wsp,hsc,rise}=s)}
   else if(fn===O.transform)ctm=mul(ctm,a);else if(fn===O.setLineWidth)lw=a[0];
   else if(fn===O.constructPath){const sub=a[0],d=a[1];let j=0;sub.forEach(op=>{if(op===O.moveTo){cur=[pt(d[j],d[j+1])];path.push(cur);j+=2}else if(op===O.lineTo){cur&&cur.push(pt(d[j],d[j+1]));j+=2}
      else if(op===O.curveTo){if(cur){cur.push(pt(d[j],d[j+1]),pt(d[j+2],d[j+3]),pt(d[j+4],d[j+5]));cur.c=1}j+=6}else if(op===O.curveTo2||op===O.curveTo3){if(cur){cur.push(pt(d[j],d[j+1]),pt(d[j+2],d[j+3]));cur.c=1}j+=4}
      else if(op===O.rectangle){const x=d[j],y=d[j+1],w=d[j+2],h=d[j+3];cur=[pt(x,y),pt(x+w,y),pt(x+w,y+h),pt(x,y+h),pt(x,y)];path.push(cur);cur=null;j+=4}else if(op===O.closePath){if(cur&&cur.length)cur.push(cur[0])}})}
   else if(fn===O.fill||fn===O.eoFill)flush(true,false);else if(fn===O.stroke||fn===O.closeStroke)flush(false,true);else if(fn===O.fillStroke||fn===O.eoFillStroke||fn===O.closeFillStroke||fn===O.closeEOFillStroke)flush(true,true);else if(fn===O.endPath)flush(false,false);
   else if(fn===O.beginText){tm=[1,0,0,1,0,0];tlm=[1,0,0,1,0,0]}
   else if(fn===O.setFont){fsz=a[1];let f=null;try{f=pg.commonObjs.get(a[0])}catch(e){}font=f||{name:a[0]}}
   else if(fn===O.setLeading)lead=a[0];else if(fn===O.setCharSpacing)csp=a[0];else if(fn===O.setWordSpacing)wsp=a[0];else if(fn===O.setHScale)hsc=a[0]/100;else if(fn===O.setTextRise)rise=a[0];
   else if(fn===O.setTextMatrix){tm=a.slice(0,6);tlm=tm.slice()}else if(fn===O.moveText){tlm=mul(tlm,[1,0,0,1,a[0],a[1]]);tm=tlm.slice()}else if(fn===O.setLeadingMoveText){lead=-a[1];tlm=mul(tlm,[1,0,0,1,a[0],a[1]]);tm=tlm.slice()}else if(fn===O.nextLine){tlm=mul(tlm,[1,0,0,1,0,-lead]);tm=tlm.slice()}
   else if(fn===O.showText||fn===O.showSpacedText||fn===O.nextLineShowText||fn===O.nextLineSetSpacingShowText){const gl=a[0]||[],nm=font&&(font.name||font.loadedName)||'',vert=font&&font.vertical;
    for(const g of gl){if(typeof g==='number'){tm=mul(tm,[1,0,0,1,-g/1000*fsz*hsc,0]);continue}if(!g)continue;const m=mul(mul(base,ctm),mul(tm,[1,0,0,1,0,rise])),x=m[4],y=m[5],sz=Math.hypot(m[2],m[3])*fsz,ch=g.unicode||'';
     if(ch&&ch.trim()&&!vert)P.G.push([nm,ch,+x.toFixed(2),+y.toFixed(2),+sz.toFixed(2)]);tm=mul(tm,[1,0,0,1,((g.width||0)/1000*fsz+csp+(g.isSpace?wsp:0))*hsc,0])}}}
  out.push(P);pg.cleanup()}
 try{doc.destroy()}catch(e){}return out}
const api={analyze,extract,FT,read:async(buf,name)=>api.analyze(await api.extract(buf),name)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.KW_SCOREPDF=api;
})();

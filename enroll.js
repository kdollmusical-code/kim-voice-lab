/* 수강신청(v1.15, 2026-12-09, Kim 계획서 '金仁馨工作坊 앱 수강신청 계획서' + 확정 시안 B+C 4단계 — CLAUDE.md 30절)
   1 방안 → 2 시간·장소(요일×시간표 여러 칸 + 선호 장소) → 3 정보(기존생은 영상 칸 없음) → 4 확인(상태·배정·입금 끝 5자리).
   - 신청은 가입·동의(v3)한 회원만. 방문자는 로그인 흔적이 없으면 Supabase를 부르지 않음(게시판과 같음) — 안내·가격은 아래 TERM0으로만 보여 줌.
   - 기존생 판별은 서버(enroll_is_returning: 선생님 표시 > 레슨 기록 > 이전 기수 확정). 앱이 모르는 기존생은 '저는 기존생이에요'로 스스로 표시 → 선생님 확인.
   - 서버: Supabase RPC enroll_*(setup/enroll_migration.sql). 표는 클라이언트 권한 0.
   - 문구는 EL(ko·zh) 한곳 — 번체판도 같은 파일(../enroll.js)을 씀. i18n 빌드 대상이 아니므로 문구를 바꾸면 ko·zh를 둘 다 고칠 것. */
(function(){
'use strict';
const LG=(document.documentElement.lang||'ko').slice(0,2).toLowerCase(),ZH=LG==='zh';/* v1.33: 언어판 ko·zh·en·ja(문구 사전도 이 넷) */
/* 방문자에게 보여 줄 기수 안내(로그인하면 서버 값으로 바뀜). 선생님이 가격·날짜를 바꾸면 여기도 맞출 것 */
const TERM0={code:'VFV #16',class_start:'2027-01-25',class_end:'2027-03-26',break_start:'2027-02-01',break_end:'2027-02-14',deadline:'2027-01-15T23:59:59+08:00',price_old:13800,price_new:14400,price_single:3000,hours:[10,11,12,13,14,15,16,17,18,19,20],accepting:true};
const HELP_IG='@v_for_musical';/* Kim 2026-12-11: LINE musiclynn 안내를 없애고 문의는 Instagram 메시지로 */
/*EL{*/const EL={
ko:{head:"1:1 보컬 레슨 수강신청",steps:["방안","시간·장소","정보","확인"],stepAria:"4단계 중 {n}단계: {s}",
 termT:"1:1 보컬 레슨",termP:"수업 {s} ~ {e}",termBr:" ({bs} ~ {be} 쉼)",termD:"신청 마감 {d} · 신청이 많으면 기존생 먼저",
 welcome:"다시 만나서 반가워요! 기존생이라 재수강 할인이 적용돼요.",
 p_old:"기존생 재수강",p_oldD:"1:1 레슨 6회 + 자율 훈련 웹사이트 3개월 무료 이용 · 한 사람 한 번",p_new:"신규생 통합 과정",p_newD:"1:1 레슨 6회 + 자율 훈련 웹사이트 3개월 무료 이용 · 정가 NT$18,000",
 oneQ:"한 번만 받아 보고 싶나요?",p_single:"한 번 레슨",p_singleD:"50분 1회 · 웹사이트 이용 미포함 · 날짜는 선생님과 따로 정해요",
 selfOld:"기존생인데 재수강 할인이 안 보여요",selfOldOn:"재수강 방안을 보여 드렸어요. 선생님이 기존생인지 확인한 뒤 적용되고, 아니면 신규생 방안으로 바뀌어요.",selfTag:"선생님 확인 필요",
 oldUsed:"재수강 할인은 한 사람에 한 번이라 이미 쓰셨어요.",
 next:"다음",nextP:"다음 · {p}",prev:"이전",
 slotsH:"수업 가능한 시간 (여러 개 골라요)",slotsP:"많이 고를수록 시간 잡기가 쉬워요. 선생님이 고정 시간 하나를 정해 드려요.",slotsS:"한 번 레슨: 편한 시간을 몇 개 고르면 선생님이 날짜를 정해 연락해요.",
 days:["월","화","수","목","금","토","일"],dayW:"{d}요일",picked:"{n}개 골랐어요",clearAll:"모두 지우기",
 placeH:"어디서 수업받고 싶어요?",pl_dx:"頂溪역 근처",pl_cks:"中正紀念堂역 근처",pl_online:"화상 수업",pl_any:"어디든 괜찮아요",placeP:"편한 곳을 고르면 선생님이 최종으로 정해요. 정확한 주소는 배정 알림으로 알려 드려요.",
 fromAcc:"이름·LINE ID는 내 계정에서 가져왔어요",name:"이름",line:"LINE ID",req:"필수",
 impRet:"지난 수업 뒤에 더 다지고 싶은 점",impNew:"스스로 고치고 싶다고 생각하는 점",
 bg:"노래를 배운 경험",bgPh:"배운 적 없어도 괜찮아요. 어떻게 연습해 왔는지 적어 주세요",
 vid:"자기소개 + 뮤지컬 자유곡(한 곡)",vidPh:"YouTube 링크 붙여 넣기",vidP:"신규생만 필요해요. 폰으로 직접 부른 영상이면 돼요.",vidOpt:"(한 번 레슨은 안 적어도 돼요)",
 retNote:"기존생은 자기소개 영상을 올리지 않아도 돼요.",
 absence:"결석 규정을 읽었어요 (6회 과정에서 최대 3번, 늦어도 전날 21:00까지 시간 변경, 당일 결석은 1회로 셈)",
 privNote:"적은 내용은 선생님만 보고, 시간 잡기와 연락에만 써요.",
 submit:"신청 보내기",saving:"보내는 중…",
 doneH:"신청을 보냈어요",stL:"상태: ",
 st_applied:"시간 배정 중",st_waitlist:"대기 명단",st_assigned:"배정 완료 · 입금 기다리는 중",st_paid_reported:"입금 확인 중",st_confirmed:"신청 완료",st_cancelled:"취소됨",
 sumPlan:"방안",sumSlots:"가능한 시간",slotsSum:"{n}개 ({f} 등)",sumPlace:"선호 장소",sumPeriod:"수업 기간",sumAs:"수업 시간",
 asW:"매주 {d}요일 {h} · {p}",asD:"{date} {h} · {p}",
 nextH:"앞으로",n1:"{d} 마감 뒤 선생님이 시간과 장소를 정해 웹사이트 알림으로 알려 드려요. 신청이 많으면 기존생 먼저예요.",n2:"알림을 받으면 입금(계좌이체·LINE PAY)하고 여기에 계좌 끝 5자리를 적어 주세요.",n3:"입금이 확인되면 개강일({s}, 그 뒤에 확인되면 확인한 날)부터 3개월 동안 자율 훈련 웹사이트를 무료로 쓸 수 있어요.",n3s:"입금이 확인되면 신청이 끝나요(한 번 레슨은 웹사이트 이용 미포함).",
 payH:"입금할 금액 {p}",payNone:"입금 방법은 선생님의 배정 알림에 적혀 있어요.",
 last5:"계좌 끝 5자리",last5Ph:"계좌 끝 5자리 (배정 알림을 받은 뒤 적어요)",last5Btn:"끝 5자리 보내기",last5Ok:"받았어요! 선생님이 입금을 확인하면 알려 드려요.",last5Bad:"숫자 5개를 적어 주세요.",last5Now:"보낸 끝 5자리: {n} · 선생님이 확인 중이에요. 바꾸려면 다시 적어 보내세요.",
 confP:"신청이 끝났어요! 선생님이 입금을 확인했어요.",appUntil:"자율 훈련 웹사이트는 {d}까지 무료로 쓸 수 있어요.",
 waitP:"지금은 자리가 다 찼어요. 대기 명단에 올렸고, 자리가 나면 선생님이 알려 드려요.",cancP:"이 신청은 취소됐어요.",
 edit:"신청 내용 고치기",cancel:"신청 취소",cancelAsk:"이 신청을 취소할까요? 마감 전이면 다시 신청할 수 있어요.",cancelled:"신청을 취소했어요.",reapply:"다시 신청하기",
 home:"처음으로",help:"신청하다가 막히면 Instagram 메시지로 선생님께 연락해 주세요: {id}",
 closedH:"신청이 마감됐어요",closedIn:"이미 신청했다면 로그인해서 배정과 입금 상태를 볼 수 있어요.",closedP:"신청은 {d}에 마감됐어요. 수업을 원하면 Instagram @v_for_musical 메시지로 선생님께 연락해 주세요.",noTerm:"지금 열린 수강신청이 없어요.",
 gateH:"로그인하면 바로 신청할 수 있어요",gateP:"신청하려면 먼저 회원 가입이 필요해요(이메일로 가입). 로그인하면 내 정보가 자동으로 채워지고, 기존생은 재수강 할인이 바로 보여요.",gateGo:"가입 · 로그인",gateC:"동의 화면 열기",
 loading:"불러오는 중…",loadFail:"서버에 연결하지 못했어요. 인터넷을 확인하고 다시 시도해 주세요.",retry:"다시 시도",retTag:"기존생",
 e_closed:"신청이 마감됐어요.",e_locked:"선생님이 이미 시간을 배정해서 고칠 수 없어요. 바꾸려면 Instagram @v_for_musical 메시지로 선생님께 연락해 주세요.",e_old_used:"재수강 할인은 한 사람에 한 번이라 이미 쓰셨어요. 신규생 방안을 골라 주세요.",e_not_returning:"재수강 방안은 기존생만 고를 수 있어요.",
 e_need_video:"신규생 방안은 영상 링크가 필요해요.",e_bad_video:"영상 링크는 https:// 로 시작해야 해요.",e_bad_slots:"시간을 하나 이상 골라 주세요.",e_bad_line:"LINE ID를 적어 주세요.",e_bad_name:"이름을 적어 주세요.",
 e_bad_improve:"고치고 싶은 점을 적어 주세요.",e_need_absence:"결석 규정에 체크해 주세요.",e_bad_place:"장소를 골라 주세요.",e_bad_plan:"방안을 골라 주세요.",e_members:"먼저 로그인하고 동의해 주세요.",e_any:"보내지 못했어요. 다시 시도해 주세요."},
zh:{head:"一對一歌唱課報名",steps:["方案","時間・地點","資料","確認"],stepAria:"第 {n} 步，共 4 步：{s}",
 termT:"一對一歌唱課",termP:"上課 {s} ～ {e}",termBr:"（{bs} ～ {be} 休息）",termD:"報名截止 {d}｜人數多時舊生優先",
 welcome:"歡迎回來！您是舊生，可享續課優惠。",
 p_old:"舊生續課",p_oldD:"一對一 6 堂＋自主訓練網站免費使用 3 個月｜每人限一次",p_new:"新生整合方案",p_newD:"一對一 6 堂＋自主訓練網站免費使用 3 個月｜原價 NT$18,000",
 oneQ:"只想上一堂？",p_single:"單堂課",p_singleD:"一堂 50 分鐘｜不含網站使用權限｜時間和老師另約",
 selfOld:"我是舊生，但沒有看到續課優惠",selfOldOn:"已顯示續課方案。老師確認您是舊生後才適用；如果不是，會改成新生方案。",selfTag:"待老師確認",
 oldUsed:"續課優惠每人限一次，您已經使用過了。",
 next:"下一步",nextP:"下一步｜{p}",prev:"上一步",
 slotsH:"可以上課的時段（可複選）",slotsP:"選越多越好排，老師會安排一個固定時段。",slotsS:"單堂課：選幾個方便的時段，老師會和您約一天。",
 days:["一","二","三","四","五","六","日"],dayW:"週{d}",picked:"已選 {n} 個時段",clearAll:"全部清除",
 placeH:"想在哪裡上課？",pl_dx:"頂溪站附近",pl_cks:"中正紀念堂站附近",pl_online:"視訊",pl_any:"都可以",placeP:"選您比較方便的地點，最後由老師安排。詳細地址會在排課通知裡告訴您。",
 fromAcc:"姓名、LINE ID 已從您的帳號帶入",name:"姓名",line:"LINE ID",req:"必填",
 impRet:"上過課後，還想加強什麼？",impNew:"您認為自己需要改善的部分",
 bg:"學唱歌的背景",bgPh:"沒學過也沒關係，寫您怎麼練習的",
 vid:"自我介紹＋音樂劇自選曲（一首）",vidPh:"貼上 YouTube 連結",vidP:"只有新生需要。用手機錄自己唱就可以。",vidOpt:"（單堂課可以不填）",
 retNote:"舊生不用上傳自我介紹影片。",
 absence:"我已閱讀請假規定（6 堂課程中最多請假三次，至少前一天 21:00 前調課，當天請假算一堂）",
 privNote:"這些資料只有老師看得到，只用來排課和聯絡您。",
 submit:"送出報名",saving:"送出中…",
 doneH:"報名已送出",stL:"狀態：",
 st_applied:"排課中",st_waitlist:"候補中",st_assigned:"排課完成・等您匯款",st_paid_reported:"確認匯款中",st_confirmed:"報名完成",st_cancelled:"已取消",
 sumPlan:"方案",sumSlots:"可上課",slotsSum:"{n} 個時段（{f} 等）",sumPlace:"地點偏好",sumPeriod:"上課期間",sumAs:"上課時間",
 asW:"每週{d} {h}・{p}",asD:"{date} {h}・{p}",
 nextH:"接下來",n1:"{d} 報名截止後，老師會排好時間和地點，在網站上通知您。人數多時舊生優先。",n2:"收到通知後匯款（轉帳・LINE PAY），在這裡輸入帳號後五碼。",n3:"確認匯款後，從開課日（{s}；若在開課後才確認，則從確認當天）起可以免費使用自主訓練網站 3 個月。",n3s:"確認匯款後就完成報名（單堂課不含網站使用權限）。",
 payH:"匯款金額 {p}",payNone:"匯款方式寫在老師的排課通知裡。",
 last5:"帳號後五碼",last5Ph:"帳號後五碼（收到排課通知後再填）",last5Btn:"送出後五碼",last5Ok:"收到了！老師確認匯款後會通知您。",last5Bad:"請輸入 5 個數字。",last5Now:"已送出後五碼：{n}・老師確認中。要更改的話重新輸入再送出。",
 confP:"報名完成！老師已確認收到匯款。",appUntil:"自主訓練網站可以免費使用到 {d}。",
 waitP:"目前已額滿，您在候補名單上。有空位時老師會通知您。",cancP:"這份報名已取消。",
 edit:"修改報名內容",cancel:"取消報名",cancelAsk:"要取消這份報名嗎？截止前可以再重新報名。",cancelled:"已取消報名。",reapply:"重新報名",
 home:"回到首頁",help:"報名遇到問題？請私訊老師的 Instagram：{id}",
 closedH:"報名已截止",closedIn:"已經報名的話，登入後可以查看排課和付款狀態。",closedP:"報名已在 {d} 截止。想上課的話，請私訊老師的 Instagram（@v_for_musical）。",noTerm:"目前沒有開放報名的課程。",
 gateH:"登入後就能報名",gateP:"報名需要先加入會員（用電子郵件就可以）。登入後會自動帶入您的資料，舊生也會直接看到續課優惠。",gateGo:"加入・登入",gateC:"打開同意頁面",
 loading:"載入中…",loadFail:"無法連線到伺服器。請確認網路後再試一次。",retry:"再試一次",retTag:"舊生",
 e_closed:"報名已截止。",e_locked:"老師已經排課，不能再修改。需要更改請私訊老師的 Instagram（@v_for_musical）。",e_old_used:"續課優惠每人限一次，您已經使用過了，請選新生方案。",e_not_returning:"續課方案只開放給舊生。",
 e_need_video:"新生方案需要附上影片連結。",e_bad_video:"影片連結要以 https:// 開頭。",e_bad_slots:"請至少選一個時段。",e_bad_line:"請填寫 LINE ID。",e_bad_name:"請填寫姓名。",
 e_bad_improve:"請寫下想改善的部分。",e_need_absence:"請勾選請假規定。",e_bad_place:"請選擇地點。",e_bad_plan:"請選擇方案。",e_members:"請先登入並完成個資同意。",e_any:"沒有送出成功，請再試一次。"},
/* v1.33 영어·일본어(2026-12-16 — 원어민 검수 전). 문구를 바꾸면 넷 다 */
en:{head:"1:1 vocal lesson sign-up",steps:["Plan", "Time · place", "Details", "Confirm"],stepAria:"Step {n} of 4: {s}",termT:"1:1 vocal lessons",termP:"Lessons {s} – {e}",termBr:" (no lessons {bs} – {be})",termD:"Sign-up deadline {d} · If many apply, returning students come first",welcome:"Welcome back! As a returning student, you get the re-enrollment discount.",p_old:"Re-enrollment (returning students)",p_oldD:"Six 1:1 lessons + 3 months’ free use of the self-practice website · once per person",p_new:"New student package",p_newD:"Six 1:1 lessons + 3 months’ free use of the self-practice website · regular price NT$18,000",oneQ:"Just want to try one lesson?",p_single:"Single lesson",p_singleD:"One 50-minute lesson · website use not included · date set separately with the teacher",selfOld:"I’m a returning student but don’t see the re-enrollment discount",selfOldOn:"We’re showing you the re-enrollment plan. It applies once the teacher confirms you’re a returning student; if not, it changes to the new student plan.",selfTag:"Teacher must confirm",oldUsed:"The re-enrollment discount is once per person, and you’ve already used it.",next:"Next",nextP:"Next · {p}",prev:"Back",slotsH:"Times you can take lessons (pick as many as you like)",slotsP:"The more you pick, the easier it is to schedule. The teacher will set one fixed time for you.",slotsS:"Single lesson: pick a few times that suit you, and the teacher will set a date and contact you.",days:["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],dayW:"{d}",picked:"{n} selected",clearAll:"Clear all",placeH:"Where would you like to have lessons?",pl_dx:"Near Dingxi Station (頂溪)",pl_cks:"Near CKS Memorial Hall Station (中正紀念堂)",pl_online:"Online (video call)",pl_any:"Anywhere is fine",placeP:"Pick the place that suits you; the teacher makes the final decision. You’ll get the exact address in the scheduling notice.",fromAcc:"Name and LINE ID were filled in from your account",name:"Name",line:"LINE ID",req:"Required",impRet:"What you’d like to work on further after your last lessons",impNew:"What you’d like to improve",bg:"Singing lesson experience",bgPh:"It’s fine if you’ve never had lessons. Tell us how you’ve been practicing",vid:"Self-introduction + one musical theater song of your choice",vidPh:"Paste a YouTube link",vidP:"Only new students need this. A video of yourself singing, filmed on your phone, is fine.",vidOpt:"(optional for a single lesson)",retNote:"Returning students don’t need to upload a self-introduction video.",absence:"I’ve read the absence policy (up to 3 absences in the 6-lesson course; reschedule by 21:00 the day before at the latest; a same-day absence counts as one lesson)",privNote:"Only the teacher sees what you enter, and it’s used only for scheduling and contacting you.",submit:"Send sign-up",saving:"Sending…",doneH:"Your sign-up has been sent",stL:"Status: ",st_applied:"Scheduling in progress",st_waitlist:"Waitlist",st_assigned:"Scheduled · waiting for payment",st_paid_reported:"Checking your payment",st_confirmed:"Sign-up complete",st_cancelled:"Canceled",sumPlan:"Plan",sumSlots:"Available times",slotsSum:"{n} slots (incl. {f})",sumPlace:"Preferred place",sumPeriod:"Lesson period",sumAs:"Lesson time",asW:"Every {d} at {h} · {p}",asD:"{date} at {h} · {p}",nextH:"What’s next",n1:"After sign-up closes on {d}, the teacher will set your time and place and let you know through a website notification. If many apply, returning students come first.",n2:"When you get the notice, pay (bank transfer or LINE PAY) and enter the last 5 digits of your account here.",n3:"Once your payment is confirmed, you can use the self-practice website free for 3 months from the first lesson day ({s}; if it’s confirmed after that, from the day it’s confirmed).",n3s:"Once your payment is confirmed, your sign-up is complete (a single lesson doesn’t include website use).",payH:"Amount to pay: {p}",payNone:"How to pay is written in the teacher’s scheduling notice.",last5:"Last 5 digits of your account",last5Ph:"Last 5 digits of your account (enter after you get the scheduling notice)",last5Btn:"Send last 5 digits",last5Ok:"Got it! We’ll let you know when the teacher confirms your payment.",last5Bad:"Please enter 5 digits.",last5Now:"Last 5 digits sent: {n} · The teacher is checking. To change them, enter and send them again.",confP:"Your sign-up is complete! The teacher has confirmed your payment.",appUntil:"You can use the self-practice website free until {d}.",waitP:"All spots are full right now. You’re on the waitlist, and the teacher will let you know if a spot opens up.",cancP:"This sign-up has been canceled.",edit:"Edit sign-up",cancel:"Cancel sign-up",cancelAsk:"Cancel this sign-up? You can sign up again before the deadline.",cancelled:"Sign-up canceled.",reapply:"Sign up again",home:"Back to Home",help:"If you get stuck signing up, message the teacher on Instagram: {id}",closedH:"Sign-up has closed",closedIn:"Already signed up? Log in to see your lesson assignment and payment status.",closedP:"Sign-up closed on {d}. If you’d like lessons, message the teacher on Instagram at @v_for_musical.",noTerm:"No lesson sign-up is open right now.",gateH:"Log in to sign up right away",gateP:"To sign up for lessons, you first need to become a member (sign up with your email). When you log in, your info fills in automatically, and returning students see the re-enrollment discount right away.",gateGo:"Sign up · Log in",gateC:"Open consent screen",loading:"Loading…",loadFail:"Couldn’t connect to the server. Check your internet connection and try again.",retry:"Try again",retTag:"Returning student",e_closed:"Sign-up has closed.",e_locked:"The teacher has already set your lesson time, so you can’t edit it. To change it, message the teacher on Instagram at @v_for_musical.",e_old_used:"The re-enrollment discount is once per person, and you’ve already used it. Please choose the new student plan.",e_not_returning:"Only returning students can choose the re-enrollment plan.",e_need_video:"The new student plan needs a video link.",e_bad_video:"The video link must start with “https://”.",e_bad_slots:"Please pick at least one time.",e_bad_line:"Please enter your LINE ID.",e_bad_name:"Please enter your name.",e_bad_improve:"Please tell us what you’d like to improve.",e_need_absence:"Please check the absence policy box.",e_bad_place:"Please choose a place.",e_bad_plan:"Please choose a plan.",e_members:"Please log in and give your consent first.",e_any:"Couldn’t send. Please try again."},
ja:{head:"1対1ボーカルレッスン申し込み",steps:["プラン", "日時・場所", "情報", "確認"],stepAria:"ステップ{n}/4：{s}",termT:"1対1ボーカルレッスン",termP:"レッスン {s}〜{e}",termBr:"（{bs}〜{be}はお休み）",termD:"申し込み締切 {d}・申し込みが多い場合は在籍生が優先",welcome:"またお会いできてうれしいです！在籍生なので継続受講の割引が適用されます。",p_old:"在籍生の継続受講",p_oldD:"1対1レッスン6回＋自主練習サイト3か月無料・お一人様1回まで",p_new:"新規生パッケージ",p_newD:"1対1レッスン6回＋自主練習サイト3か月無料・定価 NT$18,000",oneQ:"1回だけ受けてみたいですか？",p_single:"単発レッスン",p_singleD:"50分×1回・サイトの利用は含みません・日にちは先生と個別に決めます",selfOld:"在籍生なのに継続受講の割引が表示されない",selfOldOn:"継続受講プランを表示しました。先生が在籍生であることを確認してから適用され、そうでない場合は新規生プランに変わります。",selfTag:"先生の確認が必要",oldUsed:"継続受講の割引はお一人様1回までで、すでに利用済みです。",next:"次へ",nextP:"次へ・{p}",prev:"戻る",slotsH:"レッスンを受けられる時間（複数選べます）",slotsP:"多く選ぶほど日程を組みやすくなります。先生が固定の時間を1つ決めます。",slotsS:"単発レッスン：都合のよい時間をいくつか選ぶと、先生が日にちを決めて連絡します。",days:["月", "火", "水", "木", "金", "土", "日"],dayW:"{d}曜日",picked:"{n}個選びました",clearAll:"すべて解除",placeH:"どこでレッスンを受けたいですか？",pl_dx:"頂溪駅の近く",pl_cks:"中正紀念堂駅の近く",pl_online:"オンライン（ビデオ通話）",pl_any:"どこでも大丈夫",placeP:"都合のよい場所を選んでください。最終的には先生が決めます。正確な住所は日程決定のお知らせでお伝えします。",fromAcc:"名前・LINE IDはアカウントから入力しました",name:"名前",line:"LINE ID",req:"必須",impRet:"前回のレッスン後、さらに伸ばしたいところ",impNew:"自分で直したいと思うところ",bg:"歌を習った経験",bgPh:"習ったことがなくても大丈夫です。どのように練習してきたか書いてください",vid:"自己紹介＋ミュージカルの自由曲（1曲）",vidPh:"YouTubeのリンクを貼り付け",vidP:"新規生のみ必要です。スマホで撮った自分の歌の動画で大丈夫です。",vidOpt:"（単発レッスンは空欄でも大丈夫）",retNote:"在籍生は自己紹介動画をアップロードしなくて大丈夫です。",absence:"欠席規定を読みました（6回コースで欠席は最大3回、日時の変更は遅くとも前日21:00まで、当日の欠席は1回分として数えます）",privNote:"入力した内容は先生だけが見て、日程調整と連絡にのみ使います。",submit:"申し込みを送る",saving:"送信中…",doneH:"申し込みを送りました",stL:"状況：",st_applied:"日程調整中",st_waitlist:"キャンセル待ち",st_assigned:"日程決定・入金待ち",st_paid_reported:"入金確認中",st_confirmed:"申し込み完了",st_cancelled:"キャンセル済み",sumPlan:"プラン",sumSlots:"都合のよい時間",slotsSum:"{n}件（{f}など）",sumPlace:"希望の場所",sumPeriod:"レッスン期間",sumAs:"レッスン日時",asW:"毎週{d}曜日 {h}・{p}",asD:"{date} {h}・{p}",nextH:"このあと",n1:"{d}の締切後、先生が日時と場所を決めてサイトのお知らせでお伝えします。申し込みが多い場合は在籍生が優先です。",n2:"お知らせを受け取ったら入金（銀行振込・LINE PAY）して、ここに口座番号の下5桁を入力してください。",n3:"入金が確認されると、開講日（{s}。それ以降に確認された場合は確認した日）から3か月間、自主練習サイトを無料で使えます。",n3s:"入金が確認されると申し込み完了です（単発レッスンはサイトの利用を含みません）。",payH:"入金額 {p}",payNone:"入金方法は先生からの日程決定のお知らせに書かれています。",last5:"口座番号の下5桁",last5Ph:"口座番号の下5桁（日程決定のお知らせを受け取ってから入力）",last5Btn:"下5桁を送る",last5Ok:"受け付けました！先生が入金を確認したらお知らせします。",last5Bad:"数字を5桁入力してください。",last5Now:"送信した下5桁：{n}・先生が確認中です。変更する場合はもう一度入力して送ってください。",confP:"申し込みが完了しました！先生が入金を確認しました。",appUntil:"自主練習サイトは{d}まで無料で使えます。",waitP:"現在は満席です。キャンセル待ちに登録しました。空きが出たら先生からお知らせします。",cancP:"この申し込みはキャンセルされました。",edit:"申し込み内容を修正",cancel:"申し込みをキャンセル",cancelAsk:"この申し込みをキャンセルしますか？締切前ならもう一度申し込めます。",cancelled:"申し込みをキャンセルしました。",reapply:"もう一度申し込む",home:"ホームに戻る",help:"申し込みで困ったら、Instagramのメッセージで先生に連絡してください：{id}",closedH:"申し込みは締め切りました",closedIn:"すでに申し込んだ方は、ログインすると割り当てと入金の状況を確認できます。",closedP:"申し込みは{d}に締め切りました。レッスンをご希望の方は、Instagram @v_for_musical のメッセージで先生に連絡してください。",noTerm:"現在受付中の申し込みはありません。",gateH:"ログインするとすぐに申し込めます",gateP:"申し込むには、まず会員登録が必要です（メールで登録）。ログインすると登録情報が自動で入力され、在籍生には継続受講の割引がすぐ表示されます。",gateGo:"登録・ログイン",gateC:"同意画面を開く",loading:"読み込み中…",loadFail:"サーバーに接続できませんでした。インターネット接続を確認して、もう一度お試しください。",retry:"もう一度試す",retTag:"在籍生",e_closed:"申し込みは締め切られました。",e_locked:"先生がすでに日時を決めたため、修正できません。変更したい場合はInstagram @v_for_musical のメッセージで先生に連絡してください。",e_old_used:"継続受講の割引はお一人様1回までで、すでに利用済みです。新規生プランを選んでください。",e_not_returning:"継続受講プランは在籍生だけが選べます。",e_need_video:"新規生プランには動画のリンクが必要です。",e_bad_video:"動画のリンクは https:// で始まる必要があります。",e_bad_slots:"時間を1つ以上選んでください。",e_bad_line:"LINE IDを入力してください。",e_bad_name:"名前を入力してください。",e_bad_improve:"直したいところを入力してください。",e_need_absence:"欠席規定にチェックを入れてください。",e_bad_place:"場所を選んでください。",e_bad_plan:"プランを選んでください。",e_members:"先にログインして同意してください。",e_any:"送信できませんでした。もう一度お試しください。"}
};/*}EL*/
const L=EL[LG]||EL.ko;
const t=(k,o)=>{let v=L[k]??k;if(o)for(const n in o)v=v.split('{'+n+'}').join(o[n]);return v};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const ACC=()=>window.KW_ACC,sb=()=>ACC().sb();
const hasTrace=()=>{try{return Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))}catch(e){return false}};
const isMem=()=>{const A=ACC(),p=A&&A.prof();return!!(p&&(p.role==='teacher'||A.ready()))};
const won=n=>'NT$'+(+n||0).toLocaleString('en-US');
const PLACES=['dx','cks','online','any'];
const SEP=ZH||LG==='ja'?'・':' · ';

/* 날짜: 'YYYY-MM-DD' → '1/25（一）' / '1/25(월)'. 마감(timestamptz)은 대만 날짜로 */
function ymd(s){const[y,m,d]=String(s).slice(0,10).split('-').map(Number);return{y,m,d,w:(new Date(Date.UTC(y,m-1,d)).getUTCDay()+6)%7}}
const dS=s=>{if(!s)return'';const q=ymd(s);return ZH||LG==='ja'?`${q.m}/${q.d}（${L.days[q.w]}）`:LG==='en'?`${L.days[q.w]} ${q.m}/${q.d}`:`${q.m}/${q.d}(${L.days[q.w]})`};
const dShort=s=>{const q=ymd(s);return`${q.m}/${q.d}`};
function twDate(ts){try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ts));return p}catch(e){return String(ts).slice(0,10)}}
const hS=h=>`${h}:00`;
const dayN=d=>t('dayW',{d:L.days[d-1]});/* d: 1=월 … 7=일 */
const plS=p=>t('pl_'+p);
function slotsFirst(sl){const a=[...sl].sort((x,y)=>x-y);return a.length?dayN(Math.floor(a[0]/100))+' '+hS(a[0]%100):''}
function asText(e){if(!e||!e.a_place)return'';return e.a_date?t('asD',{date:dS(e.a_date),h:hS(e.a_hour),p:plS(e.a_place)}):t('asW',{d:L.days[e.a_dow-1],h:hS(e.a_hour),p:plS(e.a_place)})}
function errT(e){const m=String(e?.message||e||'');
 if(/closed/.test(m))return t('e_closed');if(/locked/.test(m))return t('e_locked');if(/old used/.test(m))return t('e_old_used');if(/not returning/.test(m))return t('e_not_returning');
 if(/need video/.test(m))return t('e_need_video');if(/bad video/.test(m))return t('e_bad_video');if(/bad slots/.test(m))return t('e_bad_slots');if(/bad line/.test(m))return t('e_bad_line');
 if(/bad name/.test(m))return t('e_bad_name');if(/bad improve/.test(m))return t('e_bad_improve');if(/need absence/.test(m))return t('e_need_absence');
 if(/bad place/.test(m))return t('e_bad_place');if(/bad plan/.test(m))return t('e_bad_plan');if(/members only/.test(m))return t('e_members');
 if(/Failed to fetch|NetworkError|network/i.test(m))return t('loadFail');return t('e_any')}

/* ---------- 상태 ---------- */
const E={tok:0,me:null,step:1,msg:'',msgErr:0,busy:false,uid:null};
const F={plan:null,self_old:false,slots:new Set(),place:null,name:'',line:'',improve:'',bg:'',video:'',absence:false,filled:false};
const term=()=>(E.me&&E.me.term)||TERM0;
const ret=()=>!!(E.me&&E.me.returning);
const selfOld=()=>!ret()&&F.self_old&&F.plan==='old';/* 스스로 기존생 표시는 재수강 방안을 고를 때만 보냄 */
const isRetForm=()=>ret()||selfOld();/* 영상·배경 칸을 숨길지 */
const priceOf=p=>{const T=term();return p==='old'?T.price_old:p==='new'?T.price_new:p==='single'?T.price_single:0};

/* ---------- 스타일(W3 토큰만) ---------- */
if(!$('#enroll-css')){const st=document.createElement('style');st.id='enroll-css';st.textContent=`
#enWrap{max-width:560px;margin:0 auto;padding-bottom:24px}
.enProg:focus{outline:none}
.enProg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 6px}.enProg i{display:block;height:6px;border-radius:3px;background:var(--soft)}.enProg i.on{background:var(--acc)}
.enProgL{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:12px;color:var(--mut);margin:0 0 14px}.enProgL span.on{color:var(--ink);font-weight:700}
.enCard{background:var(--card);border-radius:20px;padding:16px;box-shadow:var(--shadow);margin:0 0 12px}
.enCard h3{margin:0 0 6px;font-size:17px}.enCard p{margin:4px 0;line-height:1.55}
.enTerm{background:var(--soft);border-radius:18px;padding:14px 16px;margin:0 0 12px;line-height:1.6}.enTerm b{font-size:16px}.enTerm span{color:var(--mut);font-size:14px}
.enNote{display:flex;gap:8px;align-items:flex-start;background:var(--soft);border-radius:14px;padding:10px 12px;margin:0 0 12px;font-size:14px;line-height:1.5;color:var(--ink)}
.enNote svg{flex:none;width:18px;height:18px;margin-top:2px;stroke:var(--acc);fill:none;stroke-width:2;stroke-linecap:round}
.enPlan{display:block;position:relative;background:var(--card);border:1.5px solid var(--line);border-radius:18px;padding:14px 16px;margin:0 0 10px;cursor:pointer;box-shadow:var(--shadow)}
.enPlan input{position:absolute;opacity:0;width:1px;height:1px}
.enPlan:has(input:checked){border:2px solid var(--acc);padding:13.5px 15.5px}
.enPlan:has(input:focus-visible){outline:3px solid var(--acc);outline-offset:2px}
.enPlan .r{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.enPlan .r b{font-size:16px}.enPlan .r span{font-weight:700;color:var(--acc);white-space:nowrap}
.enPlan small{display:block;color:var(--mut);font-size:13px;margin-top:4px;line-height:1.45}
.enPlan .tag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:10px;background:var(--soft);color:var(--ink);font-size:12px;font-weight:700;vertical-align:2px}
.enOr{display:flex;align-items:center;gap:10px;color:var(--mut);font-size:13px;margin:14px 0 10px}.enOr:before,.enOr:after{content:"";flex:1;height:1px;background:var(--line)}
.enLink{background:none!important;box-shadow:none!important;border:0;color:var(--ink);text-decoration:underline;text-decoration-color:var(--acc);text-underline-offset:3px;padding:0 4px;font-size:14px;min-height:44px}
.enBar{position:sticky;bottom:0;display:flex;gap:8px;padding:12px 0 calc(12px + env(safe-area-inset-bottom));background:var(--bg);margin-top:8px;z-index:2}
.enBar button{flex:1;justify-content:center;min-height:50px;font-size:16px}.enBar button.sec{flex:0 0 auto}
.enGrid{display:grid;grid-template-columns:40px repeat(7,minmax(0,1fr));gap:3px;align-items:center}
.enGrid .dh{text-align:center;font-size:13px;font-weight:700;color:var(--mut)}.enGrid .th{font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums}
.enGrid button{min-height:44px;height:44px;padding:0;border-radius:8px;border:0;background:var(--soft);box-shadow:none;justify-content:center;color:var(--onc);font-size:14px;font-weight:700}
.enGrid button[aria-pressed=true]{background:var(--acc)}
.enCnt{display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:14px;color:var(--mut)}.enCnt b{color:var(--ink)}
.enPills{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.enPills label{position:relative;cursor:pointer}.enPills input{position:absolute;opacity:0;width:1px;height:1px}
.enPills span{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:22px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:14px}
.enPills input:checked+span{background:var(--acc);border-color:var(--acc);color:var(--onc);font-weight:700}
.enPills input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
.enFld{display:block;margin:0 0 14px;font-size:15px;font-weight:700}.enFld small{font-weight:400;color:var(--mut)}
.enFld input,.enFld textarea{display:block;font:inherit;font-weight:400;font-size:16px;width:100%;box-sizing:border-box;min-height:44px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 12px;margin-top:6px}
.enFld textarea{min-height:88px;resize:vertical}
.enChk{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;margin:6px 0 10px;cursor:pointer}.enChk input{flex:none;width:22px;height:22px;margin:1px 0 0;accent-color:var(--acc)}
.enMsg{min-height:1.4em;margin:6px 0;font-size:14px;color:var(--mut)}.enMsg.err{color:var(--red);font-weight:700}.enMsg.ok{color:var(--teal);font-weight:700}
.enSt{display:flex;gap:12px;align-items:center;margin:0 0 10px}.enSt .ic{flex:none;width:44px;height:44px;border-radius:50%;background:var(--soft);display:flex;align-items:center;justify-content:center}
.enSt .ic svg{width:22px;height:22px;stroke:var(--acc);fill:none;stroke-width:2;stroke-linecap:round}.enSt h3{margin:0;font-size:18px}.enSt p{margin:2px 0 0}
.enSum{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;border-top:1px solid var(--line);padding-top:10px;font-size:14px}.enSum span:nth-child(odd){color:var(--mut)}
.enSteps{counter-reset:s;margin:0;padding:0;list-style:none}.enSteps li{display:flex;gap:10px;margin:0 0 10px;line-height:1.5;font-size:14px}
.enSteps b{flex:none;width:24px;height:24px;border-radius:50%;background:var(--soft);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:13px}
.enPay{white-space:pre-wrap;background:var(--soft);border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.55;margin:8px 0}
.enBtns{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}.enBtns button{min-height:44px}
.enHelp{font-size:13px;color:var(--mut);text-align:center;margin:14px 0 0}
.enHelp a{display:inline-flex;align-items:center;min-height:44px;padding:0 6px;color:var(--ink);font-weight:700;text-decoration:underline;text-decoration-color:var(--acc);text-underline-offset:3px}.enHelp a:focus-visible{outline:3px solid var(--acc);outline-offset:2px;border-radius:8px}
`;document.head.appendChild(st)}

/* ---------- 들어오기·나가기 ---------- */
const wrap=()=>$('#enWrap');
function msg(x,err){E.msg=x||'';E.msgErr=err||0;const m=$('#enMsg');if(m){m.textContent=E.msg;m.className='enMsg'+(E.msgErr===1?' err':E.msgErr===2?' ok':'')}}
async function enter(){const w=wrap();if(!w)return;const tok=++E.tok;E.msg='';
 if(!ACC()||(!hasTrace()&&!ACC().user()))return gateV(false);
 w.innerHTML=`<p class="enMsg">${t('loading')}</p>`;
 try{await ACC().load()}catch(e){if(tok===E.tok)failV();return}
 if(tok!==E.tok)return;
 if(!ACC().user()||!isMem())return gateV(!!ACC().user());
 {const id=ACC().user().id;if(E.uid&&E.uid!==id)resetF();E.uid=id}
 try{await loadMe()}catch(e){if(tok===E.tok)failV(e);return}
 if(tok!==E.tok)return;
 const e=E.me.e;E.step=e?4:1;if(E.step===1)fillForm(null);render()}
function leave(){E.tok++;E.busy=false}
function failV(e){const w=wrap();if(!w)return;w.innerHTML=`<div class="enCard"><p class="enMsg err">${esc(e?errT(e):t('loadFail'))}</p><div class="enBtns"><button type="button" id="enRetry">${t('retry')}</button></div></div>`;$('#enRetry').onclick=enter}
async function loadMe(){const{data,error}=await sb().rpc('enroll_me');if(error)throw error;E.me=data||{term:null}}
const payInfo=()=>String((E.me&&E.me.pay)||'').trim();/* 서버가 배정된 학생(assigned·paid_reported)에게만 줌 */
/* 폼 채우기: 이전 신청(고치기) 또는 계정 정보 */
function fillForm(e){const p=(E.me&&E.me.prof)||{};
 if(e){F.plan=e.plan;F.self_old=e.ret==='self';F.slots=new Set(e.slots||[]);F.place=e.place_pref;F.name=e.name||'';F.line=e.line_id||'';F.improve=e.improve||'';F.bg=e.background||'';F.video=e.video_url||'';F.absence=!!e.absence_ok;F.filled=true;return}
 if(F.filled)return;F.filled=true;F.name=p.name||'';F.line=p.line_id||'';
 if(!F.plan)F.plan=ret()&&!E.me.old_used?'old':null}

/* ---------- 방문자·동의 전 ---------- */
function gateV(loggedIn){const w=wrap();if(!w)return;
 const T=term(),X=!T.accepting||Date.now()>Date.parse(T.deadline);/* v1.49 마감 뒤에는 '바로 신청할 수 있어요' 대신 마감 안내(이미 신청한 사람은 로그인해서 상태 보기) */
 w.innerHTML=`${termBox()}<div class="enCard"><h3>${t(X?'closedH':'gateH')}</h3><p>${X?esc(t('closedP',{d:dS(twDate(T.deadline))}))+' '+t('closedIn'):t('gateP')}</p><div class="enBtns"><button type="button" class="pri" id="enGate">${loggedIn?t('gateC'):t('gateGo')}</button></div></div>${plansRO()}${helpLine()}`;
 $('#enGate').onclick=()=>ACC()?ACC().open():($('#accBtn')&&$('#accBtn').click())}
function plansRO(){const T=term();return`<div class="enCard"><p><b>${t('p_old')}</b> ${won(T.price_old)}<br><small>${t('p_oldD')}</small></p><p><b>${t('p_new')}</b> ${won(T.price_new)}<br><small>${t('p_newD')}</small></p><p><b>${t('p_single')}</b> ${won(T.price_single)}<br><small>${t('p_singleD')}</small></p></div>`}
const HELP_URL='https://ig.me/m/v_for_musical';/* 레슨 문의 카드와 같은 주소 — 누르면 Instagram 메시지 창(Kim 2026-12-11) */
const helpLine=()=>`<p class="enHelp">${esc(t('help',{id:'\u0001'})).replace('\u0001',`<a href="${HELP_URL}" target="_blank" rel="noopener">${esc(HELP_IG)}</a>`)}</p>`;
function termBox(){const T=term();return`<div class="enTerm"><b>${esc(t('termT'))}</b><br><span>${esc(t('termP',{s:dShort(T.class_start),e:dShort(T.class_end)})+(T.break_start?t('termBr',{bs:dShort(T.break_start),be:dShort(T.break_end)}):''))}<br>${esc(t('termD',{d:dS(twDate(T.deadline))}))}</span></div>`}
const CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';

/* ---------- 그리기 ---------- */
function prog(n){return`<div class="enProg" id="enH" tabindex="-1" role="img" aria-label="${esc(t('stepAria',{n,s:L.steps[n-1]}))}">${[1,2,3,4].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div><div class="enProgL" aria-hidden="true">${L.steps.map((s,i)=>`<span class="${i+1===n?'on':''}">${i+1} ${s}</span>`).join('')}</div>`}
function render(){const w=wrap();if(!w)return;const T=E.me&&E.me.term;
 if(!T){w.innerHTML=`<div class="enCard"><p>${t('noTerm')}</p></div>${helpLine()}`;return}
 const e=E.me.e;
 if(E.step<4&&!T.accepting){w.innerHTML=`${termBox()}<div class="enCard"><h3>${t('closedH')}</h3><p>${esc(t('closedP',{d:dS(twDate(T.deadline))}))}</p></div>${plansRO()}${helpLine()}`;return}
 ({1:v1,2:v2,3:v3,4:v4})[E.step](w);
 const m=$('#enMsg');if(m)msg(E.msg,E.msgErr)}
function go(n){E.step=n;E.msg='';render();window.scrollTo(0,0);const h=$('#enH');if(h)h.focus({preventScroll:true})}

/* 1 방안 */
function v1(w){const T=term(),R=ret(),used=!!E.me.old_used,showOld=(R&&!used)||(!R&&F.self_old&&!used);
 if(F.plan==='old'&&!showOld)F.plan=null;
 const opt=(id,tag)=>`<label class="enPlan"><input type="radio" name="enPlan" value="${id}"${F.plan===id?' checked':''}><span class="r"><b>${t('p_'+id)}${tag?`<span class="tag">${tag}</span>`:''}</b><span>${won(priceOf(id))}</span></span><small>${t('p_'+id+'D')}</small></label>`;
 w.innerHTML=prog(1)+termBox()+
  (R&&!used?`<div class="enNote">${CHK}<span>${t('welcome')}</span></div>`:'')+
  (used?`<div class="enNote">${CHK}<span>${t('oldUsed')}</span></div>`:'')+
  `<div role="radiogroup" aria-label="${esc(L.steps[0])}">`+(showOld?opt('old',!R?t('selfTag'):''):'')+opt('new')+`<div class="enOr">${t('oneQ')}</div>`+opt('single')+`</div>`+
  (!R&&!used&&!E.me.ret_no?(F.self_old?`<p class="enMsg">${t('selfOldOn')}</p>`:`<button type="button" class="enLink" id="enSelf">${t('selfOld')}</button>`):'')+
  `<p class="enMsg" id="enMsg" role="status" aria-live="polite"></p><div class="enBar"><button type="button" class="pri" id="enNext">${F.plan?t('nextP',{p:won(priceOf(F.plan))}):t('next')}</button></div>${helpLine()}`;
 w.querySelectorAll('input[name=enPlan]').forEach(r=>r.onchange=()=>{F.plan=r.value;$('#enNext').textContent=t('nextP',{p:won(priceOf(F.plan))});msg('')});
 const s=$('#enSelf');if(s)s.onclick=()=>{F.self_old=true;F.plan='old';v1(w)};
 $('#enNext').onclick=()=>{if(!F.plan)return msg(t('e_bad_plan'),1);go(2)}}

/* 2 시간·장소 */
function v2(w){const T=term(),H=T.hours||TERM0.hours;
 for(const s of[...F.slots])if(!H.includes(s%100))F.slots.delete(s);/* 기수 시간이 바뀌었으면 없는 칸은 버림 */
 w.innerHTML=prog(2)+`<div class="enCard"><h3 id="enSlH">${t('slotsH')}</h3><p class="enMsg" style="margin-top:0">${F.plan==='single'?t('slotsS'):t('slotsP')}</p>
 <div class="enGrid" role="group" aria-labelledby="enSlH"><span></span>${L.days.map(d=>`<span class="dh" aria-hidden="true">${d}</span>`).join('')}
 ${H.map(h=>`<span class="th" aria-hidden="true">${hS(h)}</span>`+[1,2,3,4,5,6,7].map(d=>{const k=d*100+h,on=F.slots.has(k);return`<button type="button" data-k="${k}" aria-pressed="${on}" aria-label="${esc(dayN(d)+' '+hS(h))}">${on?'✓':''}</button>`}).join('')).join('')}</div>
 <div class="enCnt"><span id="enCnt" aria-live="polite">${t('picked',{n:F.slots.size})}</span><button type="button" class="enLink" id="enClr">${t('clearAll')}</button></div></div>
 <div class="enCard"><h3 id="enPlH">${t('placeH')}</h3><div class="enPills" role="radiogroup" aria-labelledby="enPlH">${PLACES.map(p=>`<label><input type="radio" name="enPl" value="${p}"${F.place===p?' checked':''}><span>${t('pl_'+p)}</span></label>`).join('')}</div><p class="enMsg">${t('placeP')}</p></div>
 <p class="enMsg" id="enMsg" role="status" aria-live="polite"></p><div class="enBar"><button type="button" class="sec" id="enPrev">${t('prev')}</button><button type="button" class="pri" id="enNext">${t('next')}</button></div>`;
 const cnt=()=>{$('#enCnt').textContent=t('picked',{n:F.slots.size})};
 w.querySelector('.enGrid').onclick=ev=>{const b=ev.target.closest('button[data-k]');if(!b)return;const k=+b.dataset.k,on=!F.slots.has(k);on?F.slots.add(k):F.slots.delete(k);b.setAttribute('aria-pressed',on);b.textContent=on?'✓':'';cnt();msg('')};
 $('#enClr').onclick=()=>{F.slots.clear();w.querySelectorAll('.enGrid button').forEach(b=>{b.setAttribute('aria-pressed','false');b.textContent=''});cnt()};
 w.querySelectorAll('input[name=enPl]').forEach(r=>r.onchange=()=>{F.place=r.value;msg('')});
 $('#enPrev').onclick=()=>go(1);
 $('#enNext').onclick=()=>{if(!F.slots.size)return msg(t('e_bad_slots'),1);if(!F.place)return msg(t('e_bad_place'),1);go(3)}}

/* 3 정보 */
function v3(w){const R=isRetForm(),needV=!R&&F.plan==='new';
 w.innerHTML=prog(3)+`<div class="enCard"><p class="enMsg" style="margin-top:0">${t('fromAcc')}</p>
 <label class="enFld">${t('name')} <small>${t('req')}</small><input id="enName" maxlength="40" autocomplete="name" value="${esc(F.name)}"></label>
 <label class="enFld">${t('line')} <small>${t('req')}</small><input id="enLine" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(F.line)}"></label>
 ${R?'':`<label class="enFld">${t('bg')}<input id="enBg" maxlength="500" placeholder="${esc(t('bgPh'))}" value="${esc(F.bg)}"></label>`}
 <label class="enFld">${R?t('impRet'):t('impNew')} <small>${t('req')}</small><textarea id="enImp" maxlength="1000">${esc(F.improve)}</textarea></label></div>
 ${R?`<div class="enNote">${CHK}<span>${t('retNote')}</span></div>`:`<div class="enCard"><label class="enFld" style="margin:0">${t('vid')} <small>${needV?t('req'):t('vidOpt')}</small><input id="enVid" type="url" inputmode="url" maxlength="300" autocapitalize="off" spellcheck="false" placeholder="${esc(t('vidPh'))}" value="${esc(F.video)}"></label><p class="enMsg">${t('vidP')}</p></div>`}
 <label class="enChk"><input type="checkbox" id="enAbs"${F.absence?' checked':''}><span>${t('absence')}</span></label>
 <p class="enMsg">${t('privNote')}</p>
 <p class="enMsg" id="enMsg" role="status" aria-live="polite"></p><div class="enBar"><button type="button" class="sec" id="enPrev">${t('prev')}</button><button type="button" class="pri" id="enGo">${t('submit')}</button></div>`;
 const keep=()=>{F.name=$('#enName').value;F.line=$('#enLine').value;F.improve=$('#enImp').value;F.absence=$('#enAbs').checked;const b=$('#enBg');if(b)F.bg=b.value;const v=$('#enVid');if(v)F.video=v.value};
 w.querySelectorAll('input,textarea').forEach(i=>i.addEventListener('input',keep));w.querySelectorAll('input[type=radio],input[type=checkbox]').forEach(i=>i.addEventListener('change',keep));
 $('#enPrev').onclick=()=>{keep();go(2)};
 $('#enGo').onclick=async()=>{keep();if(E.busy)return;
  const bad=!F.name.trim()?'e_bad_name':!F.line.trim()?'e_bad_line':!F.improve.trim()?'e_bad_improve':(needV&&!F.video.trim())?'e_need_video':(F.video.trim()&&!/^https:\/\/\S+$/.test(F.video.trim())&&!R)?'e_bad_video':!F.absence?'e_need_absence':'';
  if(bad)return msg(t(bad),1);
  E.busy=true;const b=$('#enGo');b.disabled=true;b.textContent=t('saving');const tok=E.tok;
  try{const{data,error}=await sb().rpc('enroll_submit',{p_term:E.me.term.id,p:{plan:F.plan,self_old:selfOld(),slots:[...F.slots],place:F.place,name:F.name.trim(),line_id:F.line.trim(),improve:F.improve.trim(),background:R?'':F.bg.trim(),video:R?'':F.video.trim(),absence_ok:F.absence}});
   if(error)throw error;if(tok!==E.tok)return;E.me.e=data;E.busy=false;F.filled=false;go(4)}
  catch(e){E.busy=false;if(tok!==E.tok)return;b.disabled=false;b.textContent=t('submit');msg(errT(e),1);
   if(/closed|locked/.test(String(e?.message))){try{await loadMe()}catch(x){}}}}}

/* 4 확인·상태 */
function v4(w){const T=term(),e=E.me.e,st=e.status,single=e.plan==='single',sl=e.slots||[];
 const head=st==='confirmed'?t('st_confirmed'):st==='cancelled'?t('st_cancelled'):t('doneH');
 const rows=[[t('sumPlan'),`${t('p_'+e.plan)} ${won(e.price)}${e.ret==='self'?SEP+t('selfTag'):''}`],
  ...(e.a_place?[[t('sumAs'),asText(e)]]:[]),
  [t('sumSlots'),sl.length>1?t('slotsSum',{n:sl.length,f:slotsFirst(sl)}):slotsFirst(sl)],
  [t('sumPlace'),plS(e.place_pref)],
  [t('sumPeriod'),t('termP',{s:dShort(T.class_start),e:dShort(T.class_end)}).replace(/^\S+\s/,'')+(T.break_start?t('termBr',{bs:dShort(T.break_start),be:dShort(T.break_end)}):'')]];
 let body='';
 if(st==='assigned'||st==='paid_reported')body=`<div class="enCard"><h3>${esc(t('payH',{p:won(e.price)}))}</h3>${payInfo()?`<div class="enPay">${esc(payInfo())}</div>`:`<p>${t('payNone')}</p>`}
  ${st==='paid_reported'?`<p class="enMsg ok">${esc(t('last5Now',{n:e.pay_last5||''}))}</p>`:''}
  <label class="enFld" style="margin:8px 0 0">${t('last5')}<input id="enL5" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" placeholder="${esc(t('last5Ph'))}" value="${esc(e.pay_last5||'')}"></label>
  <div class="enBtns"><button type="button" class="pri" id="enL5Go">${t('last5Btn')}</button></div></div>`;
 else if(st==='confirmed')body=`<div class="enCard"><p>${t('confP')}</p>${e.app_until?`<p><b>${esc(t('appUntil',{d:dS(e.app_until)}))}</b></p>`:''}</div>`;
 else if(st==='waitlist')body=`<div class="enCard"><p>${t('waitP')}</p></div>`;
 else if(st==='cancelled')body=`<div class="enCard"><p>${t('cancP')}</p></div>`;
 const nextSteps=(st==='applied'||st==='waitlist'||st==='assigned'||st==='paid_reported')?`<div class="enCard"><h3>${t('nextH')}</h3><ol class="enSteps">
  <li><b>1</b><span>${esc(t('n1',{d:dS(twDate(T.deadline))}))}</span></li><li><b>2</b><span>${t('n2')}</span></li><li><b>3</b><span>${single?t('n3s'):esc(t('n3',{s:dShort(T.class_start)}))}</span></li></ol>
  ${st==='applied'||st==='waitlist'?`<input disabled aria-label="${esc(t('last5'))}" placeholder="${esc(t('last5Ph'))}" style="font:inherit;font-size:15px;width:100%;box-sizing:border-box;min-height:44px;border-radius:14px;border:1px solid var(--line);background:var(--soft);color:var(--mut);padding:8px 12px">`:''}</div>`:'';
 const canEdit=(st==='applied'||st==='waitlist')&&T.accepting,canRe=st==='cancelled'&&T.accepting;
 w.innerHTML=prog(4)+`<div class="enCard"><div class="enSt"><span class="ic">${CHK}</span><div><h3 id="enDoneH">${esc(head)}</h3><p>${t('stL')}<b>${esc(t('st_'+st))}</b></p></div></div>
  <div class="enSum">${rows.map(([a,b])=>`<span>${esc(a)}</span><span>${esc(b)}</span>`).join('')}</div></div>${body}${nextSteps}${st==='applied'||st==='waitlist'||st==='assigned'?'<div id="enPush"></div>':''}
  <p class="enMsg" id="enMsg" role="status" aria-live="polite"></p>
  <div class="enBtns">${canEdit?`<button type="button" id="enEdit">${t('edit')}</button><button type="button" id="enCancel">${t('cancel')}</button>`:''}${canRe?`<button type="button" class="pri" id="enRe">${t('reapply')}</button>`:''}<button type="button" id="enHome">${t('home')}</button></div>${helpLine()}`;
 {const pb=$('#enPush');if(pb&&window.KW_PUSH)window.KW_PUSH.box(pb)}/* v1.16 배정되면 폰 알림·이메일로 받기 */
 const ed=$('#enEdit');if(ed)ed.onclick=()=>{fillForm(e);go(1)};
 const re=$('#enRe');if(re)re.onclick=()=>{fillForm(e);F.absence=false;go(1)};
 const cc=$('#enCancel');if(cc)cc.onclick=async()=>{if(!confirm(t('cancelAsk')))return;cc.disabled=true;try{const{error}=await sb().rpc('enroll_cancel',{p_id:e.id});if(error)throw error;await loadMe();E.msg=t('cancelled');E.msgErr=2;render()}catch(x){cc.disabled=false;msg(errT(x),1)}};
 $('#enHome').onclick=()=>{location.hash=''};
 const l5=$('#enL5Go');if(l5)l5.onclick=async()=>{const v=$('#enL5').value.trim();if(!/^\d{5}$/.test(v))return msg(t('last5Bad'),1);l5.disabled=true;
  try{const{data,error}=await sb().rpc('enroll_pay',{p_id:e.id,p_last5:v});if(error)throw error;E.me.e=data;E.msg=t('last5Ok');E.msgErr=2;render()}catch(x){l5.disabled=false;msg(/bad last5/.test(String(x?.message))?t('last5Bad'):errT(x),1);if(/locked/.test(String(x?.message))){try{await loadMe();render()}catch(y){}}}}}

function resetF(){Object.assign(F,{plan:null,self_old:false,slots:new Set(),place:null,name:'',line:'',improve:'',bg:'',video:'',absence:false,filled:false})}
document.addEventListener('kw:auth',()=>{const u=ACC()&&ACC().user(),id=u?u.id:null;if(id!==E.uid){resetF();E.uid=id;E.me=null}/* 같은 기기에서 다른 사람이 로그인하면 앞사람이 쓰던 신청서를 비움 */
 if(document.body.dataset.cat==='enroll'){leave();F.filled=false;enter()}});
window.KW_ENROLL={enter,leave,_E:E,_F:F};
})();

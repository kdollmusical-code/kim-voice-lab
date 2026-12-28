/* 노래 게시판(v1.12, 2026-12-07, Kim 선택 — CLAUDE.md 27절)
   장르별로 부른 노래(3분 이내)를 올리고, 표정 이모티콘 6개(❤️😮🥹👏🔥🎵)로 반응하고, 정해진 응원 문구로 교류한다.
   - 가입·동의(v3)한 회원만 듣기·반응. 방문자에게는 로그인 흔적이 없으면 Supabase를 부르지 않음(외부 전송 0 유지).
   - 실명 대신 게시판 별명, 처음 올리거나 응원을 남길 때 '게시판 동의'(board_join). 미성년 연령대는 보호자 동의.
   - 바로 게시, 신고 3건이면 자동 숨김, 선생님은 숨기기·다시 보이기·지우기·기간 지난 노래 정리(같은 화면 '관리').
   - 반응은 모두에게 개수만, 누가 눌렀는지는 글쓴이와 선생님만(board_who).
   - '이번 주 무대': 선생님이 한 곡을 골라 목록 맨 위에 크게(7일, board_stage_set). Kim 선택 2026-12-08 'A + 이번 주 무대'.
   - 올리기는 프로 회원(board_is_pro — 무료/프로 작업이 바꿈) 또는 선생님. settings.board_post_pro_only=false면 회원 모두.
   서버: Supabase RPC board_* + Storage 'board'(setup/board_migration.sql). 문구는 아래 BL(ko·zh) 한곳 — 번체판도 같은 파일을 씀. */
(function(){
'use strict';
const LG=(document.documentElement.lang||'ko').slice(0,2).toLowerCase(),ZH=LG==='zh';/* v1.33: 언어판 ko·zh·en·ja(문구 사전도 이 넷) */
/* 공유 영상·멜로디 악보 글꼴(Kim 2026-12-15): 번체판만 새 글씨체 — 제목 명조·나머지 기기 기본 고딕(앱의 --ft/--fb와 같음). 제목에 한글이 있으면 Gowun Dodum */
const FN=LG==='ja'?{t:'"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho","Gowun Dodum",serif',f:'system-ui,-apple-system,"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'}
 :LG==='en'?{t:'Georgia,"Times New Roman","Noto Serif TC","Gowun Dodum",serif',f:'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans TC",sans-serif'}
 :ZH?{t:'"Noto Serif TC","Songti TC","Gowun Dodum",serif',f:'system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif'}
 :{t:'"Gowun Dodum","LXGW WenKai TC","Noto Sans KR","Noto Sans TC",sans-serif',f:'"Gowun Dodum","LXGW WenKai TC","Noto Sans TC",sans-serif'};
const ME_SRC=(document.currentScript&&document.currentScript.src)||location.href;/* 앱 아이콘(K 로고) 주소 — 번체판도 board.js 옆 icons/ */
const FW=ZH||LG==='ja',SEP=FW?'・':' · ',QM=FW?'？':'?',PO=FW?'（':' (',PC=FW?'）':')';/* 코드에서 이어 붙이는 문장부호도 번체·일본어는 전각 */
/*BL{*/const BL={
ko:{title:"노래 게시판",all:"전체",mine:"내 노래",mod:"관리",post:"＋ 내 노래 올리기",more:"더 보기",loading:"불러오는 중…",empty:"아직 올라온 노래가 없어요. 첫 노래를 올려 볼까요?",emptyG:"이 장르에는 아직 노래가 없어요.",emptyMine:"아직 올린 노래가 없어요.",
 gateH:"노래 게시판은 가입한 회원만 들을 수 있어요",gateP:"회원끼리 장르별로 부른 노래를 올리고, 표정 이모티콘과 응원 문구로 서로 응원해요. 노래는 로그인해 동의한 회원에게만 보여요(이메일로 가입하면 누구나 회원이 될 수 있어요).",gateGo:"가입 · 로그인",gateC:"동의 화면 열기",loadFail:"서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.",retry:"다시 시도",
 g_musical:"뮤지컬",g_kpop:"K-pop",g_mando:"華語",g_pop:"팝",g_ballad:"발라드",g_jazz:"재즈",g_rnb:"R&B·소울",g_classical:"클래식·가곡",g_other:"그 밖",
 r_heart:"좋아요",r_wow:"놀라워요",r_moved:"감동이에요",r_clap:"박수",r_fire:"멋져요",r_note:"음정이 좋아요",mlAria:"멜로디 악보 — 위는 오선, 아래는 음 높이 막대",mlLoad:"멜로디를 읽는 중… {p}%",mlNone:"멜로디를 찾지 못했어요(소리가 작거나 반주가 클 수 있어요).",mlErr:"멜로디를 읽지 못했어요.",mlRange:"음역 {lo}~{hi}",mlNow:"지금 {n}",mlSep:"목소리만(AI)",mlShow:"목소리만 악보로",mlClose:"악보 닫기",mlMixed:"이 기기에서는 목소리만 골라내지 못해서 반주 음이 섞여 보일 수 있어요.",sepChk:"반주가 있어요 — AI로 목소리만 골라 악보 만들기",sepHint:"AI 분리는 이 폰 안에서 해요(녹음을 다른 곳에 보내지 않아요). 처음 한 번 AI 모델 약 {mb}MB를 받아요 — 와이파이에서 권해요. 긴 노래는 1~2분쯤 걸릴 수 있어요.",sepHintC:"AI 모델은 이미 받아 뒀어요. 긴 노래는 1~2분쯤 걸릴 수 있어요.",sepDl:"AI 모델 받는 중… {p}%",sepInit:"AI 준비 중…",sepRun:"목소리만 골라내는 중… {p}% (화면을 켜 두세요)",mlMk:"멜로디 악보 만드는 중… {p}%",sepSkip:"분리 건너뛰기",sepFail:"이 폰에서는 목소리 분리를 못 했어요. 반주가 섞인 멜로디로 저장했어요.",postedNoSep:"올렸어요! 다만 이 폰에서는 목소리 분리를 못 해서 반주가 섞인 멜로디로 보여요.",mlKeyMaj:"{n} 장조(추정)",mlKeyMin:"{n} 단조(추정)",keyL:"조표 (아는 경우만)",keyNone:"없음 (조표 없이)",keyMaj:"{n} 장조",keyMin:"{n} 단조",keyN:"앱은 조를 추정하지 않아요. 곡의 조를 알면 골라 주세요 — 그 조표로 악보를 그려요.",mlTip:"부른 소리를 반음 단위로 가장 가까운 음으로 보여 줘요(음정 채점이 아니에요). '목소리만(AI)' 표시가 있으면 AI로 반주를 빼고 읽은 거예요.",mlDlTip:"처음 한 번은 AI 모델 약 {mb}MB를 받아요 — 와이파이에서 권해요. 녹음은 이 기기 밖으로 나가지 않아요.",shMl:"영상에 멜로디 악보 넣기",shMlWait:"멜로디를 읽는 중… {p}%",share:"인스타 공유",shH:"인스타그램에 공유하기",shP:"내 노래를 세로 영상(9:16)으로 만들어 스토리·릴스·메시지(DM)로 보낼 수 있어요. 영상은 이 기기 안에서만 만들어져요.",shLen:"길이",shSec:"{n}초",shFull:"전체 {d}",shStart:"시작 위치",shNick:"영상에 내 별명 넣기",shCopy:"시판 반주(MR)가 들어간 영상은 인스타그램에서 소리가 꺼지거나 내려갈 수 있어요.",shGo:"영상 만들기",shMaking:"영상을 만드는 중이에요… 화면을 켜 둔 채 기다려 주세요 ({s}초)",shDone:"영상이 만들어졌어요.",shShare:"공유하기 (인스타그램)",shSave:"영상 저장",shTip:"공유 창에서 Instagram을 고른 뒤 스토리·릴스·메시지를 고르세요. 목록에 없으면 영상을 저장하고 인스타그램 앱의 +에서 올려 주세요.",shWebm:"이 기기에서는 webm 영상으로 만들어져 인스타그램이 받지 않을 수 있어요. iPhone Safari나 최신 Chrome에서 해 보세요.",shNo:"이 브라우저는 영상 만들기를 지원하지 않아요. iPhone Safari나 최신 Chrome에서 해 보세요.",shFail:"공유하지 못했어요. 영상 저장으로 해 주세요.",shStall:"이 기기에서 소리가 멈춰 영상을 만들지 못했어요. 화면을 켠 채로 다시 눌러 주세요.",shAgain:"다시 만들기",shSty:"영상 스타일",styA:"밤 무대 (네이비·골드)",styC:"라벤더 황혼",lkH:"🔗 보는 사람이 눌러서 바로 들어오게",lk1:"‘공유하기’나 ‘영상 저장’을 누르면 앱 주소가 자동으로 복사돼요.",lk2:"인스타그램 스토리 편집 화면 위쪽의 스티커 아이콘을 누르고 ‘링크’를 고르세요.",lk3:"주소 칸에 붙여 넣고, 스티커를 카드 아래 빈 곳에 놓으세요.",lkNote:"링크 스티커는 스토리에서만 돼요. 올린 뒤에는 더할 수 없으니 올리기 전에 붙여 주세요.",lkCopy:"주소 복사",lkDone:"주소를 복사했어요. 스토리의 링크 스티커에 붙여 넣으세요.",lkFail:"복사가 안 됐어요. 위 주소를 길게 눌러 복사해 주세요.",lkAgain:"공유 창이 열리지 않았어요. 한 번 더 눌러 주세요.",lkAgain2:"소리를 켜지 못했어요. 한 번 더 눌러 주세요.",shCancel:"■ 만들기 멈추기",shCanceled:"멈췄어요. 다시 만들려면 ‘영상 만들기’를 눌러 주세요.",stageL:"✨ 이번 주 무대 · 선생님 추천",stageOn:"이번 주 무대로",stageOff:"무대에서 내리기",stageSet:"이번 주 무대로 정했어요. 7일 동안 맨 위에 보여요.",stageCl:"무대에서 내렸어요.",tchB:"선생님",noNick:"별명 없는 회원",e_reserved:"선생님·앱 이름과 헷갈리는 별명은 쓸 수 없어요.",e_badNick:"보이지 않는 글자는 별명에 쓸 수 없어요.",e_tap:"재생이 막혔어요. ▶를 한 번 더 눌러 주세요.",
 c1:"고음이 시원해요",c2:"감정이 전해져요",c3:"목소리가 따뜻해요",c4:"음정이 안정적이에요",c5:"리듬감이 좋아요",c6:"발음이 또렷해요",c7:"지난번보다 늘었어요",c8:"계속 듣고 싶어요",c9:"용기 내서 올려 줘서 고마워요",c10:"다음 곡도 기대돼요",
 cheer:"응원 남기기",cheerH:"응원 문구를 골라 주세요 (다시 누르면 취소)",cheerMore:"응원 {n}개 더 보기",close:"닫기",
 play:"재생",pause:"일시정지",seek:"재생 위치",who:"누가 눌렀나요",whoNone:"아직 반응이 없어요.",del:"지우기",delAsk:"이 노래를 지울까요? 되돌릴 수 없어요.",deleted:"지웠어요.",
 report:"신고",reportH:"신고하는 까닭",rp_copyright:"저작권 문제",rp_privacy:"개인정보(다른 사람 목소리·이름 등)",rp_abuse:"불쾌하거나 해로운 내용",rp_other:"그 밖",reportGo:"신고하기",reported:"신고했어요. 선생님이 확인해요.",reportedB:"신고함",block:"차단",blockH:"{n} 님을 차단할까요? 차단하면 서로의 노래와 응원이 보이지 않아요. ‘내 노래’에서 언제든 풀 수 있어요.",blockGo:"차단하기",blockRep:"차단하고 선생님께 신고",blocked:"차단했어요.",blockedRep:"차단하고 신고했어요. 선생님이 확인해요.",blkList:"차단한 회원",unblock:"차단 풀기",unblocked:"차단을 풀었어요.",urH:"신고된 회원",urN:"신고 {n}건",
 hide:"숨기기",unhide:"다시 보이기",hiddenR:"숨겨짐 · 신고 3건",hiddenT:"숨겨짐 · 선생님",hiddenNote:"다른 회원에게는 안 보여요.",reportsN:"신고 {n}건",
 now:"방금",minAgo:"{n}분 전",hrAgo:"{n}시간 전",yest:"어제",dayAgo:"{n}일 전",expires:"{d}에 목록에서 내려가요",
 joinH:"게시판 동의",joinP:"<ul><li>올린 노래(목소리)·곡 제목·메모·게시판 별명은 이 앱에 로그인해 동의한 <b>회원 모두</b>가 듣고 볼 수 있어요. 이메일로 가입하면 누구나 회원이 될 수 있어요. 다른 회원에게는 실명·사진·이메일이 보이지 않아요. 선생님은 누가 올렸는지 알 수 있어요.</li><li>반응(이모티콘)은 개수만 보이고, 누가 눌렀는지는 글쓴이와 선생님만 봐요. 응원 문구에는 남긴 사람의 별명이 함께 보여요.</li><li>올린 노래는 <b>6개월이 지나면 목록에서 내려가고</b>, 그 뒤 내가 게시판을 열거나 선생님이 정리할 때 파일까지 지워져요. 언제든 직접 지울 수 있고, 게시판 동의를 거두면 내가 올린 노래가 모두 지워져요.</li><li>신고가 3건 모이면 자동으로 숨겨지고 선생님이 확인해요.</li><li>회원이 노래를 다른 기기로 녹음하는 것까지 기술로 막을 수는 없어요. 공개되어도 괜찮은 노래만 올려 주세요.</li><li>만 18세 미만은 보호자 동의가 필요해요.</li></ul>",
 nickL:"게시판 별명 (1~20자, 실명은 피해 주세요)",nickNeed:"별명을 적어 주세요.",guard:"보호자가 이 게시판 이용에 동의했어요",guardNeed:"만 18세 미만은 보호자 동의가 필요해요.",agreeJ:"위 내용을 읽고 동의해요",agreeNeed:"동의에 체크해 주세요.",joinGo:"동의하고 시작",back:"← 목록으로",
 proH:"노래 올리기는 프로 회원 기능이에요",proP:"회원은 누구나 노래를 듣고 반응·응원을 남길 수 있어요. 노래 올리기는 프로 회원과 선생님만 할 수 있어요.",
 postH:"내 노래 올리기",genreL:"장르",titleL:"곡 제목",titleNeed:"곡 제목을 적어 주세요.",memoL:"한마디 (선택, 200자까지)",memoPh:"예: 고음 마지막 부분 연습 중이에요!",
 srcL:"노래",recB:"● 녹음하기",recStop:"■ 녹음 끝",recAgain:"다시 녹음",fileB:"파일 고르기 (m4a·mp3)",recNote:"3분이 되면 저절로 멈춰요. 이어폰 반주를 들으며 부르면 반주 소리가 덜 섞여요.",
 srcNeed:"노래를 녹음하거나 파일을 골라 주세요.",tooLong:"3분이 넘어요(지금 {d}). 3분 이내로 잘라서 올려 주세요.",tooBig:"파일이 너무 커요(10MB까지).",bigIn:"파일이 너무 커요(40MB까지).",tooLongIn:"파일이 너무 길어요. 4분 미만 파일만 고를 수 있어요.",
 trimH:"올릴 부분 고르기",trimAll:"전체 {d}",trimLong:"3분이 넘는 파일이라 앞 3분을 골라 두었어요. 올릴 부분으로 옮겨 주세요.",trimP:"양쪽 손잡이를 끌거나 ◀ ▶ 버튼으로 0.5초씩 옮겨요. 파형을 누르면 그 자리부터 들려요. 고른 부분만 올라가요(3분까지).",trimS:"시작",trimE:"끝",trimLen:"길이",trimMax:"3분까지",trimPlay:"▶ 고른 부분 듣기",trimStop:"■ 멈추기",trimReset:"처음부터 끝까지",trimBk:"{w}을 0.5초 앞으로",trimFw:"{w}을 0.5초 뒤로",trimWave:"파형. 누르면 그 자리부터 들려요",trimMaking:"고른 부분을 만드는 중…",badFile:"소리 파일을 읽지 못했어요. m4a·mp3·wav 파일인지 확인해 주세요.",micFail:"마이크를 쓸 수 없어요. 브라우저 설정에서 마이크 허용을 확인해 주세요.",
 copyP:"시판 반주(MR)·노래 가사의 저작권은 원작자에게 있어요. 이 게시판은 회원끼리 듣는 <b>연습 공유</b> 공간이지만, 회원끼리라도 시판 반주를 쓴 녹음은 저작권 문제가 될 수 있어요. 되도록 반주 없이(아카펠라) 부르거나 직접 연주한 반주를 써 주세요. 다른 사람의 목소리·이름이 담긴 파일은 올리지 마세요.",copyOk:"확인했어요",copyNeed:"저작권 안내를 확인해 주세요.",
 limit:"게시 중인 노래 {n} / 5곡",limitFull:"게시 중인 노래가 5곡이에요. 지난 노래를 지우면 새로 올릴 수 있어요.",upGo:"올리기",uploading:"올리는 중…",posted:"올렸어요! 회원들의 반응을 기다려 봐요.",
 leave:"게시판 동의 거두기 (내 노래 모두 지움)",leaveAsk:"게시판 동의를 거두면 내가 올린 노래와 남긴 반응·응원이 모두 지워져요. 계속할까요?",leftOk:"게시판 동의를 거뒀어요.",
 nickNow:"내 별명: {n}",modH:"신고된 노래 · 숨긴 노래 · 기간 지난 노래",modNone:"확인할 노래가 없어요.",expired:"기간 지남",purge:"기간 지난 노래 정리 ({n}곡)",purged:"{n}곡을 정리했어요.",
 e_members:"회원만 쓸 수 있어요.",e_limit:"게시 중인 노래가 5곡이에요.",e_nick:"이미 다른 회원이 쓰는 별명이에요.",e_guard:"만 18세 미만은 보호자 동의가 필요해요.",e_nf:"지워졌거나 숨겨진 노래예요.",e_pro:"노래 올리기는 프로 회원 기능이에요.",e_net:"인터넷 연결을 확인해 주세요.",e_gen:"문제가 생겼어요",dur:"{m}:{s}"},
zh:{title:"歌曲交流版",all:"全部",mine:"我的歌",mod:"管理",post:"＋ 上傳我的歌",more:"看更多",loading:"載入中…",empty:"還沒有人上傳歌曲。要不要上傳第一首？",emptyG:"這個曲風還沒有歌曲。",emptyMine:"您還沒有上傳歌曲。",
 gateH:"歌曲交流版只開放給已加入的會員",gateP:"會員們可以依曲風上傳自己唱的歌，用表情符號和加油的話互相鼓勵。歌曲只有登入並同意的會員才看得到（用電子郵件加入，任何人都能成為會員）。",gateGo:"加入・登入",gateC:"打開同意頁面",loadFail:"無法連線到伺服器。請確認網路連線後再打開一次。",retry:"再試一次",
 g_musical:"音樂劇",g_kpop:"K-pop",g_mando:"華語",g_pop:"歐美流行",g_ballad:"抒情歌",g_jazz:"爵士",g_rnb:"R&B・靈魂樂",g_classical:"古典・藝術歌曲",g_other:"其他",
 r_heart:"喜歡",r_wow:"好驚豔",r_moved:"好感動",r_clap:"拍手",r_fire:"好讚",r_note:"音準好棒",mlAria:"旋律譜——上面是五線譜，下面是音高長條",mlLoad:"正在讀取旋律… {p}%",mlNone:"找不到旋律（可能是聲音太小或伴奏太大聲）。",mlErr:"無法讀取旋律。",mlRange:"音域 {lo}～{hi}",mlNow:"現在 {n}",mlSep:"只有人聲（AI）",mlShow:"只用人聲做譜",mlClose:"關閉樂譜",mlMixed:"這台裝置無法只抓出人聲，顯示的旋律可能混到伴奏的音。",sepChk:"有伴奏——用 AI 只抓出人聲來做旋律譜",sepHint:"人聲分離在這支手機上進行，不會把錄音傳到其他地方。第一次會下載約 {mb}MB 的 AI 模型，建議使用 Wi-Fi。較長的歌可能要花 1～2 分鐘。",sepHintC:"AI 模型已經下載好了。較長的歌可能要花 1～2 分鐘。",sepDl:"正在下載 AI 模型… {p}%",sepInit:"正在準備 AI…",sepRun:"正在抓出人聲… {p}%（請讓螢幕保持開啟）",mlMk:"正在製作旋律譜… {p}%",sepSkip:"略過人聲分離",sepFail:"這支手機無法分離人聲，已用含伴奏的旋律儲存。",postedNoSep:"上傳完成！不過這支手機無法分離人聲，旋律譜會混到伴奏的音。",mlKeyMaj:"{n} 大調（推測）",mlKeyMin:"{n} 小調（推測）",keyL:"調號（知道的話再選）",keyNone:"無（不加調號）",keyMaj:"{n} 大調",keyMin:"{n} 小調",keyN:"App 不會推測調性。知道這首歌的調，請自行選擇，樂譜會用該調號顯示。",mlTip:"以半音為單位顯示唱的聲音最接近的音（不是音準評分）。有「只有人聲（AI）」標示的，是用 AI 去掉伴奏後讀出的。",mlDlTip:"第一次會下載約 {mb}MB 的 AI 模型，建議使用 Wi-Fi。錄音不會離開這台裝置。",shMl:"在影片中加入旋律譜",shMlWait:"正在讀取旋律… {p}%",share:"分享到 IG",shH:"分享到 Instagram",shP:"把您的歌做成直式影片（9:16），可以分享到限時動態、Reels 或私訊。影片只在這台裝置上製作。",shLen:"長度",shSec:"{n} 秒",shFull:"完整 {d}",shStart:"開始位置",shNick:"在影片中顯示我的暱稱",shCopy:"含市售伴奏（MR）的影片，在 Instagram 上可能會被靜音或下架。",shGo:"製作影片",shMaking:"影片製作中……請保持畫面開啟（{s} 秒）",shDone:"影片完成了。",shShare:"分享（Instagram）",shSave:"儲存影片",shTip:"在分享選單中選擇 Instagram，再選限時動態、Reels 或訊息。如果找不到，請先儲存影片，再從 Instagram App 的「+」上傳。",shWebm:"這台裝置做出的是 webm 影片，Instagram 可能無法接收。請改用 iPhone Safari 或最新版 Chrome。",shNo:"這個瀏覽器不支援製作影片。請改用 iPhone Safari 或最新版 Chrome。",shFail:"無法分享，請改用「儲存影片」。",shStall:"這台裝置的聲音停住了，沒能做成影片。請保持螢幕亮著，再按一次。",shAgain:"重新製作",shSty:"影片風格",styA:"夜晚舞台（深藍・金色）",styC:"薰衣草黃昏",lkH:"🔗 讓觀看的人一點就能進來",lk1:"按下「分享」或「儲存影片」時，會自動複製 App 網址。",lk2:"在 Instagram 限時動態的編輯畫面，點上方的貼圖圖示，選擇「連結」。",lk3:"把網址貼上，再把貼圖放在卡片下方的空白處。",lkNote:"連結貼圖只能用在限時動態，發布後就不能再加，請在發布前貼上。",lkCopy:"複製網址",lkDone:"已複製網址，請貼到限時動態的連結貼圖中。",lkFail:"沒有複製成功，請長按上面的網址複製。",lkAgain:"分享選單沒有打開，請再按一次。",lkAgain2:"聲音沒有播放，請再按一次。",shCancel:"■ 停止製作",shCanceled:"已停止。想重新製作，請按「製作影片」。",stageL:"✨ 本週舞台・老師推薦",stageOn:"選為本週舞台",stageOff:"從舞台撤下",stageSet:"已選為本週舞台，接下來 7 天會顯示在最上方。",stageCl:"已從舞台撤下。",tchB:"老師",noNick:"沒有暱稱的會員",e_reserved:"不能使用容易和老師或 App 名稱混淆的暱稱。",e_badNick:"暱稱不能使用看不見的字元。",e_tap:"播放被擋下了，請再按一次 ▶。",
 c1:"高音好舒服",c2:"感情很到位",c3:"聲音好溫暖",c4:"音準很穩",c5:"節奏感很好",c6:"咬字很清楚",c7:"比上次進步了",c8:"想一直聽下去",c9:"謝謝您勇敢分享",c10:"期待下一首",
 cheer:"留言加油",cheerH:"請選一句加油的話（再按一次可取消）",cheerMore:"再看 {n} 則加油",close:"關閉",
 play:"播放",pause:"暫停",seek:"播放位置",who:"誰按了表情",whoNone:"還沒有人按表情。",del:"刪除",delAsk:"要刪除這首歌嗎？刪除後無法復原。",deleted:"已刪除。",
 report:"檢舉",reportH:"檢舉原因",rp_copyright:"著作權問題",rp_privacy:"個人資料（他人的聲音、姓名等）",rp_abuse:"令人不舒服或有害的內容",rp_other:"其他",reportGo:"送出檢舉",reported:"已檢舉，老師會確認。",reportedB:"已檢舉",block:"封鎖",blockH:"要封鎖 {n} 嗎？封鎖後，您和對方都看不到彼此的歌曲和加油留言。您隨時可以在「我的歌」解除封鎖。",blockGo:"封鎖",blockRep:"封鎖並向老師檢舉",blocked:"已封鎖。",blockedRep:"已封鎖並檢舉，老師會確認。",blkList:"已封鎖的會員",unblock:"解除封鎖",unblocked:"已解除封鎖。",urH:"被檢舉的會員",urN:"檢舉 {n} 次",
 hide:"隱藏",unhide:"重新顯示",hiddenR:"已隱藏・檢舉 3 次",hiddenT:"已隱藏・老師",hiddenNote:"其他會員看不到。",reportsN:"檢舉 {n} 次",
 now:"剛剛",minAgo:"{n} 分鐘前",hrAgo:"{n} 小時前",yest:"昨天",dayAgo:"{n} 天前",expires:"將於 {d} 從列表下架",
 joinH:"交流版使用同意",joinP:"<ul><li>上傳的歌曲（您的聲音）、歌名、留言和交流版暱稱，<b>所有</b>登入並同意的會員都能聽到、看到。用電子郵件加入，任何人都能成為會員。其他會員看不到您的本名、照片和電子郵件。老師可以知道是誰上傳的。</li><li>表情符號只顯示數量，只有發文者和老師能看到是誰按的。加油的話會和留言者的暱稱一起顯示。</li><li>上傳的歌曲<b>滿 6 個月後會從列表下架</b>，之後在您打開交流版或老師整理時連同檔案一起刪除。您隨時可以自己刪除；撤回交流版同意時，您上傳的歌曲會全部刪除。</li><li>累積 3 次檢舉會自動隱藏，由老師確認。</li><li>我們無法用技術阻止會員用其他裝置錄下歌曲，請只上傳公開也沒關係的歌。</li><li>未滿 18 歲需要法定代理人同意。</li></ul>",
 nickL:"交流版暱稱（1～20 字，請避免使用本名）",nickNeed:"請填寫暱稱。",guard:"法定代理人已同意我使用交流版",guardNeed:"未滿 18 歲需要法定代理人同意。",agreeJ:"我已閱讀並同意以上內容",agreeNeed:"請勾選同意。",joinGo:"同意並開始",back:"← 回到列表",
 proH:"上傳歌曲是專業會員功能",proP:"所有會員都能聽歌、按表情、留下加油的話。上傳歌曲只開放給專業會員和老師。",
 postH:"上傳我的歌",genreL:"曲風",titleL:"歌名",titleNeed:"請填寫歌名。",memoL:"想說的話（選填，200 字以內）",memoPh:"例如：正在練最後一段高音！",
 srcL:"歌曲",recB:"● 開始錄音",recStop:"■ 結束錄音",recAgain:"重新錄音",fileB:"選擇檔案（m4a・mp3）",recNote:"滿 3 分鐘會自動停止。戴耳機聽伴奏唱，伴奏聲比較不會混進去。",
 srcNeed:"請錄音或選擇檔案。",tooLong:"超過 3 分鐘（目前 {d}）。請剪到 3 分鐘以內再上傳。",tooBig:"檔案太大（上限 10MB）。",bigIn:"檔案太大（上限 40MB）。",tooLongIn:"檔案太長。只能選擇未滿 4 分鐘的檔案。",
 trimH:"選擇要上傳的段落",trimAll:"全長 {d}",trimLong:"檔案超過 3 分鐘，已先選好前 3 分鐘。請移到要上傳的段落。",trimP:"拖曳兩側的把手，或按 ◀ ▶ 每次移動 0.5 秒。點一下波形，就從那裡開始試聽。只會上傳選好的段落（最長 3 分鐘）。",trimS:"起點",trimE:"終點",trimLen:"長度",trimMax:"最長 3 分鐘",trimPlay:"▶ 試聽選好的段落",trimStop:"■ 停止",trimReset:"選取全部",trimBk:"{w}往前 0.5 秒",trimFw:"{w}往後 0.5 秒",trimWave:"波形。點一下就從那裡開始試聽",trimMaking:"正在處理選好的段落…",badFile:"無法讀取聲音檔。請確認是 m4a、mp3 或 wav 檔。",micFail:"無法使用麥克風。請到瀏覽器設定確認是否允許使用麥克風。",
 copyP:"市售伴奏（MR）和歌詞的著作權屬於原作者。這個交流版是會員之間的<b>練習分享</b>空間，但即使只在會員之間，使用市售伴奏的錄音仍可能有著作權問題。建議清唱，或使用自己演奏的伴奏。請不要上傳含有他人聲音或姓名的檔案。",copyOk:"我已確認",copyNeed:"請確認著作權說明。",
 limit:"目前公開中的歌曲 {n} / 5 首",limitFull:"公開中的歌曲已有 5 首。刪除舊的歌曲後就能再上傳。",upGo:"上傳",uploading:"上傳中…",posted:"上傳完成！等等看會員們的回應吧。",
 leave:"撤回交流版同意（刪除我所有的歌）",leaveAsk:"撤回交流版同意後，您上傳的歌曲以及留下的表情和加油的話都會刪除。要繼續嗎？",leftOk:"已撤回交流版同意。",
 nickNow:"我的暱稱：{n}",modH:"被檢舉的歌・已隱藏的歌・已過期的歌",modNone:"沒有需要確認的歌曲。",expired:"已過期",purge:"清理已過期的歌（{n} 首）",purged:"已清理 {n} 首。",
 e_members:"只有會員可以使用。",e_limit:"公開中的歌曲已有 5 首。",e_nick:"這個暱稱已經有其他會員使用。",e_guard:"未滿 18 歲需要法定代理人同意。",e_nf:"這首歌已被刪除或隱藏。",e_pro:"上傳歌曲是專業會員功能。",e_net:"請確認網路連線。",e_gen:"發生問題",dur:"{m}:{s}"},
/* v1.33 영어·일본어(2026-12-16, i18n/glossary_en_ja.md 용어 — 원어민 검수 전). 문구를 바꾸면 ko·zh·en·ja 넷 다 */
en:{title:"Song board",all:"All",mine:"My songs",mod:"Manage",post:"＋ Post my song",more:"Show more",loading:"Loading…",empty:"No songs yet. Want to post the first one?",emptyG:"No songs in this genre yet.",emptyMine:"You haven’t posted any songs yet.",gateH:"The song board is for signed-up members only",gateP:"Members post songs they’ve sung, by genre, and support each other with emoji reactions and cheers. Songs are shown only to members who have logged in and given consent (anyone can become a member by signing up with email).",gateGo:"Sign up · Log in",gateC:"Open consent screen",loadFail:"Couldn’t connect to the server. Check your internet connection and open it again.",retry:"Try again",g_musical:"Musical",g_kpop:"K-pop",g_mando:"Mandopop",g_pop:"Pop",g_ballad:"Ballad",g_jazz:"Jazz",g_rnb:"R&B·Soul",g_classical:"Classical·Art song",g_other:"Other",r_heart:"Like",r_wow:"Amazing",r_moved:"Moving",r_clap:"Applause",r_fire:"Awesome",r_note:"Great pitch",mlAria:"Melody score — staff on top, pitch bars below",mlLoad:"Reading the melody… {p}%",mlNone:"Couldn’t find a melody (the voice may be too quiet or the accompaniment too loud).",mlErr:"Couldn’t read the melody.",mlRange:"Range {lo}–{hi}",mlNow:"Now {n}",mlSep:"Voice only (AI)",mlShow:"Melody from voice only",mlClose:"Close score",mlMixed:"This device can’t pick out the voice alone, so notes from the accompaniment may show up too.",sepChk:"Has accompaniment — use AI to make the score from the voice only",sepHint:"AI separation runs on this phone (your recording isn’t sent anywhere). The first time, it downloads an AI model of about {mb} MB — Wi-Fi recommended. Long songs can take 1–2 minutes.",sepHintC:"The AI model is already downloaded. Long songs can take 1–2 minutes.",sepDl:"Downloading AI model… {p}%",sepInit:"Preparing AI…",sepRun:"Picking out the voice… {p}% (keep the screen on)",mlMk:"Making the melody score… {p}%",sepSkip:"Skip separation",sepFail:"Couldn’t separate the voice on this phone. The melody was saved with the accompaniment mixed in.",postedNoSep:"Posted! But this phone couldn’t separate the voice, so the melody shows with the accompaniment mixed in.",mlKeyMaj:"{n} major (estimated)",mlKeyMin:"{n} minor (estimated)",keyL:"Key signature (only if you know it)",keyNone:"None (no key signature)",keyMaj:"{n} major",keyMin:"{n} minor",keyN:"The app doesn’t guess the key. If you know the song’s key, pick it and the score will use that key signature.",mlTip:"Shows the singing as the nearest note, in semitone steps (this is not pitch scoring). If it says “Voice only (AI)”, AI removed the accompaniment before reading it.",mlDlTip:"The first time, it downloads an AI model of about {mb} MB — Wi-Fi recommended. The recording never leaves this device.",shMl:"Add the melody score to the video",shMlWait:"Reading the melody… {p}%",share:"Share to Instagram",shH:"Share on Instagram",shP:"Turn your song into a vertical video (9:16) to send as a Story, Reel, or message (DM). The video is made only on this device.",shLen:"Length",shSec:"{n} sec",shFull:"Full {d}",shStart:"Start at",shNick:"Show my nickname in the video",shCopy:"Videos with a commercial backing track (MR) may be muted or taken down on Instagram.",shGo:"Make video",shMaking:"Making the video… keep the screen on and wait ({s} sec)",shDone:"Your video is ready.",shShare:"Share (Instagram)",shSave:"Save video",shTip:"In the share sheet, choose Instagram, then Story, Reels, or Message. If it isn’t listed, save the video and post it with + in the Instagram app.",shWebm:"On this device the video is made as webm, which Instagram may not accept. Try iPhone Safari or the latest Chrome.",shNo:"This browser can’t make videos. Try iPhone Safari or the latest Chrome.",shFail:"Couldn’t share. Please use “Save video” instead.",shStall:"Sound stopped on this device, so the video couldn’t be made. Keep the screen on and tap again.",shAgain:"Make again",shSty:"Video style",styA:"Night stage (navy · gold)",styC:"Lavender dusk",lkH:"🔗 Let viewers tap straight through to the app",lk1:"When you tap “Share” or “Save video,” the app link is copied automatically.",lk2:"In the Instagram Story editor, tap the sticker icon at the top and choose “Link.”",lk3:"Paste it into the URL field, then place the sticker in the empty space below the card.",lkNote:"Link stickers work only in Stories. You can’t add one after posting, so add it before you post.",lkCopy:"Copy link",lkDone:"Link copied. Paste it into the link sticker in your Story.",lkFail:"Couldn’t copy. Press and hold the link above to copy it.",lkAgain:"The share sheet didn’t open. Please tap once more.",lkAgain2:"The sound didn’t start. Please tap once more.",shCancel:"■ Stop making",shCanceled:"Stopped. Tap “Make video” to try again.",stageL:"✨ This week’s stage · Teacher’s pick",stageOn:"Set as this week’s stage",stageOff:"Remove from stage",stageSet:"Set as this week’s stage. It shows at the top for 7 days.",stageCl:"Removed from the stage.",tchB:"Teacher",noNick:"Member without a nickname",e_reserved:"You can’t use a nickname that could be confused with the teacher or the app name.",e_badNick:"Nicknames can’t contain invisible characters.",e_tap:"Playback was blocked. Tap ▶ once more.",c1:"Your high notes soar",c2:"I can feel the emotion",c3:"Such a warm voice",c4:"Your pitch is so steady",c5:"Great sense of rhythm",c6:"Your words are so clear",c7:"Better than last time",c8:"I could listen all day",c9:"Thanks for bravely sharing",c10:"Can’t wait for your next song",cheer:"Leave a cheer",cheerH:"Pick a cheer (tap again to undo)",cheerMore:"See {n} more",close:"Close",play:"Play",pause:"Pause",seek:"Playback position",who:"Who reacted",whoNone:"No reactions yet.",del:"Delete",delAsk:"Delete this song? This can’t be undone.",deleted:"Deleted.",report:"Report",reportH:"Reason for reporting",rp_copyright:"Copyright issue",rp_privacy:"Privacy (someone else’s voice, name, etc.)",rp_abuse:"Offensive or harmful content",rp_other:"Other",reportGo:"Send report",reported:"Reported. The teacher will review it.",reportedB:"Reported",block:"Block",blockH:"Block {n}? You won’t see each other’s songs or cheers. You can unblock anytime under “My songs”.",blockGo:"Block",blockRep:"Block and report to the teacher",blocked:"Blocked.",blockedRep:"Blocked and reported. The teacher will review it.",blkList:"Blocked members",unblock:"Unblock",unblocked:"Unblocked.",urH:"Reported members",urN:"Reports: {n}",hide:"Hide",unhide:"Show again",hiddenR:"Hidden · 3 reports",hiddenT:"Hidden · by teacher",hiddenNote:"Other members can’t see it.",reportsN:"{n} reports",now:"Just now",minAgo:"{n} min ago",hrAgo:"{n} hr ago",yest:"Yesterday",dayAgo:"{n} days ago",expires:"Leaves the list on {d}",joinH:"Song board consent",joinP:"<ul><li>Songs you post (your voice), song titles, notes, and your board nickname can be heard and seen by <b>all members</b> who have logged in to this app and given consent. Anyone can become a member by signing up with email. Other members can’t see your real name, photo, or email. The teacher can see who posted each song.</li><li>Reactions (emoji) show only as counts; only the poster and the teacher can see who reacted. Cheers are shown with the nickname of the person who left them.</li><li>Posted songs <b>leave the list after 6 months</b>, and the file is deleted the next time you open the board or when the teacher cleans up. You can delete your songs yourself at any time, and if you withdraw your board consent, all songs you posted are deleted.</li><li>A song is hidden automatically after 3 reports, and the teacher reviews it.</li><li>We can’t technically stop members from recording songs on another device. Please post only songs you’re comfortable making public.</li><li>If you’re under 18, you need guardian consent.</li></ul>",nickL:"Board nickname (1–20 characters; please avoid your real name)",nickNeed:"Please enter a nickname.",guard:"My guardian has agreed to my using this board",guardNeed:"If you’re under 18, you need guardian consent.",agreeJ:"I’ve read the above and agree",agreeNeed:"Please check the consent box.",joinGo:"Agree and start",back:"← Back to list",proH:"Posting songs is a Pro member feature",proP:"All members can listen to songs and leave reactions and cheers. Only Pro members and the teacher can post songs.",postH:"Post my song",genreL:"Genre",titleL:"Song title",titleNeed:"Please enter the song title.",memoL:"A few words (optional, up to 200 characters)",memoPh:"e.g. Working on the high notes at the end!",srcL:"Song",recB:"● Record",recStop:"■ Stop recording",recAgain:"Record again",fileB:"Choose file (m4a·mp3)",recNote:"Recording stops by itself at 3 minutes. If you listen to the backing on earphones while you sing, less of it gets into the recording.",srcNeed:"Please record a song or choose a file.",tooLong:"It’s over 3 minutes (now {d}). Please trim it to 3 minutes or less before posting.",tooBig:"The file is too big (max 10 MB).",bigIn:"The file is too big (max 40 MB).",tooLongIn:"The file is too long. You can only choose files under 4 minutes.",trimH:"Choose the part to post",trimAll:"Full {d}",trimLong:"The file is over 3 minutes, so the first 3 minutes are selected. Move it to the part you want to post.",trimP:"Drag the handles on either side, or use the ◀ ▶ buttons to move 0.5 seconds at a time. Tap the waveform to play from that point. Only the selected part is posted (up to 3 minutes).",trimS:"Start",trimE:"End",trimLen:"Length",trimMax:"Up to 3 min",trimPlay:"▶ Play selection",trimStop:"■ Stop",trimReset:"Full length",trimBk:"Move {w} 0.5 s earlier",trimFw:"Move {w} 0.5 s later",trimWave:"Waveform. Tap to play from that point",trimMaking:"Preparing the selected part…",badFile:"Couldn’t read the audio file. Please check that it’s an m4a, mp3, or wav file.",micFail:"Can’t use the microphone. Check that the mic is allowed in your browser settings.",copyP:"Copyright in commercial backing tracks (MR) and song lyrics belongs to the original creators. This board is a <b>practice-sharing</b> space where members listen to each other, but even among members, recordings that use commercial backing tracks can be a copyright problem. Where you can, sing without accompaniment (a cappella) or use accompaniment you play yourself. Don’t post files that contain other people’s voices or names.",copyOk:"I’ve read this",copyNeed:"Please confirm the copyright notice.",limit:"Songs posted: {n} / 5",limitFull:"You have 5 songs posted. Delete an older song to post a new one.",upGo:"Post",uploading:"Uploading…",posted:"Posted! Let’s see how members react.",leave:"Withdraw board consent (deletes all my songs)",leaveAsk:"If you withdraw board consent, the songs you posted and the reactions and cheers you left will all be deleted. Continue?",leftOk:"Board consent withdrawn.",nickNow:"My nickname: {n}",modH:"Reported · Hidden · Expired songs",modNone:"No songs to review.",expired:"Expired",purge:"Clean up expired songs ({n})",purged:"Expired songs cleaned up: {n}.",e_members:"Members only.",e_limit:"You have 5 songs posted.",e_nick:"Another member is already using that nickname.",e_guard:"If you’re under 18, you need guardian consent.",e_nf:"This song was deleted or hidden.",e_pro:"Posting songs is a Pro member feature.",e_net:"Please check your internet connection.",e_gen:"Something went wrong",dur:"{m}:{s}"},
ja:{title:"歌の掲示板",all:"すべて",mine:"わたしの歌",mod:"管理",post:"＋ わたしの歌を投稿",more:"もっと見る",loading:"読み込み中…",empty:"まだ歌が投稿されていません。最初の1曲を投稿してみませんか？",emptyG:"このジャンルにはまだ歌がありません。",emptyMine:"まだ歌を投稿していません。",gateH:"歌の掲示板は登録した会員だけが聴けます",gateP:"会員どうしでジャンル別に歌を投稿し、表情の絵文字と応援メッセージで応援し合います。歌はログインして同意した会員にだけ表示されます（メールで登録すれば誰でも会員になれます）。",gateGo:"登録・ログイン",gateC:"同意画面を開く",loadFail:"サーバーに接続できませんでした。インターネット接続を確認して、もう一度開いてください。",retry:"再試行",g_musical:"ミュージカル",g_kpop:"K-pop",g_mando:"中国語の歌",g_pop:"ポップ",g_ballad:"バラード",g_jazz:"ジャズ",g_rnb:"R&B・ソウル",g_classical:"クラシック・歌曲",g_other:"その他",r_heart:"いいね",r_wow:"すごい",r_moved:"感動",r_clap:"拍手",r_fire:"最高",r_note:"音程がいい",mlAria:"メロディー譜：上は五線、下は音の高さのバー",mlLoad:"メロディーを読み取り中… {p}%",mlNone:"メロディーが見つかりませんでした（声が小さいか、伴奏が大きいのかもしれません）。",mlErr:"メロディーを読み取れませんでした。",mlRange:"音域 {lo}〜{hi}",mlNow:"いま {n}",mlSep:"声だけ（AI）",mlShow:"声だけで楽譜に",mlClose:"楽譜を閉じる",mlMixed:"この端末では声だけを取り出せないため、伴奏の音が混ざって表示されることがあります。",sepChk:"伴奏あり — AIで声だけを取り出して楽譜にする",sepHint:"AIによる分離はこのスマホの中で行います（録音をほかの場所へ送りません）。初回だけ約{mb}MBのAIモデルをダウンロードします。Wi-Fiでの利用をおすすめします。長い曲は1〜2分ほどかかることがあります。",sepHintC:"AIモデルはダウンロード済みです。長い曲は1〜2分ほどかかることがあります。",sepDl:"AIモデルをダウンロード中… {p}%",sepInit:"AIを準備中…",sepRun:"声だけを取り出し中… {p}%（画面をつけたままにしてください）",mlMk:"メロディー譜を作成中… {p}%",sepSkip:"分離をスキップ",sepFail:"このスマホでは声を分離できませんでした。伴奏が混ざったメロディーで保存しました。",postedNoSep:"投稿しました！ただ、このスマホでは声を分離できなかったため、メロディーに伴奏の音が混ざって表示されます。",mlKeyMaj:"{n}メジャー（推定）",mlKeyMin:"{n}マイナー（推定）",keyL:"調号（わかる場合のみ）",keyNone:"なし（調号なし）",keyMaj:"{n}メジャー",keyMin:"{n}マイナー",keyN:"アプリは調を推定しません。曲の調がわかる場合は選んでください。その調号で楽譜を描きます。",mlTip:"歌声を、半音単位でいちばん近い音で表示します（音程の採点ではありません）。「声だけ（AI）」と表示されていれば、AIで伴奏を除いてから読み取ったものです。",mlDlTip:"初回だけ約{mb}MBのAIモデルをダウンロードします。Wi-Fiでの利用をおすすめします。録音はこの端末の外へは出ません。",shMl:"動画にメロディー譜を入れる",shMlWait:"メロディーを読み取り中… {p}%",share:"インスタに共有",shH:"Instagramに共有",shP:"自分の歌を縦長の動画（9:16）にして、ストーリーズ・リール・メッセージ（DM）で送れます。動画はこの端末の中だけで作られます。",shLen:"長さ",shSec:"{n}秒",shFull:"全体 {d}",shStart:"開始位置",shNick:"動画にニックネームを入れる",shCopy:"市販の伴奏音源（MR）が入った動画は、Instagramで音を消されたり削除されたりすることがあります。",shGo:"動画を作る",shMaking:"動画を作成中です… 画面をつけたままお待ちください（{s}秒）",shDone:"動画ができました。",shShare:"共有する（Instagram）",shSave:"動画を保存",shTip:"共有画面でInstagramを選び、ストーリーズ・リール・メッセージのどれかを選んでください。一覧にない場合は、動画を保存してからInstagramアプリの＋から投稿してください。",shWebm:"この端末ではwebm形式の動画になるため、Instagramが受け付けないことがあります。iPhoneのSafariか最新のChromeでお試しください。",shNo:"このブラウザは動画の作成に対応していません。iPhoneのSafariか最新のChromeでお試しください。",shFail:"共有できませんでした。「動画を保存」を使ってください。",shStall:"この端末で音が止まったため、動画を作れませんでした。画面をつけたまま、もう一度押してください。",shAgain:"作り直す",shSty:"動画のスタイル",styA:"夜のステージ（ネイビー・ゴールド）",styC:"ラベンダーの夕暮れ",lkH:"🔗 見た人がタップですぐアプリに来られるように",lk1:"「共有する」か「動画を保存」を押すと、アプリのURLが自動でコピーされます。",lk2:"Instagramのストーリーズ編集画面で、上のスタンプアイコンを押して「リンク」を選んでください。",lk3:"URL欄に貼り付けて、スタンプをカードの下の空いたところに置いてください。",lkNote:"リンクスタンプはストーリーズでしか使えません。投稿後は追加できないので、投稿する前に貼ってください。",lkCopy:"URLをコピー",lkDone:"URLをコピーしました。ストーリーズのリンクスタンプに貼り付けてください。",lkFail:"コピーできませんでした。上のURLを長押ししてコピーしてください。",lkAgain:"共有画面が開きませんでした。もう一度押してください。",lkAgain2:"音が再生されませんでした。もう一度押してください。",shCancel:"■ 作成を止める",shCanceled:"止めました。もう一度作るには「動画を作る」を押してください。",stageL:"✨ 今週のステージ・先生のおすすめ",stageOn:"今週のステージにする",stageOff:"ステージから外す",stageSet:"今週のステージに選びました。7日間いちばん上に表示されます。",stageCl:"ステージから外しました。",tchB:"先生",noNick:"ニックネームなしの会員",e_reserved:"先生やアプリの名前とまぎらわしいニックネームは使えません。",e_badNick:"見えない文字はニックネームに使えません。",e_tap:"再生がブロックされました。▶をもう一度押してください。",c1:"高音が気持ちいいです",c2:"気持ちが伝わってきます",c3:"声があたたかいです",c4:"音程が安定しています",c5:"リズム感がいいです",c6:"発音がはっきりしています",c7:"前回より上達しています",c8:"ずっと聴いていたいです",c9:"勇気を出しての投稿、ありがとう",c10:"次の曲も楽しみです",cheer:"応援する",cheerH:"応援メッセージを選んでください（もう一度押すと取り消し）",cheerMore:"応援をあと{n}件見る",close:"閉じる",play:"再生",pause:"一時停止",seek:"再生位置",who:"リアクションした人",whoNone:"まだリアクションはありません。",del:"削除",delAsk:"この歌を削除しますか？元に戻せません。",deleted:"削除しました。",report:"通報",reportH:"通報の理由",rp_copyright:"著作権の問題",rp_privacy:"個人情報（ほかの人の声・名前など）",rp_abuse:"不快・有害な内容",rp_other:"その他",reportGo:"通報する",reported:"通報しました。先生が確認します。",reportedB:"通報済み",block:"ブロック",blockH:"{n} さんをブロックしますか？ブロックすると、お互いの歌と応援が表示されなくなります。「わたしの歌」でいつでも解除できます。",blockGo:"ブロックする",blockRep:"ブロックして先生に通報",blocked:"ブロックしました。",blockedRep:"ブロックして通報しました。先生が確認します。",blkList:"ブロックした会員",unblock:"ブロック解除",unblocked:"ブロックを解除しました。",urH:"通報された会員",urN:"通報 {n} 件",hide:"非表示にする",unhide:"再表示する",hiddenR:"非表示・通報3件",hiddenT:"非表示・先生",hiddenNote:"ほかの会員には表示されません。",reportsN:"通報{n}件",now:"たった今",minAgo:"{n}分前",hrAgo:"{n}時間前",yest:"昨日",dayAgo:"{n}日前",expires:"{d}に一覧から外れます",joinH:"掲示板の利用同意",joinP:"<ul><li>投稿した歌（声）・曲名・メモ・掲示板のニックネームは、このアプリにログインして同意した<b>会員全員</b>が聴いたり見たりできます。メールで登録すれば誰でも会員になれます。ほかの会員には本名・写真・メールアドレスは表示されません。先生は誰が投稿したかを確認できます。</li><li>リアクション（絵文字）は数だけが表示され、誰が押したかは投稿者と先生だけが見られます。応援メッセージには、送った人のニックネームも表示されます。</li><li>投稿した歌は<b>6か月たつと一覧から外れ</b>、その後、自分が掲示板を開いたときか先生が整理するときにファイルも削除されます。いつでも自分で削除でき、掲示板の同意を取り消すと、投稿した歌はすべて削除されます。</li><li>通報が3件集まると自動で非表示になり、先生が確認します。</li><li>会員がほかの機器で歌を録音することまでは、技術的に防げません。公開されてもかまわない歌だけを投稿してください。</li><li>18歳未満の方は保護者の同意が必要です。</li></ul>",nickL:"掲示板のニックネーム（1〜20文字、本名は避けてください）",nickNeed:"ニックネームを入力してください。",guard:"保護者がこの掲示板の利用に同意しています",guardNeed:"18歳未満の方は保護者の同意が必要です。",agreeJ:"上の内容を読んで同意します",agreeNeed:"同意にチェックを入れてください。",joinGo:"同意してはじめる",back:"← 一覧へ",proH:"歌の投稿はプロ会員の機能です",proP:"会員なら誰でも歌を聴いて、リアクションや応援メッセージを送れます。歌を投稿できるのはプロ会員と先生だけです。",postH:"わたしの歌を投稿",genreL:"ジャンル",titleL:"曲名",titleNeed:"曲名を入力してください。",memoL:"ひとこと（任意、200文字まで）",memoPh:"例：最後の高音を練習中です！",srcL:"歌",recB:"● 録音する",recStop:"■ 録音を終える",recAgain:"録り直す",fileB:"ファイルを選ぶ（m4a・mp3）",recNote:"3分になると自動で止まります。伴奏をイヤホンで聴きながら歌うと、伴奏の音が混ざりにくくなります。",srcNeed:"歌を録音するか、ファイルを選んでください。",tooLong:"3分を超えています（いま{d}）。3分以内に切ってから投稿してください。",tooBig:"ファイルが大きすぎます（10MBまで）。",bigIn:"ファイルが大きすぎます（40MBまで）。",tooLongIn:"ファイルが長すぎます。4分未満のファイルだけ選べます。",trimH:"投稿する部分を選ぶ",trimAll:"全体 {d}",trimLong:"3分を超えるファイルなので、最初の3分を選んであります。投稿したい部分に動かしてください。",trimP:"両側のハンドルをドラッグするか、◀ ▶ ボタンで0.5秒ずつ動かします。波形を押すと、その位置から再生します。選んだ部分だけが投稿されます（3分まで）。",trimS:"開始",trimE:"終了",trimLen:"長さ",trimMax:"3分まで",trimPlay:"▶ 選んだ部分を聴く",trimStop:"■ 止める",trimReset:"最初から最後まで",trimBk:"{w}を0.5秒前へ",trimFw:"{w}を0.5秒後ろへ",trimWave:"波形。押すとその位置から再生します",trimMaking:"選んだ部分を作成中…",badFile:"音声ファイルを読み込めませんでした。m4a・mp3・wavファイルか確認してください。",micFail:"マイクを使えません。ブラウザの設定でマイクが許可されているか確認してください。",copyP:"市販の伴奏音源（MR）や歌詞の著作権は原作者にあります。この掲示板は会員どうしで聴き合う<b>練習の共有</b>の場ですが、会員どうしであっても、市販の伴奏音源を使った録音は著作権の問題になることがあります。できるだけ伴奏なし（アカペラ）で歌うか、自分で演奏した伴奏を使ってください。ほかの人の声や名前が入ったファイルは投稿しないでください。",copyOk:"確認しました",copyNeed:"著作権の案内を確認してください。",limit:"投稿中の歌 {n} / 5曲",limitFull:"投稿中の歌が5曲あります。前の歌を削除すると、新しく投稿できます。",upGo:"投稿する",uploading:"アップロード中…",posted:"投稿しました！会員のリアクションを待ちましょう。",leave:"掲示板の同意を取り消す（わたしの歌をすべて削除）",leaveAsk:"掲示板の同意を取り消すと、投稿した歌と、送ったリアクション・応援メッセージがすべて削除されます。続けますか？",leftOk:"掲示板の同意を取り消しました。",nickNow:"わたしのニックネーム：{n}",modH:"通報された歌・非表示の歌・期限切れの歌",modNone:"確認する歌はありません。",expired:"期限切れ",purge:"期限切れの歌を整理（{n}曲）",purged:"{n}曲を整理しました。",e_members:"会員だけが使えます。",e_limit:"投稿中の歌が5曲あります。",e_nick:"このニックネームはほかの会員がすでに使っています。",e_guard:"18歳未満の方は保護者の同意が必要です。",e_nf:"削除されたか、非表示になった歌です。",e_pro:"歌の投稿はプロ会員の機能です。",e_net:"インターネット接続を確認してください。",e_gen:"問題が発生しました",dur:"{m}:{s}"}
};/*}BL*/
const L=BL[LG]||BL.ko,LOCALE={ko:'ko-KR',zh:'zh-TW',en:'en-US',ja:'ja-JP'}[LG]||'ko-KR';
const t=(k,o)=>{let v=L[k]??k;if(o)for(const n in o)v=v.split('{'+n+'}').join(o[n]);return v};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const GEN=['musical','kpop','mando','pop','ballad','jazz','rnb','classical','other'];
const RX=[['heart','❤️'],['wow','😮'],['moved','🥹'],['clap','👏'],['fire','🔥'],['note','🎵']];/* Kim 선택 ③ 6개 */
const CH=['c1','c2','c3','c4','c5','c6','c7','c8','c9','c10'],RP=['copyright','privacy','abuse','other'];
const MAXS=180,MAXB=10*1024*1024,PAGE=20,MAXIN=40*1024*1024,MAXL=240,MINL=1;/* 다듬기(v1.12b): 고르는 파일은 40MB·4분 미만(Kim 2026-12-08), 올리는 부분은 3분·10MB까지 */
const MIMES=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'];
const ACC=()=>window.KW_ACC;
const B={view:'feed',genre:null,filter:'all',items:[],more:false,me:null,msg:'',msgErr:false,open:{},urls:{},au:null,cur:null,rec:null,src:null,busy:false,mod:null,tok:0};

function errT(e){const m=String(e?.message||e||'');
 if(e&&e.name==='NotAllowedError')return t('e_tap');if(/reserved nick/.test(m))return t('e_reserved');if(/bad nick|board_nick_check/.test(m))return t('e_badNick');if(/members only/.test(m))return t('e_members');if(/post limit/.test(m))return t('e_limit');if(/nick taken/.test(m))return t('e_nick');if(/guardian/.test(m))return t('e_guard');
 if(/not found/.test(m))return t('e_nf');if(/cannot post|row-level security/.test(m))return t('e_pro');if(/too long/.test(m))return t('tooLong',{d:'>3:00'});
 if(/fetch|network|load|Failed/i.test(m))return t('e_net');return t('e_gen')+PO+m.slice(0,100)+PC}
const fmtDur=s=>{s=Math.max(0,Math.round(+s||0));return t('dur',{m:Math.floor(s/60),s:String(s%60).padStart(2,'0')})};
function ago(d){const s=(Date.now()-new Date(d))/1000;if(s<60)return t('now');if(s<3600)return t('minAgo',{n:Math.floor(s/60)});if(s<86400)return t('hrAgo',{n:Math.floor(s/3600)});if(s<172800)return t('yest');if(s<7*86400)return t('dayAgo',{n:Math.floor(s/86400)});
 return new Date(d).toLocaleDateString(LOCALE,{month:'numeric',day:'numeric'})}
const dateS=d=>new Date(d).toLocaleDateString(LOCALE,{year:'numeric',month:'numeric',day:'numeric'});
const AVC=['acc','teal','ink','red'];const avc=n=>{let h=0;for(const c of String(n))h=(h*31+c.codePointAt(0))|0;return AVC[Math.abs(h)%4]};
const sb=()=>ACC().sb();
const hasTrace=()=>{try{return Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))}catch(e){return false}};
const isMem=()=>{const A=ACC(),p=A&&A.prof();return!!(p&&(p.role==='teacher'||A.ready()))};

/* ---------- 스타일(W3 토큰만) ---------- */
if(!$('#board-css')){const st=document.createElement('style');st.id='board-css';st.textContent=`
#bdWrap{max-width:720px;margin:0 auto;padding-bottom:96px}
.bdChips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px 14px;margin:-8px -10px 0;scrollbar-width:none}.bdChips::-webkit-scrollbar{display:none}
.bdChips button{flex:none;min-height:44px;min-width:44px;padding:0 14px;font-size:14px;white-space:nowrap}
.bdChips button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.bdChips .cnt{display:inline-block;min-width:20px;height:20px;border-radius:10px;background:var(--red);color:var(--onc);font-size:12px;line-height:20px;text-align:center;padding:0 5px;margin-left:4px}
.bdPost{background:var(--card);border-radius:22px;padding:14px 14px 12px;box-shadow:var(--shadow);margin:0 0 12px}
.bdPost.hid{outline:2px dashed var(--red);outline-offset:-2px}
.bdStage{background:linear-gradient(160deg,var(--soft) 0%,var(--card) 70%);border:2px solid color-mix(in srgb,var(--acc) 45%,var(--line));border-radius:26px;padding:12px 10px 2px;margin:0 0 16px}
#bdShKey{display:block;font:inherit;font-size:16px;min-height:44px;max-width:100%;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 10px}
.bdShC{display:block;width:216px;height:384px;margin:10px auto 6px;border-radius:16px;box-shadow:var(--shadow)}
#bdShSt{display:block;width:100%;height:44px;margin:0;accent-color:var(--acc)}
.bdShProg{height:8px;border-radius:4px;background:var(--soft);overflow:hidden;margin:10px 0}.bdShProg i{display:block;height:100%;width:0;background:var(--acc)}
#bdShOut video{display:block;width:180px;margin:10px auto;border-radius:14px;background:var(--ink)}
.bdStage>p{margin:0 4px 10px;font-weight:700;color:var(--ink);font-size:15px}
.bdStage .bdPost{margin:0 0 10px}.bdStage .bdSong{font-size:24px}
.bdWho{display:flex;align-items:center;gap:10px}.bdAv{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;font-weight:700;color:var(--onc);font-size:17px}
.bdAv.acc{background:var(--acc)}.bdAv.teal{background:var(--teal)}.bdAv.ink{background:var(--ink);color:var(--paper)}.bdAv.red{background:var(--red)}
.bdWho b{display:block;font-size:15px;overflow-wrap:anywhere}.bdWho small{color:var(--mut);font-size:12px}
.bdG{margin-left:auto;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;background:var(--soft);color:var(--ink);white-space:nowrap}
.bdT{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:10px;font-size:11px;font-weight:700;background:var(--acc);color:var(--onc);vertical-align:2px}
.bdSong{margin:10px 0 2px;font-size:17px;font-weight:700;overflow-wrap:anywhere}.bdMemo{margin:0 0 8px;font-size:14px;color:var(--mut);white-space:pre-wrap;overflow-wrap:anywhere}
.bdPl{display:flex;align-items:center;gap:10px;background:var(--soft);border-radius:18px;padding:6px 12px 6px 6px}
.bdPl .pb{width:44px;height:44px;min-height:44px;border-radius:50%;padding:0;background:var(--acc);color:var(--onc);flex:none;font-size:15px;display:grid;place-items:center}
.bdPl input[type=range]{flex:1;min-width:0;accent-color:var(--acc);height:44px;margin:0}
.bdPl .tm{font-size:12px;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}
.bdMlB{display:flex;align-items:center;gap:6px;margin:8px 0 0;min-height:44px;padding:0 16px;border-radius:22px;font-size:14px;font-weight:700;background:var(--card);color:var(--acc);box-shadow:none;outline:1.5px solid var(--acc);outline-offset:-1.5px}
.bdMlB[aria-expanded=true]{background:var(--soft);color:var(--ink);outline-color:var(--line)}
.bdMlW{margin:6px 4px 0;padding:2px 0 2px 10px;border-left:3px solid var(--amb);font-size:13px;color:var(--ink)}.bdMlW[hidden]{display:none}
.bdMl{background:var(--soft);border-radius:18px;padding:8px;margin:8px 0 0}.bdMl canvas{display:block;width:100%;height:176px}.bdMl canvas[hidden]{display:none}
.bdMlK{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;margin:6px 4px 0;font-size:13px;color:var(--mut)}.bdMlK[hidden]{display:none}.bdMlKey{font:inherit;font-size:16px;min-height:44px;max-width:100%;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 10px}
.bdMlI{margin:6px 4px 0;font-size:14px;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums}.bdMlT{margin:2px 4px 0;font-size:12px;color:var(--mut)}
.bdRx{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}
.bdRx button{min-height:44px;min-width:44px;padding:0 12px;border-radius:22px;background:var(--bg);box-shadow:none;display:inline-flex;align-items:center;gap:5px;font-size:14px;color:var(--ink)}
.bdRx button[aria-pressed=true]{background:var(--soft);outline:2px solid var(--acc);outline-offset:-2px}
.bdRx button em{font-style:normal;font-size:19px;line-height:1}
.bdRx button:disabled{opacity:.55}
.bdCh{margin:10px 0 0;border-top:1px solid var(--line);padding-top:8px;font-size:14px}
.bdCh p{margin:4px 0;overflow-wrap:anywhere}.bdCh p b{color:var(--acc)}
.bdAct{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}.bdAct button{min-height:44px;padding:0 14px;font-size:13px}
.bdBlkR{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 0 0}.bdBlkR b{font-weight:400;overflow-wrap:anywhere}.bdBlkR button{min-height:44px;padding:0 14px;font-size:13px}
.bdBox{background:var(--soft);border-radius:16px;padding:10px 12px;margin:10px 0 0;font-size:14px}
.bdBox .bdOpts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}.bdBox .bdOpts button{min-height:44px;padding:0 12px;font-size:13px}
.bdBox .bdOpts button[aria-pressed=true]{background:var(--acc);color:var(--onc)}
.bdFab{position:fixed;right:max(16px,calc(50% - 344px));bottom:calc(18px + env(safe-area-inset-bottom));z-index:20;min-height:52px;border-radius:28px;padding:0 22px;font-size:15px;background:var(--acc);color:var(--onc);box-shadow:var(--shadow)}
.bdFab[hidden]{display:none}
.bdFab{transition:transform .25s ease,opacity .25s ease}.bdFab.away{transform:translateY(calc(100% + 30px));opacity:0;pointer-events:none}.bdFab.away:focus-visible{transform:none;opacity:1;pointer-events:auto}
@media (prefers-reduced-motion:reduce){.bdFab{transition:none}}
body.bdFabOn #bdWrap{padding-bottom:calc(84px + env(safe-area-inset-bottom))}/* v1.12e 올리기 버튼이 마지막 카드 버튼을 가리지 않게 + 아래로 내릴 땐 숨김 */
.bdCard{background:var(--card);border-radius:22px;padding:16px;box-shadow:var(--shadow);margin:0 0 12px}
.bdCard h3{margin:0 0 8px;font-size:18px}.bdCard ul{margin:0 0 10px;padding-left:1.2em}.bdCard li{margin:0 0 6px}
.bdCard label.f{display:block;margin:12px 0 4px;font-size:14px;color:var(--mut)}
.bdCard input[type=text],.bdCard textarea{font:inherit;font-size:16px;width:100%;min-height:44px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:8px 12px;box-sizing:border-box}
.bdCard textarea{min-height:72px;resize:vertical}
.bdCard .chk{display:flex;gap:10px;align-items:center;min-height:44px;margin:6px 0;font-size:15px;cursor:pointer}.bdCard .chk input{width:22px;height:22px;flex:none;accent-color:var(--acc)}
.bdCard .gsel{display:flex;flex-wrap:wrap;gap:6px}.bdCard .gsel button{min-height:44px;padding:0 12px;font-size:14px}.bdCard .gsel button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.bdTr{background:var(--soft);border-radius:18px;padding:12px 12px 10px;margin:10px 0 0}.bdTr h4{margin:0;font-size:15px;color:var(--ink)}.bdTr .bdMeta{margin:2px 0}.bdTrL{color:var(--ink)!important;font-weight:700;border-left:4px solid var(--amb);padding-left:8px}
.bdTrW{position:relative;padding:0 20px;margin:12px 0 10px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.bdTrIn{position:relative;height:76px}.bdTrIn canvas{display:block;width:100%;height:100%}
.bdTrO{position:absolute;top:0;bottom:0;background:color-mix(in srgb,var(--soft) 72%,transparent);pointer-events:none}
.bdTrF{position:absolute;top:0;bottom:0;border-top:3px solid var(--acc);border-bottom:3px solid var(--acc);background:color-mix(in srgb,var(--acc) 10%,transparent);box-sizing:border-box;pointer-events:none}
.bdTrHd{position:absolute;top:0;bottom:0;width:20px;background:var(--acc);color:var(--onc);display:grid;place-items:center;font-size:15px;font-weight:700;touch-action:none}.bdTrHd.s{border-radius:10px 0 0 10px}.bdTrHd.e{border-radius:0 10px 10px 0}
.bdTrHd::after{content:'';position:absolute;top:-6px;bottom:-6px;left:-12px;right:-12px}.bdTrHd:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.bdTrPh{position:absolute;top:-5px;bottom:-5px;width:2px;margin-left:-1px;background:var(--teal);pointer-events:none;border-radius:1px}
.bdTrN{display:grid;grid-template-columns:auto 1fr 44px 44px;gap:6px 8px;align-items:center;font-size:14px}.bdTrN b{font-variant-numeric:tabular-nums;font-size:16px}
.bdTrN button{min-width:44px;width:44px;min-height:44px;padding:0;font-size:15px;display:grid;place-items:center;border-radius:50%}.bdTrN .ln{grid-column:1/-1;color:var(--mut)}
.bdTr .bdBtns{margin:8px 0 0}
.bdRecRow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bdRecRow button{min-height:44px}.bdRecRow .tm{font-variant-numeric:tabular-nums;color:var(--mut);min-width:4em}
.bdCard audio{width:100%;margin-top:8px;min-height:44px}
.bdCopy{background:var(--soft);border-radius:14px;padding:10px 12px;font-size:14px;margin:12px 0 0}
.bdBtns{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}.bdBtns button{min-height:44px}
.bdBtns .pri,.bdCard .pri{background:var(--acc);color:var(--onc)}.bdCard .pri:disabled{opacity:.5}
.bdLk{background:var(--soft);word-break:keep-all;border-radius:18px;padding:12px 14px;margin:10px 0 0}.bdLk h4{margin:0 0 4px;font-size:15px;color:var(--ink)}.bdLk ol{margin:0;padding-left:20px;font-size:14px;color:var(--ink);line-height:1.55}.bdLkU{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0 2px}.bdLkU span{flex:1;min-width:0;background:var(--card);border-radius:12px;padding:10px 12px;font-size:15px;color:var(--ink);user-select:all;-webkit-user-select:all;overflow-wrap:anywhere}.bdLkU .bdMore{min-height:44px;margin:0}
.bdMsg{min-height:1.4em;margin:8px 0;font-size:14px;color:var(--mut)}.bdMsg.err{color:var(--red);font-weight:700}.bdMsg.ok{color:var(--teal);font-weight:700}
.bdMeta{font-size:13px;color:var(--mut)}.bdPill{display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;background:var(--red);color:var(--onc);margin:6px 6px 0 0}
.bdMore{display:block;margin:8px auto 0;min-height:44px}
`;document.head.appendChild(st)}

/* ---------- 들어오기·나가기 ---------- */
function wrap(){return $('#bdWrap')}
function msg(x,err){B.msg=x||'';B.msgErr=err;const m=$('#bdMsgTop');if(m){m.textContent=B.msg;m.className='bdMsg'+(B.msgErr===1?' err':B.msgErr===2?' ok':'')}}
async function enter(){const w=wrap();if(!w)return;const tok=++B.tok;
 if(!ACC()||(!hasTrace()&&!ACC().user())){return gateV(false)}
 w.innerHTML=`<p class="bdMsg">${t('loading')}</p>`;
 try{await ACC().load()}catch(e){if(tok===B.tok)w.innerHTML=`<div class="bdCard"><p class="bdMsg err">${t('loadFail')}</p><div class="bdBtns"><button type="button" id="bdRetry">${t('retry')}</button></div></div>`,$('#bdRetry').onclick=enter;return}
 if(tok!==B.tok)return;
 if(!ACC().user()||!isMem())return gateV(!!ACC().user());
 await loadMe();if(tok!==B.tok)return;await melProbe();if(tok!==B.tok)return;render()}
function leave(){B.tok++;B.mlOpen=null;stopAudio();mlAbort();recStop(true);shStop();trStop();if(B.tac){try{B.tac.close()}catch(e){}B.tac=null}if(B.tro){B.tro.disconnect();B.tro=null}document.querySelectorAll('#bdWrap audio').forEach(a=>{try{a.pause()}catch(e){}});if(B.src&&B.src.url)URL.revokeObjectURL(B.src.url);B.src=null;B.view='feed';const f=$('#bdFab');if(f)f.remove();document.body.classList.remove('bdFabOn')}
function gateV(loggedIn){const w=wrap();fab(false);w.innerHTML=`<div class="bdCard"><h3>${t('gateH')}</h3><p>${t('gateP')}</p><div class="bdBtns"><button type="button" class="pri" id="bdGate">${loggedIn?t('gateC'):t('gateGo')}</button></div></div>`;
 $('#bdGate').onclick=()=>ACC()?ACC().open():($('#accBtn')&&$('#accBtn').click())}
async function loadMe(){try{const{data,error}=await sb().rpc('board_me');if(error)throw error;B.me=data||{};
  const ex=B.me.expired||[];if(ex.length&&!B.cleaning){B.cleaning=true;(async()=>{for(const id of ex){try{await delPost(id)}catch(e){}}B.cleaning=false})()}/* 6개월 지난 내 노래: 열 때 파일·행 정리 */
 }catch(e){B.me=B.me||{};msg(errT(e),1)}}

/* ---------- 목록 ---------- */
function fab(on){let f=$('#bdFab');document.body.classList.toggle('bdFabOn',!!on);if(!on){if(f)f.remove();return}if(!f){f=document.createElement('button');f.type='button';f.id='bdFab';f.className='bdFab';document.body.appendChild(f);f.onclick=()=>go('post')}f.textContent=t('post');f.hidden=false;f.classList.remove('away');B.fy=window.scrollY}
/* 아래로 내리면 올리기 버튼을 숨기고(카드 버튼을 가리지 않게), 위로 올리거나 맨 아래에 닿으면 다시 보임 */
window.addEventListener('scroll',()=>{const f=$('#bdFab');if(!f)return;const y=window.scrollY,d=y-(B.fy||0),end=y+innerHeight>=document.documentElement.scrollHeight-4;if(Math.abs(d)<12&&!end)return;B.fy=y;f.classList.toggle('away',d>0&&!end&&y>80)},{passive:true});
function go(v){trStop();if(B.tro){B.tro.disconnect();B.tro=null}B.view=v;msg('');render();window.scrollTo(0,0)}
function chips(){const T=B.me&&B.me.teacher,modN=(B.mod?B.mod.filter(x=>x.reports.length||x.hidden||x.expired).length:0)+(B.ur?B.ur.length:0);
 const list=[['all',t('all')],...GEN.map(g=>['g:'+g,t('g_'+g)]),['mine',t('mine')]].concat(T?[['mod',t('mod')]]:[]);
 return`<div class="bdChips" role="group" aria-label="${esc(t('title'))}" id="bdChips">${list.map(([k,l])=>`<button type="button" data-k="${k}" aria-pressed="${B.filter===k}">${esc(l)}${k==='mod'&&modN?`<span class="cnt">${modN}</span>`:''}</button>`).join('')}</div>`}
function render(){const w=wrap();if(!w)return;stopAudio();if(B.view!=='feed'){B.mlOpen=null;mlAbort()}
 if(B.view==='join')return joinV(w);if(B.view==='post')return postV(w);if(B.view==='share')return shareV(w);
 fab(true);
 w.innerHTML=`${chips()}<p class="bdMsg" id="bdMsgTop" role="status" aria-live="polite"></p><div id="bdList"><p class="bdMsg">${t('loading')}</p></div>`;msg(B.msg,B.msgErr);
 $('#bdChips').onclick=e=>{const x=e.target.closest('button');if(!x)return;B.filter=x.dataset.k;msg('');render()};
 const c=$('#bdChips [aria-pressed=true]');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest',inline:'nearest'});
 if(B.filter==='mod')return modV();
 feed(false);if(B.me&&B.me.teacher&&!B.mod)loadMod().then(()=>{if(B.view==='feed'&&B.filter!=='mod'){const ch=$('#bdChips');if(ch)ch.outerHTML=chips(),$('#bdChips').onclick=e=>{const x=e.target.closest('button');if(!x)return;B.filter=x.dataset.k;msg('');render()}}})}
async function feed(more){const tok=B.tok,f=B.filter,last=more&&B.items[B.items.length-1];
 const args={p_genre:f.startsWith('g:')?f.slice(2):null,p_mine:f==='mine',p_limit:PAGE,p_before:last?last.created_at:null,p_before_id:last?last.id:null};
 try{const{data,error}=await sb().rpc('board_feed',args);if(error)throw error;if(tok!==B.tok||f!==B.filter||B.view!=='feed')return;
  B.items=more?B.items.concat(data||[]):(data||[]);B.more=(data||[]).length===PAGE;list()}
 catch(e){if(tok!==B.tok)return;const l=$('#bdList');if(l)l.innerHTML=`<p class="bdMsg err">${esc(errT(e))}</p>`}}
function itemOf(id){return B.items.find(x=>x.id===id)||(B.me&&B.me.stage&&B.me.stage.id===id?B.me.stage:null)}
function stageItem(){const st=B.me&&B.me.stage;return st?(B.items.find(x=>x.id===st.id)||st):null}/* 같은 글이 목록에도 있으면 같은 객체를 써서 반응 수가 어긋나지 않게 */
function stageBox(){const st=B.filter==='all'&&stageItem();return st?`<section class="bdStage" aria-label="${esc(t('stageL'))}"><p>${esc(t('stageL'))}</p>${card(st,true)}</section>`:''}
function list(){const l=$('#bdList');if(!l)return;const f=B.filter;
 if(!B.items.length){l.innerHTML=`<div class="bdCard"><p>${f==='mine'?t('emptyMine'):f.startsWith('g:')?t('emptyG'):t('empty')}</p></div>${f==='mine'?mineFoot():''}`;bindMineFoot();return}
 if(B.mlOpen&&!itemOf(B.mlOpen)||B.mlOpen&&B.mlStg&&!(B.filter==='all'&&stageItem()&&stageItem().id===B.mlOpen)){B.mlOpen=null;mlAbort()}/* 연 곡이 새 목록에 없으면 닫고 만들기도 멈춤 */
 l.innerHTML=stageBox()+B.items.map(p=>card(p)).join('')+(B.more?`<button type="button" class="bdMore" id="bdMore">${t('more')}</button>`:'')+(f==='mine'?mineFoot():'');
 if(B.more)$('#bdMore').onclick=()=>{$('#bdMore').disabled=true;feed(true)};bindMineFoot();prefetch();syncPl()}
function mineFoot(){const m=B.me||{};return(m.nick?`<div class="bdCard"><p class="bdMeta">${esc(t('nickNow',{n:m.nick}))}${SEP}${esc(t('limit',{n:m.active||0}))}</p><div class="bdBtns"><button type="button" id="bdLeave">${t('leave')}</button></div></div>`:'')+blkBox()}
function blkBox(){const L=B.blk||[];return L.length?`<div class="bdCard" id="bdBlk"><h3>${t('blkList')}</h3>${L.map(x=>`<div class="bdBlkR"><b>${esc(x.nick)}</b><button type="button" data-ub="${esc(x.id)}">${t('unblock')}</button></div>`).join('')}</div>`:''}
function bindMineFoot(){const b=$('#bdLeave');if(b)b.onclick=leaveBoard;const k=$('#bdBlk');
 if(k)k.onclick=async e=>{const u=e.target.closest('[data-ub]');if(!u||u.disabled)return;u.disabled=true;try{const{error}=await sb().rpc('board_unblock',{p_id:u.dataset.ub});if(error)throw error;B.blk=(B.blk||[]).filter(x=>x.id!==u.dataset.ub);msg(t('unblocked'),2);list()}catch(x){u.disabled=false;msg(errT(x),1)}};
 if(B.filter==='mine'&&!B.blk&&!B.blkL){B.blkL=true;loadBlk().then(()=>{B.blkL=false;if(B.view==='feed'&&B.filter==='mine'&&B.blk.length)list()})}}
function card(p,stg){const mo=B.mlOpen===p.id&&!!stg===!!B.mlStg;const nick=p.nick||'?',C=p.counts||{},my=new Set(p.my||[]),op=B.open[p.id]||'',T=B.me&&B.me.teacher,cs=p.cheers||[],showAll=op==='cheers';
 const ch=cs.length?`<div class="bdCh">${(showAll?cs:cs.slice(-3)).map(c=>`<p><b>${esc(c.nick)}</b>${c.tch?`<span class="bdT">${t('tchB')}</span>`:''}${SEP}${esc(t(c.k))}</p>`).join('')}${!showAll&&cs.length>3?`<button type="button" class="sm" data-a="cheers">${t('cheerMore',{n:cs.length-3})}</button>`:''}</div>`:'';
 const hid=p.hidden?`<span class="bdPill">${p.hidden_reason==='reports'?t('hiddenR'):t('hiddenT')}</span><span class="bdMeta">${t('hiddenNote')}</span>`:'';
 const acts=[];if(!p.hidden)acts.push(`<button type="button" data-a="cheer" aria-expanded="${op==='cheer'}">${t('cheer')}</button>`);
 if(p.mine||T)acts.push(`<button type="button" data-a="who" aria-expanded="${op==='who'}">${t('who')}</button>`);
 if(T&&!p.hidden){const on=B.me.stage&&B.me.stage.id===p.id;acts.push(`<button type="button" data-a="stage" aria-pressed="${!!on}">${on?t('stageOff'):t('stageOn')}</button>`)}
 if(T)acts.push(`<button type="button" data-a="hide">${p.hidden?t('unhide'):t('hide')}</button>`);
 if(p.mine&&!p.hidden)acts.push(`<button type="button" data-a="share">${t('share')}</button>`);/* 인스타 공유: 내 노래만(다른 회원 목소리는 밖으로 안 나가게) */
 if(p.mine||T)acts.push(`<button type="button" data-a="del">${t('del')}</button>`);
 if(!p.mine&&!p.hidden)acts.push(p.reported?`<button type="button" disabled>${t('reportedB')}</button>`:`<button type="button" data-a="report" aria-expanded="${op==='report'}">${t('report')}</button>`);
 if(!p.mine&&!p.hidden&&!p.tch&&!T)acts.push(`<button type="button" data-a="block" aria-expanded="${op==='block'}">${t('block')}</button>`);/* v1.46 회원 차단(스토어 심사: 악성 사용자 차단) */
 return`<article class="bdPost${p.hidden?' hid':''}" data-id="${esc(p.id)}"><div class="bdWho"><span class="bdAv ${avc(nick)}" aria-hidden="true">${esc([...nick][0]||'?')}</span><div><b>${esc(nick)}${p.tch?`<span class="bdT">${t('tchB')}</span>`:''}</b><small>${esc(ago(p.created_at))}${T&&p.reports?SEP+esc(t('reportsN',{n:p.reports})):''}</small></div><span class="bdG">${esc(t('g_'+p.genre))}</span></div>
 ${hid}<div class="bdSong">${esc(p.title)}</div>${p.memo?`<p class="bdMemo">${esc(p.memo)}</p>`:''}
 <div class="bdPl"><button type="button" class="pb" data-a="play" aria-label="${esc(t('play')+SEP+p.title)}">▶</button><input type="range" min="0" max="${Math.max(1,Math.round(+p.duration_s||1))}" step="0.1" value="0" aria-label="${esc(t('seek'))}" data-a="seek"><span class="tm">${fmtDur(p.duration_s)}</span></div>
 ${p.hidden?'':`<button type="button" class="bdMlB" data-a="ml" aria-expanded="${mo}">${mo?t('mlClose'):t('mlShow')}</button>`}
 <div class="bdMl"${mo?'':' hidden'}><canvas role="img" aria-label="${esc(t('mlAria'))}" hidden></canvas><p class="bdMlI"></p>${p.mine?`<label class="bdMlK" hidden><span>${t('keyL')}</span><select class="bdMlKey">${keyOpts(keyCur(p))}</select></label>`:''}<p class="bdMlW" role="status" hidden></p><p class="bdMlT">${t('mlTip')}</p></div>
 <div class="bdRx" role="group">${RX.map(([k,e])=>`<button type="button" data-rx="${k}" aria-pressed="${my.has(k)}" aria-label="${esc(t('r_'+k))} ${C[k]||0}"${p.hidden?' disabled':''}><em aria-hidden="true">${e}</em>${C[k]||0}</button>`).join('')}</div>
 ${ch}<div class="bdAct">${acts.join('')}</div>${box(p,op)}${p.mine?`<p class="bdMeta" style="margin:8px 0 0">${esc(t('expires',{d:dateS(p.expires_at)}))}</p>`:''}</article>`}
function box(p,op){if(op==='cheer'){const mine=new Set((p.cheers||[]).filter(c=>c.mine).map(c=>c.k));return`<div class="bdBox"><div>${t('cheerH')}</div><div class="bdOpts">${CH.map(k=>`<button type="button" data-ch="${k}" aria-pressed="${mine.has(k)}">${esc(t(k))}</button>`).join('')}</div></div>`}
 if(op==='report')return`<div class="bdBox"><div>${t('reportH')}</div><div class="bdOpts" data-rp>${RP.map(k=>`<button type="button" data-rp="${k}" aria-pressed="false">${esc(t('rp_'+k))}</button>`).join('')}</div><div class="bdBtns"><button type="button" class="pri" data-a="reportGo" disabled>${t('reportGo')}</button></div></div>`;
 if(op==='block')return`<div class="bdBox"><div>${esc(t('blockH',{n:p.nick||'?'}))}</div><div class="bdBtns"><button type="button" class="pri" data-a="blockGo">${t('blockGo')}</button><button type="button" data-a="blockRep">${t('blockRep')}</button></div></div>`;
 if(op==='who')return`<div class="bdBox" data-who><p class="bdMsg">${t('loading')}</p></div>`;return''}

/* 목록 안 누르기(위임) */
document.addEventListener('click',e=>{const post=e.target.closest('#bdList .bdPost');if(!post)return;const id=post.dataset.id,p=itemOf(id);if(!p)return;
 const rx=e.target.closest('[data-rx]');if(rx)return react(p,rx.dataset.rx,rx);
 const ch=e.target.closest('[data-ch]');if(ch)return cheer(p,ch.dataset.ch);
 const rp=e.target.closest('[data-rp]');if(rp&&rp.tagName==='BUTTON'){post.querySelectorAll('button[data-rp]').forEach(y=>y.setAttribute('aria-pressed',y===rp));post.querySelector('[data-a=reportGo]').disabled=false;return}
 const a=e.target.closest('[data-a]');if(!a||a.tagName==='INPUT')return;const k=a.dataset.a;
 if(k==='play')return toggle(p,post);
 if(k==='cheers'){B.open[id]='cheers';return redraw(p)}
 if(k==='cheer'){if(!B.me||!B.me.nick){B.after='feed';return go('join')}B.open[id]=B.open[id]==='cheer'?'':'cheer';return redraw(p)}
 if(k==='report'){B.open[id]=B.open[id]==='report'?'':'report';return redraw(p)}
 if(k==='block'){B.open[id]=B.open[id]==='block'?'':'block';return redraw(p)}if(k==='blockGo'||k==='blockRep')return block(p,k==='blockRep',a);
 if(k==='who'){B.open[id]=B.open[id]==='who'?'':'who';redraw(p);if(B.open[id]==='who')who(p);return}
 if(k==='reportGo'){const s=post.querySelector('button[data-rp][aria-pressed=true]');if(s)report(p,s.dataset.rp);return}
 if(k==='share'){B.shareP=p;B.sh=null;return go('share')}if(k==='ml')return mlToggle(p,post);if(k==='stage')return stage(p,a);if(k==='hide')return hide(p);if(k==='del')return del(p)});
document.addEventListener('input',e=>{const r=e.target.closest('#bdList input[data-a=seek]');if(!r)return;const id=r.closest('.bdPost').dataset.id;if(B.cur===id&&B.au){B.au.currentTime=+r.value}});
function redraw(p){const els=document.querySelectorAll(`#bdList .bdPost[data-id="${CSS.escape(p.id)}"]`);if(!els.length)return;els.forEach(el=>{el.outerHTML=card(p,!!el.closest('.bdStage'))});if(B.cur===p.id)syncPl()}/* 무대와 목록에 같은 글이 둘 있을 수 있음 */
async function stage(p,btn){btn.disabled=true;const on=B.me.stage&&B.me.stage.id===p.id;
 try{const{error}=await sb().rpc('board_stage_set',{p_post:on?null:p.id});if(error)throw error;await loadMe();list();msg(t(on?'stageCl':'stageSet'),2);if(!on)window.scrollTo(0,0)}catch(e){btn.disabled=false;msg(errT(e),1)}}
async function react(p,k,btn){if(btn.disabled)return;btn.disabled=true;
 try{const{data,error}=await sb().rpc('board_react',{p_post:p.id,p_kind:k});if(error)throw error;p.counts=p.counts||{};p.my=p.my||[];
  if(data){p.my.push(k);p.counts[k]=(p.counts[k]||0)+1}else{p.my=p.my.filter(x=>x!==k);p.counts[k]=Math.max(0,(p.counts[k]||1)-1)}redraw(p)}
 catch(e){msg(errT(e),1);btn.disabled=false}}
async function cheer(p,k){try{const{data,error}=await sb().rpc('board_cheer',{p_post:p.id,p_phrase:k});if(error)throw error;p.cheers=p.cheers||[];
  if(data)p.cheers.push({k,nick:B.me.nick,mine:true});else{const i=p.cheers.findIndex(c=>c.mine&&c.k===k);if(i>=0)p.cheers.splice(i,1)}redraw(p)}catch(e){msg(errT(e),1)}}
async function who(p){try{const{data,error}=await sb().rpc('board_who',{p_post:p.id});if(error)throw error;const by={};(data||[]).forEach(r=>{const n=r.nick||t('noNick');(by[n]=by[n]||[]).push(r.kind)});
  const boxes=document.querySelectorAll(`#bdList .bdPost[data-id="${CSS.escape(p.id)}"] [data-who]`);if(!boxes.length)return;const ks=Object.keys(by);
  const h=ks.length?ks.map(n=>`<p style="margin:4px 0"><b>${esc(n)}</b> ${by[n].map(k=>`<span role="img" aria-label="${esc(t('r_'+k))}">${(RX.find(r=>r[0]===k)||[0,'·'])[1]}</span>`).join(' ')}</p>`).join(''):`<p>${t('whoNone')}</p>`;boxes.forEach(b=>{b.innerHTML=h})}
 catch(e){msg(errT(e),1)}}
async function report(p,r){if(!confirm(t('reportGo')+(ZH?'——':LG==='ja'?'：':' — ')+t('rp_'+r)+QM))return;try{const{error}=await sb().rpc('board_report',{p_post:p.id,p_reason:r});if(error)throw error;p.reported=true;B.open[p.id]='';redraw(p);msg(t('reported'),2)}catch(e){msg(errT(e),1)}}
async function block(p,rp,btn){if(btn.disabled)return;btn.disabled=true;
 try{const{error}=await sb().rpc('board_block',{p_post:p.id,p_report:!!rp});if(error)throw error;B.open={};B.blk=null;stopAudio();if(B.mlOpen){B.mlOpen=null;mlAbort()}
  await loadMe();if(B.view!=='feed')return;msg(t(rp?'blockedRep':'blocked'),2);feed(false)}catch(e){btn.disabled=false;msg(errT(e),1)}}
async function loadBlk(){try{const{data,error}=await sb().rpc('board_blocks_mine');if(error)throw error;B.blk=data||[]}catch(e){B.blk=[]}}
async function hide(p){try{const{error}=await sb().rpc('board_hide',{p_post:p.id,p_hide:!p.hidden});if(error)throw error;p.hidden=!p.hidden;p.hidden_reason=p.hidden?'teacher':null;if(!p.hidden)p.reports=0;B.mod=null;redraw(p);if(p.hidden&&B.me.stage&&B.me.stage.id===p.id){await loadMe();list()}}catch(e){msg(errT(e),1)}}
async function del(p){if(!confirm(t('delAsk')))return;try{await delPost(p.id);B.items=B.items.filter(x=>x.id!==p.id);if(B.cur===p.id)stopAudio();list();msg(t('deleted'),2);loadMe().then(()=>{if(B.view==='feed'&&B.filter!=='mod')list()})}catch(e){msg(errT(e),1)}}
async function delPost(id){const{data:path,error}=await sb().rpc('board_delete',{p_post:id});if(error)throw error;if(path)await sb().storage.from('board').remove([path]);delete B.urls[path]}

/* ---------- 멜로디 악보(v1.12c, Kim 2026-12-08: 반주 분리는 나중에 · '피아노 롤 + 오선' · 영상에 흐르는 오선) ----------
   재생하는 노래를 이 기기에서 한 번 읽어(11.025kHz·20ms 간격 YIN) 음표로 나눔 → 작은 오선(위) + 피아노 롤(아래)이 재생 위치에 맞춰 흐름.
   음성은 밖으로 안 나감. 반주가 큰 노래는 반주 음을 잡을 수 있음(화면 안내). */
const ML={},MLR=11025,MLH=220,MLW=512,MLT0=11,MLT1=170,MLMAX=6;/* 65~1000Hz */
const PCN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],PCS=[0,0,1,1,2,3,3,4,4,5,5,6];
const nN=m=>PCN[(m%12+12)%12]+(Math.floor(m/12)-1),stOf=m=>(Math.floor(m/12)-1)*7+PCS[(m%12+12)%12];
const med=a=>{const b=Float32Array.from(a).sort();return b.length?b[b.length>>1]:NaN};
/* 조표(v1.12d, Kim 2026-12-08 '플랫과 샵을 음자리표 옆에'): 음 길이로 조를 추정(Krumhansl–Kessler) → 음자리표 옆 조표, 음마다 붙던 ♯은 조표에 없는 음에만(♯·♭·♮).
   음이름도 조에 맞춰 씀(♭ 조면 D♭, ♯ 조면 C♯). 음이 적거나(8개 미만·3초 미만) 조가 뚜렷하지 않으면(r<.5) 조표 없이(C) */
const LET='CDEFGAB',LPC=[0,2,4,5,7,9,11],FIF=[0,-5,2,-3,4,-1,-6,1,-4,3,-2,5]/* v1.12f(Kim 2026-12-10 'F로 시작하는데 E♯·D♯으로 나옴'): 6개짜리 조는 ♭으로(G♭ 장조·E♭ 단조) — ♯ 6개면 F가 E♯으로 적혀 헷갈림 */,KSH=[3,0,4,1,5,2,6],KFL=[6,2,5,1,4,0,3];
const KKP=[[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]];
function ksAlt(k){const a=[0,0,0,0,0,0,0];for(let i=0;i<Math.abs(k);i++)a[k>0?KSH[i]:KFL[i]]=k>0?1:-1;return a}
function mlKey(N){const w=new Array(12).fill(0);let tot=0;N.forEach(q=>{const d=q.e-q.s;w[(q.m%12+12)%12]+=d;tot+=d});if(N.length<8||tot<3)return{k:0,ok:false};
 const mw=w.reduce((a,b)=>a+b)/12;let best={r:-2};
 for(let md=0;md<2;md++){const P=KKP[md],mp=P.reduce((a,b)=>a+b)/12;for(let t=0;t<12;t++){let sxy=0,sx=0,sy=0;for(let i=0;i<12;i++){const x=w[(i+t)%12]-mw,y=P[i]-mp;sxy+=x*y;sx+=x*x;sy+=y*y}const r=sxy/Math.sqrt(sx*sy||1);if(r>best.r)best={r,t,min:md===1}}}
 if(best.r<.5)return{k:0,ok:false};return{k:FIF[best.min?(best.t+3)%12:best.t],ok:true,t:best.t,min:best.min}}
function spell(m,k,key){const pc=(m%12+12)%12,A=ksAlt(k),mk=(L,a)=>{const o=Math.floor((m-a)/12)-1;return{L,a,o,st:o*7+L,acc:a!==A[L]?a:null}};
 for(let L=0;L<7;L++)if((LPC[L]+A[L]+12)%12===pc)return mk(L,A[L]);
 /* 단조: 이끎음(으뜸음 반음 아래)·올린 6음은 7·6음 글자를 올려 씀(D 단조 C♯, G 단조 F♯ — ♭ 조라도 ♭으로 안 씀) */
 if(key&&key.ok&&key.min){const Lt=spell(key.t+60,k).L;for(const[d,off]of[[6,11],[5,9]])if(pc===(key.t+off)%12){const L=(Lt+d)%7,a=((pc-LPC[L]+18)%12)-6;if(Math.abs(a)<2)return mk(L,a)/* 겹올림이 되는 곳(G♯ 단조의 이끎음)은 제자리음 G♮로 */}}
 for(let L=0;L<7;L++)if(LPC[L]===pc)return mk(L,0);
 for(let L=0;L<7;L++)if((LPC[L]+(k<0?11:1))%12===pc)return mk(L,k<0?-1:1);return mk(0,0)}
const ACCG=a=>a>0?'♯':a<0?'♭':'♮',sN=(m,k,key)=>{const q=spell(m,k,key);return LET[q.L]+(q.a?ACCG(q.a):'')+q.o},mN=(M,m)=>sN(m,M&&M.k||0,M&&M.key);
function keyN(M){if(!M||!M.key||!M.key.ok)return'';const q=spell(M.key.t+60,M.k);return t((M.key.set?'key':'mlKey')+(M.key.min?'Min':'Maj'),{n:LET[q.L]+(q.a?ACCG(q.a):'')})}
/* v1.12e(Kim 2026-12-08 '재생하면 오선지가 듣는 일을 방해 — 목소리만 악보로를 눌렀을 때만'): 재생은 소리만, 카드의 '목소리만 악보로'를 누른 글(B.mlOpen)만 악보를 만들고 보여 줌 */
/* v1.39a 조는 올린 사람이 직접 고름(Kim 2026-12-18 '둘 다'): 공유 화면 '조표'에서 고르면 그 조표·철자로, 안 고르면 조표 없음.
   저장은 멜로디 JSON의 key:{t(으뜸음 0~11),min(0·1)} — 서버 함수는 그대로(v·p만 검사). 내 기기에는 kw-bd-key에도 적어 둠(저장이 늦거나 실패해도 보이게) */
const KEYMAJ=[0,1,2,3,4,5,6,7,8,9,10,11],KEYMIN=[9,10,11,0,1,2,3,4,5,6,7,8];
function keyOk(o){return!!o&&Number.isInteger(o.t)&&o.t>=0&&o.t<12}
function keySet(M,o){if(!M)return M;const key=keyOk(o)?{k:FIF[o.min?(o.t+3)%12:o.t],ok:true,t:o.t,min:!!o.min,set:true}:{k:0,ok:false};M.key=key;M.k=key.k;if(M.top)M.top=sN(M.hi,key.k,key);return M}
function keyLs(){try{const o=JSON.parse(localStorage.getItem('kw-bd-key')||'{}');const r={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k in o)if(o[k]===null||keyOk(o[k]))r[k]=o[k];return r}catch(e){return{}}}
function keyMine(id){if(!B.keys)B.keys=keyLs();return id in B.keys?B.keys[id]:undefined}
function keyNm(t0,min){const q=spell(t0+60,FIF[min?(t0+3)%12:t0]);return t(min?'keyMin':'keyMaj',{n:LET[q.L]+(q.a?ACCG(q.a):'')})}
function keyOpts(cur){const v=keyOk(cur)?cur.t+','+(cur.min?1:0):'';return`<option value=""${v===''?' selected':''}>${t('keyNone')}</option>`+[[KEYMAJ,0],[KEYMIN,1]].map(([L,m])=>L.map(x=>`<option value="${x},${m}"${v===x+','+m?' selected':''}>${esc(keyNm(x,m))}</option>`).join('')).join('')}
function keyCur(p){const mine=keyMine(p.id),E=ML[p.id];return mine!==undefined?mine:E&&E.M&&E.M.key&&E.M.key.set?{t:E.M.key.t,min:E.M.key.min?1:0}:null}
function keyMel(id,mel){const o=keyMine(id),m=Object.assign({},mel);if(o===undefined)return m;/* 이 기기에서 고른 적 없으면 받은 값 그대로 */delete m.key;if(keyOk(o))m.key={t:o.t,min:o.min?1:0};return m}
function keySave(p){const E=ML[p.id];if(!p.mine||B.noMel||!E||E.st!=='ok'||!E.M)return;sb().rpc('board_set_melody',{p_post:p.id,p_melody:keyMel(p.id,mlPack(E.M,E.M.sep))}).then(({error})=>{if(error)console.warn('key save',error);else if(B.keyPend)delete B.keyPend[p.id]},()=>{})}
document.addEventListener('change',e=>{const k=e.target&&e.target.closest&&e.target.closest('.bdMlKey');if(!k)return;const el=k.closest('.bdPost'),it=el&&itemOf(el.dataset.id);if(it&&it.mine)keyPick(it,k.value)});
function keyPick(p,val){const o=val?{t:+val.split(',')[0],min:+val.split(',')[1]?1:0}:null;keyMine(p.id);B.keys[p.id]=o;const ks=Object.keys(B.keys);if(ks.length>30)delete B.keys[ks[0]];try{localStorage.setItem('kw-bd-key',JSON.stringify(B.keys))}catch(e){}
 const E=ML[p.id];if(E&&E.M)keySet(E.M,o);(B.keyPend=B.keyPend||{})[p.id]=1;keySave(p);mlSync()}
function mlWant(id){return B.mlOpen===id||(B.view==='share'&&B.shareP&&B.shareP.id===id&&!(B.sh&&B.sh.ml===false))}
function mlAbort(){for(const k in ML){const E=ML[k];if(E.st==='busy'&&!mlWant(k)){try{E.ac&&E.ac.abort()}catch(e){}delete ML[k]}}}
function mlGet(p){mlAbort();const id=p.id,o=ML[id];if(o&&o.st!=='err')return o.pr;
 const ks=Object.keys(ML);if(ks.length>=MLMAX)ks.filter(k=>!mlWant(k)&&ML[k].st!=='busy').slice(0,ks.length-MLMAX+1).forEach(k=>delete ML[k]);
 const E=ML[id]={st:'busy',ph:'ld',pct:0,M:null,warn:'',ac:window.AbortController?new AbortController():null};
 const pg=(k,v)=>{E.ph=k;E.pct=v||0;mlSync();if(B.view==='share'&&!B.shRun)shPrev()};
 E.pr=(async()=>{const tok=B.tok,ok=()=>tok===B.tok&&mlWant(id)&&ML[id]===E;
  try{/* ① 올린 사람이 목소리만 골라 저장해 둔 악보가 있으면 그것 ② 없으면 이 기기에서 목소리만 분리 → 내 노래면 저장(다른 회원은 바로 받음) ③ 분리를 못 하면 저장본(반주 섞임) 또는 섞인 소리로 */
   const SM=await mlStored(id);if(!ok())throw 0;E.sk=SM&&SM.key&&SM.key.set?{t:SM.key.t,min:SM.key.min?1:0}:null;
   if(SM&&SM.sep){E.M=SM}
   else{const c=B.urls[p.path],u=c&&c.exp>Date.now()?c.u:await url(p.path),blob=await(await fetch(u,E.ac?{signal:E.ac.signal}:{})).blob();if(!ok())throw 0;
    let r=null;if(SEP_OK){try{r=await mlMake(blob,0,(+p.duration_s||0)+1,true,pg,ok)}catch(er){if(!ok())throw 0;console.warn('melody',er)}if(!ok())throw 0}
    if(r&&r.M.sep){E.M=r.M;if(p.mine&&!B.noMel)sb().rpc('board_set_melody',{p_post:id,p_melody:keyMel(id,E.sk?Object.assign({},r.mel,{key:E.sk}):r.mel)}).then(({error})=>{if(error)console.warn('melody save',error)},()=>{})}
    else if(SM){E.M=SM;E.warn='mlMixed'}
    else if(r){E.M=r.M;E.warn='mlMixed'}
    else{pg('ml',0);let buf=null;for(const rt of[22050,44100]){try{buf=await decodeAt(blob,rt);break}catch(e){}}if(!buf)throw new Error('decode');if(!ok())throw 0;
     const M=await mlRun(buf,ok,v=>pg('ml',v));if(!ok()||!M)throw 0;E.M=M;E.warn='mlMixed'}}
   E.st=E.M.notes.length?'ok':'none'}
  catch(e){if(ML[id]===E){if(e===0||!ok())delete ML[id];else E.st='err'}}
  if(E.st==='ok'&&E.M){if(E.sk&&!(E.M.key&&E.M.key.set))keySet(E.M,E.sk);/* 새로 분리한 악보에도 올린 사람이 고른 조를 */
   if(p.mine){const o=keyMine(id),same=(a,b)=>(!a&&!b)||(!!a&&!!b&&a.t===b.t&&!!a.min===!!b.min);if(o!==undefined){keySet(E.M,o);if(!same(o,E.sk)||(B.keyPend&&B.keyPend[id]))keySave(p)}}}
  mlSync();if(B.view==='share'&&B.shareP&&B.shareP.id===id)shPrev();return E})();return E.pr}
async function mlRun(buf,ok,prog){const r=buf.sampleRate,ch=buf.numberOfChannels,D=[];for(let i=0;i<ch;i++)D.push(buf.getChannelData(i));
 const n=Math.floor(buf.length*MLR/r),x=new Float32Array(n);/* 모노 + 구간 평균으로 11.025kHz */
 for(let i=0;i<n;i++){const a=Math.floor(i*r/MLR),b=Math.max(a+1,Math.floor((i+1)*r/MLR));let s=0;for(const d of D)for(let j=a;j<b&&j<d.length;j++)s+=d[j];x[i]=s/((b-a)*ch)}
 const F=Math.max(0,Math.floor((n-MLW)/MLH)+1),P=new Float32Array(F).fill(NaN),CD=new Float32Array(F).fill(NaN),R=new Float32Array(F);let mx=0;
 for(let i=0;i<F;i++){let s=0;const o=i*MLH;for(let j=0;j<MLW;j+=2)s+=x[o+j]*x[o+j];R[i]=Math.sqrt(s/(MLW/2));if(R[i]>mx)mx=R[i]}
 const gate=Math.max(mx*.03,.002),W=MLW-MLT1,d=new Float32Array(MLT1+1);
 for(let i=0;i<F;i++){if(R[i]>=gate){const o=i*MLH;
   for(let tau=1;tau<=MLT1;tau++){let s=0;for(let j=0;j<W;j++){const v=x[o+j]-x[o+j+tau];s+=v*v}d[tau]=s}
   let run=0,best=-1,bv=1e9;for(let tau=1;tau<=MLT1;tau++){run+=d[tau];d[tau]=run>0?d[tau]*tau/run:1}
   for(let tau=MLT0;tau<MLT1;tau++){if(d[tau]<.15){while(tau+1<MLT1&&d[tau+1]<d[tau])tau++;best=tau;bv=d[tau];break}if(d[tau]<bv){bv=d[tau];best=tau}}
   /* v1.40: ① 주기의 2·3·4배(한두 옥타브 아래)를 잡았으면 더 짧은 주기로 ② 확신이 조금 모자란 칸(.22~.45)은 후보로만 두었다가 앞뒤 음과 이어질 때만 살림 */
   if(best>MLT0&&best<MLT1&&bv<.45){for(const dv of[4,3,2]){const t2=Math.round(best/dv);if(t2>MLT0+1){let b2=t2;for(let u=t2-1;u<=t2+1;u++)if(d[u]<d[b2])b2=u;if(b2>MLT0&&d[b2]<bv+.08&&d[b2]<=d[b2-1]&&d[b2]<=d[b2+1]){best=b2;bv=d[b2];break}}}
    const a=d[best-1],b=d[best],c=d[best+1],dn=a-2*b+c,tt=best+(dn?(a-c)/(2*dn):0),f=MLR/tt;if(f>=65&&f<=1000){CD[i]=69+12*Math.log2(f/440);if(bv<.22)P[i]=CD[i]}}}
  if(i%100===99){prog(Math.round(i/F*100));await new Promise(z=>setTimeout(z,0));if(!ok())return null}}
 /* v1.40 후보 살리기: 앞뒤 0.1초 안에 확실한 칸이 3개 이상이고 그 중앙값과 1.5반음 안일 때만 */
 {const add=[];for(let i=0;i<F;i++){if(!isNaN(P[i])||isNaN(CD[i]))continue;const w=[];for(let j=Math.max(0,i-5);j<=Math.min(F-1,i+5);j++)if(!isNaN(P[j]))w.push(P[j]);if(w.length>=3&&Math.abs(CD[i]-med(w))<1.5)add.push(i)}add.forEach(i=>{P[i]=CD[i]})}
 /* 옥타브 튐 정리(앞뒤 0.3초 중앙값과 정확히 한 옥타브 차이) → 5칸 중앙값 */
 const Q=Float32Array.from(P);for(let i=0;i<F;i++){if(isNaN(P[i]))continue;const w=[];for(let j=Math.max(0,i-15);j<=Math.min(F-1,i+15);j++)if(!isNaN(P[j]))w.push(P[j]);const m=med(w),df=P[i]-m;if(Math.abs(df-12)<1)Q[i]=P[i]-12;else if(Math.abs(df+12)<1)Q[i]=P[i]+12}
 for(let i=0;i<F;i++){if(isNaN(Q[i]))continue;const w=[];for(let j=Math.max(0,i-2);j<=Math.min(F-1,i+2);j++)if(!isNaN(Q[j]))w.push(Q[j]);P[i]=med(w)}
 return mlFin(P,MLH/MLR,(MLW/2)/MLR)}
/* 음높이 줄(P, hop초 간격, 첫 칸 t0초) → 음표·음역·음자리표·조. 올린 사람이 저장한 멜로디(v1.12d)도 이걸로 다시 만듦 */
function mlFin(P,hop,t0){const F=P.length;
 /* v1.40 노래 전체 가운데 음보다 14반음 넘게 낮은 칸(남은 베이스·목소리 갈라짐): 옥타브를 올려 앞뒤 음과 맞으면 올리고, 아니면 버림 */
 {const all=[];for(let i=0;i<F;i++)if(!isNaN(P[i]))all.push(P[i]);if(all.length>50){const gm=med(all),cut=gm-14,Z=Float32Array.from(P);for(let i=0;i<F;i++){if(isNaN(Z[i])||Z[i]>=cut)continue;const w=[];for(let j=Math.max(0,i-15);j<=Math.min(F-1,i+15);j++)if(!isNaN(Z[j])&&Z[j]>=cut)w.push(Z[j]);let v=NaN;if(w.length>=3){const m=med(w);for(const o of[12,24,36])if(Math.abs(Z[i]+o-m)<2.5){v=Z[i]+o;break}}else if(Z[i]>=gm-20)v=Z[i];/* 앞뒤에 높은 음이 없이 이어지는 낮은 구간은 진짜 낮은 음일 수 있어 둠 */P[i]=v}}}
 /* 음표 나누기: 0.8반음 안에서 이어지면 한 음, 0.06초 넘게 끊기면 끝, 0.1초 넘는 것만 */
 const T=i=>t0+i*hop,notes=[];let s=-1,last=-1,bf=[];
 const close=()=>{if(s>=0&&last-s>=1)notes.push({s:T(s)-hop/2,e:T(last)+hop/2,m:Math.round(med(bf))});s=-1;bf=[]};
 for(let i=0;i<F;i++){const m=P[i];if(isNaN(m)){if(s>=0&&i-last>3)close();continue}
  if(s<0){s=last=i;bf=[m];continue}if(Math.abs(m-med(bf.slice(-8)))<=.8){bf.push(m);last=i}else{close();s=last=i;bf=[m]}}close();
 /* v1.40 미끄러지는 음(슬라이드): 0.1초 안 되는 조각을 버리지 않고, 바로 붙은(0.08초 안)·2반음 안 이웃 음에 붙임. 붙일 곳이 없으면 버림 */
 for(;;){let bi=-1,bd=.1;for(let i=0;i<notes.length;i++){const d=notes[i].e-notes[i].s;if(d<bd){bd=d;bi=i}}if(bi<0)break;const q=notes[bi],a=notes[bi-1],z=notes[bi+1];
  const ca=a&&q.s-a.e<.08&&Math.abs(a.m-q.m)<=2?a:null,cz=z&&z.s-q.e<.08&&Math.abs(z.m-q.m)<=2?z:null,da=ca?Math.abs(ca.m-q.m):9,dz=cz?Math.abs(cz.m-q.m):9;
  const tg=ca&&cz?(da<dz?ca:dz<da?cz:(ca.e-ca.s>=cz.e-cz.s?ca:cz)):ca||cz;if(tg){if(tg===a)a.e=q.e;else z.s=q.s}notes.splice(bi,1)}
 const N0=[];notes.forEach(q=>{const z=N0[N0.length-1];if(z&&z.m===q.m&&q.s-z.e<.08)z.e=q.e;else N0.push(q)});
 /* v1.12f 소리 시작의 '아래(위)에서 긁어 올리기': 쉼 뒤 첫 음이 0.25초 미만이고, 바로 이어지는 더 긴 음과 1~3반음 차이면 그 음의 시작으로 합침(Kim 2026-12-10 Someday: F 앞에 D♯이 따로 찍힘) */
 for(let i=0;i<N0.length-1;i++){const q=N0[i],z=N0[i+1],pv=N0[i-1],d=q.e-q.s,dm=Math.abs(z.m-q.m);if(d<.25&&(!pv||q.s-pv.e>=.1)&&z.s-q.e<.08&&dm>=1&&dm<=3&&z.e-z.s>d){z.s=q.s;N0.splice(i,1);i--}}
 /* 음이 바뀌는 틈에 배음을 잠깐 잡은 짧은 튐(0.2초 미만, 가까운 앞뒤 음과 모두 5반음 넘게 떨어짐)은 뺌 */
 const N=N0.filter((q,i)=>{if(q.e-q.s>=.2)return true;const nb=[N0[i-1],N0[i+1]].filter(x=>x&&Math.max(x.s-q.e,q.s-x.e)<.3);return!nb.length||nb.some(x=>Math.abs(x.m-q.m)<5)});
 const L=N.filter(q=>q.e-q.s>=.15),U=(L.length?L:N).map(q=>q.m),tot=(L.length?L:N).reduce((a,q)=>a+q.e-q.s,0);
 /* 음역·가운데 음은 시간 가중 5·50·95 백분위 — 반주 베이스나 한 번 튄 음으로 범위가 넓어지지 않게(범위 밖 음도 그리긴 함) */
 let lo=60,hi=72,mid=60;{const o=(L.length?L:N).slice().sort((a,b)=>a.m-b.m),pc=f=>{let a=0;for(const q of o){a+=q.e-q.s;if(a>=tot*f)return q.m}return o.length?o[o.length-1].m:60};if(o.length){lo=pc(.05);hi=pc(.95);mid=pc(.5)}}void U;
 /* v1.12f(Kim 2026-12-10 '조는 곡마다 맞추기 어려우면 모든 조 정보는 빼 줘'): 조 추정·조표·조 이름을 쓰지 않음 → 조표 없이(C), 검은건반 음은 음마다 ♯ */
 const key={k:0,ok:false};return{notes:N,P,hop,t0,lo,hi,clef:mid>=57?'G':'F',key,k:key.k,top:U.length?sN(hi,key.k,key):''}}
function mlAt(M,now){let a=0,b=M.notes.length-1;while(a<=b){const c=(a+b)>>1,q=M.notes[c];if(q.e<now)a=c+1;else if(q.s>now)b=c-1;else return q}return null}
/* 그리기 — 카드(k=1, 화면 토큰 색)와 인스타 영상(k≈2, 라이트 색 고정)이 같이 씀 */
function mlDraw(cx,X,Y,W,H,M,now,C,k,span){const kn=Math.abs(M.k||0),cl=kn?(50+kn*8)*k:40*k,xa=X+cl+(W-cl)*.3,pps=(W-cl)/span,xT=t=>xa+(t-now)*pps,t0=now-(xa-X-cl)/pps,t1=now+(X+W-xa)/pps;
 const hs=Math.round(H*.5),gp=6*k,hr=H-hs-gp,yr=Y+hs+gp,cur=mlAt(M,now),F=FN.f,AF=`"Apple Symbols","Noto Music","Segoe UI Symbol","Noto Sans Symbols 2",${F}`;
 const col=q=>q===cur?C.acc:q.e<now?C.teal:C.ink,vis=M.notes.filter(q=>q.e>=t0-.2&&q.s<=t1);
 const rr=(x,y,w,h,r)=>{shRR(cx,x,y,w,h,Math.min(r,w/2,h/2))};
 /* 오선 */
 cx.save();rr(X,Y,W,hs,12*k);cx.fillStyle=C.card;cx.fill();cx.clip();
 const ref=M.clef==='G'?30:18,st=m=>spell(m,M.k||0,M.key).st;
 /* v1.12e 오선 높이: 멜로디 전체 음역이 들어가면 전체(보조선이 잘리지 않게), 너무 넓으면 예전처럼 5~95% 음역 */
 let ss=[ref,ref+8];if(M.notes.length){let a=1e9,b=-1e9;M.notes.forEach(q=>{const v=st(q.m);if(v<a)a=v;if(v>b)b=v});ss=[a,b];if((hs-6*k)/(Math.max(b,ref+8)-Math.min(a,ref)+6)<3.4*k)ss=[st(M.lo),st(M.hi)]}
 const G=M.clef==='G',smin=Math.min(ss[0]-2,G?ref-4:ref-2),smax=Math.max(ss[1]+2,G?ref+11:ref+10);/* 높은음자리표는 오선 위아래로 튀어나와서 자리를 더 둠 */
 const hl=Math.min(6*k,(hs-6*k)/(smax-smin)),ymid=Y+hs/2,sy=s=>ymid-(s-(smin+smax)/2)*hl,ls=hl*2;
 cx.strokeStyle=C.mut;cx.globalAlpha=.55;cx.lineWidth=Math.max(1,k);for(let s=ref;s<=ref+8;s+=2){cx.beginPath();cx.moveTo(X+4*k,sy(s));cx.lineTo(X+W-4*k,sy(s));cx.stroke()}cx.globalAlpha=1;
 cx.fillStyle=C.ink;cx.strokeStyle=C.ink;if(M.clef==='G'){/* v1.12e 높은음자리표: 글꼴마다 크기가 달라 작게 떠 보였음 → 글자 윤곽을 재서 오선 7칸 높이, 둥근 부분이 G4 줄(아래 둘째 줄)에 오게 */
  const CF=`"Noto Music","Apple Symbols","Segoe UI Symbol",serif`,yG=sy(ref+2);cx.textAlign='left';cx.textBaseline='alphabetic';cx.font=`100px ${CF}`;
  const mt=cx.measureText('𝄞'),a=mt.actualBoundingBoxAscent,d=mt.actualBoundingBoxDescent,lf=mt.actualBoundingBoxLeft||0;
  if(a+d>20){const sc=7.02*ls/(a+d);cx.font=`${100*sc}px ${CF}`;cx.fillText('𝄞',X+6*k+lf*sc,yG-4.39*ls+a*sc)}else{cx.font=`${ls*5}px ${CF}`;cx.fillText('𝄞',X+6*k,sy(ref)+ls/2)}}
 else{const f=sy(ref+6),u=ls/10,x0=X+6*k;cx.lineWidth=2.4*u;cx.beginPath();cx.moveTo(x0+4*u,f);cx.bezierCurveTo(x0+4*u,f-13*u,x0+24*u,f-14*u,x0+24*u,f+u);cx.bezierCurveTo(x0+24*u,f+15*u,x0+13*u,f+24*u,x0,f+30*u);cx.stroke();
  [[4,0,4],[30,-5,2.3],[30,5,2.3]].forEach(([a,b,r])=>{cx.beginPath();cx.arc(x0+a*u,f+b*u,r*u,0,7);cx.fill()})}
 if(kn){const sh=M.k>0,pos=sh?[38,35,39,36,33,37,34]:[34,37,33,36,32,35,31],dz=M.clef==='G'?0:14;cx.font=`700 ${ls*1.45}px ${AF}`;cx.textAlign='center';cx.textBaseline='middle';
  for(let i=0;i<kn;i++)cx.fillText(sh?'♯':'♭',X+48*k+i*8*k,sy(pos[i]-dz)-(sh?0:ls*.18))}
 cx.save();cx.beginPath();cx.rect(X+cl,Y,W-cl,hs);cx.clip();
 vis.forEach(q=>{const sp=spell(q.m,M.k||0,M.key),s=sp.st,y=sy(s),x1=xT(q.s),c=col(q),rx=ls*.62,hx=x1+rx+ls*.5;
  /* v1.39b: view 밖 음(5~95% 음역 밖)은 보조선만 쌓이고 머리가 잘렸음 -> 가장자리에 작은 세모만 */
  if(y>Y+hs-ls*.7||y<Y+ls*.7){const dn=y>Y+hs/2,ey=dn?Y+hs-3*k:Y+3*k,d=dn?-1:1,tw=rx*.9;cx.fillStyle=c;cx.globalAlpha=q===cur||q.e<now?1:.7;cx.beginPath();cx.moveTo(hx,ey);cx.lineTo(hx-tw,ey+d*tw*1.5);cx.lineTo(hx+tw,ey+d*tw*1.5);cx.closePath();cx.fill();cx.globalAlpha=1;return}
  /* 보조선: 오선과 같은 굵기·색, 음표 머리 가운데로 양쪽 같은 길이. 오선 위 길이 막대는 보조선처럼 보여 뺌(길이는 아래 피아노 롤) */
  cx.strokeStyle=C.mut;cx.globalAlpha=.85;cx.lineWidth=Math.max(1,k);const lw=rx*1.45;for(let z=ref-2;z>=s;z-=2){cx.beginPath();cx.moveTo(hx-lw,sy(z));cx.lineTo(hx+lw,sy(z));cx.stroke()}for(let z=ref+10;z<=s;z+=2){cx.beginPath();cx.moveTo(hx-lw,sy(z));cx.lineTo(hx+lw,sy(z));cx.stroke()}
  cx.fillStyle=c;cx.globalAlpha=q===cur||q.e<now?1:.7;
  if(q===cur){cx.save();cx.shadowColor=C.acc;cx.shadowBlur=10*k}cx.beginPath();cx.ellipse(hx,y,rx,ls*.46,-.35,0,7);cx.fill();if(q===cur)cx.restore();
  if(sp.acc!==null){cx.font=`700 ${ls*1.45}px ${AF}`;cx.textAlign='right';cx.textBaseline='middle';cx.fillText(ACCG(sp.acc),hx-rx-1*k,y-(sp.acc<0?ls*.18:0))}cx.globalAlpha=1});
 cx.restore();cx.restore();
 /* 피아노 롤 */
 cx.save();rr(X,yr,W,hr,12*k);cx.fillStyle=C.card;cx.fill();cx.clip();
 const lo=M.lo-2,hi=M.hi+2,rh=hr/(hi-lo+1),ry=m=>yr+(hi-m)*rh;
 for(let m=lo;m<=hi;m++){if(PCN[(m%12+12)%12].length>1){cx.fillStyle=C.soft;cx.globalAlpha=.6;cx.fillRect(X+cl,ry(m),W-cl,rh)}if(m%12===0){cx.globalAlpha=.5;cx.fillStyle=C.mut;cx.fillRect(X+cl,ry(m)+rh-Math.max(1,k*.8),W-cl,Math.max(1,k*.8));cx.globalAlpha=1;cx.font=`${Math.min(11*k,Math.max(8*k,rh*1.6))}px ${F}`;cx.textAlign='left';cx.textBaseline='middle';cx.fillText(nN(m),X+5*k,ry(m)+rh/2)}cx.globalAlpha=1}
 cx.beginPath();cx.rect(X+cl,yr,W-cl,hr);cx.clip();
 vis.forEach(q=>{const x1=xT(q.s),x2=Math.max(x1+3*k,xT(q.e));cx.fillStyle=col(q);cx.globalAlpha=q===cur||q.e<now?1:.55;if(q===cur){cx.save();cx.shadowColor=C.acc;cx.shadowBlur=12*k}rr(x1,ry(q.m)+rh*.1,x2-x1,Math.max(2*k,rh*.8),Math.max(2*k,rh*.4));cx.fill();if(q===cur)cx.restore();cx.globalAlpha=1});
 const i0=Math.max(0,Math.floor((t0-M.t0)/M.hop)),i1=Math.min(M.P.length-1,Math.ceil((t1-M.t0)/M.hop));cx.strokeStyle=C.ink;cx.globalAlpha=.45;cx.lineWidth=1.4*k;cx.beginPath();let pen=false;
 for(let i=i0;i<=i1;i++){const m=M.P[i];if(isNaN(m)||m<lo-1||m>hi+1){pen=false;continue}const x=xT(M.t0+i*M.hop),y=ry(m)+rh/2;if(pen)cx.lineTo(x,y);else cx.moveTo(x,y);pen=true}cx.stroke();cx.globalAlpha=1;
 cx.restore();
 /* 지금 위치 선 + 지금 음 이름 */
 cx.fillStyle=C.acc;cx.globalAlpha=.7;cx.fillRect(xa-k,Y,2*k,H);cx.globalAlpha=1;
 if(cur){const nm=mN(M,cur.m);cx.font=`700 ${13*k}px ${F}`;const tw=cx.measureText(nm).width+16*k,th=22*k,bx=Math.min(X+W-tw-4*k,xa+6*k);rr(bx,Y+4*k,tw,th,th/2);cx.fillStyle=C.acc;cx.fill();cx.fillStyle=C.on;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(nm,bx+tw/2,Y+4*k+th/2+.5*k)}
 cx.textAlign='left';cx.textBaseline='alphabetic'}
/* 카드 안 패널 */
function mlCols(){let s=B.mlProbe;if(!s||!s.isConnected){s=B.mlProbe=document.createElement('span');s.hidden=true;document.body.appendChild(s)}
 const g=v=>{s.style.color=`var(${v})`;return getComputedStyle(s).color};return{card:g('--card'),ink:g('--ink'),mut:g('--mut'),soft:g('--soft'),acc:g('--acc'),teal:g('--teal'),on:g('--onc')}}
function mlSync(){const C=B.mlC=mlCols();document.querySelectorAll('#bdList .bdPost').forEach(el=>{const box=el.querySelector('.bdMl');if(!box)return;const id=el.dataset.id,on=B.mlOpen===id&&!!el.closest('.bdStage')===!!B.mlStg,E=on&&ML[id];
 box.hidden=!on;if(!E)return;const inf=box.querySelector('.bdMlI'),cv=box.querySelector('canvas'),wn=box.querySelector('.bdMlW');if(wn){wn.textContent=E.warn?t(E.warn):'';wn.hidden=!E.warn}
 const tp=box.querySelector('.bdMlT'),tt=E.st==='busy'?t('mlDlTip',{mb:VSEP.mb}):t('mlTip');if(tp&&tp.textContent!==tt)tp.textContent=tt;
 const kl=box.querySelector('.bdMlK');if(kl){const ok=E.st==='ok'&&!B.noMel;kl.hidden=!ok;if(ok){const ks=kl.querySelector('select'),it=itemOf(id),kc=it?keyCur(it):null,kv=keyOk(kc)?kc.t+','+(kc.min?1:0):'';if(document.activeElement!==ks&&ks.value!==kv)ks.value=kv}}
 if(E.st==='busy'){inf.textContent=t({dl:'sepDl',init:'sepInit',sep:'sepRun',ml:'mlMk'}[E.ph]||'mlLoad',{p:E.pct||0});cv.hidden=true;return}if(E.st!=='ok'){inf.textContent=t(E.st==='none'?'mlNone':'mlErr');cv.hidden=true;return}
 cv.hidden=false;mlPaint(cv,E.M,C)})}
function mlPaint(cv,M,C){const r=window.devicePixelRatio||1,w=Math.max(120,cv.clientWidth),h=cv.clientHeight||176;if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}
 const post=cv.closest('.bdPost'),cx=cv.getContext('2d'),now=B.au&&post&&post.dataset.id===B.cur?B.au.currentTime:0;cx.setTransform(r,0,0,r,0,0);cx.clearRect(0,0,w,h);mlDraw(cx,0,0,w,h,M,now,C,1,6);
 const box=cv.closest('.bdMl'),inf=box&&box.querySelector('.bdMlI'),q=mlAt(M,now),s=t('mlRange',{lo:mN(M,M.lo),hi:mN(M,M.hi)})+(keyN(M)?SEP+keyN(M):'')+(M.sep?SEP+t('mlSep'):'')+(q?SEP+t('mlNow',{n:mN(M,q.m)}):'');if(inf&&inf.textContent!==s)inf.textContent=s}
function mlLoop(){if(B.mlRaf)return;const step=()=>{B.mlRaf=0;if(!B.au||B.au.paused||!B.cur||document.hidden)return;const E=B.mlOpen===B.cur&&ML[B.cur];if(E&&E.st==='ok')document.querySelectorAll(`#bdList .bdPost[data-id="${CSS.escape(B.cur)}"] .bdMl canvas`).forEach(el=>{if(!el.hidden)mlPaint(el,E.M,B.mlC||mlCols())});B.mlRaf=requestAnimationFrame(step)};B.mlRaf=requestAnimationFrame(step)}

/* ---------- 목소리만 분리(v1.12d → v1.12e 가벼운 모델) ----------
   v1.12d HTDemucs(180MB)는 iPhone Safari에서 탭이 메모리 부족으로 꺼짐(Kim 실기기 2026-12-08) → v1.12e Open-Unmix UMX-HQ 목소리 모델
   (sigsep/open-unmix-pytorch 가중치 MIT, ONNX 변환본 edgetools/umx-hq vocals.onnx 17.8MB, 커밋 고정)을 ONNX Runtime Web(WASM, 1스레드)으로 이 기기에서 돌림.
   모델은 소리 대신 스펙트로그램 크기(44.1kHz 스테레오, FFT 4096·hop 1024, 주기 Hann, 가운데 맞춤 반사 패딩)를 받아 목소리 크기를 돌려줌
   → 섞인 소리의 위상을 그대로 붙여 역변환(Open-Unmix niter=0과 같음). 256칸(약 6초)씩, 앞뒤 32칸 문맥을 붙여 돌리고 가운데만 씀.
   모델은 처음 한 번 받아 Cache Storage에 둠(크기 확인·세션 성공 때만). 녹음은 밖으로 안 나감(받기만). */
const VSEP={ort:'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',
 model:'https://huggingface.co/edgetools/umx-hq/resolve/87f26a5b2ed19488b5e453059a0a1d530423fe4a/vocals.onnx',cache:'kw-sep-v2',mb:18,bytes:17820856,N:4096,H:1024,CH:256,OV:32};
const SEP_OK=(()=>{try{return typeof WebAssembly==='object'&&!!(window.OfflineAudioContext||window.webkitOfflineAudioContext)&&'caches'in window}catch(e){return false}})();
try{caches.delete('kw-sep-v1').catch(()=>{})}catch(e){}/* v1.12d HTDemucs 모델(180MB)을 받아 둔 기기: 자리 비우기 */
function sepPref(){try{return localStorage.getItem('kw-bd-sep')!=='0'}catch(e){return true}}
async function sepCached(){try{const c=await caches.open(VSEP.cache);return!!(await c.match(VSEP.model))}catch(e){return false}}
/* 모델 받기는 여러 곳(카드 악보·올리기·공유)이 함께 기다림 → 기다리는 쪽이 모두 그만뒀을 때만 받기를 멈춤(검토자 1차: 앞 곡을 닫으면 뒤 곡이 '건너뜀'으로 잘못 끝나던 것) */
function sepLoad(prog,ok){ok=ok||(()=>true);if(B.sepS)return Promise.resolve(B.sepS);const W=B.sepW||(B.sepW=new Set()),me={ok,prog};W.add(me);
 const any=()=>{for(const w of W)if(w.ok())return true;return false},pr=(k,v)=>{for(const w of W)if(w.ok())w.prog(k,v)};
 const fin=()=>W.delete(me);if(B.sepL)return B.sepL.then(x=>{fin();if(!ok())throw'skip';return x},e=>{fin();throw e});
 ok=any;prog=pr;
 const L=B.sepL=(async()=>{const ort=await import(VSEP.ort+'ort.wasm.min.mjs');ort.env.wasm.wasmPaths=VSEP.ort;ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
  let ab=null,c=null;try{c=await caches.open(VSEP.cache);const r=await c.match(VSEP.model);if(r)ab=await r.arrayBuffer()}catch(e){c=null}
  const drop=()=>c&&c.delete(VSEP.model).catch(()=>{});
  if(!ab){const r=await fetch(VSEP.model);if(!r.ok)throw new Error('model '+r.status);const tot=+r.headers.get('content-length')||0;if(tot&&tot!==VSEP.bytes)throw new Error('model size '+tot);
   const u=new Uint8Array(VSEP.bytes),rd=r.body.getReader();let n=0;
   for(;;){if(!ok()){try{rd.cancel()}catch(e){}throw'skip'}const{done,value}=await rd.read();if(done)break;if(n+value.length>u.length)throw new Error('model size');u.set(value,n);n+=value.length;prog('dl',Math.min(99,Math.round(n/u.length*100)))}
   if(n!==VSEP.bytes)throw new Error('model size '+n);ab=u.buffer;if(c){try{await c.put(VSEP.model,new Response(u,{headers:{'content-type':'application/octet-stream'}}))}catch(e){}}}/* 크기가 맞으면 바로 저장(다 받은 뒤 그만둬도 다음에 다시 안 받게) — 세션을 못 만들면 아래 drop()이 지움 */
  if(!ok())throw'skip';
  prog('init',0);let ses=null;try{ses=await ort.InferenceSession.create(ab,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false})}catch(e){await drop();throw e}
  return B.sepS={ort,ses}})();
 L.then(()=>{if(B.sepL===L)B.sepL=null},()=>{if(B.sepL===L)B.sepL=null});return L.then(x=>{fin();if(!me.ok())throw'skip';return x},e=>{fin();throw e})}
/* 4096점 복소 FFT(제자리, 기수 2). inv면 역변환(1/N 포함) */
let FFTT=null;function fftN(re,im,inv){const N=VSEP.N;if(!FFTT){const lg=Math.log2(N),rv=new Uint16Array(N),c=new Float64Array(N/2),s=new Float64Array(N/2);
  for(let i=0;i<N;i++){let r=0;for(let b=0;b<lg;b++)r|=((i>>b)&1)<<(lg-1-b);rv[i]=r}for(let i=0;i<N/2;i++){c[i]=Math.cos(2*Math.PI*i/N);s[i]=Math.sin(2*Math.PI*i/N)}FFTT={rv,c,s}}
 const{rv,c,s}=FFTT,sg=inv?1:-1;for(let i=0;i<N;i++){const j=rv[i];if(j>i){let x=re[i];re[i]=re[j];re[j]=x;x=im[i];im[i]=im[j];im[j]=x}}
 for(let len=2;len<=N;len<<=1){const h=len>>1,st=N/len;for(let i=0;i<N;i+=len)for(let k=0;k<h;k++){const wr=c[k*st],wi=sg*s[k*st],a=i+k,b=a+h,xr=re[b]*wr-im[b]*wi,xi=re[b]*wi+im[b]*wr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi}}
 if(inv)for(let i=0;i<N;i++){re[i]/=N;im[i]/=N}}
/* 모델 실행은 한 번에 하나(올리기와 카드 악보가 겹쳐도) */
function sepRun(ses,f){const q=(B.sepQ||Promise.resolve()).then(()=>ses.run(f));B.sepQ=q.catch(()=>{});return q}
/* x: 44.1kHz 모노 → 목소리만(모노) */
async function sepVox(x,prog,ok){const{ort,ses}=await sepLoad(prog,ok),{N,H,CH,OV}=VSEP,NB=N/2+1,P=N/2,n=x.length,F=1+Math.floor(n/H);
 const win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/N);
 const xa=i=>{let j=i-P;while(j<0||j>=n){if(j<0)j=-j;if(j>=n)j=2*(n-1)-j;if(n<2)return 0}return x[j]};/* 가운데 맞춤 반사 패딩 */
 const op=new Float32Array(n+N),re=new Float64Array(N),im=new Float64Array(N),nc=Math.ceil(F/CH);let k=0;
 prog('sep',0);if(!ok())return null;
 for(let a=0;a<F;a+=CH){const b=Math.min(F,a+CH),a0=Math.max(0,a-OV),b0=Math.min(F,b+OV),T=b0-a0;
  const mag=new Float32Array(2*NB*T),XR=new Float32Array(NB*(b-a)),XI=new Float32Array(NB*(b-a));
  for(let f=a0;f<b0;f++){const o=f*H;for(let i=0;i<N;i++){re[i]=xa(o+i)*win[i];im[i]=0}fftN(re,im,false);const t=f-a0,core=f>=a&&f<b;
   for(let q=0;q<NB;q++){const m=Math.sqrt(re[q]*re[q]+im[q]*im[q]);mag[q*T+t]=m;mag[(NB+q)*T+t]=m;if(core){const z=(f-a)*NB+q;XR[z]=re[q];XI[z]=im[q]}}}
  const fd={};fd[ses.inputNames[0]]=new ort.Tensor('float32',mag,[1,2,NB,T]);const R=await sepRun(ses,fd),V=R[ses.outputNames[0]],vd=V.data;
  if(V.dims.length!==4||V.dims[2]!==NB||V.dims[3]!==T){for(const nm in R)try{R[nm].dispose()}catch(e){}throw new Error('sep out '+V.dims)}
  for(let f=a;f<b;f++){const t=f-a0;for(let q=0;q<NB;q++){const z=(f-a)*NB+q,xr=XR[z],xi=XI[z],m=Math.sqrt(xr*xr+xi*xi),v=(vd[q*T+t]+vd[(NB+q)*T+t])*.5,g=m>1e-9?Math.min(v,m)/m:0;re[q]=xr*g;im[q]=xi*g}
   for(let q=1;q<NB-1;q++){re[N-q]=re[q];im[N-q]=-im[q]}im[0]=0;im[NB-1]=0;fftN(re,im,true);const o=f*H;for(let i=0;i<N;i++)op[o+i]+=re[i]*win[i]}
  for(const nm in R)try{R[nm].dispose()}catch(e){}
  prog('sep',Math.round(++k/nc*100));await new Promise(z=>setTimeout(z,0));if(!ok())return null}
 /* 창 제곱 합으로 나누고 패딩만큼 당김(같은 배열 안에서 — 3분 노래면 32MB짜리 배열을 하나 덜 씀) */
 for(let i=0;i<n;i++){const j=i+P;let w=0;for(let f=Math.max(0,Math.ceil((j-N+1)/H));f<=Math.min(F-1,Math.floor(j/H));f++){const z=win[j-f*H];w+=z*z}op[i]=w>1e-6?op[j]/w:0}return op.subarray(0,n)}
/* 멜로디 저장 모양: {v:1, sep:0|1, hop, t0, p:base64(Int16 = 반음×100, 소리 없음 -32768)} — 3분 약 24KB */
function mlPack(M,sep){const P=M.P,a=new Int16Array(P.length);for(let i=0;i<P.length;i++)a[i]=isNaN(P[i])?-32768:Math.max(-32767,Math.min(32767,Math.round(P[i]*100)));
 const u=new Uint8Array(a.buffer);let b='';for(let i=0;i<u.length;i+=0x8000)b+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));const o={v:1,sep:sep?1:0,hop:+M.hop.toFixed(6),t0:+M.t0.toFixed(6),p:btoa(b)};if(M.key&&M.key.set)o.key={t:M.key.t,min:M.key.min?1:0};return o}
function mlUnpack(o){const b=atob(o.p),u=new Uint8Array(b.length&~1);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);const a=new Int16Array(u.buffer),P=new Float32Array(a.length);
 for(let i=0;i<a.length;i++)P[i]=a[i]===-32768?NaN:a[i]/100;const hop=+o.hop>0?+o.hop:MLH/MLR,M=mlFin(P,hop,+o.t0||0);M.sep=!!o.sep;if(keyOk(o.key))keySet(M,o.key);return M}
/* 서버에 멜로디 저장 기능(board_melody·board_set_melody)이 있는지 처음 한 번 확인 — 없으면 분리 체크·'목소리만 악보로'를 숨기고 예전처럼 */
async function melProbe(){if(B.melOk!=null||B.noMel)return;try{const{error}=await sb().rpc('board_melody',{p_post:'00000000-0000-0000-0000-000000000000'});
 if(error&&(error.code==='PGRST202'||/board_melody/.test(error.message||'')))B.noMel=true;else B.melOk=!error}catch(e){}}
async function mlStored(id){if(B.noMel)return null;try{const{data,error}=await sb().rpc('board_melody',{p_post:id});
 if(error){if(error.code==='PGRST202'||/board_melody/.test(error.message||''))B.noMel=true;return null}return data&&data.v===1&&typeof data.p==='string'?mlUnpack(data):null}catch(e){return null}}
/* 올리는 쪽: 소리(blob)의 s~e초 → (켜면 목소리만 분리) → 멜로디. 분리가 실패하면 섞인 소리로 읽고 sepFail=true */
async function mlMake(blob,s,e,useSep,prog,ok,skip){skip=skip||(()=>false);const buf=await decodeAt(blob,44100),a=Math.max(0,Math.floor(s*44100)),z=Math.min(buf.length,Math.ceil(e*44100));
 let x=buf.getChannelData(0).subarray(a,z),sep=false,sepFail=false;if(buf.numberOfChannels>1){const m=new Float32Array(z-a),nc=buf.numberOfChannels;for(let c=0;c<nc;c++){const d=buf.getChannelData(c);for(let i=0;i<m.length;i++)m[i]+=d[a+i]/nc}x=m}/* 스테레오는 두 채널 평균(왼쪽만 쓰지 않게) */
 if(useSep){let wl=null;try{wl=navigator.wakeLock?await navigator.wakeLock.request('screen'):null}catch(er){}
  try{const v=await sepVox(x,prog,ok);if(v){x=v;sep=true}}catch(er){if(er!=='skip'){sepFail=true;console.warn('sep',er)}}finally{try{wl&&wl.release()}catch(er){}}if(!ok()&&!skip())return null}
 const sh={sampleRate:44100,numberOfChannels:1,length:x.length,getChannelData:()=>x};prog('ml',0);const M=await mlRun(sh,()=>ok()||skip(),v=>prog('ml',v));if(!M)return null;M.sep=sep;return{M,mel:mlPack(M,sep),sepFail}}
function sepMsg(k,v){msg(t({dl:'sepDl',init:'sepInit',sep:'sepRun',ml:'mlMk'}[k],{p:v||0}))}
/* 카드의 '목소리만 악보로' ↔ '악보 닫기'. 한 번에 한 곡만 열림. 닫으면 만들던 것도 멈춤 */
function mlToggle(p,post){const was=B.mlOpen,id=p.id,stg=!!(post&&post.closest('.bdStage')),same=was===id&&!!B.mlStg===stg;B.mlOpen=same?null:id;B.mlStg=stg;if(!same&&was===id){[was].forEach(k=>{const q=itemOf(k);if(q)redraw(q)});mlSync();const el=[...document.querySelectorAll('#bdList .bdPost')].find(x=>x.dataset.id===id&&!!x.closest('.bdStage')===stg),b=el&&el.querySelector('[data-a=ml]');if(b)b.focus({preventScroll:true});return}mlAbort();
 [was,id].forEach(k=>{const q=k&&itemOf(k);if(q)redraw(q)});if(B.mlOpen){mlGet(p);if(B.cur===id&&B.au&&!B.au.paused)mlLoop()}
 const el=[...document.querySelectorAll('#bdList .bdPost')].find(x=>x.dataset.id===id&&!!x.closest('.bdStage')===stg),b=el&&el.querySelector('[data-a=ml]');if(b)b.focus({preventScroll:true})}

/* ---------- 재생(한 번에 한 곡) ---------- */
function syncPl(){document.querySelectorAll('#bdList .bdPost').forEach(el=>{const on=el.dataset.id===B.cur,pb=el.querySelector('.pb'),r=el.querySelector('input[data-a=seek]'),tm=el.querySelector('.bdPl .tm'),p=itemOf(el.dataset.id);if(!pb||!p)return;
 const pl=on&&B.au&&!B.au.paused;pb.textContent=pl?'❚❚':'▶';pb.setAttribute('aria-label',(pl?t('pause'):t('play'))+SEP+p.title);
 if(on&&B.au){r.value=B.au.currentTime;tm.textContent=fmtDur(B.au.currentTime)+' / '+fmtDur(p.duration_s)}else{r.value=0;tm.textContent=fmtDur(p.duration_s)}});mlSync()}
function stopAudio(){if(B.au){B.au.pause();B.au.removeAttribute('src');try{B.au.load()}catch(e){}}B.cur=null;if(B.mlRaf){cancelAnimationFrame(B.mlRaf);B.mlRaf=0}syncPl()}
const URLS=600;/* 서명 주소 10분(자료실과 같음) — 주소가 밖으로 새도 오래 못 씀 */
async function url(path){const u=B.urls[path];if(u&&u.exp>Date.now())return u.u;const{data,error}=await sb().storage.from('board').createSignedUrl(path,URLS);if(error)throw error;B.urls[path]={u:data.signedUrl,exp:Date.now()+(URLS-90)*1e3};return data.signedUrl}
async function prefetch(){const st=stageItem(),need=(st?[st]:[]).concat(B.items).filter(p=>!p.hidden||p.mine||(B.me&&B.me.teacher)).map(p=>p.path).filter(x=>!(B.urls[x]&&B.urls[x].exp>Date.now()+60e3));if(!need.length)return;
 try{const{data}=await sb().storage.from('board').createSignedUrls(need,URLS);(data||[]).forEach(d=>{if(d&&d.signedUrl&&d.path)B.urls[d.path]={u:d.signedUrl,exp:Date.now()+(URLS-90)*1e3}})}catch(e){}}
async function toggle(p){if(!B.au){B.au=new Audio();B.au.preload='auto';B.au.addEventListener('timeupdate',syncPl);B.au.addEventListener('play',()=>{syncPl();mlLoop()});B.au.addEventListener('seeked',syncPl);B.au.addEventListener('pause',syncPl);B.au.addEventListener('ended',()=>{B.au.currentTime=0;syncPl()})}
 if(B.cur===p.id){if(B.au.paused)B.au.play().catch(e=>msg(errT(e),1));else B.au.pause();return}
 try{if(window.KW&&KW.stopLive)KW.stopLive();document.querySelectorAll('#bdWrap audio').forEach(a=>a.pause());const id=p.id;B.cur=id;syncPl();const c=B.urls[p.path],u=c&&c.exp>Date.now()?c.u:await url(p.path);if(B.cur!==id)return;B.au.src=u;await B.au.play()}/* 미리 받은 주소면 await 없이 바로 play() — iOS가 탭과 끊긴 재생을 막지 않게 */catch(e){if(e&&e.name==='AbortError')return;msg(errT(e),1);B.cur=null;syncPl()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(B.au&&!B.au.paused)B.au.pause();trStop();shPvStop()}});

/* ---------- 게시판 동의 ---------- */
function joinV(w){fab(false);const m=B.me||{},minor=/^(u13|13_17)$/.test(m.age||'');
 w.innerHTML=`<button type="button" class="bdMore" style="margin:0 0 10px" id="bdBack">${t('back')}</button><div class="bdCard"><h3>${t('joinH')}</h3>${t('joinP')}
 ${m.post_ok?'':`<div class="bdCopy"><b>${t('proH')}</b><br>${t('proP')}</div>`}
 <label class="f" for="bdNick">${t('nickL')}</label><input type="text" id="bdNick" maxlength="20" autocomplete="nickname" value="${esc(m.nick||'')}">
 ${minor?`<label class="chk"><input type="checkbox" id="bdGuard"><span>${t('guard')}</span></label>`:''}
 <label class="chk"><input type="checkbox" id="bdAgree"><span>${t('agreeJ')}</span></label>
 <p class="bdMsg" id="bdMsgTop" role="status" aria-live="polite"></p><div class="bdBtns"><button type="button" class="pri" id="bdJoin">${t('joinGo')}</button></div></div>`;
 $('#bdBack').onclick=()=>go('feed');
 $('#bdJoin').onclick=async()=>{const n=$('#bdNick').value.trim();if(!n)return msg(t('nickNeed'),1);if(minor&&!$('#bdGuard').checked)return msg(t('guardNeed'),1);if(!$('#bdAgree').checked)return msg(t('agreeNeed'),1);
  $('#bdJoin').disabled=true;try{const{error}=await sb().rpc('board_join',{p_nick:n,p_guardian:minor?true:false});if(error)throw error;await loadMe();go(B.after==='post'&&B.me.can_post?'post':'feed')}
  catch(e){$('#bdJoin').disabled=false;msg(errT(e),1)}}}
async function leaveBoard(){if(!confirm(t('leaveAsk')))return;try{
  const{data:paths,error}=await sb().rpc('board_leave');if(error)throw error;/* 기간 지난 것까지 내 노래 경로 전부 — 행은 이미 지워짐, 본인 폴더 파일은 행 없이도 지울 수 있음 */
  if(paths&&paths.length){const{error:e2}=await sb().storage.from('board').remove(paths);if(e2)console.warn(e2)}stopAudio();await loadMe();B.filter='all';msg(t('leftOk'),2);render()}catch(e){msg(errT(e),1)}}

/* ---------- 인스타 공유(Kim 선택 2026-12-08: 시안 B '게시판 카드 그대로') ----------
   내 노래만 9:16 영상(720×1280, 카드 + 움직이는 재생 막대)으로 이 기기에서 만들어 공유 창(navigator.share) → Instagram 스토리·릴스·DM.
   공유 창이 없거나 파일 공유가 안 되면 '영상 저장'. iPhone Safari는 mp4, 오래된 Chrome은 webm(인스타가 안 받을 수 있음 → 안내).
   색은 v1.12g부터 스타일 표 SHT(A 밤 무대·C 라벤더 황혼, 다크 모드와 무관). 소리는 스피커로 안 나가고 영상에만 들어감. */
/* v1.12g 공유 영상 스타일(Kim 2026-12-09, 시안 design/share_mood_options): A 밤 무대(네이비·골드) / C 라벤더 황혼 — 내보내는 영상이라 색을 직접 적음(다크 모드와 무관) */
const SHT={A:{ink:'#f4e8c4',mut:'rgba(232,217,168,.74)',gold:'#d6ba70',bar:'rgba(214,186,112,.28)',fill:'#d6ba70',
  ml:{card:'rgba(255,255,255,.045)',ink:'#efe2bd',mut:'rgba(232,217,168,.55)',soft:'rgba(255,255,255,.05)',acc:'#f6d77e',teal:'#c9a85a',on:'#0b0f3a'}},
 C:{ink:'#ffffff',mut:'rgba(255,255,255,.8)',gold:'#ffffff',bar:'rgba(255,255,255,.28)',fill:'#ffffff',
  ml:{card:'rgba(255,255,255,.08)',ink:'#ece6ff',mut:'rgba(255,255,255,.55)',soft:'rgba(255,255,255,.06)',acc:'#ffffff',teal:'#cdbfff',on:'#4b3a96'}}};
function shSty(){try{const v=localStorage.getItem('kw-bd-shsty');return v==='C'?'C':'A'}catch(e){return'A'}}
function shMime(){if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return'';const L=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];return L.find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})||''}
function shAddr(){return(location.host+location.pathname).replace(/index\.html$/,'').replace(/\/$/,'')}
function shWrap(cx,txt,max){const out=[];let line='';for(const tk of txt.match(/[A-Za-z0-9'’\-.,!?&]+\s*|\s+|./gu)||[]){const tr=line+tk;if(cx.measureText(tr.trimEnd()).width<=max){line=tr;continue}if(line.trim())out.push(line.trimEnd());line=tk.trimStart();
  while(cx.measureText(line).width>max){let k=[...line].length-1;while(k>1&&cx.measureText([...line].slice(0,k).join('')).width>max)k--;out.push([...line].slice(0,k).join(''));line=[...line].slice(k).join('')}}if(line.trim())out.push(line.trimEnd());return out}
function shFit(cx,txt,max,force){let a=[...txt];if(!force&&cx.measureText(txt).width<=max)return txt;while(a.length&&cx.measureText(a.join('')+'…').width>max)a.pop();return a.join('').trimEnd()+'…'}
function shRR(cx,x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
const shG=s=>{try{if(window.Intl&&Intl.Segmenter){if(!B.seg)B.seg=new Intl.Segmenter(undefined,{granularity:'grapheme'});return[...B.seg.segment(s)].map(x=>x.segment)}}catch(e){}return[...s]};/* 이모지·국기·피부색이 쪼개지지 않게 글자 묶음 단위(검토자) */
const shSW=(cx,s,sp)=>{const a=shG(s);return cx.measureText(s).width+sp*Math.max(0,a.length-1)};
function shSp(cx,s,x,y,sp){if(sp&&shSW(cx,s,sp)>560)sp=0;if(!sp){cx.textAlign='center';cx.fillText(s,x,y);return cx.measureText(s).width}const a=shG(s),w=a.reduce((n,c)=>n+cx.measureText(c).width,0)+sp*Math.max(0,a.length-1);let q=x-w/2;cx.textAlign='left';a.forEach(c=>{cx.fillText(c,q,y);q+=cx.measureText(c).width+sp});cx.textAlign='center';return w}
function shDraw(cx,p,prog,el,playing){const W=720,H=1280,S=B.sh||{},th=S.sty==='C'?'C':'A',T=SHT[th],TF=FN.t,F=FN.f;
 const E=S.ml!==false&&ML[p.id],M=E&&E.st==='ok'?E.M:null;
 cx.drawImage(shBack(th),0,0);cx.textBaseline='alphabetic';cx.textAlign='center';
 const nk=S.nick!==false&&p.nick,meta=(nk?p.nick+'  ·  ':'')+t('g_'+p.genre);
 const counts=RX.map(([k,e])=>[e,(p.counts||{})[k]||0]).filter(r=>r[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
 cx.font=`700 38px ${TF}`;let lines,mx=470;do{lines=(w=>w.length>2?[w[0],shFit(cx,w.slice(1).join(' '),mx,1)]:w)(shWrap(cx,p.title,mx));mx-=20}while(mx>=300&&lines.some(l=>shSW(cx,l,4)>470));/* 글자 간격까지 넣어 470px 안(C 카드 안쪽) */
 /* 세로 배치: 위 로고(~300) 아래부터 1000 위까지(인스타 가림 피함), 남는 자리만큼 악보 */
 const top=th==='A'?356:336,bot=978,pad=th==='C'?30:0,fixed=34+lines.length*50+22+52+(counts.length?44:0);
 const mh=M?Math.max(250,Math.min(430,bot-top-fixed-28-2*pad)):0,blk=fixed+(M?mh+28:0),y0=top+pad+Math.max(0,(bot-top-2*pad-blk)/2);let y=y0;
 if(th==='C'){cx.save();cx.shadowColor='rgba(20,10,40,.35)';cx.shadowBlur=50;cx.shadowOffsetY=18;shRR(cx,72,y0-pad,576,blk+2*pad,36);cx.fillStyle='rgba(255,255,255,.10)';cx.fill();cx.restore();
  shRR(cx,72.5,y0-pad+.5,575,blk+2*pad-1,36);cx.strokeStyle='rgba(255,255,255,.3)';cx.lineWidth=1.2;cx.stroke()}
 cx.fillStyle=T.mut;cx.font=`20px ${F}`;shSp(cx,meta,W/2,y+22,2);y+=34;
 cx.fillStyle=th==='A'?T.ink:'#fff';cx.font=`700 38px ${TF}`;lines.forEach(l=>{y+=50;const sp=shSW(cx,l,4)<=470?4:0;if(!sp&&cx.measureText(l).width>470){cx.save();cx.translate(W/2,0);cx.scale(470/cx.measureText(l).width,1);shSp(cx,l,0,y-10,0);cx.restore()}else shSp(cx,l,W/2,y-10,sp)});y+=22;
 if(M){mlDraw(cx,96,y,528,mh,M,el,T.ml,2,5);y+=mh+28}
 const d=+p.duration_s||0,fr=d?Math.min(1,el/d):Math.min(1,prog||0),by=y+24;cx.font=`${th==='A'?'600 20px Georgia,serif':'20px '+F}`;
 if(th==='A'){cx.fillStyle=T.mut;cx.textAlign='left';cx.fillText(fmtDur(el),96,by+7);cx.textAlign='right';cx.fillText(fmtDur(d),624,by+7);cx.textAlign='center';
  const x1=158,x2=562;cx.fillStyle=T.bar;cx.fillRect(x1,by-1,x2-x1,2);cx.fillStyle=T.fill;cx.fillRect(x1,by-1,(x2-x1)*fr,2);cx.save();cx.shadowColor=T.gold;cx.shadowBlur=14;cx.fillStyle=T.ink;cx.beginPath();cx.arc(x1+(x2-x1)*fr,by,6,0,7);cx.fill();cx.restore()}
 else{const cxp=118;cx.fillStyle='#fff';cx.beginPath();cx.arc(cxp,by,20,0,7);cx.fill();cx.fillStyle='#5b47b0';if(playing){cx.fillRect(cxp-7,by-8,5,16);cx.fillRect(cxp+2,by-8,5,16)}else{cx.beginPath();cx.moveTo(cxp-5,by-9);cx.lineTo(cxp+9,by);cx.lineTo(cxp-5,by+9);cx.closePath();cx.fill()}
  const x1=154,x2=548;shRR(cx,x1,by-2,x2-x1,4,2);cx.fillStyle=T.bar;cx.fill();if(fr>0){shRR(cx,x1,by-2,Math.max(4,(x2-x1)*fr),4,2);cx.fillStyle='#fff';cx.fill()}
  cx.save();cx.shadowColor='rgba(31,20,56,.7)';cx.shadowBlur=8;cx.fillStyle='#fff';cx.textAlign='right';cx.fillText(fmtDur(el),624,by+7);cx.restore();cx.textAlign='center'}
 y+=52;if(counts.length){cx.save();if(th==='C'){cx.shadowColor='rgba(31,20,56,.7)';cx.shadowBlur=8}cx.fillStyle=th==='A'?T.mut:'#fff';cx.font=`22px ${F}`;cx.fillText(counts.map(([e,n])=>e+' '+n).join('    '),W/2,y+28);cx.restore();y+=44}
 /* 아래: 이름 + 주소(Kim: 로고는 위, 이름·홈페이지는 아래) */
 if(th==='C'){cx.shadowColor='rgba(31,20,56,.75)';cx.shadowBlur=10}/* 이름은 빼고 위의 K 로고만(Kim 2026-12-15) */
 cx.fillStyle=th==='A'?T.mut:'#fff';cx.font=th==='A'?'600 17px Georgia,serif':`17px ${F}`;const ad=shAddr(),k0=ad.indexOf('/');shSp(cx,th==='A'?(k0<0?ad.toUpperCase():ad.slice(0,k0).toUpperCase()+ad.slice(k0)):ad,W/2,1064,th==='A'?5:2);cx.shadowBlur=0;cx.shadowColor='transparent'}
/* v1.12h(Kim 2026-12-10 '한글 글씨체가 못생겨서 나와'): 영상 글자를 앱과 같은 글꼴로 — 한글 Gowun Dodum·한자 LXGW WenKai TC.
   번체판은 Gowun Dodum을 안 받으므로 한글이 있으면 그때 받음. 캔버스는 글꼴이 오기 전에 그리면 기본 글꼴이 되므로 load()로 기다림 */
const HANG=/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;
function shFonts(p){try{if(!document.fonts||!document.fonts.load||!p)return Promise.resolve();const s=(p.title||'')+(p.nick||'')+t('g_'+p.genre);
 if(HANG.test(s)&&!(window.KW_DIAG&&KW_DIAG.nofont)&&!document.querySelector('link[data-kwgd]')&&!document.querySelector('link[href*="Gowun"]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.kwgd=1;l.href='https://fonts.googleapis.com/css2?family=Gowun+Dodum&display=swap';document.head.appendChild(l);B.gdP=new Promise(r=>{l.onload=l.onerror=r})}
 const k=s+'0123456789:';return(B.gdP||Promise.resolve()).then(()=>Promise.all((ZH?['700 38px "Noto Serif TC"','20px "Noto Sans TC"','700 38px "Gowun Dodum"']:LG==='ja'?['700 38px "Noto Serif JP"','700 38px "Gowun Dodum"']:LG==='en'?['700 38px "Noto Serif TC"','700 38px "Gowun Dodum"']:['700 38px "Gowun Dodum"','20px "Gowun Dodum"','700 38px "LXGW WenKai TC"']).map(f=>document.fonts.load(f,k).catch(()=>0)))).catch(()=>0)}catch(e){return Promise.resolve()}}
/* 로고(v1.54 네이비·금): A는 바탕이 빈 금색 로고를 그대로, C는 작은 앱 아이콘(네이비 네모 — 512는 테두리가 가늘어 영상에서 흐림). 받는 중이면 null(다 받으면 다시 그림) */
function shLogoK(th){const k=th==='A'?'logo-gold':'icon-192',o=B.logo||(B.logo={});if(!o[k]){const l=o[k]={im:new Image(),no:false};l.p=new Promise(r=>{l.im.onload=()=>{r();if(B.view==='share')shPrev()};l.im.onerror=()=>{l.no=true;r()}});l.im.src=new URL('icons/'+k+'.png',ME_SRC).href}return o[k]}
function shLogo(th){const l=shLogoK(th);return!l.no&&l.im.complete&&l.im.naturalWidth?l.im:null}
/* 바탕은 스타일마다 한 번 그려 두고 프레임마다 붙임(로고 + 빛 + 고운 입자) */
function shNoise(){if(B.shNz)return B.shNz;const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),im=g.createImageData(160,160);
 for(let i=0;i<im.data.length;i+=4){const v=Math.random()<.5?0:255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=Math.random()*22}g.putImageData(im,0,0);return B.shNz=c}
function shBack(th){const lg=shLogo(th),key=th+(lg?'L':'-');if(B.shBg&&B.shBgK===key)return B.shBg;const W=720,H=1280,T=SHT[th];
 const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d');
 if(th==='A'){const g=cx.createRadialGradient(360,430,0,360,430,860);g.addColorStop(0,'#2b3184');g.addColorStop(.45,'#121650');g.addColorStop(1,'#080b2c');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 else{const g=cx.createLinearGradient(0,0,0,H);[[0,'#1f1830'],[.38,'#3a2d63'],[.68,'#6e5aa8'],[.92,'#c79bb5'],[1,'#e6b8a6']].forEach(([o,v])=>g.addColorStop(o,v));cx.fillStyle=g;cx.fillRect(0,0,W,H);
  const v=cx.createLinearGradient(0,940,0,1130);v.addColorStop(0,'rgba(31,24,48,0)');v.addColorStop(.5,'rgba(31,24,48,.38)');v.addColorStop(1,'rgba(31,24,48,0)');cx.fillStyle=v;cx.fillRect(0,940,W,190);/* 아래 이름·주소 대비(검토자) */
  const r=cx.createRadialGradient(360,600,0,360,600,320);r.addColorStop(0,'rgba(179,162,240,.38)');r.addColorStop(1,'rgba(179,162,240,0)');cx.fillStyle=r;cx.fillRect(0,0,W,H)}
 cx.fillStyle=cx.createPattern(shNoise(),'repeat');cx.fillRect(0,0,W,H);
 if(th==='A'){cx.strokeStyle='rgba(214,186,112,.5)';cx.lineWidth=1.5;cx.strokeRect(44.5,44.5,W-89,H-89);
  cx.fillStyle='rgba(214,186,112,.6)';cx.fillRect(200,315,130,1);cx.fillRect(390,315,130,1);cx.fillStyle=T.gold;cx.font='24px Georgia,serif';cx.textAlign='center';cx.fillText('\u2733\uFE0E',W/2,324)}
 if(th==='A'){if(lg)cx.drawImage(lg,W/2-52,186,104,104);else{cx.fillStyle=T.gold;cx.font='500 76px Georgia,serif';cx.textAlign='center';cx.fillText('K',W/2,264)}}
 else{const ls=80,ly=204,lx=W/2-ls/2;cx.save();cx.shadowColor='rgba(0,0,0,.35)';cx.shadowBlur=22;cx.shadowOffsetY=6;shRR(cx,lx,ly,ls,ls,21);cx.fillStyle='#141f4c';cx.fill();cx.restore();if(lg){cx.save();shRR(cx,lx,ly,ls,ls,21);cx.clip();cx.drawImage(lg,lx,ly,ls,ls);cx.restore()}else{cx.fillStyle='#dcb460';cx.font='500 52px Georgia,serif';cx.textAlign='center';cx.fillText('K',W/2,ly+58)}}
 B.shBg=c;B.shBgK=key;return c}
function shLen(){const d=+B.shareP.duration_s||0,S=B.sh;return S.len==='full'?d:Math.min(S.len,d)}
function shPrev(){const c=$('#bdShC');if(!c)return;{const ks=$('#bdShKey'),kc=keyCur(B.shareP),kv=keyOk(kc)?kc.t+','+(kc.min?1:0):'';if(ks&&document.activeElement!==ks&&ks.value!==kv)ks.value=kv}if(!B.shPv)shDraw(c.getContext('2d'),B.shareP,0,B.sh.start,false);const i=$('#bdShMlI'),E=ML[B.shareP.id];if(i)i.textContent=B.sh.ml===false||!E?'':E.st==='busy'?t('shMlWait',{p:E.pct||0}):E.st==='ok'?t('mlRange',{lo:mN(E.M,E.M.lo),hi:mN(E.M,E.M.hi)})+(keyN(E.M)?SEP+keyN(E.M):''):t(E.st==='none'?'mlNone':'mlErr')}
function shareV(w){fab(false);const p=B.shareP;if(!p)return go('feed');const d=+p.duration_s||0;
 if(!B.sh)B.sh={len:d<=30?'full':30,start:0,nick:true,ml:true,sty:shSty()};const S=B.sh,opts=[15,30,60].filter(x=>x<d).map(x=>[x,t('shSec',{n:x})]).concat([['full',t('shFull',{d:fmtDur(d)})]]);
 w.innerHTML=`<button type="button" class="bdMore" style="margin:0 0 10px" id="bdBack">${t('back')}</button><div class="bdCard"><h3>${t('shH')}</h3><p class="bdMeta">${t('shP')}</p>
 <canvas id="bdShC" class="bdShC" width="720" height="1280" role="img" aria-label="${esc(p.title)}"></canvas>
 <label class="f" id="bdShYL">${t('shSty')}</label><div class="gsel" role="group" aria-labelledby="bdShYL" id="bdShSty">${[['A',t('styA')],['C',t('styC')]].map(([k,l])=>`<button type="button" data-s="${k}" aria-pressed="${S.sty===k}">${esc(l)}</button>`).join('')}</div>
 <label class="f" id="bdShLL">${t('shLen')}</label><div class="gsel" role="group" aria-labelledby="bdShLL" id="bdShLen">${opts.map(([k,l])=>`<button type="button" data-l="${k}" aria-pressed="${String(S.len)===String(k)}">${esc(l)}</button>`).join('')}</div>
 <label class="f" for="bdShSt">${t('shStart')} <span id="bdShStT">${fmtDur(S.start)}</span></label><input type="range" id="bdShSt" min="0" step="1" value="${S.start}">
 <div class="bdBtns" style="margin:2px 0 8px"><button type="button" class="bdMore" id="bdShPv" aria-pressed="false">${t('trimPlay')}</button></div>
 <label class="chk"><input type="checkbox" id="bdShNick"${S.nick?' checked':''}><span>${t('shNick')}</span></label>
 <label class="chk"><input type="checkbox" id="bdShMl"${S.ml!==false?' checked':''}><span>${t('shMl')}</span></label><p class="bdMeta" id="bdShMlI" style="margin:0 0 4px"></p>
 <label class="f" for="bdShKey">${t('keyL')}</label><select id="bdShKey">${keyOpts(keyCur(p))}</select><p class="bdMeta" style="margin:4px 0 8px">${t('keyN')}</p>
 <div class="bdCopy">${t('shCopy')}</div>
 <p class="bdMsg" id="bdMsgTop" role="status" aria-live="polite"></p><div class="bdShProg" id="bdShProg" hidden><i></i></div>
 <div class="bdBtns"><button type="button" class="pri" id="bdShGo">${t('shGo')}</button></div><div id="bdShOut"></div></div>`;
 const st=$('#bdShSt'),fix=()=>{const mx=Math.max(0,Math.floor(d-shLen()));st.max=mx;st.disabled=mx<=0;if(S.start>mx)S.start=mx;st.value=S.start;$('#bdShStT').textContent=fmtDur(S.start)};fix();
 $('#bdBack').onclick=()=>{shStop();go('feed')};
 $('#bdShLen').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.len=b.dataset.l==='full'?'full':+b.dataset.l;$('#bdShLen').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===b));fix();shPvSeek();shPrev()};
 st.oninput=()=>{S.start=+st.value;$('#bdShStT').textContent=fmtDur(S.start);shPvSeek();shPrev()};
 $('#bdShPv').onclick=shPvTog;$('#bdShKey').onchange=e=>{keyPick(p,e.target.value);shPrev()};
 $('#bdShNick').onchange=e=>{S.nick=e.target.checked;shPrev()};
 $('#bdShSty').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.sty=b.dataset.s==='C'?'C':'A';try{localStorage.setItem('kw-bd-shsty',S.sty)}catch(x){}$('#bdShSty').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===b));shPrev()};
 $('#bdShMl').onchange=e=>{S.ml=e.target.checked;if(S.ml)mlGet(p);else mlAbort();shPrev()};if(S.ml!==false)mlGet(p);
 $('#bdShGo').onclick=()=>B.shRun?shCancel():shMake();shPrev();{const sp=B.shareP;shFonts(sp).then(()=>{if(B.view==='share'&&B.shareP===sp&&!B.shRun)shPrev()})}if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(B.view==='share')shPrev()})}
/* 인스타 링크 스티커용 주소(v1.12f): 공유·저장 누를 때 복사(누른 순간, share 전) */
const SITE='https://kdollmusical.com'+({zh:'/zh-TW/',en:'/en/',ja:'/ja/'}[LG]||'/');
function stMsg(sel,x,err){const m=$(sel);if(m){m.textContent=x||'';m.className='bdMsg'+(err===1?' err':err===2?' ok':'')}}
/* 결과는 주소 줄 바로 아래(#bdLkSt)에 — 위 #bdMsgTop은 화면 밖이라 안 보임(검토자) */
function lkCopy(quiet){const ok=()=>stMsg('#bdLkSt',t('lkDone'),2),no=()=>{stMsg('#bdLkSt',t('lkFail'),1);
  const u=$('.bdLkU span');if(u){try{const r=document.createRange();r.selectNodeContents(u);const g=getSelection();g.removeAllRanges();g.addRange(r)}catch(e){}}};
 const old=()=>{const f=document.activeElement;try{const a=document.createElement('textarea');a.value=SITE;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();a.setSelectionRange(0,SITE.length);const r=document.execCommand('copy');a.remove();if(f&&f.focus)f.focus();r?ok():no()}catch(e){if(f&&f.focus)f.focus();no()}};
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(SITE).then(ok,old);else old()}catch(e){old()}}
/* 녹화 중에는 스타일·길이·별명·악보 설정을 잠금(영상 중간에 바뀌지 않게, 검토자) */
/* v1.38 공유 화면에서 고른 부분 듣기(Kim 2026-12-18): 시작 위치부터 고른 길이만큼, 미리보기 그림도 함께 움직임. 위치·길이를 바꾸면 새 자리부터 */
function shPvStop(){const P=B.shPv;if(!P)return;B.shPv=null;cancelAnimationFrame(P.raf);try{P.a.pause();P.a.removeAttribute('src');P.a.load()}catch(e){}const b=$('#bdShPv');if(b){b.textContent=t('trimPlay');b.setAttribute('aria-pressed','false')}if(B.view==='share'&&B.shareP)shPrev()}
function shPvSeek(){const P=B.shPv;if(!P)return;P.s=B.sh.start;P.n=shLen();try{P.a.currentTime=P.s}catch(e){}}
function shPvTog(){if(B.shPv)return shPvStop();if(B.shRun)return;const p=B.shareP,c=B.urls[p.path],a=new Audio(),P=B.shPv={a,s:B.sh.start,n:shLen(),raf:0},b=$('#bdShPv'),on=()=>B.shPv===P&&B.view==='share';
 stopAudio();B.shPv=P;a.preload='auto';b.textContent=t('trimStop');b.setAttribute('aria-pressed','true');msg('');
 const bad=()=>{if(!on())return;shPvStop();msg(t('lkAgain2'),1)},go2=u=>{if(!on())return;const ov=$('#bdShOut video');if(ov)try{ov.pause()}catch(e){}a.src=u+(P.s>0&&u.indexOf('#')<0?'#t='+P.s:'');const sk=()=>{try{if(Math.abs(a.currentTime-P.s)>.3)a.currentTime=P.s}catch(e){}};a.addEventListener('loadedmetadata',sk,{once:true});a.onerror=bad;a.onended=()=>{if(on())shPvStop()};a.ontimeupdate=()=>{if(on()&&a.readyState>0&&a.currentTime-P.s>=P.n)shPvStop()};/* 화면이 가려져 rAF가 서도 고른 길이에서 멈춤(검토자) */
  const q=a.play();if(q&&q.catch)q.catch(e=>{if(e&&e.name==='AbortError')return;bad()});
  const cv=$('#bdShC'),cx=cv&&cv.getContext('2d'),step=()=>{if(!on())return;const el=a.currentTime-P.s;if(a.readyState>0&&el>=P.n)return shPvStop();const nw=performance.now();if(cx&&a.readyState>0&&nw-(P.dw||0)>=33&&(P.dw=nw))shDraw(cx,p,Math.max(0,Math.min(1,el/P.n)),Math.max(P.s,a.currentTime),true);P.raf=requestAnimationFrame(step)};P.raf=requestAnimationFrame(step)};
 /* iOS: 누른 순간 바로 play() — 주소는 목록에서 미리 받아 둔 것(10분). 없으면 받아서(막히면 한 번 더 누르라는 안내) */
 if(c&&c.exp>Date.now())go2(c.u);else url(p.path).then(go2,bad)}
/* v1.38 저장한 영상 길이가 1,988시간으로 보이던 것(Kim iPhone 2026-12-18): iPhone이 조각 mp4의 머리(mvhd·tkhd·mdhd)에 길이를 '모름'(비트가 모두 1)으로 적으면
   사진 앱이 그 값(2^32÷600초)에 실제 길이를 더해 읽음 → 그 값만 0으로(조각 mp4에서 0 = 조각 길이를 따름). 그 밖의 바이트는 그대로 */
function mp4Head(u8){try{const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),IN={moov:1,trak:1,mdia:1,edts:1,mvex:1},ones=(o,n)=>{for(let i=0;i<n;i++)if(u8[o+i]!==255)return false;return true},zero=(o,n)=>{if(o+n<=lim&&ones(o,n)){u8.fill(0,o,o+n);k++}};let k=0,lim=0;
  const walk=(o,e,dep)=>{while(o+8<=e){let n=dv.getUint32(o),h=8;const ty=String.fromCharCode(u8[o+4],u8[o+5],u8[o+6],u8[o+7]);if(n===1){if(o+16>e)return;n=dv.getUint32(o+8)*4294967296+dv.getUint32(o+12);h=16}else if(n===0)n=e-o;if(n<h||o+n>e)return;
    const b=o+h,v=u8[b];lim=o+n;if(ty==='mvhd'||ty==='mdhd')v===1?zero(b+24,8):zero(b+16,4);else if(ty==='tkhd')v===1?zero(b+28,8):zero(b+20,4);else if(ty==='mehd')v===1?zero(b+4,8):zero(b+4,4);
    else if(ty==='elst'){const c=dv.getUint32(b+4),w=v===1?20:12;for(let i=0;i<c&&b+8+(i+1)*w<=o+n;i++)zero(b+8+i*w,v===1?8:4)}
    else if(IN[ty]&&dep<6)walk(b,o+n,dep+1);if(ty==='moov'&&!dep)return;o+=n}};walk(0,u8.length,0);return k}catch(e){return 0}}
/* v1.42 공유 영상 시간 바로잡기(Kim 2026-12-18 iPhone: v1.38 뒤에도 저장한 2분 45초 영상 길이가 1988시간으로 나옴): WebKit 녹화기(MediaRecorder)가 조각 mp4의
   맨 마지막 영상 프레임 길이를 0xFFFFFFFF(−1)로 적음 → 2^32/600초 = 1988시간(검토자가 Mac WebKit에서 재현). 그런 가짜 프레임 길이를 보통 길이로 바꾸고,
   한 트랙 시작 시각이 밀렸거나(tfdt) 조각 사이가 크게 벌어졌거나 머리말 길이·편집 목록이 터무니없어도 0초부터 이어지게 제자리에서 고쳐 씀.
   멀쩡한 파일은 한 바이트도 안 건드림(false). 파일 크기는 그대로 */
function mp4Frag(u){try{const dv=new DataView(u.buffer,u.byteOffset,u.byteLength),N=u.length,P32=4294967296;
 const ty=o=>String.fromCharCode(u[o+4],u[o+5],u[o+6],u[o+7]),r64=o=>dv.getUint32(o)*P32+dv.getUint32(o+4),w64=(o,v)=>{dv.setUint32(o,Math.floor(v/P32));dv.setUint32(o+4,v%P32)},free=o=>{u[o+4]=102;u[o+5]=114;u[o+6]=101;u[o+7]=101};
 const each=(o,e,fn)=>{while(o+8<=e){let sz=dv.getUint32(o),h=8;if(sz===1){if(o+16>e)return;sz=r64(o+8);h=16}else if(!sz)sz=e-o;if(sz<h||o+sz>e)return;fn(ty(o),o+h,o+sz,o);o+=sz}};
 const dur=(p,at0,at1)=>{const v=u[p],o=p+(v?at1:at0);return{o,v,d:v?r64(o):dv.getUint32(o)}},setD=(h,x)=>{h.v?w64(h.o,x):dv.setUint32(h.o,Math.min(x,P32-1))};
 const T={},tr=id=>T[id]||(T[id]={ts:0,dd:0,fr:[],all:[],lead:0,mt:0});let mv=null,mehd=null;const hd=[],junk=[],edts=[];
 each(0,N,(t,a,b,o)=>{
  if(t==='moov')each(a,b,(t2,a2,b2)=>{
   if(t2==='mvhd'){mv=dur(a2,16,24);mv.ts=dv.getUint32(a2+(u[a2]?20:12))}
   else if(t2==='trak'){let K=null,tk=null,md=null,el=null,eo=0;each(a2,b2,(t3,a3,b3,o3)=>{
     if(t3==='tkhd'){tk=dur(a3,20,28);K=tr(dv.getUint32(a3+(u[a3]?20:12)))}
     else if(t3==='edts'){eo=o3;each(a3,b3,(t4,a4)=>{if(t4==='elst')el=a4})}
     else if(t3==='mdia')each(a3,b3,(t4,a4)=>{if(t4==='mdhd'){md=dur(a4,16,24);md.ts=dv.getUint32(a4+(u[a4]?20:12))}})});
    if(K&&md){K.ts=md.ts;K.tk=tk;K.md=md;if(el){edts.push(eo);K.el=el}}}
   else if(t2==='mvex')each(a2,b2,(t3,a3)=>{if(t3==='trex')tr(dv.getUint32(a3+4)).dd=dv.getUint32(a3+12);else if(t3==='mehd')mehd=dur(a3,4,4)})});
  else if(t==='moof')each(a,b,(t2,a2,b2)=>{if(t2!=='traf')return;let K=null,F=null,dd=0;each(a2,b2,(t3,a3)=>{
    if(t3==='tfhd'){const f=dv.getUint32(a3)&16777215;K=tr(dv.getUint32(a3+4));let p=a3+8;if(f&1)p+=8;if(f&2)p+=4;dd=f&8?dv.getUint32(p):K.dd;F={tf:0,v:0,b:0,sum:0};K.fr.push(F)}
    else if(t3==='tfdt'&&F){F.v=u[a3];F.tf=a3+4;F.b=F.v?r64(a3+4):dv.getUint32(a3+4)}
    else if(t3==='trun'&&F){const f=dv.getUint32(a3)&16777215,n=dv.getUint32(a3+4);let p=a3+8;if(f&1)p+=4;if(f&4)p+=4;const st=(f&256?4:0)+(f&512?4:0)+(f&1024?4:0)+(f&2048?4:0);
     if(f&256)for(let i=0;i<n;i++,p+=st){const d=dv.getUint32(p);K.all.push(d);(F.s||(F.s=[])).push(p)}else F.sum+=n*dd}})});
  else if(t==='mfra'||t==='sidx')junk.push(o)});
 const ids=Object.keys(T).filter(k=>T[k].ts&&T[k].fr.length&&T[k].fr.every(f=>f.tf));if(!mv||!mv.ts||!ids.length)return false;let bad=false;
 /* 편집 목록: 앞의 빈 구간(media_time −1)과 첫 구간의 시작 위치 */
 ids.forEach(k=>{const K=T[k];if(!K.el)return;const v=u[K.el],n=dv.getUint32(K.el+4);let p=K.el+8,got=false;for(let i=0;i<n&&!got;i++,p+=v?20:12){const sd=v?r64(p):dv.getUint32(p),m=v?(dv.getInt32(p+8)<0?-1:r64(p+8)):dv.getInt32(p+4);if(m<0)K.lead+=sd/mv.ts;else{K.mt=m;got=true}}});
 /* 가짜로 긴 프레임 → 그 트랙의 보통 길이로. 10초 넘는 프레임이라도 다음 조각의 시작 시각이 그 길이만큼 가 있으면 진짜 멈춤이라 그대로 둠(2^31 이상은 늘 가짜) */
 ids.forEach(k=>{const K=T[k],a=K.all.slice().sort((x,y)=>x-y),mid=a.length?a[a.length>>1]:0,lim=K.ts*10;K.fix=[];
  K.fr.forEach((F,j)=>{const S=F.s||[],raw=F.sum+S.reduce((q,p)=>q+dv.getUint32(p),0),Nx=K.fr[j+1],held=!!Nx&&Math.abs(Nx.b-F.b-raw)<=K.ts;
   S.forEach(p=>{let d=dv.getUint32(p);if(d>lim&&(d>=2147483648||!held)){d=Math.min(mid,lim);K.fix.push([p,d]);bad=true}F.sum+=d})})});
 /* 새 시간표: 트랙끼리의 시작 차이가 1초 안이면 그대로, 조각 사이 간격이 길이 합과 1초 안으로 맞으면 그대로 */
 const st=ids.map(k=>{const K=T[k];return K.lead+(K.fr[0].b-K.mt)/K.ts}),m0=Math.min(...st);if(m0>1||m0<-1)bad=true;let real=0;
 ids.forEach((k,i)=>{const K=T[k];let off=st[i]-m0;if(!(off>=0&&off<=1)){off=0;bad=true}let nb=Math.max(0,Math.round(off*K.ts));K.fr.forEach((F,j)=>{if(j){const P=K.fr[j-1],d=F.b-P.b;if(Math.abs(d-P.sum)<=K.ts)nb+=d;else{nb+=P.sum;bad=true}}F.nb=nb});const L=K.fr[K.fr.length-1];K.real=(L.nb+L.sum)/K.ts;real=Math.max(real,K.real)});
 const big=(h,ts)=>h&&h.d&&h.d/ts>real+2;if(big(mv,mv.ts)||big(mehd,mv.ts)||ids.some(k=>big(T[k].tk,mv.ts)||big(T[k].md,T[k].ts)))bad=true;
 if(!bad)return false;
 /* 머리말(mvhd·tkhd·mdhd) 길이는 0으로 — 조각 파일에서 AVFoundation(iPhone 사진 앱)은 mdhd 길이 + 조각 길이로 세므로 실제 길이를 적으면 두 배가 됨 */
 ids.forEach(k=>{const K=T[k];K.fix.forEach(q=>dv.setUint32(q[0],q[1]));K.fr.forEach(F=>{F.v?w64(F.tf,F.nb):dv.setUint32(F.tf,F.nb)});if(K.tk&&K.tk.d)setD(K.tk,0);if(K.md&&K.md.d)setD(K.md,0)});
 if(mv.d)setD(mv,0);if(mehd&&mehd.d)setD(mehd,Math.round(real*mv.ts));edts.concat(junk).forEach(free);return true}catch(e){return false}}
function mp4Fix(u8){const a=mp4Head(u8),b=mp4Frag(u8);return a+(b?1:0)}
function shLock(on){const pv=$('#bdShPv');if(pv)pv.disabled=on;document.querySelectorAll('#bdShSty button,#bdShLen button,#bdShNick,#bdShMl,#bdShKey').forEach(e=>e.disabled=on);const st=$('#bdShSt');if(st)st.disabled=on||+st.max<=0}
function shStop(){shPvStop();const R=B.shRun;if(R){R.stop=true;try{R.src.stop()}catch(e){}try{R.mr.state!=='inactive'&&R.mr.stop()}catch(e){}try{R.ac.close()}catch(e){}B.shRun=null}if(B.shOut){URL.revokeObjectURL(B.shOut.url);B.shOut=null}}
/* v1.38a 만드는 중 멈추기(Kim 2026-12-18): '영상 만들기' 버튼이 만드는 동안 '■ 만들기 멈추기'로 */
function shCancel(){const had=B.shOut;shStop();if(B.view!=='share')return;const pr=$('#bdShProg');if(pr)pr.hidden=true;const b=$('#bdShGo');if(b){b.disabled=false;b.textContent=t('shGo');b.classList.add('pri')}shLock(false);msg(t('shCanceled'));shPrev()}
async function shMake(){const p=B.shareP,S=B.sh,tok=B.tok,btn=$('#bdShGo'),mime=shMime();if(!mime)return msg(t('shNo'),1);
 shStop();btn.textContent=t('shCancel');btn.classList.remove('pri');shLock(true);$('#bdShOut').innerHTML='';msg(t('loading'));
 /* iOS: 탭한 순간(await 전)에 만들고 깨워야 소리 시계가 돎 */
 const ac=new(window.AudioContext||window.webkitAudioContext)();try{const q=ac.resume&&ac.resume();q&&q.catch&&q.catch(()=>{})}catch(e){}
 const R=B.shRun={mr:null,ac,src:null,stop:false},live=()=>!R.stop&&tok===B.tok&&B.view==='share'&&B.shRun===R;
 const kill=()=>{R.stop=true;try{R.src&&R.src.stop()}catch(e){}try{R.mr&&R.mr.state!=='inactive'&&R.mr.stop()}catch(e){}try{ac.state!=='closed'&&ac.close()}catch(e){}if(B.shRun===R)B.shRun=null};
 const fail=k=>{kill();if(B.view!=='share'||tok!==B.tok)return;const pr=$('#bdShProg');if(pr)pr.hidden=true;const b=$('#bdShGo');if(b){b.disabled=false;b.textContent=t('shGo');b.classList.add('pri')}shLock(false);msg(k,1)};
 try{if(window.KW&&KW.stopLive)KW.stopLive();stopAudio();
  const ab=await(await fetch(await url(p.path))).arrayBuffer();if(!live())return kill();
  const buf=await ac.decodeAudioData(ab);if(!live())return kill();
  if(S.ml!==false){const E=ML[p.id];if(!E||E.st==='busy'){const w=setInterval(()=>{const e2=ML[p.id];if(live()&&e2&&e2.st==='busy')msg(t('shMlWait',{p:e2.pct||0}))},300);try{await mlGet(p)}finally{clearInterval(w)}if(!live())return kill();msg(t('loading'))}}
  {const l=shLogoK(S.sty==='C'?'C':'A');if(!l.no&&!l.im.complete){await Promise.race([l.p,new Promise(r=>setTimeout(r,1500))]);if(!live())return kill()}}
  await Promise.race([shFonts(p),new Promise(r=>setTimeout(r,2500))]);if(!live())return kill();
  const start=Math.min(S.start,Math.max(0,buf.duration-1)),len=Math.max(1,Math.min(shLen(),buf.duration-start));
  const cv=document.createElement('canvas');cv.width=720;cv.height=1280;const cx=cv.getContext('2d');shDraw(cx,p,0,start,true);
  const vs=cv.captureStream(30),dst=ac.createMediaStreamDestination(),src=R.src=ac.createBufferSource();src.buffer=buf;src.connect(dst);
  const mr=R.mr=new MediaRecorder(new MediaStream([...vs.getVideoTracks(),...dst.stream.getAudioTracks()]),{mimeType:mime,videoBitsPerSecond:2500000,audioBitsPerSecond:128000});
  const parts=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};const end=new Promise(r=>mr.onstop=r);
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  mr.start(1000);const t0=ac.currentTime+.08;src.start(t0,start,len);const pr=$('#bdShProg');pr.hidden=false;
  let lastT=-1,lastW=performance.now(),lastS=-1,stall=false;
  await new Promise(res=>{const step=()=>{if(!live())return res();const now=performance.now();
    if(ac.currentTime!==lastT){lastT=ac.currentTime;lastW=now}else if(now-lastW>3000){stall=true;return res()}/* 소리 시계가 3초 멈춤 → 끝없이 녹화하지 않게 */
    const el=Math.max(0,ac.currentTime-t0);shDraw(cx,p,el/len,start+el,true);pr.firstChild.style.width=Math.min(100,el/len*100)+'%';
    const left=Math.max(0,Math.ceil(len-el));if(left!==lastS){lastS=left;msg(t('shMaking',{s:left}))}if(el>=len+.15)return res();setTimeout(step,33)};step()});
  if(stall)return fail(t('shStall'));if(!live())return kill();
  shDraw(cx,p,1,start+len,false);await new Promise(r=>setTimeout(r,120));if(!live())return kill();mr.stop();await end;try{ac.close()}catch(e){}B.shRun=null;
  if(tok!==B.tok||B.view!=='share')return;
  const type=mime.split(';')[0],ext=type.includes('mp4')?'mp4':'webm';let blob=new Blob(parts,{type});
  if(ext==='mp4')try{const u8=new Uint8Array(await blob.arrayBuffer());if(tok!==B.tok||B.view!=='share')return;parts.length=0;if(mp4Fix(u8))blob=new Blob([u8],{type})}catch(e){}/* v1.42: 가짜 프레임 길이는 파일 끝 조각에 있어 전체를 읽음 */
  const name=('kim-voice-lab-'+p.title).replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,60)+'.'+ext,file=new File([blob],name,{type}),u=URL.createObjectURL(blob);B.shOut={file,url:u};
  const canSh=!!(navigator.canShare&&navigator.share&&(()=>{try{return navigator.canShare({files:[file]})}catch(e){return false}})());
  pr.hidden=true;btn.disabled=false;shLock(false);btn.textContent=t('shAgain');btn.classList.remove('pri');msg(t('shDone'),2);
  $('#bdShOut').innerHTML=`<video src="${u}" controls playsinline preload="metadata"></video><div class="bdBtns">${canSh?`<button type="button" class="pri" id="bdShShare">${t('shShare')}</button>`:''}<a class="bdMore" id="bdShSave" href="${u}" download="${esc(name)}" style="text-align:center;text-decoration:none">${t('shSave')}</a></div><p class="bdMsg" id="bdShRes" role="status" aria-live="polite"></p><p class="bdMeta">${t('shTip')}</p><div class="bdLk"><h4>${t('lkH')}</h4><ol><li>${t('lk1')}</li><li>${t('lk2')}</li><li>${t('lk3')}</li></ol><div class="bdLkU"><span>${SITE}</span><button type="button" class="bdMore" id="bdShCopy">${t('lkCopy')}</button></div><p class="bdMsg" id="bdLkSt" role="status" aria-live="polite"></p><p class="bdMeta">${t('lkNote')}</p></div>${ext==='webm'?`<p class="bdMsg err">${t('shWebm')}</p>`:''}`;
  const sb2=$('#bdShShare');if(sb2)sb2.onclick=()=>{stMsg('#bdShRes','');lkCopy(1);navigator.share({files:[file],title:p.title}).catch(e=>{if(e&&e.name!=='AbortError')stMsg('#bdShRes',t(e.name==='NotAllowedError'?'lkAgain':'shFail'),1)})};
  $('#bdShSave').addEventListener('click',()=>lkCopy(1));$('#bdShCopy').onclick=()=>lkCopy(0)}
 catch(e){fail(errT(e))}}

/* ---------- 올리기 ---------- */
function postV(w){fab(false);const m=B.me||{};
 if(!m.nick){B.after='post';B.view='join';return joinV(w)}
 if(!m.can_post){w.innerHTML=`<button type="button" class="bdMore" style="margin:0 0 10px" id="bdBack">${t('back')}</button><div class="bdCard"><h3>${t('proH')}</h3><p>${t('proP')}</p></div>`;$('#bdBack').onclick=()=>go('feed');return}
 const full=(m.active||0)>=5;B.pg=B.pg||GEN[0];
 w.innerHTML=`<button type="button" class="bdMore" style="margin:0 0 10px" id="bdBack">${t('back')}</button><div class="bdCard"><h3>${t('postH')}</h3><p class="bdMeta">${esc(t('nickNow',{n:m.nick}))}${SEP}${esc(t('limit',{n:m.active||0}))}</p>
 ${full?`<p class="bdMsg err">${t('limitFull')}</p>`:`
 <label class="f" id="bdGL">${t('genreL')}</label><div class="gsel" role="group" aria-labelledby="bdGL" id="bdGen">${GEN.map(g=>`<button type="button" data-g="${g}" aria-pressed="${B.pg===g}">${esc(t('g_'+g))}</button>`).join('')}</div>
 <label class="f" for="bdTitle">${t('titleL')}</label><input type="text" id="bdTitle" maxlength="80">
 <label class="f" for="bdMemo">${t('memoL')}</label><textarea id="bdMemo" maxlength="200" placeholder="${esc(t('memoPh'))}"></textarea>
 <label class="f">${t('srcL')}</label><div class="bdRecRow"><button type="button" id="bdRec">${t('recB')}</button><span class="tm" id="bdRecT"></span><input type="file" id="bdFile" accept="audio/*,.m4a,.mp3,.wav" hidden><button type="button" id="bdPick">${t('fileB')}</button></div>
 <p class="bdMeta">${t('recNote')}</p><div id="bdPrev"></div>
 <div class="bdCopy"${B.noMel||!SEP_OK?' hidden':''}><label class="chk"><input type="checkbox" id="bdSep"${sepPref()&&!B.noMel&&SEP_OK?' checked':''}><span>${t('sepChk')}</span></label><p class="bdMeta" id="bdSepH" style="margin:4px 0 0">${t('sepHint',{mb:VSEP.mb})}</p></div>
 <div class="bdCopy">${t('copyP')}<label class="chk"><input type="checkbox" id="bdCopy"><span>${t('copyOk')}</span></label></div>`}
 <p class="bdMsg" id="bdMsgTop" role="status" aria-live="polite"></p>${full?'':`<div class="bdBtns"><button type="button" class="pri" id="bdUp">${t('upGo')}</button><button type="button" id="bdSkip" hidden>${t('sepSkip')}</button></div>`}</div>`;
 $('#bdBack').onclick=()=>{recStop(true);trStop();go('feed')};if(full)return;
 const sc=$('#bdSep'),sh=()=>sepCached().then(c=>{const h=$('#bdSepH');if(h)h.textContent=t(c?'sepHintC':'sepHint',{mb:VSEP.mb})});sh();
 sc.onchange=()=>{try{localStorage.setItem('kw-bd-sep',sc.checked?'1':'0')}catch(e){}};$('#bdSkip').onclick=()=>{B.sepSkip=true;$('#bdSkip').hidden=true};
 $('#bdGen').onclick=e=>{const x=e.target.closest('button');if(!x)return;B.pg=x.dataset.g;$('#bdGen').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===x))};
 $('#bdRec').onclick=()=>{if(B.recP)return;B.rec?recStop():recStart()};/* 마이크 켜는 중(권한 창·getUserMedia 대기) 두 번째 탭은 무시 — 스트림이 둘 생겨 하나가 안 꺼지던 문제(검토 2차) */
 $('#bdPick').onclick=()=>$('#bdFile').click();
 $('#bdFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;recStop(true);
  if(f.size>MAXIN)return setSrc(null),msg(t('bigIn'),1);loadSrc(f,f.name)};
 if(B.src)prev();
 $('#bdCopy').onchange=()=>msg('');$('#bdUp').onclick=upload}
function setSrc(blob,d,name,buf){trStop();if(B.src&&B.src.url)URL.revokeObjectURL(B.src.url);B.src=blob?{blob,d,name,url:buf?'':URL.createObjectURL(blob),buf:buf||null,s:0,e:d>MAXS+.5?MAXS:d,ph:0}:null;B.srcErr=null;prev()}
function prev(){if(B.tro){B.tro.disconnect();B.tro=null}const p=$('#bdPrev');if(!p)return;const S=B.src;if(!S)return p.innerHTML='';
 if(!S.buf)return p.innerHTML=`<audio controls preload="metadata" src="${S.url}"></audio><p class="bdMeta">${S.name?esc(S.name)+SEP:''}${fmtDur(S.d)}</p>`;
 const nb=(w,k,a)=>`<button type="button" data-tr="${k}" aria-label="${esc(t(a,{w:t(w)}))}">${a==='trimBk'?'◀':'▶'}</button>`;
 p.innerHTML=`<div class="bdTr"><h4>${t('trimH')}</h4><p class="bdMeta">${S.name?esc(S.name)+SEP:''}${esc(t('trimAll',{d:fmtDur(S.d)}))}</p>${S.d>MAXS+.5?`<p class="bdMeta bdTrL">${t('trimLong')}</p>`:''}
 <div class="bdTrW" id="bdTrW"><div class="bdTrIn" role="img" aria-label="${esc(t('trimWave'))}"><canvas id="bdTrC"></canvas><div class="bdTrO" id="bdTrOl"></div><div class="bdTrO" id="bdTrOr"></div><div class="bdTrF" id="bdTrF"></div><i class="bdTrPh" id="bdTrPh"></i>
  <div class="bdTrHd s" id="bdTrHs" role="slider" tabindex="0" aria-label="${esc(t('trimS'))}" aria-valuemin="0" aria-valuemax="${S.d.toFixed(1)}">‹</div><div class="bdTrHd e" id="bdTrHe" role="slider" tabindex="0" aria-label="${esc(t('trimE'))}" aria-valuemin="0" aria-valuemax="${S.d.toFixed(1)}">›</div></div></div>
 <div class="bdTrN"><span>${t('trimS')}</span><b id="bdTrS"></b>${nb('trimS','s-','trimBk')}${nb('trimS','s+','trimFw')}<span>${t('trimE')}</span><b id="bdTrE"></b>${nb('trimE','e-','trimBk')}${nb('trimE','e+','trimFw')}
 <span class="ln">${t('trimLen')} <b id="bdTrLen"></b>${PO}${t('trimMax')}${PC}</span></div>
 <div class="bdBtns"><button type="button" class="pri" id="bdTrPlay">${t('trimPlay')}</button><button type="button" id="bdTrAll">${t('trimReset')}</button></div><p class="bdMeta">${t('trimP')}</p></div>`;
 trDraw();trUI();trBind();if(window.ResizeObserver){B.tro=new ResizeObserver(()=>trDraw());B.tro.observe($('#bdTrC'))}}
/* ---------- 다듬기(v1.12b, Kim 2026-12-08 요청 — 아이폰 음성 메모처럼 시작·끝 고르기) ----------
   파일·녹음을 OfflineAudioContext로 풀어(길이에 맞춰 44.1/32/24kHz) 파형을 그리고, 고른 부분만 16비트 모노 WAV로 만들어 올림(10MB 이하가 되게 표본율을 고름).
   처음부터 끝까지 그대로면 원래 파일을 그대로 올림. 미리 듣기는 Web Audio(풀어 둔 소리) — iOS 무음 스위치 때문에 audioSession을 'playback'으로. */
const fmtT=s=>{const x=Math.max(0,Math.round(s*10)),r=x%600;return Math.floor(x/600)+':'+String(Math.floor(r/10)).padStart(2,'0')+'.'+(r%10)};
const rateFor=d=>!(d>0)||d>145?24000:d>105?32000:44100;
function metaDur(f){const u=URL.createObjectURL(f);return new Promise(ok=>{const a=new Audio();let k=0;const end=v=>{if(k++)return;URL.revokeObjectURL(u);ok(v)};a.preload='metadata';a.onloadedmetadata=()=>end(a.duration);a.onerror=()=>end(NaN);setTimeout(()=>end(NaN),8000);a.src=u})}
async function decodeAt(blob,rate){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O)throw new Error('no offline');const ab=await blob.arrayBuffer(),c=new O(1,1,rate);
 return await new Promise((ok,no)=>{const p=c.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)})}
async function loadSrc(blob,name,dRec){const k=B.ltok=(B.ltok||0)+1,tok=B.tok;setSrc(null);msg(t('loading'));
 const live=()=>k===B.ltok&&tok===B.tok&&B.view==='post'&&$('#bdPrev');
 let d0=dRec>0?dRec:await metaDur(blob);if(!live())return;if(!Number.isFinite(d0))d0=NaN;
 if(d0>=MAXL)return msg(t('tooLongIn'),1);
 let buf=null;try{buf=await decodeAt(blob,rateFor(d0))}catch(e){}if(!live())return;
 if(buf&&buf.duration>.2){if(buf.duration>=MAXL)return msg(t('tooLongIn'),1);setSrc(blob,buf.duration,name,buf);return msg('')}
 /* 풀지 못한 형식: 예전처럼 길이만 보고 그대로(다듬기 없음) */
 const d=d0>0?d0:dRec;if(!(d>0))return msg(t('badFile'),1);if(d>MAXS+.5)return msg(t('tooLong',{d:fmtDur(d)}),1);if(blob.size>MAXB)return msg(t('tooBig'),1);setSrc(blob,d,name);msg('')}
function trPeaks(S,n){if(S.pk&&S.pk.length===n)return S.pk;const ch=S.buf.numberOfChannels,D=[];for(let i=0;i<ch;i++)D.push(S.buf.getChannelData(i));const L=D[0].length,pk=new Float32Array(n);let mx=1e-4;
 for(let b=0;b<n;b++){const a=Math.floor(b*L/n),z=Math.floor((b+1)*L/n),st=Math.max(1,Math.floor((z-a)/400));let m=0;for(let i=a;i<z;i+=st)for(let c=0;c<ch;c++){const v=Math.abs(D[c][i]);if(v>m)m=v}pk[b]=m;if(m>mx)mx=m}
 for(let b=0;b<n;b++)pk[b]/=mx;return S.pk=pk}
function trDraw(){const S=B.src,c=$('#bdTrC');if(!S||!S.buf||!c)return;const r=window.devicePixelRatio||1,W=Math.max(60,c.clientWidth),H=c.clientHeight||76;c.width=Math.round(W*r);c.height=Math.round(H*r);
 const x=c.getContext('2d'),cs=getComputedStyle(document.documentElement),bw=3,n=Math.floor(W/bw),pk=trPeaks(S,n);x.scale(r,r);x.clearRect(0,0,W,H);x.fillStyle=cs.getPropertyValue('--ink').trim()||'#3d3354';
 for(let i=0;i<n;i++){const h=Math.max(1.5,pk[i]*(H-12));x.fillRect(i*bw+.5,(H-h)/2,bw-1,h)}}
function trUI(){const S=B.src;if(!S||!S.buf||!$('#bdTrF'))return;const p=v=>(v/S.d*100)+'%',$$=i=>$('#'+i);
 $$('bdTrOl').style.cssText=`left:0;width:${p(S.s)}`;$$('bdTrOr').style.cssText=`left:${p(S.e)};right:0`;$$('bdTrF').style.cssText=`left:${p(S.s)};width:${p(S.e-S.s)}`;
 $$('bdTrHs').style.left=`calc(${p(S.s)} - 20px)`;$$('bdTrHe').style.left=p(S.e);$$('bdTrPh').style.left=p(S.ph);
 $$('bdTrS').textContent=fmtT(S.s);$$('bdTrE').textContent=fmtT(S.e);$$('bdTrLen').textContent=fmtT(S.e-S.s);
 for(const[i,v]of[['bdTrHs',S.s],['bdTrHe',S.e]]){const h=$$(i);h.setAttribute('aria-valuenow',v.toFixed(1));h.setAttribute('aria-valuetext',fmtT(v))}}
function trSet(w,v){const S=B.src;if(!S||!S.buf)return;const d=S.d,m=Math.min(MINL,d);
 if(w==='s'){S.s=Math.max(0,Math.min(v,d-m));if(S.e<S.s+m)S.e=S.s+m;if(S.e-S.s>MAXS)S.e=S.s+MAXS;S.ph=S.s}
 else{S.e=Math.min(d,Math.max(v,m));if(S.s>S.e-m)S.s=S.e-m;if(S.e-S.s>MAXS)S.s=S.e-MAXS;S.ph=Math.max(S.s,S.e-3)}/* 끝을 옮기면 끝나기 3초 전부터 들려 줌 */
 S.s=Math.max(0,S.s);S.e=Math.min(d,S.e);trUI()}
function trBind(){const W=$('#bdTrW'),inn=W.querySelector('.bdTrIn');let drag=null,tap=null;
 const tAt=x=>{const r=inn.getBoundingClientRect();return(x-r.left)/r.width*B.src.d};
 W.onpointerdown=e=>{const S=B.src;if(!S||!S.buf)return;const r=inn.getBoundingClientRect(),xs=r.left+S.s/S.d*r.width-10,xe=r.left+S.e/S.d*r.width+10,ds=Math.abs(e.clientX-xs),de=Math.abs(e.clientX-xe);
  if(Math.min(ds,de)<=28){trStop();const w=ds<de||(ds===de&&e.clientX<xs)?'s':'e';drag={w,off:tAt(e.clientX)-(w==='s'?S.s:S.e),id:e.pointerId};try{W.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();$(w==='s'?'#bdTrHs':'#bdTrHe').focus({preventScroll:true});return}
  tap={x:e.clientX,id:e.pointerId}};/* 파형을 누르면(손을 뗄 때) 그 자리부터 들려 줌 — iOS는 pointerdown을 소리 켜는 동작으로 안 칠 수 있어 pointerup에서 */
 W.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;trSet(drag.w,tAt(e.clientX)-drag.off)};
 W.onpointerup=e=>{if(drag&&e.pointerId===drag.id)drag=null;const S=B.src;if(tap&&e.pointerId===tap.id&&S&&S.buf&&Math.abs(e.clientX-tap.x)<12){const v=Math.max(S.s,Math.min(S.e-.15,tAt(e.clientX)));trStop();S.ph=v;trUI();trPlay()}tap=null};
 W.onpointercancel=e=>{drag=null;tap=null};
 for(const w of['s','e']){const h=$(w==='s'?'#bdTrHs':'#bdTrHe');h.onkeydown=e=>{const S=B.src,v=w==='s'?S.s:S.e,st=e.shiftKey?1:.1,K={ArrowLeft:-st,ArrowDown:-st,ArrowRight:st,ArrowUp:st,PageDown:-5,PageUp:5}[e.key];
  if(K!=null)trSet(w,v+K);else if(e.key==='Home')trSet(w,0);else if(e.key==='End')trSet(w,S.d);else return;e.preventDefault();trStop()}}
 $('#bdPrev').querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const S=B.src,[w,sg]=[b.dataset.tr[0],b.dataset.tr[1]];trStop();trSet(w,(w==='s'?S.s:S.e)+(sg==='+'?.5:-.5))});
 $('#bdTrPlay').onclick=()=>B.tp?trStop():trPlay();$('#bdTrAll').onclick=()=>{const S=B.src;trStop();S.s=0;S.e=S.d>MAXS+.5?MAXS:S.d;S.ph=0;trUI()}}
function trPlay(){const S=B.src;if(!S||!S.buf)return;stopAudio();try{const a=navigator.audioSession;if(a&&a.type!=='playback')a.type='playback'}catch(e){}
 try{const C=window.AudioContext||window.webkitAudioContext,c=B.tac=B.tac||new C();if(c.resume)c.resume();const from=S.ph>=S.s&&S.ph<S.e-.1?S.ph:S.s,n=c.createBufferSource();n.buffer=S.buf;n.connect(c.destination);
  const t0=c.currentTime+.03;n.start(t0,from,S.e-from);const P=B.tp={n,c,t0,from,raf:0};n.onended=()=>{if(B.tp===P)trStop(true)};
  const tick=()=>{if(B.tp!==P)return;S.ph=Math.min(S.e,from+Math.max(0,c.currentTime-t0));trUI();P.raf=requestAnimationFrame(tick)};tick();const b=$('#bdTrPlay');if(b)b.textContent=t('trimStop')}
 catch(e){B.tp=null}}
function trStop(ended){const P=B.tp;if(!P)return;B.tp=null;cancelAnimationFrame(P.raf);try{P.n.onended=null;P.n.stop()}catch(e){}const S=B.src;if(ended&&S)S.ph=S.s;const b=$('#bdTrPlay');if(b)b.textContent=t('trimPlay');trUI()}
function wavOf(buf,s,e){const r=buf.sampleRate,a=Math.max(0,Math.floor(s*r)),z=Math.min(buf.length,Math.ceil(e*r)),n=Math.max(0,z-a),ch=buf.numberOfChannels,D=[];for(let i=0;i<ch;i++)D.push(buf.getChannelData(i));
 const v=new DataView(new ArrayBuffer(44+n*2)),w=(o,x)=>{for(let i=0;i<x.length;i++)v.setUint8(o+i,x.charCodeAt(i))},F=Math.round(.015*r);/* 자른 곳 끝 15ms 페이드(딸깍 소리 방지) */
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,r,true);v.setUint32(28,r*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){let x=0;for(let c=0;c<ch;c++)x+=D[c][a+i];x/=ch;if(a>0&&i<F)x*=i/F;if(z<buf.length&&n-1-i<F)x*=(n-1-i)/F;x=x<-1?-1:x>1?1:x;v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 return new Blob([v],{type:'audio/wav'})}
async function recStart(){if(window.KW&&KW.stopLive)KW.stopLive();stopAudio();B.ltok=(B.ltok||0)+1;setSrc(null);msg('');const tok=B.tok;B.recP=true;
 try{if(window.KW&&KW.soundRec)KW.soundRec();const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});B.recP=false;
  if(tok!==B.tok||B.view!=='post'||!$('#bdRec')){stream.getTracks().forEach(x=>x.stop());return}/* 권한 창이 떠 있는 동안 다른 화면으로 갔으면 녹음하지 않음 */
  const mt=MIMES.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m)),mr=new MediaRecorder(stream,mt?{mimeType:mt}:undefined),ch=[],t0=performance.now();
  let done;const R=B.rec={mr,stream,t0,iv:0,cancel:false,end:new Promise(r=>done=r)};mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  mr.onstop=()=>{stream.getTracks().forEach(x=>x.stop());clearInterval(R.iv);if(B.rec===R)B.rec=null;const b=$('#bdRec');if(b)b.textContent=t('recAgain');if(R.cancel)return done();
   const d=Math.min(MAXS,(performance.now()-t0)/1000),blob=new Blob(ch,{type:(mr.mimeType||mt||'audio/webm').split(';')[0]});if(blob.size>MAXB){B.srcErr='tooBig';msg(t('tooBig'),1);return done()}loadSrc(blob,'',d).finally(done)};
  mr.start(1000);$('#bdRec').textContent=t('recStop');
  R.iv=setInterval(()=>{const s=(performance.now()-t0)/1000,e=$('#bdRecT');if(e)e.textContent=fmtDur(s)+' / 3:00';if(s>=MAXS)recStop()},250)}
 catch(e){B.recP=false;B.rec=null;msg(t('micFail'),1)}}
function recStop(cancel){const R=B.rec;if(!R)return Promise.resolve();R.cancel=!!cancel;try{R.mr.state!=='inactive'?R.mr.stop():R.stream.getTracks().forEach(x=>x.stop())}catch(e){}clearInterval(R.iv);if(cancel)B.rec=null;return cancel?Promise.resolve():R.end}
function ext(b){const ty=(b.type||'').toLowerCase(),n=(b.name||'').toLowerCase();if(/mpeg|mp3/.test(ty)||n.endsWith('.mp3'))return['mp3','audio/mpeg'];if(/wav/.test(ty)||n.endsWith('.wav'))return['wav','audio/wav'];
 if(/webm/.test(ty))return['webm','audio/webm'];if(/ogg/.test(ty))return['ogg','audio/ogg'];return['m4a',/^audio\//.test(ty)?ty:'audio/mp4']}
async function upload(){if(B.busy)return;const title=$('#bdTitle').value.trim(),memo=$('#bdMemo').value.trim();
 if(!title)return msg(t('titleNeed'),1);if(B.rec)await recStop();if(!B.src)return msg(t(B.srcErr||'srcNeed'),1);const S=B.src,dur=S.buf?S.e-S.s:S.d;if(dur>MAXS+.5)return msg(t('tooLong',{d:fmtDur(dur)}),1);if(!$('#bdCopy').checked)return msg(t('copyNeed'),1);
 B.busy=true;const up=$('#bdUp');up.disabled=true;trStop();let blob=S.blob;
 /* 처음부터 끝까지 그대로고 10MB 이하면 원래 파일. 잘랐거나 원래 파일이 10MB 넘으면(버킷 한도) 고른 부분을 WAV로. 3분에 맞춰 멈춘 녹음(180.1초 등)도 처음부터 끝까지로 봄(setSrc의 e) */
 if(S.buf&&(S.s>.05||S.e<S.d-.05||S.blob.size>MAXB)){msg(t('trimMaking'));await new Promise(r=>setTimeout(r,30));blob=wavOf(S.buf,S.s,S.e)}
 if(blob.size>MAXB){B.busy=false;up.disabled=false;return msg(t('tooBig'),1)}
 /* v1.12d 멜로디: 켜 두면 목소리만 분리 → 이 기기에서 음높이를 읽어 글과 함께 저장(듣는 사람은 받기만). 못 하면 멜로디 없이 올림(예전처럼 듣는 기기에서 읽음) */
 let mel=null,sepFail=false;if(S.buf&&!B.noMel){const tok=B.tok,useSep=SEP_OK&&!!($('#bdSep')&&$('#bdSep').checked),sk=$('#bdSkip');B.sepSkip=false;if(sk)sk.hidden=!useSep;
  try{const r=await mlMake(S.blob,S.s,S.e,useSep,sepMsg,()=>tok===B.tok&&B.view==='post'&&!B.sepSkip,()=>B.sepSkip&&tok===B.tok&&B.view==='post');if(r){mel=r.mel;sepFail=r.sepFail}}catch(e){console.warn('melody',e)}B.sepSkip=false;
  if(sk&&sk.isConnected)sk.hidden=true;if(tok!==B.tok||B.view!=='post'){B.busy=false;return}}
 msg(t('uploading'));const uid=ACC().user().id,[x,ct]=ext(blob),path=`${uid}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${x}`;
 try{const{error:e1}=await sb().storage.from('board').upload(path,blob,{contentType:ct});if(e1)throw e1;
  const{data:pid,error}=await sb().rpc('board_post',{p_path:path,p_genre:B.pg,p_title:title,p_memo:memo||null,p_duration:Math.min(MAXS,Math.round(dur*10)/10)});
  if(error){await sb().storage.from('board').remove([path]).catch(()=>{});throw error}
  if(mel&&pid&&!B.noMel){try{const{error:e3}=await sb().rpc('board_set_melody',{p_post:pid,p_melody:mel});if(e3)console.warn('melody save',e3)}catch(e){}}
  setSrc(null);if(B.tac){try{B.tac.close()}catch(e){}B.tac=null}await loadMe();B.filter='all';B.busy=false;msg(t(sepFail?'postedNoSep':'posted'),sepFail?1:2);B.view='feed';render();window.scrollTo(0,0)}
 catch(e){B.busy=false;up.disabled=false;msg(errT(e),1)}}

/* ---------- 선생님 관리 ---------- */
async function loadMod(){try{const[{data,error},u]=await Promise.all([sb().rpc('board_mod_list'),sb().rpc('board_user_reports').then(r=>r.data||[],()=>[])]);if(error)throw error;B.mod=data||[];B.ur=u}catch(e){B.mod=[];B.ur=[]}}
async function modV(){fab(false);const l=$('#bdList');await loadMod();const ur=B.ur||[];if(B.filter!=='mod'||!$('#bdList'))return;const ex=B.mod.filter(x=>x.expired);
 l.innerHTML=`<div class="bdCard"><h3>${t('modH')}</h3>${ex.length?`<div class="bdBtns"><button type="button" id="bdPurge">${t('purge',{n:ex.length})}</button></div>`:''}</div>`+(ur.length?`<div class="bdCard" id="bdUr"><h3>${t('urH')}</h3>${ur.map(u=>`<p class="bdMeta">${esc(u.nick||'?')} (${esc(u.name||'')}) · ${esc(t('urN',{n:u.n}))} · ${esc(dateS(u.at))}</p>`).join('')}</div>`:'')+
 (B.mod.length?B.mod.map(m=>`<div class="bdCard" data-mid="${esc(m.id)}"><div class="bdWho"><div><b>${esc(m.title)}</b><small>${esc(m.nick||'?')} (${esc(m.name||'')}) · ${esc(t('g_'+m.genre))} · ${esc(dateS(m.created_at))}</small></div></div>
  ${m.hidden?`<span class="bdPill">${m.hidden_reason==='reports'?t('hiddenR'):t('hiddenT')}</span>`:''}${m.expired?`<span class="bdPill">${t('expired')}</span>`:''}${m.reports.length?`<p class="bdMeta">${esc(t('reportsN',{n:m.reports.length}))}: ${m.reports.map(r=>esc(t('rp_'+r.reason))).join(', ')}</p>`:''}
  <audio controls preload="none" data-p="${esc(m.path)}"></audio><div class="bdBtns">${m.expired?'':`<button type="button" data-m="hide">${m.hidden?t('unhide'):t('hide')}</button>`}<button type="button" data-m="del">${t('del')}</button></div></div>`).join(''):`<div class="bdCard"><p>${t('modNone')}</p></div>`);
 l.querySelectorAll('audio[data-p]').forEach(a=>a.addEventListener('play',async()=>{if(!a.src){try{a.src=await url(a.dataset.p);a.play()}catch(e){msg(errT(e),1)}}},{once:true}));
 const pg=$('#bdPurge');if(pg)pg.onclick=async()=>{pg.disabled=true;let n=0;for(const m of ex){try{await delPost(m.id);n++}catch(e){}}msg(t('purged',{n}),2);modV()};
 l.onclick=async e=>{const b=e.target.closest('[data-m]');if(!b)return;const id=b.closest('[data-mid]').dataset.mid,m=B.mod.find(x=>x.id===id);
  try{if(b.dataset.m==='hide'){const{error}=await sb().rpc('board_hide',{p_post:id,p_hide:!m.hidden});if(error)throw error}else{if(!confirm(t('delAsk')))return;await delPost(id)}modV()}catch(x){msg(errT(x),1)}}}

/* 로그인·동의가 바뀌면 다시 그림 */
document.addEventListener('kw:auth',()=>{if(document.body.dataset.cat==='board'){leave();B.me=null;B.mod=null;B.blk=null;enter()}});
window.KW_BOARD={enter,leave,_s:B,BL,_ml:ML,_mlt:{mp4Fix,keySet,mlDraw,mlKey,spell,sN,mlCols,sepVox,mlRun,decodeAt}};
})();

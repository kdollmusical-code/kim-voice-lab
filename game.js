/* 金仁馨工作坊 — 게임 탭(v1.52, Kim 2026-12-28 '녹음 파트를 없애고 우리가 만든 캐릭터가 게임과 퀴즈를 내는 식으로 시창청음·리듬 훈련·음정연습' → 1안 '누구 말이 맞을까' + 金豆芽獎(황금콩나물상) + '화음연습도')
   두 공룡 공공이(恐恐, 느리고 수줍음)·룡룡이(龍龍, 빠르고 자신만만)가 서로 다른 답을 말하고, 맞은 공룡을 누름. 한 판 다섯 문제 = 종류별 문제 넷 + 직접 부르기나 두드리기 하나.
   #game 첫 화면 · #game-play 한 판 · #game-prize 받은 상. 기록은 localStorage 'kw-gm'(로그인하면 기기끼리 이어짐 — 합치기는 index.html gmJoin).
   문구는 GL(ko·zh·en·ja) — i18n 빌드 대상 아님, 넷을 함께 고칠 것. 농담은 직역하지 말고 그 나라 말장난으로(ja 상 이름은 '…で賞').
   그림은 game/*.webp(릴스 공룡, _k 눈 감음·_t 말하기·_v 꼬리). 소리는 앱의 피아노(CC BY)·드럼(CC0) 그대로. 문제 값·단계·상 조건은 Claude 제안 */
(()=>{'use strict';
const K=window.KW_STY,X=(window.KW_LEARN||{}).x;if(!K||!X||!K.gmSave)return;
const SRC=(document.currentScript||{}).src||location.href,PIC=n=>new URL('game/'+n+'.webp?v=1',SRC).href;/* 그림을 바꾸면 v를 올릴 것 */
const LG=(document.documentElement.lang||'ko').slice(0,2).toLowerCase();
/*GL{*/const GL={
ko:{
t:'게임',go:'누구 말이 맞을까',lv:'{n}단계',c_p:'음정',c_r:'리듬',c_s:'시창청음',c_h:'화음',b:'공공이',g:'룡룡이',
cntA:'콩나물 {n}개, 받은 상 보기',tap:'맞은 공룡을 눌러요',lis:'잘 들어 보세요',again:'다시 듣기',play:'듣기',hint:'힌트',next:'다음 문제',res:'결과 보기',x:'게임 그만하기',dot:'다섯 문제 중 {n}번째',half:'{n}번 듣기',
home:[['어……\u00a01번……?','2번이야, 2번!'],['저희 중에…… 한 명은 틀려요.','그게 나는 아니야!'],['귀는 없지만…… 들려요.','나도 없는데 잘 들려!'],['틀려도…… 안 물어요.','난 이빨이 하나라 못 물어!'],['오늘은…… 맞힐 것 같아요.','어제도 그랬잖아!']],
q_hi:'어느 쪽이 더 높아?',q_dir:'마지막 음, 위야 아래야?',q_same:'두 음이 똑같아?',q_wide:'어느 쪽이 더 멀리 뛰었어?',
q_match:'악보대로 친 공룡은?',q_tempo:'끝까지 같은 빠르기였어?',q_meter:'몇 박마다 세게 쳤어?',
q_note:'들은 대로 적은 공룡은?',q_name:'이 콩나물 이름은?',
q_fit:'두 음이 잘 어울려?',q_fit3:'세 음이 잘 어울려?',q_cnt:'모두 몇 음이 났어?',q_mood:'밝은 화음, 어두운 화음?',q_move:'두 화음이 똑같아?',
q_singN:'룡룡이 음을 따라 불러요',q_singS:'악보를 보고 직접 불러요',q_singH:'룡룡이 음에 화음을 얹어요',q_tap:'이번엔 직접 쳐요',
nb:['{x}번……?','어…… {x}번……?','{x}번 같은데요……'],ng:['{x}번!','{x}번이야, {x}번!','무조건 {x}번!'],
sb:['똑같은데요……','같은…… 소리예요.'],sg:['똑같아!','같은 소리잖아!'],db:['다른 것 같아요……','조금…… 달라요.'],dg:['달라!','완전 다른데?'],
ub:['올라갔……어요?','위로…… 갔어요.'],ug:['올라갔어!','위로 슝!'],wb:['내려갔……어요?','아래로…… 갔어요.'],wg:['내려갔어!','아래로 뚝!'],
fb:['빨라졌……어요?','숨이 차요……'],fg:['빨라졌어!','뒤로 갈수록 급해!'],eb:['그대로인데요……','똑같이…… 걸었어요.'],eg:['그대로야!','하나도 안 변했어!'],lb:['느려졌어요…… 저처럼.'],lg:['느려졌어! 공공이처럼!'],
bt:['','','두 박','세 박','네 박','다섯 박','여섯 박','일곱 박'],xb:['{x}……?','{x}…… 같아요.'],xg:['{x}!','딱 봐도 {x}!'],mb2:['{x}……?','{x}…… 같아요.'],mg:['{x}!','세어 봤어, {x}!'],
tb:['잘…… 어울려요.','사이가…… 좋아요.'],tg:['딱 어울려!','우리 잘 맞는데?'],cb:['좀…… 싸우는데요.','귀가…… 간지러워요.'],cg:['완전 삐걱대!','이건 싸우는 소리야!'],
k1b:['혼자…… 같아요.'],k1g:['하나! 혼자 낸 소리야!'],k2b:['둘……이요?'],k2g:['둘! 둘이서 냈어!'],k3b:['셋…… 같아요.'],k3g:['셋! 셋이나 돼!'],k4b:['넷……이나요?'],k4g:['넷! 꽉 찼어!'],
ob:['해가…… 떴어요.','밝은 쪽…… 같아요.'],og:['밝아!','소풍 가는 소리야!'],vb:['비가…… 와요.','어두워요…… 무서워요.'],vg:['어두워!','우산 챙겨!'],
mb:['팔이 짧아서…… 배로 쳤어요.','천천히…… 쳤어요.'],mgq:['완벽하지?','배로 쳐도 천재야!'],rb:['이렇게…… 들었어요.','적긴…… 적었어요.'],rg:['딱 이거야!','들리는 대로 적었어!'],
iv:['','반음','온음','단3도','장3도','완전4도','증4도','완전5도','단6도','장6도','단7도','장7도','한 옥타브'],ivH:'반음의 절반만큼',ivT:'반음의 3분의 1만큼',nth:['','첫째','둘째','셋째','넷째','다섯째','여섯째'],
y_hi:'{x}번이 {iv} 높았어요.',y_dir1:'{iv} 올라갔어요.',y_dir0:'{iv} 내려갔어요.',y_same:'둘 다 {x}, 똑같은 음이었어요.',y_diff:'{iv} 달랐어요.',y_wide:'1번은 {a}, 2번은 {b} 뛰었어요.',
y_match:'{x} 박이 달랐어요.',y_fast:'끝에서 {x}% 빨라졌어요.',y_slow:'끝에서 {x}% 느려졌어요.',y_even:'처음부터 끝까지 그대로였어요.',y_meter:'센 박이 {x}마다 왔어요.',
y_note:'{x} 음이 달랐어요.',y_name:'{x}예요. 소리도 들어 봐요.',y_fit:'{iv}~예요. 잘 어울리는 사이죠.',y_clash:'{iv}~예요. 서로 부딪치는 사이죠.',y_fit3:'세 음이 서로 잘 섞여요.',y_clash3:'반음끼리 붙어 있어서 부딪쳐요.',
y_cnt:['','한 음뿐이었어요.','두 음이 같이 났어요.','세 음이 같이 났어요.','네 음이 같이 났어요.'],y_maj:'장3화음이에요. 밝게 들리죠.',y_min:'단3화음이에요. 조금 어둡게 들리죠.',y_mv0:'똑같은 화음이었어요.',y_mv:'한 음이 {iv}만큼 움직였어요.',
ok:['맞아요!','정답!'],no:'이번엔 {w}가 맞았어요',tail:'콩나물은 꼬리가 가져갔어요',
rB:['진짜요? 저…… 맞았어요?','저를 믿다니…… 용감하시네요.','오늘 일기에…… 쓸 거예요.'],rG:['거봐!','역시 나를 고를 줄 알았어!','나 천재인가 봐!'],
oB:['역시……','저도…… 제가 이상했어요.','6600만 년째…… 어려워요.'],oG:['방금 건 연습이었어!','내가 양보한 거야!','소리가 잘못했네!'],
zB:['물음표…… 붙였잖아요.','저를 믿으시면…… 어떡해요.','같이 틀리면…… 친구예요.'],zG:['어? 왜 나를 믿었어?','크게 말하면 맞는 줄 알았지!','우리 둘 다 연습한 거야!'],
nB:['저…… 저였는데요.','저도…… 저를 안 믿었어요.','손…… 들고 있었는데.'],nG:['나 여기 있는데!','더 크게 말할걸!','내 말 좀 믿어 줘!'],
hU:'꼬리가…… 신났어요.',hD:'꼬리가…… 축 처졌어요.',hG:'꼬리는 거짓말을 못 해!',
mic:'마이크 켜고 부르기',micW:'마이크를 켜는 중',ref:'들어 보기',ref1:'첫 음 듣기',can:'지금은 못 불러요',canS:'그럼 두드리기로 바꿀게요',quit:'여기까지',climb:'내 목소리 높이만큼 공공이가 올라가요',now:'지금 불러요',micNo:'마이크를 켜지 못했어요',
s0:['저…… 높은 데 무서워요.','천천히…… 올려 주세요.'],sL:['조금만 더 높게!','더, 더 높게!'],sH:['조금만 낮게!','너무 올라갔어!'],sS:['올라왔어요……','여기…… 높네요.','밑에…… 안 볼래요.'],sE:['다…… 보여요. 안 볼래요.','저…… 이제 내려가도 돼요?'],sEg:['다 올라갔다!','소리 좋은데?'],sQ:['여기까지도…… 높았어요.'],
y_sing:'악보대로 끝까지 불렀어요.',y_singN:'룡룡이와 같은 음이에요.',y_singH:'{iv} 위에 화음을 얹었어요.',y_quit:'여기까지도 잘했어요. 다음에 또 불러요.',
tap2:'네 번 센 다음, 악보대로 쳐요',tapT:'음이 시작될 때마다 한 번씩 치면 돼요.',pad:'여기를 두드려요',tgo:'시작',tapR:'{n}번 중 {k}번 맞았어요.',tOg:['팔이 길어서 좋겠다!','배보다 손이 낫네!'],tOb:['손이…… 안 보였어요.'],tNg:['박자가 도망갔어!'],tNb:['저랑 비슷해요…… 반가워요.'],
e:[['하나도 안 맞았어요','저희가…… 헷갈리게 말했죠.','나한테 속은 거야, 미안!'],['한 문제 맞혔어요','하나로는…… 국을 못 끓여요.','한 판 더 하면 두 개야!'],['두 문제 맞혔어요','저는 보통…… 하나예요.','나머지는 우리 탓이야!'],['세 문제 맞혔어요','반 넘게…… 맞았어요.','우리보다 낫네!'],['네 문제 맞혔어요','하나는…… 저를 주셨네요.','하나 남긴 건 예의야?'],['다 맞혔어요','저희 대신…… 공룡 하실래요?','우리 자리 위험한데?']],
eN:'콩나물 +{n}',more:'한 판 더',cere:'시상식 보러 가기',bye:'그만하기',
cT:'제{n}회 황금콩나물상 시상식',cS:'황금콩나물상 특별상',cA:'황금콩나물상',open:'봉투 열기',
cL:[[['b','후보는…… 세 분입니다.'],['g','당신! 당신! 그리고 당신!']],[['b','봉투가…… 안 열려요.'],['g','내가 이로 뜯을게! 하나뿐이지만!']],[['g','빨리 열어, 빨리!'],['b','떨려요…… 제가 받는 것도 아닌데.']],[['b','팔이 짧아서…… 봉투가 안 보여요.'],['g','내가 읽어 줄까? 나도 짧지만!']],[['g','박수 준비!'],['b','안 닿아요…… 마음으로 칠게요.']]],
spL:'수상 소감',spN:'다른 소감',shr:'스토리에 올리기',sav:'그림 저장',cls:'닫기',mk:'상장을 그리는 중',mkNo:'상장을 그리지 못했어요. 한 번 더 눌러 주세요.',
aT:'받은 상',aN:'콩나물 {n}개 더 모으면 시상식',aY:'아직',aH:'받는 법: ',aB:'게임으로',
aw:{
new:['최우수 새싹상','처음으로 콩나물 열 개를 모았어요.','콩나물을 열 개 모으면 받아요.',['엄마, 나 상 탔어. 콩나물로.','이 영광을 콩나물에게 돌립니다.']],
ear:['최우수 귀상','음정 문제를 {n}개 맞혔어요. 귀가 없는 공룡 둘이 드려요.','음정 문제를 많이 맞히면 받아요.',['고생한 오른쪽 귀에게 고맙습니다.','귀가 두 개라 다행입니다.']],
beat:['안 흔들리는 박자상','리듬 문제를 {n}개 맞혔어요.','리듬 문제를 많이 맞히면 받아요.',['제 발이 먼저 알고 있었습니다.','메트로놈과는 아직 친구입니다.']],
read:['콩나물 읽는 상','시창청음 문제를 {n}개 맞혔어요.','시창청음 문제를 많이 맞히면 받아요.',['국 끓이려던 걸 읽었습니다.','이제 콩나물을 보면 노래가 나옵니다.']],
harm:['사이좋은 상','화음 문제를 {n}개 맞혔어요. 싸우는 소리를 잘 알아들어요.','화음 문제를 많이 맞히면 받아요.',['혼자서는 못 탈 상이었습니다.','옆에서 같이 소리 내 준 분께 감사드립니다.']],
sing:['용기 내서 부른 상','마이크를 켜고 끝까지 불렀어요.','마이크를 켜고 끝까지 부르면 받아요.',['떨린 건 비브라토였다고 하겠습니다.','옆집에도 이 기쁨을 전합니다. 이미 들으셨겠지만.']],
nohint:['꼬리 안 본 상','힌트 없이 한 판을 다 맞혔어요.','힌트 없이 한 판을 다 맞히면 받아요.',['꼬리는 쳐다보지도 않았습니다.','보고 싶었지만 참았습니다.']],
trust:['공공이를 믿어 준 상','공공이가 맞았을 때 {n}번 골라 줬어요.','공공이가 맞았을 때 열 번 골라 주면 받아요.',['물음표까지 믿었습니다.','공공아, 너도 할 수 있어.']],
zero:['다 틀리기도 어려운 상','두 공룡에게 끝까지 속아 준 분께 드려요.','한 판을 다 틀리면 받아요. 일부러는 안 돼요.',['아무나 할 수 있는 일이 아닙니다.','이제 올라갈 일만 남았습니다.']],
fast:['성질 급한 상','3초 안에 고른 정답이 열 개예요.','3초 안에 열 문제를 맞히면 받아요.',['소감도 짧게 하겠습니다. 끝.','빨리빨리가 통했습니다.']],
again:['한 번 더 상','다시 듣기를 스무 번 눌렀어요.','다시 듣기를 스무 번 누르면 받아요.',['한 번 더 말씀드리면, 감사합니다.','다시 듣기 버튼에게 이 상을 바칩니다.']],
days:['또 왔네 상','사흘이나 놀러 왔어요.','사흘 놀러 오면 받아요.',['내일도 올 예정입니다.','공룡들이 저를 기다리는 것 같아서요.']],
grand:['대상','콩나물을 {n}개나 모았어요.','',['트로피를 둘 데가 없습니다.','오늘 저녁은 콩나물밥입니다.']]}},
zh:{
t:'遊戲',go:'誰說得對？',lv:'第 {n} 級',c_p:'音準',c_r:'節奏',c_s:'視唱聽音',c_h:'和聲',b:'恐恐',g:'龍龍',
cntA:'豆芽 {n} 根，看看得過的獎',tap:'點一下說對的恐龍',lis:'仔細聽喔',again:'再聽一次',play:'聽',hint:'提示',next:'下一題',res:'看結果',x:'結束遊戲',dot:'五題中的第 {n} 題',half:'聽第 {n} 個',
home:[['呃……\u00a01\u00a0號……？','2\u00a0號啦，2\u00a0號！'],['我們兩個……有一個是錯的。','反正不是我！'],['我們沒有耳朵……但是聽得到。','我也沒有，聽得超清楚！'],['答錯了……我們也不會咬人。','我只有一顆牙，想咬也沒辦法！'],['今天……我應該會答對。','你昨天也是這樣講！']],
q_hi:'哪一個音比較高？',q_dir:'最後一個音往上還是往下？',q_same:'這兩個音一樣嗎？',q_wide:'哪一邊跳得比較遠？',
q_match:'誰照著譜打？',q_tempo:'從頭到尾速度都一樣嗎？',q_meter:'每幾拍有一個重拍？',
q_note:'誰寫的跟聽到的一樣？',q_name:'這根豆芽叫什麼？',
q_fit:'這兩個音合不合？',q_fit3:'這三個音合不合？',q_cnt:'一共有幾個音？',q_mood:'這個和弦是亮的還是暗的？',q_move:'這兩個和弦一樣嗎？',
q_singN:'跟著龍龍的音唱',q_singS:'看著譜直接唱',q_singH:'在龍龍的音上面加和聲',q_tap:'這次換你打',
nb:['{x} 號……？','呃……{x} 號……？','好像是……{x} 號。'],ng:['{x} 號！','{x} 號啦，{x} 號！','一定是 {x} 號！'],
sb:['一樣……吧。','聽起來……一樣。'],sg:['一樣！','明明就一樣！'],db:['好像……不一樣。','有一點點……不一樣。'],dg:['不一樣！','差超多的好嗎！'],
ub:['往上……了嗎？','好像……上去了。'],ug:['往上！','咻，上去了！'],wb:['往下……了嗎？','好像……下來了。'],wg:['往下！','咚，掉下來了！'],
fb:['變快……了嗎？','我有點……喘。'],fg:['變快了！','越後面越急！'],eb:['沒有變……吧。','每一步……都一樣快。'],eg:['都一樣快！','完全沒變！'],lb:['變慢了……跟我一樣。'],lg:['變慢了！跟恐恐一樣！'],
bt:['','','兩拍','三拍','四拍','五拍','六拍','七拍'],xb:['{x}……？','好像是……{x}。'],xg:['{x}！','一看就知道是 {x}！'],mb2:['{x}……？','好像是……{x}。'],mg:['{x}！','我數過了，{x}！'],
tb:['很……合。','它們感情……很好。'],tg:['超合的！','跟我們一樣合！'],cb:['它們……在吵架。','耳朵……癢癢的。'],cg:['完全不合！','這是吵架的聲音！'],
k1b:['只有……一個。'],k1g:['一個！自己孤單一個！'],k2b:['兩個……？'],k2g:['兩個！兩個一起！'],k3b:['三個……吧。'],k3g:['三個！有三個耶！'],k4b:['有到……四個嗎？'],k4g:['四個！擠得滿滿的！'],
ob:['太陽……出來了。','好像是……亮的。'],og:['亮的！','這是去郊遊的聲音！'],vb:['好像……在下雨。','暗暗的……我怕。'],vg:['暗的！','記得帶傘！'],
mb:['手太短……我用肚子打的。','我有……慢慢打。'],mgq:['很完美吧？','用肚子打也是天才！'],rb:['我聽到的……是這樣。','寫是……有寫啦。'],rg:['就是這個！','我聽到什麼就寫什麼！'],
iv:['','半音','全音','小三度','大三度','完全四度','增四度','完全五度','小六度','大六度','小七度','大七度','一個八度'],ivH:'半音的一半',ivT:'半音的三分之一',nth:['','第一','第二','第三','第四','第五','第六'],
y_hi:'{x} 號高了{iv}。',y_dir1:'往上了{iv}。',y_dir0:'往下了{iv}。',y_same:'兩個都是 {x}，一模一樣。',y_diff:'差了{iv}。',y_wide:'1 號跳了{a}，2 號跳了{b}。',
y_match:'{x}拍不一樣。',y_fast:'最後快了 {x}%。',y_slow:'最後慢了 {x}%。',y_even:'從頭到尾都一樣快。',y_meter:'每{x}就有一個重拍。',
y_note:'{x}個音不一樣。',y_name:'是 {x}。聽聽看它的聲音。',y_fit:'這是{iv}，兩個音很合得來。',y_clash:'這是{iv}，兩個音會互相打架。',y_fit3:'三個音融合得很好。',y_clash3:'有兩個音只差半音，所以會打架。',
y_cnt:['','只有一個音。','兩個音一起響。','三個音一起響。','四個音一起響。'],y_maj:'這是大三和弦，聽起來比較亮。',y_min:'這是小三和弦，聽起來比較暗。',y_mv0:'兩個和弦一模一樣。',y_mv:'有一個音移動了{iv}。',
ok:['答對了！','正確！'],no:'這次是{w}說對了',tail:'豆芽被尾巴拿走了',
rB:['真的嗎？我……說對了？','你居然相信我……好勇敢。','今天的日記……有東西可以寫了。'],rG:['你看吧！','就知道你會選我！','我根本是天才！'],
oB:['果然……','我也覺得……我怪怪的。','活了六千六百萬年……還是好難。'],oG:['剛剛那是在練習！','我是讓他的啦！','是聲音自己不對！'],
zB:['我有加……問號耶。','你怎麼會……相信我。','一起答錯……就是朋友了。'],zG:['咦？你幹嘛相信我？','我以為大聲就會對！','我們兩個都是在練習啦！'],
nB:['是……是我耶。','沒關係。我也……沒相信我自己。','我有……舉手。'],nG:['我在這裡耶！','早知道再大聲一點！','相信我一次嘛！'],
hU:'尾巴……好開心。',hD:'尾巴……垂下來了。',hG:'尾巴是不會說謊的！',
mic:'打開麥克風唱',micW:'正在打開麥克風',ref:'先聽聽看',ref1:'聽第一個音',can:'現在不方便唱',canS:'那改用打的',quit:'先到這裡',climb:'你的聲音多高，恐恐就升多高',now:'換你唱',micNo:'麥克風沒有打開',
s0:['我……怕高。','請慢慢……升。'],sL:['再高一點點！','再高，再高！'],sH:['低一點點！','太高了啦！'],sS:['上來了……','這裡……好高。','下面……我不看。'],sE:['全部都……看得到。我不看。','我……可以下去了嗎？'],sEg:['到頂了！','聲音不錯嘛！'],sQ:['到這裡……就已經很高了。'],
y_sing:'你照著譜唱到最後了。',y_singN:'跟龍龍是同一個音。',y_singH:'你在上面加了{iv}的和聲。',y_quit:'唱到這裡也很棒，下次再唱。',
tap2:'數完四下，照著譜打',tapT:'每個音開始的時候打一下就好。',pad:'打這裡',tgo:'開始',tapR:'{n} 下對了 {k} 下。',tOg:['手長真好！','手比肚子好用耶！'],tOb:['你的手……快到看不見。'],tNg:['拍子跑掉了！'],tNb:['跟我差不多……好親切。'],
e:[['一題都沒對','是我們……講得太像真的。','被我騙到了，抱歉啦！'],['答對一題','一根豆芽……煮不了湯。','再玩一次就有兩根！'],['答對兩題','我平常……只對一題。','剩下的都怪我們！'],['答對三題','已經……超過一半了。','比我們強耶！'],['答對四題','有一題……是讓給我的吧。','留一題是禮貌嗎？'],['全部答對','要不要……來當恐龍？','我們的位子不保了！']],
eN:'豆芽 +{n}',more:'再玩一次',cere:'去頒獎典禮',bye:'先這樣',
cT:'第 {n} 屆金豆芽獎頒獎典禮',cS:'金豆芽獎 特別獎',cA:'金豆芽獎',open:'拆信封',
cL:[[['b','入圍的有……三位。'],['g','你！你！還有你！']],[['b','信封……打不開。'],['g','我用牙齒撕！雖然只有一顆！']],[['g','快拆，快拆！'],['b','好緊張……得獎的又不是我。']],[['b','手太短……拿不到眼前。'],['g','我來唸！雖然我的也很短！']],[['g','掌聲預備！'],['b','手碰不到手……我在心裡拍。']]],
spL:'得獎感言',spN:'換一句',shr:'分享到限時動態',sav:'儲存圖片',cls:'關閉',mk:'正在畫獎狀',mkNo:'獎狀沒有畫好，請再按一次。',
aT:'得過的獎',aN:'再 {n} 根豆芽就有頒獎典禮',aY:'還沒',aH:'怎麼拿：',aB:'回到遊戲',
aw:{
new:['最佳新芽獎','第一次集滿十根豆芽。','集滿十根豆芽就能拿到。',['媽，我得獎了。用豆芽得的。','這份榮耀要歸給豆芽。']],
ear:['最佳耳朵獎','答對 {n} 題音準。由兩隻沒有耳朵的恐龍頒發。','多答對音準題就能拿到。',['右耳，辛苦你了。','還好我有兩隻耳朵。']],
beat:['最佳不趕拍獎','答對 {n} 題節奏。','多答對節奏題就能拿到。',['我的腳比我先知道。','我跟節拍器還在培養感情。']],
read:['看得懂豆芽菜獎','答對 {n} 題視唱聽音。','多答對視唱聽音就能拿到。',['本來要拿去煮湯，結果看懂了。','現在看到豆芽就想唱歌。']],
harm:['最佳不吵架獎','答對 {n} 題和聲。誰在吵架，一聽就知道。','多答對和聲題就能拿到。',['這個獎一個人拿不到。','謝謝在旁邊一起出聲的人。']],
sing:['最佳勇氣獎','打開麥克風，唱到最後。','打開麥克風唱到最後就能拿到。',['那不是發抖，是抖音。','也跟鄰居分享這份喜悅。雖然他們已經聽到了。']],
nohint:['沒偷看獎','沒看提示，整局全對。','不看提示，整局全對就能拿到。',['尾巴我一眼都沒看。','我很想看，但是我忍住了。']],
trust:['相信恐恐獎','恐恐說對的時候，你選了他 {n} 次。','恐恐說對時選他十次就能拿到。',['我連他的問號都相信。','恐恐，你也做得到。']],
zero:['全錯也很難獎','頒給從頭到尾都被兩隻恐龍騙到的你。','一局全部答錯就能拿到。不可以故意。',['這不是每個人都做得到的。','接下來只會往上了。']],
fast:['最佳急性子獎','三秒內答對了十題。','三秒內答對十題就能拿到。',['感言也很短。說完了。','急性子也是有用的。']],
again:['再聽一次獎','按了二十次「再聽一次」。','按二十次「再聽一次」就能拿到。',['我再說一次，謝謝大家。','這個獎要獻給「再聽一次」按鈕。']],
days:['又是你獎','你已經來玩三天了。','來玩三天就能拿到。',['我明天也會來。','因為恐龍好像在等我。']],
grand:['年度大獎','已經集滿 {n} 根豆芽。','',['獎盃已經沒地方放了。','今天晚餐就吃炒豆芽。']]}},
en:{
t:'Games',go:'Who’s right?',lv:'Level {n}',c_p:'Pitch',c_r:'Rhythm',c_s:'Sight-singing',c_h:'Harmony',b:'Kongkong',g:'Longlong',
cntA:'Sprouts: {n}. See your awards',tap:'Tap the dinosaur who’s right',lis:'Listen closely',again:'Listen again',play:'Listen',hint:'Hint',next:'Next question',res:'See the results',x:'Quit the game',dot:'Question {n} of 5',half:'Play number {n}',
home:[['Um… number\u00a01…?','Number\u00a02. It’s\u00a02!'],['Notes look like… sprouts.','So we collect them!'],['One of us… is wrong.','Well, it’s not me!'],['No ears… but we can hear.','Me neither, and I hear great!'],['Miss one… and we don’t bite.','I’ve only got one tooth!'],['I think I’ll be right… today.','You said that yesterday!']],
q_hi:'Which one is higher?',q_dir:'Last note: up or down?',q_same:'Are the two notes the same?',q_wide:'Which one jumped farther?',
q_match:'Who played what’s written?',q_tempo:'Was the speed steady?',q_meter:'A strong beat every…?',
q_note:'Who wrote what you heard?',q_name:'What’s this sprout called?',
q_fit:'Do these two get along?',q_fit3:'Do these three get along?',q_cnt:'How many notes was that?',q_mood:'Is this chord bright or dark?',q_move:'Same chord or not?',
q_singN:'Sing Longlong’s note back',q_singS:'Sing it from the score',q_singH:'Harmonize with Longlong',q_tap:'Your turn to play',
nb:['Number {x}…?','Um… {x}…?','I think… {x}.'],ng:['Number {x}!','It’s {x}. {x}!','Definitely {x}!'],
sb:['The same… I think.','They sound… the same.'],sg:['Same!','That’s the same note!'],db:['A bit… different?','Not quite… the same.'],dg:['Different!','Totally different!'],
ub:['It went… up?','Up… I think.'],ug:['Up!','Whoosh, up!'],wb:['It went… down?','Down… I think.'],wg:['Down!','Thud. Down!'],
fb:['Did it… speed up?','I’m out… of breath.'],fg:['It sped up!','Somebody’s in a hurry!'],eb:['It stayed… the same.','Same steps… all the way.'],eg:['Same speed!','Didn’t change a bit!'],lb:['It slowed down… like me.'],lg:['Slower! Like Kongkong!'],
bt:['','','2 beats','3 beats','4 beats','5 beats','6 beats','7 beats'],xb:['{x}…?','I think… {x}.'],xg:['{x}!','Easy. {x}!'],mb2:['{x}…?','I think… {x}.'],mg:['{x}!','I counted. {x}!'],
tb:['They get along… nicely.','They’re… friends.'],tg:['Perfect match!','Just like us!'],cb:['They’re… fighting.','My ears… itch.'],cg:['Total clash!','That’s a fight!'],
k1b:['Just… one.'],k1g:['One! All by itself!'],k2b:['Two…?'],k2g:['Two! Together!'],k3b:['Three… I think.'],k3g:['Three! A whole three!'],k4b:['As many as… four?'],k4g:['Four! It’s packed!'],
ob:['The sun… came out.','Bright… I think.'],og:['Bright!','Sounds like a picnic!'],vb:['It’s… raining.','It’s dark… I’m scared.'],vg:['Dark!','Bring an umbrella!'],
mb:['Short arms… so I used my belly.','I played it… slowly.'],mgq:['Perfect, right?','Belly drum genius!'],rb:['This is… what I heard.','I did… write something.'],rg:['This is it!','I wrote what I heard!'],
iv:['','a half step','a whole step','a minor third','a major third','a perfect fourth','a tritone','a perfect fifth','a minor sixth','a major sixth','a minor seventh','a major seventh','an octave'],ivH:'half of a half step',ivT:'a third of a half step',nth:['','first','second','third','fourth','fifth','sixth'],
y_hi:'Number {x} was higher by {iv}.',y_dir1:'It went up {iv}.',y_dir0:'It went down {iv}.',y_same:'Both were {x}. Exactly the same.',y_diff:'They were {iv} apart.',y_wide:'1: {a}, 2: {b}.',
y_match:'The {x} beat was different.',y_fast:'It got {x}% faster by the end.',y_slow:'It got {x}% slower by the end.',y_even:'It stayed the same all the way.',y_meter:'There was a strong beat every {x}.',
y_note:'The {x} note was different.',y_name:'It’s {x}. Hear how it sounds.',y_fit:'That’s {iv}. They blend well.',y_clash:'That’s {iv}. They clash.',y_fit3:'All three notes blend well.',y_clash3:'Two are a half step apart, so they clash.',
y_cnt:['','Only one note.','Two notes together.','Three notes together.','Four notes together.'],y_maj:'A major chord. It sounds bright.',y_min:'A minor chord. It sounds a little darker.',y_mv0:'Exactly the same chord.',y_mv:'One note moved by {iv}.',
ok:['Right!','Correct!'],no:'{w} was right this time',tail:'The tail kept the sprout',
rB:['Really? I was… right?','You trusted me… brave.','This goes… in my diary.'],rG:['Told you!','I knew you’d pick me!','I might be a genius!'],
oB:['I knew it…','I doubted… me too.','66 million years… tough.'],oG:['That was a warm-up!','I let him have it!','The sound was wrong, not me!'],
zB:['I did add… a question mark.','Why would you… trust me.','Both wrong… so, friends.'],zG:['Huh? You believed me?','I thought louder meant right!','We were just practicing!'],
nB:['It was… me.','It’s okay… I doubted me.','My hand… was up.'],nG:['I was right here!','Should’ve said it louder!','Trust me next time!'],
hU:'My tail… is happy.',hD:'My tail… is drooping.',hG:'Tails can’t lie!',
mic:'Turn on the mic and sing',micW:'Turning on the mic',ref:'Listen first',ref1:'Hear the first note',can:'I can’t sing right now',canS:'Let’s tap instead',quit:'Stop here',climb:'Kongkong rises as high as your voice',now:'Your turn',micNo:'The mic didn’t turn on',
s0:['I’m… scared of heights.','Slowly… please.'],sL:['A little higher!','Higher, higher!'],sH:['A little lower!','Too high!'],sS:['I’m up…','It’s high… up here.','Not looking… down.'],sE:['I can see it all… not looking.','Can I… come down now?'],sEg:['All the way up!','Nice voice!'],sQ:['This was… high enough.'],
y_sing:'You sang the whole line.',y_singN:'Same note as Longlong.',y_singH:'You added {iv} on top.',y_quit:'A good place to stop. Sing again next time.',
tap2:'After a count of four, play what’s written',tapT:'Tap once at the start of each note.',pad:'Tap here',tgo:'Start',tapR:'{k} of {n} on time.',tOg:['Long arms must be nice!','Hands beat bellies!'],tOb:['Your hands… were a blur.'],tNg:['The beat ran away!'],tNb:['Just like me… welcome.'],
e:[['None right','We made it… too tricky.','I fooled you. Sorry!'],['One right','One sprout… no soup.','One more round and it’s two!'],['Two right','I usually get… one.','The rest was our fault!'],['Three right','That’s more… than half.','Better than us!'],['Four right','You left one… for me?','Leaving one is good manners!'],['All five right','Want to be… the dinosaur?','Our jobs are in danger!']],
eN:'Sprouts +{n}',more:'Play again',cere:'Go to the ceremony',bye:'That’s all for now',
cT:'Golden Sprout Awards, No. {n}',cS:'Golden Sprout Special Award',cA:'Golden Sprout Awards',open:'Open the envelope',
cL:[[['b','Three… nominees.'],['g','You! You! And you!']],[['b','The envelope… won’t open.'],['g','My teeth can! Well, tooth.']],[['g','Open it, open it!'],['b','So nervous… for you.']],[['b','Short arms… I can’t see it.'],['g','I’ll read it! Mine are short too!']],[['g','Get ready to clap!'],['b','Can’t reach… I’ll clap inside.']]],
spL:'Acceptance speech',spN:'Another one',shr:'Share to your story',sav:'Save the picture',cls:'Close',mk:'Drawing your certificate',mkNo:'The certificate didn’t come out. Please tap again.',
aT:'Your awards',aN:'Next ceremony in {n} more',aY:'Not yet',aH:'How to get it: ',aB:'Back to the game',
aw:{
new:['Best New Sprout','You collected ten sprouts for the first time.','Collect ten sprouts.',['Mom, I won an award. With bean sprouts.','I owe it all to the sprouts.']],
ear:['Best Ears','You got {n} pitch questions right. Presented by two dinosaurs with no ears.','Get more pitch questions right.',['Thank you, right ear.','I’m so glad I have two ears.']],
beat:['Steadiest Beat','You got {n} rhythm questions right.','Get more rhythm questions right.',['My foot knew before I did.','The metronome and I are still getting acquainted.']],
read:['Reads Bean Sprouts','You got {n} sight-singing questions right.','Get more sight-singing questions right.',['I was going to make soup. Then I could read it.','Now I see sprouts and start singing.']],
harm:['Best Harmony, No Fighting','You got {n} harmony questions right. You always hear who’s fighting.','Get more harmony questions right.',['I could never win this one alone.','Thanks to whoever sang next to me.']],
sing:['Bravest Singer','You turned on the mic and sang to the end.','Turn on the mic and sing to the end.',['I wasn’t shaking. That was vibrato.','I share this joy with my neighbors. They already heard.']],
nohint:['Did Not Peek','A perfect round with no hints.','Get a perfect round with no hints.',['I never once looked at the tail.','I wanted to look. I didn’t.']],
trust:['Believed in Kongkong','You picked Kongkong {n} times when he was right.','Pick Kongkong ten times when he’s right.',['I even believed his question marks.','You can do it too, Kongkong.']],
zero:['Missing Them All Is Hard Too','For being fooled by two dinosaurs from start to finish.','Miss all five in one round. Not on purpose.',['Not just anyone can do this.','The only way left is up.']],
fast:['Least Patient','You got ten right within three seconds.','Get ten right within three seconds.',['My speech is short too. The end.','Being in a hurry finally paid off.']],
again:['One More Time','You tapped “Listen again” twenty times.','Tap “Listen again” twenty times.',['I’ll say it one more time. Thank you.','I dedicate this to the “Listen again” button.']],
days:['Oh, It’s You Again','You came to play on three different days.','Come and play on three days.',['I’ll be back tomorrow.','I think the dinosaurs wait for me.']],
grand:['Grand Prize','You’ve collected {n} sprouts.','',['I’ve run out of shelf space.','Tonight’s dinner: bean sprouts.']]}},
ja:{
t:'ゲーム',go:'正しいのはどっち？',lv:'レベル{n}',c_p:'音程',c_r:'リズム',c_s:'視唱・聴音',c_h:'ハーモニー',b:'コンコン',g:'ロンロン',
cntA:'もやし{n}本。もらった賞を見る',tap:'正しい恐竜をタップ',lis:'よく聴いてください',again:'もう一度聴く',play:'聴く',hint:'ヒント',next:'次の問題',res:'結果を見る',x:'ゲームをやめる',dot:'5問中{n}問目',half:'{n}番を聴く',
home:[['えっと……1\u2060番……？','2\u2060番だよ、2\u2060番！'],['音符って……もやしに似てます。','だから集めてるの！'],['どちらかは……まちがってます。','それ、わたしじゃないよ！'],['耳はないけど……聞こえます。','わたしも！よく聞こえる！'],['まちがえても……かみません。','歯が1本だから、かめないし！'],['今日は……当たりそうです。','きのうもそう言ってた！']],
q_hi:'高いのはどっち？',q_dir:'最後の音は上？下？',q_same:'2つの音は同じ？',q_wide:'遠くへ跳んだのはどっち？',
q_match:'楽譜どおりに打ったのは？',q_tempo:'最後まで同じ速さだった？',q_meter:'何拍ごとに強く打った？',
q_note:'正しく書き取ったのは？',q_name:'このもやしの名前は？',
q_fit:'2つの音は仲良し？',q_fit3:'3つの音は仲良し？',q_cnt:'音は全部でいくつ？',q_mood:'明るい和音？暗い和音？',q_move:'2つの和音は同じ？',
q_singN:'ロンロンの音をまねしよう',q_singS:'楽譜を見て歌おう',q_singH:'ロンロンの音にハモろう',q_tap:'今度は自分で打とう',
nb:['{x}\u2060番……？','えっと……{x}\u2060番……？','{x}\u2060番だと……思います。'],ng:['{x}\u2060番！','{x}\u2060番だよ、{x}\u2060番！','ぜったい{x}\u2060番！'],
sb:['同じ……です。','同じ音に……聞こえます。'],sg:['同じ！','同じ音じゃん！'],db:['ちがう……かも。','ちょっとだけ……ちがいます。'],dg:['ちがう！','ぜんぜんちがうよ！'],
ub:['上がり……ました？','上に……行きました。'],ug:['上がった！','ぴゅーんって上！'],wb:['下がり……ました？','下に……行きました。'],wg:['下がった！','すとんって下！'],
fb:['速く……なりました？','息が……切れます。'],fg:['速くなった！','後ろほど急いでる！'],eb:['そのまま……です。','同じ歩幅……でした。'],eg:['そのまま！','ぜんぜん変わってない！'],lb:['遅いです……ぼくみたい。'],lg:['遅くなった！コンコンみたい！'],
bt:['','','2拍','3拍','4拍','5拍','6拍','7拍'],xb:['{x}……？','{x}……だと思います。'],xg:['{x}！','見ればわかる、{x}！'],mb2:['{x}……？','{x}……だと思います。'],mg:['{x}！','数えたもん、{x}！'],
tb:['合って……ます。','仲良し……です。'],tg:['ぴったり！','わたしたちみたい！'],cb:['けんか……してます。','耳が……かゆいです。'],cg:['ぜんぜん合わない！','これはけんかの音！'],
k1b:['1つ……です。'],k1g:['1つ！ひとりぼっち！'],k2b:['2つ……？'],k2g:['2つ！2つ一緒！'],k3b:['3つ……かな。'],k3g:['3つ！3つもある！'],k4b:['4つも……ありますか？'],k4g:['4つ！ぎゅうぎゅう！'],
ob:['お日さまが……出ました。','明るい……と思います。'],og:['明るい！','遠足の音だ！'],vb:['雨が……降ってます。','暗くて……こわいです。'],vg:['暗い！','傘、持ってって！'],
mb:['短い腕なので……おなかで。','ゆっくり……打ちました。'],mgq:['完ぺきでしょ？','おなかで打っても天才！'],rb:['こう……聞こえました。','書くには……書きました。'],rg:['これしかない！','聞こえたとおり！'],
iv:['','半音','全音','短3度','長3度','完全4度','増4度','完全5度','短6度','長6度','短7度','長7度','1オクターブ'],ivH:'半音の半分',ivT:'半音の3分の1',nth:['','1','2','3','4','5','6'],
y_hi:'{x}番のほうが{iv}高い音でした。',y_dir1:'{iv}上がりました。',y_dir0:'{iv}下がりました。',y_same:'どちらも{x}。まったく同じ音でした。',y_diff:'{iv}ちがいました。',y_wide:'1番は{a}、2番は{b}跳びました。',
y_match:'{x}拍目がちがいました。',y_fast:'最後は{x}%速くなりました。',y_slow:'最後は{x}%遅くなりました。',y_even:'最初から最後まで同じ速さでした。',y_meter:'{x}ごとに強い拍がありました。',
y_note:'{x}つ目の音がちがいました。',y_name:'{x}です。音も聴いてみましょう。',y_fit:'{iv}です。よくなじむ2音です。',y_clash:'{iv}です。ぶつかり合う2音です。',y_fit3:'3つの音がよくなじんでいます。',y_clash3:'となり合う半音があるので、ぶつかります。',
y_cnt:['','1つの音だけでした。','2つの音が鳴りました。','3つの音が鳴りました。','4つの音が鳴りました。'],y_maj:'長三和音です。明るく聞こえます。',y_min:'短三和音です。少し暗く聞こえます。',y_mv0:'まったく同じ和音でした。',y_mv:'1つの音が{iv}動きました。',
ok:['正解！','当たり！'],no:'今回は{w}が正解でした',tail:'もやしはしっぽがもらいました',
rB:['本当に？ぼく……合ってました？','信じるなんて……勇敢です。','今日の日記に……書きます。'],rG:['ほらね！','選んでくれると思った！','わたし、天才かも！'],
oB:['やっぱり……','自分でも……あやしいです。','六千万年でも……難問です。'],oG:['今のは練習！','ゆずってあげたの！','音がまちがえたんだよ！'],
zB:['はてなを……つけましたよね。','ぼくを信じちゃ……だめです。','仲間が……できました。'],zG:['え？なんで信じたの？','大きな声なら正解だと思った！','ふたりとも練習だから！'],
nB:['ぼく……だったんですけど。','ぼくも……信じてません。','手は……あげてました。'],nG:['ここにいるのに！','もっと叫べばよかった！','次は信じてよね！'],
hU:'しっぽが……うれしそうです。',hD:'しっぽが……しょんぼりです。',hG:'しっぽはうそをつけない！',
mic:'マイクをオンにして歌う',micW:'マイクをオンにしています',ref:'先に聴く',ref1:'最初の音を聴く',can:'今は歌えません',canS:'では、打つほうにしましょう',quit:'ここまで',climb:'声の高さだけ、コンコンが上がります',now:'歌いましょう',micNo:'マイクをオンにできませんでした',
s0:['高いところ……こわいです。','ゆっくり……お願いします。'],sL:['もうちょっと高く！','もっと、もっと高く！'],sH:['ちょっと低く！','上がりすぎ！'],sS:['上がり……ました。','ここ……高いです。','下は……見ません。'],sE:['全部……見えます。見ません。','もう……降りてもいいですか？'],sEg:['てっぺんだ！','いい声じゃん！'],sQ:['ここでも……じゅうぶん高いです。'],
y_sing:'楽譜どおり、最後まで歌いました。',y_singN:'ロンロンと同じ音です。',y_singH:'{iv}上でハモりました。',y_quit:'ここまででもすてきです。また次回！',
tap2:'4つ数えたら、楽譜どおりに打ちましょう',tapT:'音の始まりに1回ずつ打ちましょう。',pad:'ここをタップ',tgo:'スタート',tapR:'{n}回のうち{k}回合いました。',tOg:['腕が長くていいな！','おなかより手だね！'],tOb:['手が……見えませんでした。'],tNg:['拍が逃げちゃった！'],tNb:['ぼくと同じ……うれしいです。'],
e:[['1問も当たらず','ぼくたちが……まぎらわしくて。','だましちゃった、ごめんね！'],['1問正解','1本では……スープになりません。','もう1回やれば2本だよ！'],['2問正解','ぼくはいつも……1問です。','残りはわたしたちのせい！'],['3問正解','半分より……多いです。','わたしたちより上じゃん！'],['4問正解','1問は……ぼくにくれたんですね。','1問残すのは礼儀？'],['全問正解','かわりに……恐竜になりませんか？','わたしたちの席があぶない！']],
eN:'もやし +{n}',more:'もう1回',cere:'授賞式へ行く',bye:'ここまで',
cT:'第{n}回 黄金もやし賞 授賞式',cS:'黄金もやし賞 特別賞',cA:'黄金もやし賞',open:'封筒を開ける',
cL:[[['b','候補は……3名です。'],['g','あなた！あなた！そして、あなた！']],[['b','封筒が……開きません。'],['g','歯で開けるね！1本しかないけど！']],[['g','早く開けて、早く！'],['b','緊張します……他人事なのに。']],[['b','腕が短くて……封筒が見えません。'],['g','わたしが読む！わたしも短いけど！']],[['g','拍手の用意！'],['b','手が届かず……心の中でします。']]],
spL:'受賞のことば',spN:'別のことば',shr:'ストーリーズに載せる',sav:'画像を保存',cls:'閉じる',mk:'賞状を描いています',mkNo:'賞状を描けませんでした。もう一度押してください。',
aT:'もらった賞',aN:'もやしあと{n}本で授賞式',aY:'まだ',aH:'もらい方：',aB:'ゲームへ',
aw:{
new:['芽が出たで賞','はじめてもやしを10本集めました。','もやしを10本集めるともらえます。',['お母さん、賞をとったよ。もやしで。','この栄誉をもやしにささげます。']],
ear:['耳がいいで賞','音程の問題に{n}問正解しました。耳のない恐竜ふたりから贈ります。','音程の問題にたくさん正解するともらえます。',['右耳さん、おつかれさまでした。','耳が2つあってよかったです。']],
beat:['拍がぶれないで賞','リズムの問題に{n}問正解しました。','リズムの問題にたくさん正解するともらえます。',['足のほうが先に知っていました。','メトロノームとは、まだ友だち未満です。']],
read:['もやしが読めるで賞','視唱・聴音の問題に{n}問正解しました。','視唱・聴音の問題にたくさん正解するともらえます。',['スープにするつもりが、読めてしまいました。','もやしを見ると歌いたくなります。']],
harm:['仲良くハモれたで賞','ハーモニーの問題に{n}問正解しました。けんかの音はすぐわかります。','ハーモニーの問題にたくさん正解するともらえます。',['ひとりではもらえない賞でした。','となりで歌ってくれた方に感謝します。']],
sing:['勇気を出したで賞','マイクをオンにして、最後まで歌いました。','マイクをオンにして最後まで歌うともらえます。',['ふるえではなく、ビブラートです。','この喜びをご近所にも。もう聞こえていたと思いますが。']],
nohint:['しっぽを見なかったで賞','ヒントなしで全問正解しました。','ヒントなしで全問正解するともらえます。',['しっぽは一度も見ていません。','見たかったけど、がまんしました。']],
trust:['コンコンを信じたで賞','コンコンが正しいとき、{n}回選びました。','コンコンが正しいときに10回選ぶともらえます。',['はてなまで信じました。','コンコン、きみもできるよ。']],
zero:['全部外すのもむずかしいで賞','最後まで2ひきの恐竜にだまされてくれた人へ。','1回で全問外すともらえます。わざとはだめです。',['だれにでもできることではありません。','あとは上がるだけです。']],
fast:['せっかちで賞','3秒以内の正解が10問になりました。','3秒以内に10問正解するともらえます。',['受賞のことばも短く。以上です。','急いだかいがありました。']],
again:['もう一度聴いたで賞','「もう一度聴く」を20回押しました。','「もう一度聴く」を20回押すともらえます。',['もう一度言います。ありがとうございます。','この賞を「もう一度聴く」ボタンにささげます。']],
days:['また来たで賞','3日も遊びに来ました。','3日遊びに来るともらえます。',['明日も来ます。','恐竜たちが待っている気がして。']],
grand:['大賞','もやしを{n}本も集めました。','',['トロフィーを置く場所がありません。','今夜はもやし炒めです。']]}}};/*}GL*/
/* 모양: 색은 index.html 토큰만(칠판 .gmPp의 다크 모드 종이색은 index.html skin-v151의 '악보 종이' 목록) */
{const s=document.createElement('style');s.id='gm-css';s.textContent=`:root{--gStg:linear-gradient(#f7f6fb,#e9e7f3);--gFlr:linear-gradient(#dcd9ea,#cfcbe2)}
@media(prefers-color-scheme:dark){:root{--gStg:linear-gradient(#101a42,#1d2c66);--gFlr:linear-gradient(#2b3c86,#16204f)}}
.gm{width:100%;max-width:560px;margin:0 auto;color:var(--ink);text-align:left}
.gm *{box-sizing:border-box}:lang(ko) .gm{word-break:keep-all}
.gm button{justify-content:center}
.gm .gt{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 8px}
.gm .cnt{position:static;display:inline-flex;align-items:center;gap:5px;min-width:0;height:auto;min-height:34px;padding:0 13px 0 9px;border-radius:99px;background:var(--soft);color:var(--ink);font-size:16px;font-weight:700;font-style:normal}
.gm .cnt .sp{width:14px;height:25px}.gm .cntA{display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:none;border-radius:99px}
.gm .cnt.up{animation:gmPop .3s ease-out}
.gm .sp{overflow:visible;flex:none}
.gm .gmSt,.gm .gmC{position:relative;overflow:hidden;border:1px solid var(--line);border-radius:22px;background:var(--gStg)}
.gm .flo{position:absolute;left:0;right:0;bottom:0;height:22%;background:var(--gFlr)}
.gm .dh{position:absolute;display:flex;align-items:flex-end;justify-content:center;pointer-events:none}
.gmD{position:relative;flex:none;height:100%;aspect-ratio:520/712}
.gmD .hp,.gmD .bo{position:absolute;inset:0;transform-origin:50% 100%}
.gmD img{position:absolute;inset:0;width:100%;height:100%;max-width:none;-webkit-user-select:none;user-select:none}.gmD img.o{visibility:hidden}
.gmD .sh{position:absolute;left:19%;right:19%;bottom:-1.5%;height:6%;border-radius:50%;background:radial-gradient(closest-side,rgba(10,16,44,.34),rgba(10,16,44,0))}
.gmD .sgH{position:static}.gmD .sg{position:absolute;width:22.5%;transform-origin:50% 58.7%;overflow:visible}
.gmD .bo{animation:gmBr 3.6s ease-in-out infinite}.gmD.g .bo{animation-duration:2.6s}
@keyframes gmBr{50%{transform:scale(1.008,.985)}}
.gmD .hop{animation:gmHop .62s cubic-bezier(.3,.7,.4,1)}@keyframes gmHop{12%{transform:scale(1.05,.92)}42%{transform:translateY(-9%) scale(.98,1.03)}70%{transform:none}80%{transform:scale(1.04,.95)}}
.gmD .th{animation:gmTh .2s ease-out}@keyframes gmTh{35%{transform:translateY(2.4%) scale(1.03,.955)}}
.gmD .sad{animation:gmSad .9s ease-out}@keyframes gmSad{20%{transform:scale(1.04,.93)}60%{transform:rotate(-1.2deg) scale(1.01,.98)}}
.gm .gmS{position:absolute;z-index:3;margin:0;padding:7px 12px;border-radius:15px;background:#fff;color:#1b2145;font-size:15px;font-weight:700;line-height:1.35;text-align:left;text-wrap:balance;box-shadow:0 0 0 1px rgba(28,36,80,.12)}.gmS .nb{white-space:nowrap}:lang(ja) .gm .gmS:not(.np){word-break:auto-phrase}
.gm .gmS[hidden]{display:none}
.gm .gmS::after{content:"";position:absolute;bottom:-5px;width:12px;height:12px;border-radius:0 0 3px 0;background:#fff;transform:rotate(45deg);box-shadow:1px 1px 0 rgba(28,36,80,.12)}
.gm .gmS.l{left:7px}.gm .gmS.l::after{left:24px}.gm .gmS.r{right:7px}.gm .gmS.r::after{right:24px}
.gm .gmS.in{animation:gmPop .22s ease-out}@keyframes gmPop{0%{transform:scale(.72);opacity:0}70%{transform:scale(1.05);opacity:1}100%{transform:none}}
/* 첫 화면 */
.gmHo{height:clamp(232px,calc(100vh - 306px),440px);height:clamp(232px,calc(100dvh - 306px),440px)}
.gmHo .flo{height:104px}.gmHo .dh{top:58px;bottom:78px;width:55%;pointer-events:auto;cursor:pointer}.gmHo .dh.b{left:0}.gmHo .dh.g{right:0}
.gmHo .gmS{bottom:calc(100% - 62px);max-width:calc(50% - 12px)}.gmHo .gmS.l{left:10px}.gmHo .gmS.r{right:10px}
.gm .gmGo{position:absolute;left:14px;right:14px;bottom:14px;width:auto;min-height:52px;margin:0;font-weight:700}.gm .gmGo::before{content:none}
.gmK{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.gm .gmR{display:flex;justify-content:flex-start;gap:10px;min-height:60px;padding:6px 14px;border:1px solid var(--line);border-radius:18px;background:var(--card);box-shadow:none;color:var(--ink);text-align:left;font-size:16px;line-height:1.3}
.gmR span{flex:1;min-width:0}.gmR b{display:block;font-weight:400}.gmR small{display:block;font-size:13px;color:var(--mut)}
.gm .ic{width:28px;height:28px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;color:var(--acc)}.gm .ic .f{fill:currentColor;stroke:none}.gm .ic .t{stroke-width:1.2;opacity:.6}
/* 한 판: 화면 하나에 다 들어오게(아래 탭·머리·꼬리는 숨김) */
body.gmPlay{padding-bottom:0!important}body.gmPlay :is(header,.tabbar,.copy,.polNav,.ccard,.lnRow,#quote,#langSw,#social,#instNote,footer){display:none!important}
body.gmPlay #s-game{padding:8px 0 0}
.gmP{display:flex;flex-direction:column;height:calc(100vh - 16px);height:calc(100dvh - 16px);min-height:530px;max-height:880px}
.gmQ{display:flex;align-items:center;gap:12px;min-height:46px}
.gm .gmX{width:44px;height:44px;min-height:44px;padding:0;border:1px solid var(--line);border-radius:50%;background:var(--card);box-shadow:none;flex:none}.gm .gmX .ic{width:20px;height:20px;color:var(--ink);stroke-width:2}
.gmDt{flex:1;display:flex;gap:6px;justify-content:center}.gmDt i{flex:0 1 30px;height:8px;border-radius:9px;background:var(--line)}.gmDt i.c{background:var(--mut)}.gmDt i.y{background:var(--teal)}.gmDt i:is(.n,.o){background:none;box-shadow:inset 0 0 0 2px var(--mut)}
.gm .gmA{margin:2px 0 9px;font:400 25px/1.3 var(--ft);text-align:center;color:var(--ink)}.gm .gmA:focus{outline:none}
.gmM{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
.gm .gmB{position:relative;display:flex;align-items:stretch;justify-content:center;gap:0;flex:none;width:100%;height:clamp(84px,16vh,118px);min-height:0;margin:0 0 10px;padding:0;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink);box-shadow:none;overflow:hidden;opacity:1}
.gmB .gp{flex:1;display:flex;align-items:center;justify-content:center;gap:14px;transition:background .15s}.gmB .gp+.gp,.gmB .sf+.sf{border-left:1px solid color-mix(in srgb,var(--ink) 14%,transparent)}
.gmB .gp.on{background:color-mix(in srgb,var(--vio) 14%,transparent)}.gmB .gp.yes{background:color-mix(in srgb,var(--teal) 15%,transparent)}.gmB .gp.dim>*{opacity:.5}
.gmB .no{font-size:36px;font-weight:800;line-height:1}
.gmB .ss{display:flex;align-items:center;justify-content:center;gap:12px}.gmB.n3 .ss{gap:8px}.gmB.n4 .ss,.gmB.n5 .ss{gap:7px}
.gmB .sp{width:34px;height:58px;transform:translateY(calc(var(--r,0)*(9px - var(--y,0)*18px))) scale(var(--k,1));transition:transform .2s}.gmB.n4 .sp,.gmB.n5 .sp,.gmB.tw.n3 .sp{width:27px;height:46px}.gmB.tw .sp{width:30px;height:52px}
.gmB.rv .sp{--r:1}.gmB .sp.on{--k:1.17}.gmB .sp.on .hd{fill:#a78cf5}.gmB .sp.mv .hd{fill:#e0705b}
.gmB.rv.cl .sp{animation:gmWg .3s ease-in-out 3}.gmB.rv.ft .sp{animation:gmLe 1s ease-in-out}@keyframes gmWg{25%{transform:rotate(9deg)}75%{transform:rotate(-9deg)}}@keyframes gmLe{30%,70%{transform:rotate(-7deg)}}
.gmB .pot{position:relative;align-self:flex-end;width:136px;height:100%}.gmB .pot>svg:last-child{position:absolute;left:6px;bottom:4px;width:124px;height:auto}.gmB .pot .ss{position:absolute;z-index:1;left:-20px;right:-20px;top:0;bottom:0;gap:9px}.gmB .pot .sp{width:32px;height:55px;opacity:0;transform:translateY(34px)}.gmB.rv .pot .sp{opacity:1;transform:none;transition:transform .4s,opacity .2s}.gmB.rv .pot>svg:last-child{opacity:.22}
.gmB .pot.on{animation:gmPt .5s ease-in-out}@keyframes gmPt{20%{transform:rotate(-3deg)}45%{transform:translateY(-4px) rotate(3deg)}70%{transform:rotate(-2deg)}}
.gmB .dl{position:relative;align-self:center;display:block;width:calc(100% - 60px);max-width:380px;height:28px}.gmB .dl i{position:absolute;top:50%;width:14px;height:14px;margin:-7px;border:2px solid var(--mut);border-radius:50%;transition:left .5s,transform .12s}.gmB .dl i.on{background:var(--vio);border-color:var(--vio);transform:scale(1.4)}.gmB.rv .dl i.st{background:var(--ink);border-color:var(--ink);transform:scale(1.55)}
.gmB .sf{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;padding:2px 6px}.gmB .sf svg{width:100%;height:100%;max-width:none}.gmB.s1 .sf svg{max-width:340px}
.gmB .nt.gmX .hd{fill:var(--red);stroke:var(--red)}.gmB .nt.gmX .acc,.gmB .nt.gmX .stem{fill:var(--red);stroke:var(--red)}
.gmB.rh{padding:4px 10px}.gmRh{width:100%;max-width:380px;height:100%;overflow:visible}
.gmRh .ln{fill:none;stroke:var(--ink);stroke-width:1.2;opacity:.6}.gmRh .fl{fill:var(--ink)}.gmRh .op{fill:none;stroke:var(--ink);stroke-width:2.3}.gmRh .sm{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round}.gmRh .bm{fill:none;stroke:var(--ink);stroke-width:5}.gmRh .rs{fill:none;stroke:var(--ink);stroke-width:2.6;stroke-linejoin:round}.gmRh .rq circle{fill:var(--ink)}.gmRh .rq path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round}
.gmRh .dt{fill:none;stroke:var(--mut);stroke-width:1.6}.gmRh .dt.on{fill:var(--vio);stroke:var(--vio)}.gmRh .dt.bad{fill:var(--red);stroke:var(--red)}
.gmRh .bad :is(.fl){fill:var(--red)}.gmRh .bad :is(.op,.sm,.bm),.gmRh .rs.bad,.gmRh .rq.bad path{stroke:var(--red)}.gmRh .rq.bad circle{fill:var(--red)}
.gmRh .n.ok .fl{fill:var(--teal)}.gmRh .n.ok :is(.op,.sm,.bm){stroke:var(--teal)}
.gmCs{flex:1 1 auto;min-height:0;display:flex;gap:10px}
.gm .gmC{flex:1 1 0;min-width:0}.gmC .dh{top:66px;bottom:30px;left:0;right:0}.gmC.b .dh{left:10%}.gmC.g .dh{right:10%}
.gmC .gmS{bottom:calc(100% - 64px);max-width:calc(100% - 14px);font-size:14.5px}
.gmC .nm{position:absolute;left:0;right:0;bottom:6px;font-size:14px;font-weight:700;line-height:1.4;text-align:center}
.gm .gmPk{position:absolute;inset:0;z-index:4;width:100%;height:100%;min-height:0;padding:0;border:0;border-radius:21px;background:none;box-shadow:none}.gm .gmPk:focus-visible{outline-offset:-5px}
.gm .gmE{position:absolute;z-index:5;left:9px;right:9px;bottom:8px;display:none;width:auto;min-height:44px;padding:0 8px;border:0;border-radius:99px;background:var(--card);color:var(--acc);font-size:15px;font-weight:700;box-shadow:0 0 0 1px var(--line)}
.gmC.ow .gmE{display:flex}.gmC.ow .nm{display:none}.gmC.ow .dh{bottom:54px}
.gmC .dr{display:none;position:absolute;z-index:2;left:50%;bottom:24px;width:46%;max-width:104px;transform:translateX(-50%)}.gmC.dm .dr{display:block}.gmC.ow .dr{bottom:50px}.gmC .dr.on{animation:gmDr .16s ease-out}@keyframes gmDr{40%{transform:translateX(-50%) scale(1.06,.9)}}
.gm .gmC.w{border-color:var(--teal);box-shadow:0 0 0 2.5px var(--teal)}.gm .gmC.pl{border-color:var(--vio);box-shadow:0 0 0 2.5px var(--vio)}.gmC.z :is(.dh,.nm,.dr){opacity:.55}
.gmZ{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;min-height:128px;padding:9px 0 6px}
.gmZ .gmT{margin:0 0 8px;font-size:14px;line-height:1.4;color:var(--mut);text-align:center}
.gmBs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.gm .gmBt{min-height:46px;padding:0 20px;border:1px solid var(--line);border-radius:99px;background:var(--card);color:var(--ink);box-shadow:none;font-size:15px}.gm .gmBt:disabled{opacity:.45}
.gm .gmLk[hidden]{display:none}.gm .gmLk{min-height:44px;padding:0 12px;border:0;background:none;box-shadow:none;color:var(--mut);font-size:14px;text-decoration:underline;text-underline-offset:4px}
.gmZ .gmRr{text-align:center}.gmZ .gmRs{display:flex;align-items:center;justify-content:center;min-height:26px;margin:0;font-size:19px;font-weight:700;line-height:1.35}.gmZ .gmRs.y{color:var(--teal)}.gmZ .gmEx{margin:1px 0 0;font-size:14px;line-height:1.4;color:var(--mut)}
.gm .gmZ .hmCta{flex:none;width:100%;min-height:52px;margin:9px 0 0;font-weight:700}.gm .gmZ .hmCta:first-child{margin-top:0}
.gm .pl1{display:inline-flex;align-items:center;gap:3px;margin-left:9px}.gm .pl1 .sp{width:12px;height:21px}
.gm .gmPad{touch-action:manipulation;-webkit-user-select:none;user-select:none}.gm .gmZ .gmPad.run{min-height:92px;border-radius:30px;font-size:26px}
/* 직접 부르기 */
.gmLd,.gmFi{flex:1 1 auto;min-height:0}.gmLd .flo{height:38px}.gmLd .gmS{top:9px;max-width:calc(50% - 12px)}.gmLd .gmS.l{left:10px}.gmLd .gmS.r{right:10px}
.gmLd .stp{position:absolute;width:64px;height:15px;margin-left:-32px;border:2px dashed var(--mut);border-radius:9px;background:linear-gradient(90deg,var(--vio) calc(var(--h,0)*100%),transparent 0)}.gmLd .stp.ok{border:2px solid var(--teal);background:var(--teal)}
.gmLd .lf{position:absolute;z-index:2;transform:translateX(-50%)}.gmLd .lf.fly{transition:left .42s ease-in-out,bottom .42s ease-in-out}.gmLd :is(.lf,.gg) .dh{inset:0}.gmLd .pf{position:absolute;left:50%;bottom:-11px;width:72px;height:11px;margin-left:-36px;border-radius:9px;background:var(--vio)}.gmLd .gg{position:absolute;right:4px;bottom:16px}
/* 한 판 끝·받은 상 */
.gmFi .dh{top:68px;bottom:7%;width:55%}.gmFi .dh.b{left:0}.gmFi .dh.g{right:0}.gmFi .gmS{bottom:calc(100% - 66px);max-width:calc(50% - 12px)}.gmFi .gmS.l{left:10px}.gmFi .gmS.r{right:10px}
.gmPr{display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 0 4px}.gmPr p{margin:0;font-size:14px;line-height:1.4;color:var(--mut);text-align:center}.gm10{display:flex;justify-content:space-between;width:100%;max-width:292px}.gm10 .sp{width:17px;height:29px}.gm10 .sp.no{opacity:.3;filter:grayscale(1)}
.gmAw{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 12px}
.gm .aw{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;min-height:142px;padding:12px 6px 10px;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink);box-shadow:none;font-size:14px;line-height:1.35;text-align:center;white-space:normal}.aw .cup{height:74px;width:auto;overflow:visible}.aw b{font-weight:400}.aw small{margin-top:auto;font-size:13px;color:var(--mut)}.aw.no .cup{opacity:.26;filter:grayscale(1)}.aw.no b{color:var(--mut)}
.gm a.gmBk{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:26px;text-decoration:none;background:var(--soft);color:var(--acc);font-size:16px;font-weight:700;margin:0}.gm .gmDu{margin:0 0 4px;font-weight:700}
/* 시상식(두 모드 모두 어두운 무대) */
.gmTh{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;border-radius:24px;background:linear-gradient(#0c1430,#1d2c66 72%,#141d49);color:#fcf8e8;text-align:center}
.gmTh .cone{position:absolute;top:-20px;width:300px;height:96%;background:linear-gradient(rgba(210,222,255,.34),rgba(210,222,255,0));-webkit-clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);transform:translateX(-50%)}.gmTh .cone.a{left:24%}.gmTh .cone.z{left:76%}
.gmTh .hd{position:relative;flex:none;min-height:134px;padding:20px 16px 0}.gmTh .gmCT{margin:0;font:400 18px/1.35 var(--ft);color:#fcf8e8}.gmTh .gmCT:focus{outline:none}
.gmTh .gmCN{text-wrap:balance;margin:6px 0 0;font:700 29px/1.25 var(--ft);color:#f3d48a}.gmTh .gmCD{margin:5px 0 0;font-size:14px;line-height:1.45;color:#d3d8ec}
.gmTh .sc{position:relative;flex:1 1 auto;min-height:0}.gmTh .flo{height:27%;background:linear-gradient(#2b3c86,#121b46)}
.gmTh .dh{top:64px;bottom:7%;width:38%}.gmTh .dh.b{left:0}.gmTh .dh.g{right:0}
.gmTh .pod{position:absolute;left:50%;bottom:9%;width:24%;max-width:112px;height:31%;transform:translateX(-50%);border-radius:7px 7px 3px 3px;background:linear-gradient(90deg,#b81f27,#dc3b40 38%,#a51921);box-shadow:0 11px 13px -7px rgba(4,8,26,.6)}.gmTh .pod .lid{position:absolute;left:-7%;right:-7%;top:-6px;height:13px;border-radius:5px;background:linear-gradient(90deg,#c9a14e,#fff1be 40%,#b98933)}
.gmTh .glow{position:absolute;left:50%;bottom:26%;width:310px;height:310px;opacity:0;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(255,226,150,.42),rgba(255,226,150,0));transition:opacity .5s}.won .glow{opacity:1}
.gmTh .env{position:absolute;left:50%;bottom:calc(40% + 7px);width:76px;height:52px;margin-left:-38px}.gmTh .env i{position:absolute;inset:0;border-radius:5px}.env .bk{background:#e4d9b4}.gmTh .env .ltr{inset:6px 7px 4px;background:#fff;transition:transform .5s .35s}.env .fr{background:linear-gradient(33deg,#fcf8e8 49.5%,transparent 50%),linear-gradient(-33deg,#fcf8e8 49.5%,transparent 50%)}.gmTh .env .fp{bottom:auto;height:33px;background:#f3ead0;-webkit-clip-path:polygon(0 0,100% 0,50% 100%);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transition:transform .35s}
.gmTh .env.sh{animation:gmPt .5s ease-in-out 2}.op .env .fp{transform:rotateX(180deg)}.op .env .ltr{transform:translateY(-30px)}.won .env{display:none}
.gmTh .tro{position:absolute;left:50%;bottom:calc(40% - 1px);height:44%;max-height:170px;transform:translateX(-50%);opacity:0}.gmTh .tro .cup{height:100%;width:auto;overflow:visible}.won .tro{opacity:1;animation:gmTr .6s cubic-bezier(.3,1.5,.5,1)}@keyframes gmTr{0%{transform:translateX(-50%) translateY(46%) scale(.4);opacity:0}100%{transform:translateX(-50%)}}
.gmTh .gmS{bottom:calc(100% - 58px);max-width:calc(50% - 10px)}.gmTh .gmS.l{left:9px}.gmTh .gmS.r{right:9px}
.gmTh .rain{position:absolute;inset:0;overflow:hidden;pointer-events:none}.gmTh .rain .sp{position:absolute;top:-70px;width:19px;height:33px;animation:gmRn 2.6s linear both}@keyframes gmRn{0%{transform:none}100%{transform:translateY(900px) rotate(220deg)}}
.gmCe .gmZ{padding-top:10px;min-height:164px}.gmSp{width:100%;padding:9px 14px 0;border:1px solid var(--line);border-radius:18px;background:var(--card);text-align:center}.gmSp small{font-size:13px;color:var(--mut)}.gmSp p{margin:1px 0 0;font-size:16px;font-weight:700;line-height:1.4}.gm .gmSp .gmLk{min-height:44px}
.gmAb{display:flex;gap:8px;width:100%;margin-top:9px}.gm .gmZ .gmAb .hmCta{flex:1;margin:0}.gm .gmAb .gmBt{flex:none;min-height:52px}
@media(max-width:345px){.gmHo .dh{top:72px}.gmFi .dh{top:78px}.gmHo .gmS,.gmFi .gmS{bottom:calc(100% - 74px)}.gmC .dh{top:72px}.gmC .gmS{bottom:calc(100% - 70px)}.gmC .gmS,.gmHo .gmS,.gmFi .gmS,.gmLd .gmS,.gmTh .gmS{font-size:13.5px;padding:6px 9px}.gm .gmA{font-size:22px}.gm .gmR{padding:6px 10px;gap:8px}.gmTh .gmCN{font-size:25px}}
@media(max-height:600px){.gm .gmA{font-size:22px;margin-bottom:7px}.gm .gmB{height:82px;margin-bottom:8px}.gmZ{min-height:122px;padding-top:7px}.gmTh .hd{min-height:112px;padding-top:12px}}
@media(min-height:760px){.gm .gmB{height:128px}}`;document.head.append(s)}
const L=GL[LG]||GL.ko;
const $=s=>document.querySelector(s),W=()=>$('#gmWrap');
/* {x} 채우기. 한국어 '~예요'는 앞 글자에 받침이 있으면 '이에요' */
const fill=(s,o)=>{s=String(s);if(o)for(const x in o)s=s.split('{'+x+'}').join(o[x]);return LG==='ko'?s.replace(/(.)~예요/g,(m,c)=>{const n=c.charCodeAt(0)-44032;return c+(n>=0&&n<11172&&n%28?'이에요':'예요')}):s};
const T=(k,o)=>fill(L[k],o);
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* 주머니에서 하나씩(한 바퀴를 다 쓴 뒤 다시 섞음, 바로 앞 것은 피함) */
const BG={},bag=(k,a)=>{let b=BG[k];if(!b)b=BG[k]={q:[],l:-1};if(!b.q.length||b.n!==a.length){b.n=a.length;b.q=shuf(a.map((_,i)=>i));if(b.q.length>1&&b.q[0]===b.l)b.q.push(b.q.shift())}const i=b.q.shift();b.l=i;return a[i]};
const P=k=>bag('L'+k,L[k]);
const RM=matchMedia('(prefers-reduced-motion:reduce)'),calm=()=>RM.matches;
const pad2=n=>String(n).padStart(2,'0'),day=(d=new Date())=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;

/* ── 기록 kw-gm: n 콩나물 수 · cr 연 시상식 수 · c 종류별 맞힌 수 · lv 단계(1~5, 소수로 쌓임) · aw 받은 상{id:날짜} · tr 공공이를 믿어 준 횟수 · ag 다시 듣기 · fa 3초 안 정답 · sg 끝까지 부른 횟수 · nh 힌트 없이 다 맞힌 판 · rd 판 수 · gr 대상 횟수 · dy 놀러 온 날(5일치) */
const NUM=['n','cr','tr','ag','fa','sg','nh','rd','gr'],KD=['p','r','s','h'],DAY=/^\d{4}-\d\d-\d\d$/;
function load(){let o=null;try{o=JSON.parse(localStorage.getItem('kw-gm')||'null')}catch(e){}
 const d={gm:1,n:0,cr:0,tr:0,ag:0,fa:0,sg:0,nh:0,rd:0,gr:0,c:{p:0,r:0,s:0,h:0},lv:{p:1,r:1,s:1,h:1},aw:{},dy:[]};
 if(o&&typeof o==='object'){NUM.forEach(k=>{if(+o[k]>=0&&isFinite(o[k]))d[k]=Math.floor(+o[k])});KD.forEach(k=>{if(o.c&&+o.c[k]>=0&&isFinite(o.c[k]))d.c[k]=Math.floor(+o.c[k]);if(o.lv&&+o.lv[k]>=1&&+o.lv[k]<=6)d.lv[k]=+o.lv[k]});
  if(o.aw&&typeof o.aw==='object')for(const a in o.aw)if(L.aw[a]&&DAY.test(o.aw[a]))d.aw[a]=o.aw[a];if(Array.isArray(o.dy))d.dy=o.dy.filter(x=>DAY.test(x)).slice(-5)}
 return d}
let S=load();const save=()=>K.gmSave(S);
const lvl=k=>K.isMem()?Math.max(1,Math.min(5,Math.floor(S.lv[k]+1e-6))):1;/* 방문자는 1단계만 */

/* ── 소리: 앱의 피아노·드럼을 예약하고, 화면 표시(mk=[[초,함수]])를 같은 시계에 맞춤. 끝나면 true, 소리를 못 켜면 false, 도중에 멈추면 null ── */
let PID=0,MK=[],CUT=null;
function hush(){PID++;MK.splice(0).forEach(clearTimeout);const c=CUT;CUT=null;K.sndStop();c&&c()}
const run=go=>{hush();const id=PID,on=()=>id===PID;return new Promise(res=>{CUT=()=>res(null);const no=()=>{if(on()){CUT=null;res(false)}};go(on).then(end=>{if(!on())return;if(end==null)return no();MK.push(setTimeout(()=>{CUT=null;res(true)},end))},no)})};
/* ev=[midi(소수 됨),초,길이,크기] */
const song=(ev,mk=[])=>run(async on=>{const r=await X.song(ev,60,on);if(!on()||!r[1])return null;mk.forEach(([t,f])=>MK.push(setTimeout(f,r[0]+t*1000)));return r[0]+Math.max(...ev.map(e=>e[1]+e[2]))*1000+60});
/* ev=[드럼 이름 또는 'tick',초,세기] — 드럼을 못 받으면 박 소리로 */
const DO=new WeakMap(),bus=c=>{let o=DO.get(c);if(!o)DO.set(c,o={c,mg:c.destination});return o};
const beat=(ev,mk=[])=>run(async on=>{const c=await K.actx();let dr=true;try{await K.drumsLoad(c)}catch(e){dr=false}if(!on())return null;const o=bus(c),t0=c.currentTime+.12,of=120+K.latency(c)*1000;
 ev.forEach(([k,t,v])=>k==='tick'?K.tick(c,t0+t,v):dr?K.hit(o,k,t0+t,v):K.tick(c,t0+t,v>.6?2:1));mk.forEach(([t,f])=>MK.push(setTimeout(f,of+t*1000)));return of+Math.max(...ev.map(e=>e[1]))*1000+340});

/* 화면 시간표(말풍선·깜빡임). 화면을 새로 그리거나 떠나면 모두 지움 */
let UT=new Set();const wait=(f,ms)=>{const t=setTimeout(()=>{UT.delete(t);f()},ms);UT.add(t);return t},nowait=t=>{clearTimeout(t);UT.delete(t)},clr=()=>{UT.forEach(clearTimeout);UT.clear()};

/* ── 공룡: 몸 그림 하나를 자세마다 바꿔 보임. 눈 깜빡임(_k)·말하기(_t)·꼬리 흔들기(_v)는 같은 자세의 다른 장 ── */
const PICS='b_dn b_high b_high_k b_high_t b_idle b_idle_k b_idle_t b_no b_no_k b_ok b_ok_k b_ok_t b_pad b_pad_k b_pad_t b_sing b_up b_up_v g_idle g_idle_k g_idle_t g_no g_no_t g_ok g_ok_k g_pad g_pad_k g_pad_t g_sing'.split(' '),HAS=new Set(PICS);
const PRE={},pre=n=>PRE[n]||(PRE[n]=new Promise(ok=>{const im=new Image();im.onload=()=>ok(true);im.onerror=()=>{delete PRE[n];ok(false)};im.src=PIC(n)}));
let DN=[];
const SIGN=(n,x,y,r)=>`<svg class="sg" viewBox="0 0 60 150" style="left:${(x*100-11.25).toFixed(1)}%;top:${((y-.241)*100).toFixed(1)}%;transform:rotate(${r}deg)" aria-hidden="true"><path d="M27 52h6l-.6 80h-4.8z" fill="#dfe6fa" stroke="rgba(16,26,62,.35)"/><circle cx="30" cy="30" r="27" fill="#fff" stroke="rgba(16,26,62,.22)" stroke-width="1.5"/><text x="30" y="41" text-anchor="middle" font-size="31" font-weight="800" fill="#101c44">${n}</text></svg>`;
function dino(ch,host,first){const el=document.createElement('div');el.className='gmD '+ch;el.setAttribute('aria-hidden','true');el.innerHTML='<i class="sh"></i><div class="hp"><div class="bo"><i class="sgH"></i></div></div>';host.append(el);
 const bo=el.querySelector('.bo'),hp=el.querySelector('.hp'),F={};let base='',want='',dead=false,tb=0,tt=0,tw=0;
 const lay=async n=>{if(F[n])return F[n];const im=new Image();im.alt='';im.draggable=false;im.decoding='sync';im.className='o';im.src=PIC(n);F[n]=im;bo.append(im);try{await im.decode()}catch(e){if(!im.complete||!im.naturalWidth){delete F[n];im.remove();return null}}return im};
 const show=async n=>{if(want===n)return;want=n;const im=await lay(n);if(dead||want!==n||!im)return;for(const k in F)F[k].classList.toggle('o',k!==n)};
 const rest=()=>{if(!dead)show(base)},stop=()=>{clearTimeout(tb);clearTimeout(tt);clearTimeout(tw)};
 const blink=()=>{tb=setTimeout(()=>{if(dead)return;if(want===base&&HAS.has(base+'_k')&&!calm()){show(base+'_k');setTimeout(()=>{if(want===base+'_k')rest()},130)}blink()},2200+rnd(3400))};
 const d={el,ch,
  pose(p){stop();base=ch+'_'+p;show(base);['_k','_t','_v'].forEach(s=>HAS.has(base+s)&&lay(base+s));blink();if(p==='up'&&!calm()){let n=0;const wag=()=>{if(dead||base!==ch+'_up')return;show(n++%2?base:base+'_v');tw=setTimeout(wag,n%8?170:900)};tw=setTimeout(wag,250)}return d},
  sign(n){const h=ch==='b'?[.165,.399,-13]:[.839,.347,9];el.querySelector('.sgH').innerHTML=n?SIGN(n,...h):'';return d},
  talk(ms){clearTimeout(tt);if(calm()||!HAS.has(base+'_t'))return d;const e=performance.now()+ms;let o=false;const f=()=>{if(dead)return;if(performance.now()>e)return rest();o=!o;show(o?base+'_t':base);tt=setTimeout(f,o?110+rnd(70):80+rnd(70))};f();return d},
  act(c){if(c&&!calm()){hp.classList.remove('hop','th','sad');void hp.offsetWidth;hp.classList.add(c)}return d},
  kill(){dead=true;stop();el.remove()}};
 DN.push(d);if(first)d.pose(first);return d}
const killD=()=>{DN.splice(0).forEach(d=>d.kill())};
/* 칸 크기에 맞춰 공룡 높이를 정함(그림 비율 520:712, 칸 너비의 1.24배까지 — 넘치는 쪽은 빈 곳) */
const fit=()=>DN.forEach(d=>{const h=d.el.parentElement;if(!h)return;const w=h.clientWidth,H=h.clientHeight;if(w&&H)d.el.style.height=Math.round(Math.min(H,w*(+h.dataset.w||1.24)/.7303))+'px'});
addEventListener('resize',()=>{if(DN.length)fit()});
/* 말풍선: 글자 수만큼 입을 움직임 */
/* 사파리는 '……' 가운데에서도 줄을 바꾸므로, 앞 낱말(중국어·일본어는 앞 글자)과 함께 한 덩어리로 묶음 */
const GLU=LG==='ko'||LG==='en'?/(\S*……)/:/(.?……)/,glue=(p,s)=>{p.textContent='';s.split(GLU).forEach((x,i)=>{if(!x)return;if(i%2){const e=document.createElement('span');e.className='nb';e.textContent=x;p.append(e)}else p.append(x)})};
function say(p,d,text,ms){if(!p)return;glue(p,text);p.hidden=!text;p.classList.remove('in','np');if(LG==='ja'&&text&&p.offsetHeight>parseFloat(getComputedStyle(p).lineHeight)*2+22)p.classList.add('np');/* 일본어: 낱말 단위로 끊다가 세 줄이 되면 보통 줄바꿈으로 */if(text){void p.offsetWidth;p.classList.add('in');d&&d.talk(ms||Math.min(2400,320+text.length*85))}}

/* ── 그림 ── */
let gid=0;
const GOLD=g=>`<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c0903a"/><stop offset=".22" stop-color="#f3d48a"/><stop offset=".4" stop-color="#fff1be"/><stop offset=".56" stop-color="#ddb25a"/><stop offset=".74" stop-color="#a97a2a"/><stop offset="1" stop-color="#f3d48a"/></linearGradient>`;
const STEM='M13 -4C17 -40 9 -66 16 -92C22 -110 44 -104 40 -84';
/* 콩나물(릴스와 같은 모양) */
const spr=(c='',o={})=>`<svg class="sp ${c}" viewBox="-28 -114 78 136" aria-hidden="true"${o.a||''}><path d="${STEM}" fill="none" stroke="rgba(16,26,62,.9)" stroke-width="14" stroke-linecap="round"/><ellipse rx="21" ry="15.5" transform="rotate(-24)" fill="none" stroke="rgba(16,26,62,.9)" stroke-width="4.5"/><path class="st" d="${STEM}" fill="none" stroke="#fffdf0" stroke-width="8.5" stroke-linecap="round"/><ellipse class="hd" rx="19.5" ry="14" transform="rotate(-24)" fill="#f3cf57"/><ellipse cx="-6" cy="-5" rx="5" ry="2.6" transform="rotate(-24 -6 -5)" fill="rgba(255,255,255,.7)"/></svg>`;
/* 황금콩나물 트로피(x: 그림 파일로 쓸 때 xmlns·크기) */
const cup=(x='')=>{const g='gmc'+(++gid);return`<svg class="cup" viewBox="0 0 120 190" aria-hidden="true" ${x}><defs>${GOLD(g)}</defs><g transform="translate(48 122)"><path d="${STEM}" fill="none" stroke="rgba(74,48,8,.55)" stroke-width="16" stroke-linecap="round"/><path d="${STEM}" fill="none" stroke="url(#${g})" stroke-width="12" stroke-linecap="round"/><ellipse rx="25" ry="18" transform="rotate(-24)" fill="url(#${g})" stroke="rgba(74,48,8,.55)" stroke-width="2.5"/><ellipse cx="-8" cy="-7" rx="7" ry="3.5" transform="rotate(-24 -8 -7)" fill="rgba(255,255,255,.75)"/></g><path d="M50 139h20l3 17H47z" fill="url(#${g})" stroke="rgba(74,48,8,.4)" stroke-width="1.5"/><rect x="30" y="156" width="60" height="26" rx="5" fill="#1b2348" stroke="#dcb460" stroke-width="1.5"/><rect x="42" y="163.5" width="36" height="11" rx="2" fill="url(#${g})"/></svg>`};
const IC={p:'<path d="M6.500 9.300a5.700 5.700 0 0 1 11.400 0c0 4.600-4.100 4.900-4.100 8.400a3.100 3.100 0 0 1-5.700 1.700"/><path d="M9.700 9.600a2.500 2.500 0 0 1 5 0c0 1.700-1.700 2-2.300 3.500"/>',r:'<path d="M9.300 4h5.400l4.100 16.500H5.200zM12 16.500L18.600 4.600"/>',s:'<path d="M3 9h18M3 14h18M3 19h18" class="t"/><ellipse cx="10.500" cy="16.500" rx="3.300" ry="2.500" transform="rotate(-20 10.500 16.500)" class="f"/><path d="M12.800 15.800V4"/>',h:'<path d="M14.600 17.500V3.500"/><ellipse cx="11.300" cy="17.800" rx="3.300" ry="2.500" transform="rotate(-20 11.300 17.800)" class="f"/><ellipse cx="11.300" cy="12.600" rx="3.300" ry="2.500" transform="rotate(-20 11.300 12.600)" class="f"/><ellipse cx="11.300" cy="7.400" rx="3.300" ry="2.500" transform="rotate(-20 11.300 7.400)" class="f"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const DRUM='<svg class="dr" viewBox="0 0 90 58" aria-hidden="true"><path d="M5 15v26c0 8 18 14 40 14s40-6 40-14V15z" fill="#b81f27"/><path d="M5 15l14 36M85 15L71 51M32 26l6 29M58 26l-6 29" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"/><ellipse cx="45" cy="15" rx="40" ry="12" fill="#fff" stroke="#cdd4ea" stroke-width="2"/></svg>';
const cnt=(n,c='')=>`<span class="cnt ${c}">${spr()}<b>${n}</b></span>`;
/* 악보 자리(s: C4=28) ↔ 음 */
const NAT=[0,2,4,5,7,9,11],mOf=(s,a=0)=>12*(Math.floor(s/7)+1)+NAT[((s%7)+7)%7]+a,nmS=(s,a=0)=>'CDEFGAB'[((s%7)+7)%7]+(a?'♯':'')+Math.floor(s/7);
const staff=(ns,o={})=>X.staff({clef:o.f?'f':'g',st:9,spu:o.spu||3.5,names:false,notes:ns.map(n=>({s:n.s,acc:n.a?'♯':undefined,ax:0,k:o.k||'q',cls:n.c||''}))}).replace('role="img"','aria-hidden="true"');
/* 한 줄 리듬 악보 + 박 점 네 개. p=[{d:박,r:쉼표}] */
function rhS(p,bad){const X0=30,B=66,x=t=>X0+t*B;let s=`<path d="M8 44H${X0+4*B+4}" class="ln"/><path d="M${X0+4*B+4} 30v28" class="ln"/>`,t=0;const on=p.map(q=>{const v=t;t+=q.d;return v});
 p.forEach((q,i)=>{const a=x(on[i]),b=bad!=null&&Math.floor(on[i]+1e-6)===bad?' bad':'';if(q.r){s+=q.d>=1?`<path class="rs${b}" d="M${a-2} 27l6 8-6 6 6 8c-6-2-9 3-4 7"/>`:`<g class="rq${b}"><circle cx="${a-3}" cy="37" r="3"/><path d="M${a-3} 39q5 0 7-4l-6 21"/></g>`;return}
  s+=`<g class="n${b}" data-t="${on[i]}"><ellipse class="${q.d>=2?'op':'fl'}" cx="${a}" cy="44" rx="7.2" ry="5.2" transform="rotate(-20 ${a} 44)"/><path class="sm" d="M${a+6.6} 42V12"/>${q.d===1.5?`<circle class="fl" cx="${a+13}" cy="41" r="2.4"/>`:''}`;
  const sh=z=>z&&!z.r&&z.d<1,bt=j=>Math.floor(on[j]+1e-6),nx=sh(p[i+1])&&bt(i+1)===bt(i),pv=sh(p[i-1])&&bt(i-1)===bt(i);
  if(sh(q)){if(nx)s+=`<path class="bm" d="M${a+5.6} 13.500H${x(on[i+1])+7.600}"/>`;if(q.d===.25){if(nx&&p[i+1].d===.25)s+=`<path class="bm" d="M${a+5.600} 21.500H${x(on[i+1])+7.600}"/>`;else if(!(pv&&p[i-1].d===.25))s+=`<path class="bm" d="M${a+(nx?6:-3)} 21.500h9"/>`}if(!nx&&!pv)s+=`<path class="sm" d="M${a+6.600} 12q4 9 10 12"/>`}s+='</g>'});
 for(let k=0;k<4;k++)s+=`<circle class="dt${bad===k?' bad':''}" data-b="${k}" cx="${x(k)}" cy="70" r="4"/>`;
 return`<svg class="gmRh" viewBox="0 0 ${X0+4*B+12} 80" aria-hidden="true">${s}</svg>`}

/* ── 문제 만들기: 두 공룡의 답 가운데 하나만 맞음(w = 맞은 쪽 0 공공이·1 룡룡이).
   gr = 칠판의 콩나물 묶음(음높이), ev·mk = 소리와 표시할 묶음·콩나물, ex = 까닭 한 줄. 단계 l은 1~5 — 값은 모두 Claude 제안 ── */
const IV=d=>{const a=Math.abs(d);return a>=1?L.iv[Math.round(a)]:a>.4?L.ivH:L.ivT};
const TY={p:['hi','dir','same','wide'],r:['match','tempo','meter'],s:['note','name'],h:['fit','mood','cnt','move']};
let R=null;/* 지금 하는 판 */
function side(){const a=R.sd;let w=rnd(2);if(a.length>1&&a[a.length-1]===w&&a[a.length-2]===w)w=1-w;a.push(w);return w}/* 같은 쪽이 세 번 이어지지 않게 */
/* 맞은 쪽은 a로, 틀린 쪽은 b로 시작하는 말(…b = 공공이, …g = 룡룡이) */
const two=(w,a,b,o)=>[0,1].map(i=>fill(P((i===w?a:b)+(i?'g':'b')),o&&o[i===w?0:1]));
const nums=()=>[fill(P('nb'),{x:1}),fill(P('ng'),{x:2})];
const chord=(ns,t,d,v=.17)=>ns.map(m=>[m,t,d,v]);
/* 네 박 리듬: 묶음 칸을 골라 채움 */
const CL=[[[1],[1],[2],[-1]],[[1],[2],[-1],[.5,.5],[.5,.5]],[[1],[-1],[.5,.5],[.5,.5],[1.5,.5]],[[1],[.5,.5],[1.5,.5],[-.5,.5],[.5,1,.5]],[[1],[.5,.5],[-.5,.5],[.25,.25,.25,.25],[.5,.25,.25],[1.5,.5],[.5,1,.5]]];
const len=c=>c.reduce((a,x)=>a+Math.abs(x),0),ons=c=>{let t=0;const o=[];c.forEach(x=>{if(x>0)o.push(+t.toFixed(2));t+=Math.abs(x)});return o},patOf=cs=>cs.flat().map(x=>({d:Math.abs(x),r:x<0?1:0}));
function rhy(l){for(let k=0;k<60;k++){const cs=[];let n=0;while(n<4){const c=pick(CL[l-1].filter(c=>len(c)<=4-n));cs.push(c);n+=len(c)}const o=ons(cs.flat());if(cs[0][0]<0||o.length<3||l>1&&o.join()==='0,1,2,3'||RHK.includes(o.join()))continue;RHK.push(o.join());if(RHK.length>5)RHK.shift();return cs}return[[1],[.5,.5],[1],[1]]}
const RHK=[];
/* 한 칸만 바꾼 다른 리듬(들리는 자리가 달라야 함) */
function rhyBad(cs,l){const o=ons(cs.flat()).join(),A=CL[Math.min(4,l)].concat(CL[l-1],[[.5,.5]]),t=[];cs.forEach((c,i)=>A.forEach(a=>{if(len(a)===len(c)&&!(i===0&&a[0]<0)){const z=cs.slice();z[i]=a;if(ons(z.flat()).join()!==o&&ons(z.flat()).length>1)t.push(z)}}));return t.length?pick(t):[[1],[1],[.5,.5],[1]]}
const MAKE={
hi(l){const d=pick([[5,7,9],[3,4,5],[2,3],[1],[.5]][l-1]),a=55+rnd(15),w=side(),m=w?[a,a+d]:[a+d,a];return{w,sg:1,say:nums(),gr:m.map(x=>[x]),ev:[[m[0],0,.85,.24],[m[1],1.05,.95,.24]],mk:[[0,0],[1.05,1]],ex:T('y_hi',{x:w+1,iv:IV(d)})}},
dir(l){const n=[2,3,3,4,5][l-1],d=pick([[5,7],[3,4,5],[2,3,4],[1,2],[1]][l-1]),up=rnd(2),w=side(),m=[60+rnd(7)];while(m.length<n-1){const q=m[m.length-1]+pick([-4,-3,-2,2,3,4,5]);if(q>=56&&q<=74)m.push(q)}m.push(m[m.length-1]+(up?d:-d));return{w,say:two(w,up?'u':'w',up?'w':'u'),gr:[m],ev:m.map((x,i)=>[x,i*.62,i===n-1?1:.6,.24]),mk:m.map((x,i)=>[i*.62,0,i]),ex:T(up?'y_dir1':'y_dir0',{iv:IV(d)})}},
same(l){const d=pick([[4,5],[2,3],[1],[.5],[.34]][l-1]),eq=rnd(2),a=57+rnd(14),b=eq?a:a+(rnd(2)?d:-d),w=side();return{w,say:two(w,eq?'s':'d',eq?'d':'s'),gr:[[a,b]],ev:[[a,0,.8,.24],[b,1,.95,.24]],mk:[[0,0,0],[1,0,1]],ex:eq?T('y_same',{x:K.nName(a).replace('#','♯')}):T('y_diff',{iv:IV(d)})}},
wide(l){const df=[7,5,3,2,1][l-1],a=1+rnd(4),b=a+df,w=side(),z=w?[a,b]:[b,a],s0=55+rnd(5),g=z.map((v,i)=>{const s=s0+(l>2&&i?pick([-2,2,3]):0),dn=l>3&&rnd(2);return dn?[s+v,s]:[s,s+v]});return{w,sg:1,say:nums(),gr:g,ev:[[g[0][0],0,.55,.24],[g[0][1],.55,.75,.24],[g[1][0],1.6,.55,.24],[g[1][1],2.15,.85,.24]],mk:[[0,0,0],[.55,0,1],[1.6,1,0],[2.15,1,1]],ex:T('y_wide',{a:IV(z[0]),b:IV(z[1])})}},
match(l){const cs=rhy(l),bd=rhyBad(cs,l),w=side(),A=ons(cs.flat()),B=ons(bd.flat()),f=Math.min(...A.filter(x=>!B.includes(x)).concat(B.filter(x=>!A.includes(x)))),k=Math.floor(f+1e-6),b=60/[104,100,96,94,90][l-1],pf=[0,1].map(i=>i===w?A:B);
 const one=(i,t0)=>({ev:[['tick',t0,2],['tick',t0+b,1],...[0,1,2,3].map(j=>['tick',t0+(2+j)*b,0]),...pf[i].map(o=>[i?'clave':'conga',t0+(2+o)*b,.95])],mk:[[t0,'who',i],...[0,1,2,3].map(j=>[t0+(2+j)*b,'bt',j]),...pf[i].map(o=>[t0+(2+o)*b,'th',i])]}),J=(...a)=>({ev:a.flatMap(x=>x.ev),mk:a.flatMap(x=>x.mk).sort((x,y)=>x[0]-y[0])});
 return{w,own:1,drum:1,say:[P('mb'),P('mgq')],rh:patOf(cs),bad:k,all:J(one(0,0),one(1,6*b+.25)),each:[one(0,0),one(1,0)],ex:T('y_match',{x:L.nth[k+1]})}},
tempo(l){const p=[.42,.32,.23,.16,.11][l-1],sl=l>1&&rnd(2),tr=rnd(2)?'e':sl?'l':'f',fk=tr==='e'?(sl?'l':'f'):'e',w=side(),b=60/(96+rnd(26)),n=9,t=[0];for(let i=1;i<n;i++){const q=tr==='e'?0:p*Math.max(0,i-3)/(n-4);t.push(t[i-1]+b/(tr==='l'?1-q:1+q))}
 return{w,say:two(w,tr,fk),dots:t.map(()=>0),tm:t,dr:1,ev:t.map(x=>['conga',x,.95]),mk:t.map((x,i)=>[x,'dt',i]),ex:tr==='e'?T('y_even'):T(tr==='f'?'y_fast':'y_slow',{x:Math.round(p*100)})}},
meter(l){const pr=shuf([[2,3],[3,4],[4,5],[5,6],[6,7]][l-1]),n=pr[0],w=side(),g=n<5?3:2,N=n*g+1,b=n<4?.5:.42,hi=l>3?.9:1,lo=l>3?.6:.42,x=i=>L.bt[pr[i===w?0:1]];
 return{w,say:[fill(P('mb2'),{x:x(0)}),fill(P('mg'),{x:x(1)})],dots:Array.from({length:N},(_,i)=>i%n?0:1),dr:1,ev:Array.from({length:N},(_,i)=>i%n?[['clave',i*b,lo]]:[['clave',i*b,hi],['conga',i*b,1]]).flat(),mk:Array.from({length:N},(_,i)=>[i*b,'dt',i]),ex:T('y_meter',{x:L.bt[n]})}},
note(l){const n=[3,4,4,5,5][l-1],a=[pick([28,30,32])];while(a.length<n){const q=a[a.length-1]+pick(l>2?[-3,-2,-1,1,2,3]:[-2,-1,1,2]);if(q>=28&&q<=35)a.push(q)}
 let j,A=a.map(s=>({s,a:0})),B;if(l<5){const k=[3,2,1,1][l-1];let c=[];for(let i=1;i<n;i++)[k,-k].forEach(v=>{const q=a[i]+v;if(q>=27&&q<=37&&q!==a[i-1]&&q!==a[i+1])c.push([i,q])});if(!c.length)for(let i=1;i<n;i++)c.push([i,a[i]+4]);const z=pick(c);j=z[0];B=A.map((x,i)=>i===j?{s:z[1],a:0}:x)}
 else{const c=a.map((s,i)=>i).filter(i=>i&&[0,1,3,4,5].includes(a[i]%7)&&!a.includes(a[i],i+1)/* 뒤에 같은 자리 음이 또 나오면 ♮이 필요하므로 뺌 */&&mOf(a[i],1)!==mOf(a[i-1])&&(i===n-1||mOf(a[i],1)!==mOf(a[i+1])));j=c.length?pick(c):n-1;const sh=rnd(2),q=c.length?A[j]:{s:33,a:0};A=A.map((x,i)=>i===j?{s:q.s,a:sh}:x);B=A.map((x,i)=>i===j?{s:q.s,a:1-sh}:x)}
 const w=side(),m=A.map(x=>mOf(x.s,x.a));return{w,say:two(w,'r','r'),st:w?[B,A]:[A,B],j,gr2:m,ev:m.map((x,i)=>[x,i*.62,i===n-1?1:.6,.24]),mk:m.map((x,i)=>[i*.62,'nt',i]),ex:T('y_note',{x:L.nth[j+1]})}},
name(l){const f=l===4||l===5&&rnd(2),r=l===1?[30,38]:l===2?[28,40]:l===3?[25,43]:f?[l===4?16:14,l===4?28:30]:[25,43];let s;const k=[3,2,1,1,1][l-1];do{s=r[0]+rnd(r[1]-r[0]+1)}while(NMK.includes(s));NMK.push(s);if(NMK.length>4)NMK.shift();
 const a=l===5&&rnd(2)&&[0,1,3,4,5].includes(s%7)?1:0,o=s+(rnd(2)?k:-k),w=side();return{w,mute:1,say:two(w,'x','x',[{x:nmS(s,a)},{x:nmS(o,a&&[0,1,3,4,5].includes(o%7)?1:0)}]),one:{s,a,f},ev:[[mOf(s,a),0,1.1,.24]],mk:[[0,'nt',0]],ex:T('y_name',{x:nmS(s,a)})}},
fit(l){const th=l===3||l===5,y=rnd(2),w=side(),b=57+rnd(8);let ns;if(th)ns=(y?(l===3?[[0,4,7],[0,3,7],[0,4,9]]:[[0,3,8],[0,5,9],[0,4,9],[0,5,8]]):(l===3?[[0,1,7],[0,4,5],[0,6,7],[0,3,4]]:[[0,1,5],[0,4,5],[0,7,8],[0,5,6],[0,2,3]]));else ns=(y?[[4,7,12],[3,4,7,9],0,[3,4,8,9]][l-1]:[[1],[1,2,11],0,[2,6,11]][l-1]).map(x=>[0,x]);
 const m=pick(ns).map(x=>b+x),sep=l<3,t=sep?1.15:0;return{w,ask:th?'q_fit3':'q_fit',say:two(w,y?'t':'c',y?'c':'t'),gr:[m],mood:y?'ft':'cl',ev:(sep?[[m[0],0,.5,.22],[m[1],.55,.5,.22]]:[]).concat(chord(m,t,1.8)),mk:(sep?[[0,0,0],[.55,0,1]]:[]).concat([[t,0]]),ex:th?T(y?'y_fit3':'y_clash3'):T(y?'y_fit':'y_clash',{iv:IV(m[1]-m[0])})}},
cnt(l){const pr=shuf([[1,2],[2,3],[2,3],[3,4],[3,4]][l-1]),n=pr[0],w=side(),b=57+rnd(8),m=pick([0,[[0]],l<2?[[0,4],[0,3],[0,9]]:l<3?[[0,4],[0,7],[0,3],[0,9]]:[[0,5],[0,3],[0,4],[0,8]],[[0,4,7],[0,3,7],[0,4,9],[0,5,9]],[[0,4,7,11],[0,3,7,10],[0,4,7,14],[0,3,7,14]]][n]).map(x=>b+x);return{w,say:two(w,'k'+n,'k'+pr[1]),pot:n,gr2:m,ev:chord(m,0,1.9,n<3?.2:.16),mk:[[0,'pt',0]],ex:L.y_cnt[n]}},
mood(l){const y=rnd(2),w=side(),b=55+rnd(9),q=y?4:3,m=(l===3||l===5?pick([[0,q,7],[q,7,12],[7,12,12+q]]):l===4?[0,7,12+q]:[0,q,7]).map(x=>b+x-(l===3||l===5?3:0)),sep=l===1,d=l===5?.8:1.8;return{w,say:two(w,y?'o':'v',y?'v':'o'),gr:[m],ev:(sep?m.map((x,i)=>[x,i*.42,.42,.22]):[]).concat(chord(m,sep?1.35:0,d)),mk:(sep?m.map((x,i)=>[i*.42,0,i]):[]).concat([[sep?1.35:0,0]]),ex:T(y?'y_maj':'y_min')}},
move(l){const eq=rnd(2),w=side(),b=55+rnd(9),a=(l===5?pick([[0,4,7,11],[0,3,7,10]]):pick([[0,4,7],[0,3,7],[0,5,9]])).map(x=>b+x),d=[[3,4],[2],[1],[1],[1]][l-1];let c=a.slice(),j=-1,dv=0;if(!eq){const o=[];a.forEach((x,i)=>{if(l<4&&i!==a.length-1||l===5&&(i===0||i===3))return;d.forEach(v=>[v,-v].forEach(z=>{if(!a.includes(x+z)&&(i===0||x+z>a[i-1])&&(i===a.length-1||x+z<a[i+1]))o.push([i,z])}))});const z=o.length?pick(o):[a.length-1,2];j=z[0];dv=z[1];c[j]+=dv}
 return{w,say:two(w,eq?'s':'d',eq?'d':'s'),gr:[a,c],mv:j,ev:chord(a,0,1.15).concat(chord(c,1.45,1.5)),mk:[[0,0],[1.45,1]],ex:eq?T('y_mv0'):T('y_mv',{iv:IV(dv)})}}};
const NMK=[];
/* 한 판의 차례: 섞어서 = 네 종류 하나씩 + 직접, 한 종류 = 그 종류 넷 + 직접. 직접은 n 따라 부르기 · s 악보 보고 부르기 · h 화음 얹기 · t 두드리기(방문자는 n·t) */
function order(kind){if(kind!=='mix')return[kind,kind,kind,kind,'x'+{p:'n',r:'t',s:'s',h:'h'}[kind]];const x=K.isMem()?['t','n','s','h']:['t','n'];return[...(S.rd?shuf(KD):KD),'x'+x[S.rd%x.length]]}
function makeQ(k){const t=S.rd===0&&R.kind==='mix'?TY[k][0]:bag('t'+k,TY[k]),q=MAKE[FORCE||t](lvl(k));q.k=k;q.t=FORCE||t;FORCE=null;q.ask=q.ask||'q_'+q.t;return q}
let FORCE=null;/* 검사용: 다음 문제의 종류 */

/* 빠르게 두 번 누르면 새로 나온 버튼까지 눌리므로, 화면이 바뀐 뒤 0.35초 동안의 누름은 안 받음 */
let LK=0;const lock=()=>{LK=performance.now()+350};
document.addEventListener('click',e=>{if(performance.now()<LK&&e.target.closest&&e.target.closest('#gmWrap,#tabbar')){e.preventDefault();e.stopPropagation()}},true);
/* ── 첫 화면 ── */
const quiet=()=>{hush();clr();if(K.micOn())K.stopLive()};
function home(){quiet();killD();R=null;document.body.classList.remove('gmPlay');const w=W(),m=K.isMem();w.className='gm';
 w.innerHTML=`<div class="gt"><h2 class="pgT">${T('t')}</h2><a class="cntA" href="#game-prize" aria-label="${T('cntA',{n:S.n})}">${cnt(S.n)}</a></div>
 <div class="gmSt gmHo"><i class="flo"></i><div class="dh b" data-w="1.3"></div><div class="dh g" data-w="1.3"></div><p class="gmS l" hidden></p><p class="gmS r" hidden></p><button type="button" class="hmCta gmGo" id="gmGo">▶ ${T('go')}</button></div>
 <div class="gmK">${KD.map(k=>`<button type="button" class="gmR${m?'':' lockd'}" data-k="${k}">${ic(k)}<span><b>${T('c_'+k)}</b><small>${T('lv',{n:lvl(k)})}</small></span></button>`).join('')}</div>`;
 const h=[...w.querySelectorAll('.dh')],b=dino('b',h[0],'pad').sign(1),g=dino('g',h[1],'pad').sign(2),p=[...w.querySelectorAll('.gmS')];fit();
 let fst=true,t1=0,t2=0;const chat=()=>{nowait(t1);nowait(t2);const l=fst?L.home[0]:bag('home',L.home.slice(1));fst=false;say(p[1],null,'');say(p[0],b,l[0]);t1=wait(()=>say(p[1],g,l[1]),600+l[0].length*70);t2=wait(chat,8200)};t2=wait(chat,350);
 h.forEach((e,i)=>e.onclick=()=>{(i?g:b).act('hop');chat()});/* 공룡을 누르면 다음 말 */
 $('#gmGo').onclick=()=>go('mix');w.querySelectorAll('.gmR').forEach(x=>x.onclick=()=>go(x.dataset.k));
 wait(()=>PICS.forEach(pre),900)}
let FR=false;/* 첫 화면에서 들어온 판이면 ✕ = 뒤로 가기(기록이 쌓이지 않게) */
function go(kind){if(kind!=='mix'&&!K.isMem())return K.gate();lock();K.actx().catch(()=>{});/* 누른 순간 소리를 켬(iPhone) */X.pre();
 R={kind,i:-1,sd:[],ok:0,got:0,hint:0,dots:[],ord:order(kind),q:null,cs:null,x:null};if(location.hash==='#game-play')play();else{FR=location.hash==='#game';location.hash='game-play'}}
const out=()=>{if(FR){const r=R;FR=false;history.back();setTimeout(()=>{if(H==='game-play'&&R===r)location.replace('#game')},400)}/* 뒤로 가기가 막힌 곳(앱 안 브라우저 등) */else location.replace('#game')};

/* ── 한 판 ── */
const Q=s=>W().querySelector(s);
function play(){quiet();killD();document.body.classList.add('gmPlay');const w=W();w.className='gm';R.cs=null;
 w.innerHTML=`<div class="gmP"><div class="gmQ"><button type="button" class="gmX" aria-label="${T('x')}">${ic('x')}</button><span class="gmDt" role="img"></span>${cnt(0,'gmN')}</div><h2 class="gmA" tabindex="-1"></h2><div class="gmM"></div><div class="gmZ"></div></div>`;
 Q('.gmX').onclick=out;scrollTo(0,0);next()}
function dots(){const d=Q('.gmDt');d.setAttribute('aria-label',T('dot',{n:Math.min(5,R.i+1)}));d.innerHTML=[0,1,2,3,4].map(i=>`<i class="${R.dots[i]||(i===R.i?'c':'')}"></i>`).join('');Q('.gmN b').textContent='+'+R.got}
const ask=t=>{const a=Q('.gmA');a.textContent=t;a.focus({preventScroll:true})};
const zone=h=>{lock();const z=Q('.gmZ');z.innerHTML=h;return z};
function next(){lock();hush();clr();R.i++;R.q=R.x=null;if(R.i>=5)return fin();const k=R.ord[R.i];dots();if(k[0]==='x')direct(k[1]);else quiz(makeQ(k))}
/* 칠판: 콩나물 묶음 · 점 · 리듬 악보 · 오선 */
function board(q){const B=Q('.gmB');let h='',c='';
 const sps=(g,i)=>g.map((m,j)=>spr('',{a:` data-g="${i}" data-j="${j}" data-m="${m}"`})).join('');
 if(q.gr){c='gr n'+Math.max(...q.gr.map(g=>g.length))+(q.gr.length>1?' tw':'');h=q.gr.map((g,i)=>`<span class="gp">${q.sg?`<b class="no">${i+1}</b>`:''}<span class="ss">${sps(g,i)}</span></span>`).join('')}
 else if(q.pot){c='pt';h=`<span class="pot"><span class="ss">${sps(q.gr2,0)}</span><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M14 14h92l-8 44a8 8 0 0 1-8 7H30a8 8 0 0 1-8-7z" fill="#8a5a44"/><rect x="8" y="6" width="104" height="13" rx="6.500" fill="#a5705a"/><text x="60" y="50" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">?</text></svg></span>`}
 else if(q.dots){c='ds';h=`<span class="dl">${q.dots.map((_,i)=>`<i data-i="${i}" style="left:${(i/(q.dots.length-1)*100).toFixed(2)}%"></i>`).join('')}</span>`}
 else if(q.rh){c='rh';h=rhS(q.rh)}
 else if(q.st){c='s2';h=q.st.map(n=>`<span class="sf">${staff(n)}</span>`).join('')}
 else if(q.one){c='s1';h=`<span class="sf">${staff([q.one],{f:q.one.f,k:'w',spu:5})}</span>`}
 B.className='gmB gmPp '+c;B.innerHTML=h;B.setAttribute('aria-label',T(q.mute?'lis':'again'));B.disabled=!!q.mute}
const restart=(e,c)=>{e.classList.remove(c);void e.getBoundingClientRect();e.classList.add(c)};
function mark(q,a,b){const B=Q('.gmB');if(!B||R.q!==q)return;const qa=s=>B.querySelectorAll(s),cs=R.cs;
 if(typeof a==='number'){qa('.sp.on').forEach(e=>e.classList.remove('on'));qa('.gp').forEach((e,i)=>e.classList.toggle('on',i===a&&q.gr.length>1));qa(`[data-g="${a}"]${b==null?'':`[data-j="${b}"]`}`).forEach(e=>restart(e,'on'))}
 else if(a==='nt'){qa('.nt.sel').forEach(e=>e.classList.remove('sel'));qa(`.nt[data-i="${b}"]`).forEach(e=>e.classList.add('sel'))}
 else if(a==='dt'){qa('.dl i').forEach((e,i)=>e.classList.toggle('on',i===b));cs&&cs.forEach(c=>c.d.act('th'))}
 else if(a==='bt')qa('.dt').forEach(e=>e.classList.toggle('on',+e.dataset.b===b));
 else if(a==='pt')qa('.pot').forEach(e=>restart(e,'on'));
 else if(a==='who'){cs.forEach((c,i)=>c.el.classList.toggle('pl',i===b));qa('.dt.on').forEach(e=>e.classList.remove('on'))}
 else if(a==='th'){cs[b].d.act('th');const d=cs[b].el.querySelector('.dr');d&&restart(d,'on')}}
const unmark=()=>{const w=W();w.querySelectorAll('.gmB .on,.gmB.on').forEach(e=>e.classList.remove('on'));w.querySelectorAll('.nt.sel').forEach(e=>e.classList.remove('sel'));w.querySelectorAll('.gmC.pl').forEach(e=>e.classList.remove('pl'))};
const mks=(q,m)=>m.map(([t,a,b])=>[t,()=>mark(q,a,b)]);
async function playQ(){const q=R&&R.q;if(!q)return;unmark();if(q.mute&&!q.done)return opn(q);
 const r=q.all?await beat(q.all.ev,mks(q,q.all.mk)):q.dots?await beat(q.ev,mks(q,q.mk)):await song(q.ev,mks(q,q.mk));if(r===null||!R||R.q!==q)return;unmark();if(!q.done)opn(q)}
async function own(i){const q=R&&R.q;if(!q||!q.each)return;unmark();const r=await beat(q.each[i].ev,mks(q,q.each[i].mk));if(r===null||!R||R.q!==q)return;unmark();if(!q.done)opn(q)}
/* 문제 하나: 소리 → 룡룡이는 바로, 공공이는 한참 뒤에 답을 말함 → 맞은 공룡 고르기 */
function quiz(q){R.q=q;ask(T(q.ask));const M=Q('.gmM');
 if(!R.cs){killD();M.className='gmM';M.innerHTML=`<button type="button" class="gmB gmPp"></button><div class="gmCs">${['b','g'].map((c,i)=>`<div class="gmC ${c}"><i class="flo"></i><div class="dh"></div>${DRUM}<p class="gmS ${i?'r':'l'}" hidden></p><button type="button" class="gmPk"></button><span class="nm">${T(c)}</span><button type="button" class="gmE">▶ ${T(c)}</button></div>`).join('')}</div>`;
  Q('.gmB').onclick=()=>{if(R.q&&!R.q.done)S.ag++;playQ()};
  R.cs=[...M.querySelectorAll('.gmC')].map((el,i)=>{el.querySelector('.gmPk').onclick=()=>ans(i);el.querySelector('.gmE').onclick=()=>own(i);return{el,d:dino(i?'g':'b',el.querySelector('.dh')),p:el.querySelector('.gmS'),pk:el.querySelector('.gmPk')}})}
 board(q);R.cs.forEach((c,i)=>{c.el.className='gmC '+(i?'g':'b')+(q.each?' ow':'')+(q.drum?' dm':'');say(c.p,null,'');c.pk.disabled=true;c.pk.setAttribute('aria-label',T(i?'g':'b'));c.d.pose(q.sg?'pad':'idle').sign(q.sg?i+1:0)});
 const z=zone(`<p class="gmT">${T(q.mute?'tap':'lis')}</p><div class="gmBs">${q.mute?'':`<button type="button" class="gmBt" data-a="re">${T('again')}</button>`}<button type="button" class="gmBt" data-a="hi" disabled>${T('hint')}</button></div>`);
 const re=z.querySelector('[data-a=re]');if(re)re.onclick=()=>{if(!q.done)S.ag++;playQ()};z.querySelector('[data-a=hi]').onclick=()=>hint(q);fit();wait(playQ,q.mute?250:450)}
function opn(q){if(q.open||q.done)return;q.open=true;const c=R.cs;c.forEach((x,i)=>{x.pk.disabled=false;x.pk.setAttribute('aria-label',`${T(i?'g':'b')}: ${q.say[i]}`)});const h=Q('[data-a=hi]');if(h)h.disabled=false;const t=Q('.gmT');if(t)t.textContent=T('tap');
 wait(()=>say(c[1].p,c[1].d,q.say[1]),90);wait(()=>say(c[0].p,c[0].d,q.say[0]),700);q.at=performance.now()}
/* 힌트: 공공이 꼬리는 거짓말을 못 함(올라가면 공공이가 맞음). 보면 콩나물은 꼬리 것 */
function hint(q){if(!q.open||q.done||q.hint)return;q.hint=1;R.hint++;Q('[data-a=hi]').disabled=true;clr();const c=R.cs,u=q.w===0;c[0].d.sign(0).pose(u?'up':'dn');say(c[0].p,c[0].d,T(u?'hU':'hD'));wait(()=>say(c[1].p,c[1].d,T('hG')),1100);wait(()=>{say(c[0].p,null,q.say[0]);say(c[1].p,null,q.say[1])},4200)}
/* 답한 뒤 칠판에 까닭을 그대로 보여 줌: 높은 음은 위로, 바뀐 음·박은 색으로, 빨라진 박은 간격으로 */
function reveal(q){const B=Q('.gmB');B.disabled=false;B.setAttribute('aria-label',T('again'));B.classList.add('rv');const g=q.gr||q.pot&&[q.gr2];
 if(g){const a=g.flat(),lo=Math.min(...a),hi=Math.max(...a);B.querySelectorAll('.sp').forEach(e=>e.style.setProperty('--y',hi>lo?((+e.dataset.m-lo)/(hi-lo)).toFixed(3):0))}
 if(q.mood)B.classList.add(q.mood);if(q.mv>=0)B.querySelectorAll(`[data-j="${q.mv}"]`).forEach(e=>e.classList.add('mv'));
 if(q.sg)B.querySelectorAll('.gp').forEach((e,i)=>e.classList.add(i===q.w?'yes':'dim'));
 if(q.tm){const n=q.tm[q.tm.length-1];B.querySelectorAll('.dl i').forEach((e,i)=>e.style.left=(q.tm[i]/n*100).toFixed(2)+'%')}
 if(q.t==='meter')B.querySelectorAll('.dl i').forEach((e,i)=>e.classList.toggle('st',!!q.dots[i]));
 if(q.rh)B.innerHTML=rhS(q.rh,q.bad);
 if(q.st)B.innerHTML=q.st.map((n,i)=>`<span class="sf ${i===q.w?'yes':'dim'}">${staff(n.map((x,j)=>j===q.j?{...x,c:i===q.w?'dn':'gmX'}:x))}</span>`).join('')}
const plus=()=>`<span class="pl1">${spr()}+1</span>`;
function result(ok,txt,ex){const z=zone(`<div class="gmRr" role="status"><p class="gmRs ${ok?'y':'n'}">${txt}</p><p class="gmEx">${ex}</p></div><button type="button" class="hmCta gmNx">${T(R.i<4?'next':'res')}</button>`),b=z.querySelector('.gmNx');b.onclick=next;b.focus({preventScroll:true})}
/* 방문자는 1단계 문제만 풀므로 2단계로 올라가지 않음(가입하는 순간 갑자기 어려워지지 않게) */
const lvUp=(k,ok)=>{const v=S.lv[k],m=K.isMem();if(m||v<2)S.lv[k]=ok?Math.min(m?5.99:1.99,v+.25):Math.max(1,v-.35)};
function ans(i){const q=R&&R.q;if(!q||q.done||!q.open)return;q.done=1;const quick=performance.now()-q.at<3000,ok=i===q.w,o=1-i,c=R.cs;hush();clr();unmark();
 if(ok){R.ok++;if(!q.hint){R.got++;S.n++;S.c[q.k]++;lvUp(q.k,true);if(quick)S.fa++}if(!i)S.tr++}else lvUp(q.k,false);
 R.dots[R.i]=ok?'y':'n';save();dots();if(ok&&!q.hint)restart(Q('.gmN'),'up');
 c.forEach((x,j)=>{x.pk.disabled=true;x.el.classList.add(j===q.w?'w':'z');x.d.sign(0)});
 c[i].d.pose(ok?'ok':'no').act(ok?'hop':'sad');c[o].d.pose(ok?'no':'idle');
 say(c[o].p,null,'');say(c[i].p,c[i].d,P((ok?'r':'z')+(i?'G':'B')));wait(()=>say(c[o].p,c[o].d,P((ok?'o':'n')+(o?'G':'B'))),1250);
 reveal(q);result(ok,ok?(q.hint?T('tail'):P('ok')+plus()):T('no',{w:T(q.w?'g':'b')}),q.ex);
 (ok?song([[79,0,.09,.08],[84,.1,.3,.09]]):beat([['congam',0,.7]])).then(r=>{if(r&&q.mute&&R&&R.q===q)wait(playQ,150)})}

/* ── 마지막 문제: 직접 부르기(n 따라 부르기 · s 악보 보고 · h 화음 얹기)·두드리기(t) ──
   공공이가 탄 발판이 내 목소리 높이를 따라 움직이고, 점선 칸에 0.28초 맞추면 그 칸에 올라섬. 옥타브는 안 따짐(±50센트). 소리는 안 들리는 동안만 들음 */
const XK={n:'p',s:'s',h:'h',t:'r'},HOLD=.28;
function direct(t){R.q=null;R.cs=null;killD();if(t==='t')return tapQ();const l=lvl(XK[t]),M=Q('.gmM');let m,base=null,st=null;
 if(t==='n')m=l<3?pick([[60,64,67],[62,65,69],[60,62,64],[64,65,67],[65,69,72]]):(()=>{const a=[59+rnd(5)];while(a.length<3)a.push(a[a.length-1]+1+rnd(l>3?6:4));return a})();
 else if(t==='s'){const n=[3,3,4,4,5][l-1],a=[pick([28,30,32])];while(a.length<n){const q=a[a.length-1]+pick(l>2?[-3,-2,-1,1,2,3]:[-1,1,2]);if(q>=28&&q<=35)a.push(q)}st=a.map(s=>({s,a:0}));m=a.map(s=>mOf(s))}
 else{base=57+rnd(8);m=[base+(l<3?4:pick([3,4])),base+7]}
 const X0=R.x={t,m,base,st,i:0,live:false,mute:0};ask(T(t==='n'?'q_singN':t==='s'?'q_singS':'q_singH'));
 M.className='gmM';M.innerHTML=`${st?`<div class="gmB gmPp s1"><span class="sf">${staff(st,{spu:4.4})}</span></div>`:''}<div class="gmSt gmLd"><i class="flo"></i>${m.map(()=>'<i class="stp"></i>').join('')}<div class="lf"><div class="dh" data-w="1"></div><i class="pf"></i></div><div class="gg"><div class="dh" data-w="1"></div></div><p class="gmS l" hidden></p><p class="gmS r" hidden></p></div>`;
 X0.b=dino('b',M.querySelector('.lf .dh'),'high');X0.g=dino('g',M.querySelector('.gg .dh'),'pad');X0.pb=M.querySelector('.gmS.l');X0.pg=M.querySelector('.gmS.r');
 xLay();say(X0.pb,X0.b,P('s0'));xZone('mic')}
/* 발판·칸의 자리 */
function xLay(){const x=R&&R.x,s=W()&&Q('.gmLd');if(!x||!s||!x.m)return;const H=s.clientHeight,wd=s.clientWidth,bh=Math.max(84,Math.min(160,H*.46)),bw=bh*.7303,lo=Math.min(...x.m),hi=Math.max(...x.m),rg=Math.max(18,H-bh-104),n=x.m.length;x.U=Math.max(8,Math.min(15,rg/6));
 x.pos=x.m.map((m,i)=>({x:bw/2+8+(wd*.66-bw-4)*(n>1?i/(n-1):0),y:30+(hi>lo?(m-lo)/(hi-lo):.5)*rg}));
 s.querySelectorAll('.stp').forEach((e,i)=>{e.style.left=x.pos[i].x+'px';e.style.bottom=x.pos[i].y-14+'px'});
 const lf=s.querySelector('.lf'),gg=s.querySelector('.gg');lf.style.width=gg.style.width=bw+'px';lf.style.height=gg.style.height=bh+'px';fit();if(x.py==null)x.py=16;xPut()}
const xPut=()=>{const x=R.x,p=x.pos[Math.min(x.i,x.m.length-1)],e=Q('.lf');if(e){e.style.left=p.x+'px';e.style.bottom=x.py+'px'}};
function xZone(k,w){const x=R.x,z=zone(k==='mic'?`<p class="gmT">${T('climb')}</p><button type="button" class="hmCta" data-a="mic">${T('mic')}</button><button type="button" class="gmLk" data-a="can">${T('can')}</button>`
  :k==='no'?`<p class="gmT" role="alert"></p><button type="button" class="hmCta" data-a="mic">${T('mic')}</button><button type="button" class="gmLk" data-a="can">${T('can')}</button>`
  :`<p class="gmT" role="status">${T('climb')}</p><div class="gmBs"><button type="button" class="gmBt" data-a="re">${T(x.t==='s'?'ref1':'again')}</button><button type="button" class="gmBt" data-a="quit">${T('quit')}</button></div>`),on=(a,f)=>{const b=z.querySelector(`[data-a=${a}]`);if(b)b.onclick=f};
 if(k==='no')z.querySelector('.gmT').textContent=w||T('micNo');on('mic',xMic);on('can',()=>{quiet();R.x=null;R.ord[4]='xt';say(x.pg,null,'');killD();tapQ(true)});on('re',()=>xRef(true));on('quit',()=>xEnd(false,T('y_quit'),true))}
async function xMic(){const x=R.x,b=Q('[data-a=mic]');b.disabled=true;b.textContent=T('micW');K.actx().catch(()=>{});try{await K.startLive()}catch(e){}if(!R||R.x!==x){K.stopLive();return}
 if(!K.micOn()){/* 까닭(막힘·앱 안 브라우저…)은 앱이 #status에 적어 둠 → 제목을 가리지 않게 버튼 위로 옮김 */const s=$('#status'),w=s&&s.classList.contains('micErr')?s.textContent.trim():'';if(w)s.classList.remove('micErr');return xZone('no',w)}x.live=true;xZone('on');xRef();xLoop()}
/* 부를 음 들려주기: 룡룡이 음(n) · 첫 음(s) · 룡룡이 음 다음에 얹을 음(h) */
async function xRef(again){const x=R.x,i=x.i,m=x.m[x.t==='s'&&again?0:i];x.mute=Infinity;x.g.pose('sing');const t=Q('.gmT');if(t)t.textContent=T('lis');
 const r=await song(x.t==='h'?[[x.base,0,.75,.24],[m,.8,1,.26]]:[[m,0,1,.26]]);if(r===null||!R||R.x!==x)return;x.g.pose('pad');x.mute=performance.now()+220;x.hd=0;x.qt=performance.now();if(t)t.textContent=T('now')}
function xLoop(){const x=R.x;let last=performance.now(),off=0,tip=0;x.hd=0;x.qt=last;
 const f=()=>{if(!R||R.x!==x||!x.live)return;if(!K.micOn()){x.live=false;hush();x.g.pose('pad');return xZone('mic')}/* 전화 등으로 마이크가 꺼짐 */
  const now=performance.now(),dt=Math.min(.06,(now-last)/1000);last=now;const p=x.pos[x.i],fr=K.lastF();if(fr&&fr!==x.fr){x.fr=fr;x.ft=now}const v=now>x.mute&&now-(x.ft||0)<200?fr:null;/* 0.2초 넘게 새 소리가 안 오면 조용한 것으로 */let to=Math.max(12,p.y-3.4*x.U);
  if(v&&v.m!=null){const d=(((v.m-x.m[x.i])%12)+18)%12-6;x.qt=now;to=p.y+Math.max(-3.4,Math.min(2.6,d))*x.U;x.d=d;if(Math.abs(d)<=.5){x.hd+=dt;off=0}else{x.hd=Math.max(0,x.hd-dt*1.5);off+=dt}
   if(off>.55&&now-tip>1700){tip=now;off=0;say(x.pg,x.g,P(d<0?'sL':'sH'),500)}}
  else x.hd=Math.max(0,x.hd-dt*.5);
  if(now>(x.fly||0)){x.py+=(to-x.py)*Math.min(1,dt*9);xPut()}
  const e=W().querySelectorAll('.stp')[x.i];if(e)e.style.setProperty('--h',Math.min(1,x.hd/HOLD).toFixed(2));
  if(x.hd>=HOLD)xHit();else if(x.t!=='s'&&now>x.mute&&now-x.qt>7000){x.qt=now+1e9;xRef()}
  requestAnimationFrame(f)};requestAnimationFrame(f)}
async function xHit(){const x=R.x,i=x.i,e=W().querySelectorAll('.stp')[i];e.classList.add('ok');x.hd=0;x.py=x.pos[i].y;xPut();x.b.act('hop');const s=W().querySelectorAll('.gmB .nt')[i];if(s&&x.st)s.classList.add('dn');x.mute=Infinity;say(x.pg,null,'');
 if(x.t==='h'){const r=await song(chord([x.base,x.m[i]],.05,1.3,.22));if(r===null||!R||R.x!==x)return}/* 얹은 화음을 함께 들려줌 */
 if(i===x.m.length-1)return xEnd(true,x.t==='h'?T('y_singH',{iv:L.iv[7]}):T(x.t==='s'?'y_sing':'y_singN'));
 say(x.pb,x.b,P('sS'));x.i++;x.fly=performance.now()+430;const l=Q('.lf');l.classList.add('fly');xPut();setTimeout(()=>l.classList.remove('fly'),430);
 if(x.t==='s')x.mute=performance.now()+180;else wait(()=>{if(R&&R.x===x)xRef()},480)}
function xEnd(ok,ex,quit){const x=R.x;x.live=false;hush();clr();if(K.micOn())K.stopLive();const k=XK[x.t];
 if(ok){R.ok++;R.got++;S.n++;S.c[k]++;S.sg++;lvUp(k,true)}R.dots[4]=ok?'y':'o';save();dots();if(ok)restart(Q('.gmN'),'up');
 x.b.pose('high');x.g.pose(ok?'ok':'pad').act(ok?'hop':'');say(x.pg,x.g,ok?P('sEg'):'');wait(()=>say(x.pb,x.b,P(ok?'sE':'sQ')),ok?1000:100);
 result(ok,ok?P('ok')+plus():T('quit'),ex);if(ok)song(x.t==='h'?chord([x.base,...x.m],0,2,.2):x.m.map((m,i)=>[m,i*.4,i===x.m.length-1?1.1:.4,.24]))}

/* 두드리기: 네 박 세고 → 악보대로. 음마다 가까운 두드림 하나(창 0.09~0.17초), 70% 넘게 맞고 군더더기가 적으면 맞음 */
function tapQ(sw){const l=lvl('r'),cs=rhy(l),on=ons(cs.flat()),bpm=[92,88,84,84,80][l-1],M=Q('.gmM');R.x=null;const q=R.tp={on,b:60/bpm,cs};ask(T('q_tap'));
 M.className='gmM';M.innerHTML=`<button type="button" class="gmB gmPp rh" aria-label="${T('ref')}">${rhS(patOf(cs))}</button><div class="gmCs">${['b','g'].map((c,i)=>`<div class="gmC ${c} dm"><i class="flo"></i><div class="dh"></div>${DRUM}<p class="gmS ${i?'r':'l'}" hidden></p></div>`).join('')}</div>`;
 q.cs=[...M.querySelectorAll('.gmC')].map((el,i)=>({el,d:dino(i?'g':'b',el.querySelector('.dh'),'idle'),p:el.querySelector('.gmS')}));fit();
 const z=zone(`<p class="gmT" role="status">${sw?T('canS'):T('tap2')}</p><button type="button" class="hmCta gmPad" id="gmPad">▶ ${T('tgo')}</button><button type="button" class="gmLk" data-a="ref">${T('ref')}</button>`),pad=z.querySelector('#gmPad');
 const ref=async()=>{if(q.run)return;const B=Q('.gmB'),mk=(j)=>B.querySelectorAll('.dt').forEach(e=>e.classList.toggle('on',+e.dataset.b===j));const r=await beat([['tick',0,2],['tick',q.b,1],...[0,1,2,3].map(j=>['tick',(2+j)*q.b,0]),...on.map(o=>['clave',(2+o)*q.b,.95])],[...[0,1,2,3].map(j=>[(2+j)*q.b,()=>mk(j)]),...on.map(o=>[(2+o)*q.b,()=>q.cs[1].d.act('th')])]);if(r!==null)mk(-1)};
 Q('.gmB').onclick=ref;z.querySelector('[data-a=ref]').onclick=ref;
 const hit=()=>{if(q.run)tapHit(q)};pad.onclick=()=>{if(!q.run&&!q.done)tapGo(q)};pad.addEventListener('pointerdown',e=>{if(q.run){e.preventDefault();hit()}});pad.addEventListener('keydown',e=>{if(q.run&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)hit()}})}
async function tapGo(q){if(q.wt)return;q.wt=1;/* 끄지(disabled) 않음 — 키보드 초점이 사라져서 */const pad=Q('#gmPad');let c;try{c=await K.actx();await K.drumsLoad(c).catch(()=>{})}catch(e){q.wt=0;return}q.wt=0;if(!R||R.tp!==q)return;hush();const id=PID,b=q.b;
 q.c=c;q.o=bus(c);q.t0=c.currentTime+.18+4*b;q.h=q.on.map(()=>0);q.ex=0;q.run=1;const gp=Math.min(...q.on.slice(1).map((x,i)=>x-q.on[i]),1)*b;q.win=Math.max(.09,Math.min(.17,gp*.45));
 [0,1,2,3].forEach(j=>K.tick(c,q.t0-(4-j)*b,j?1:2));[0,1,2,3].forEach(j=>K.tick(c,q.t0+j*b,j?0:1));const lk=z=>{const x=z.querySelector('[data-a=ref]');if(x)x.hidden=true};lk(Q('.gmZ'));pad.classList.add('run');
 const f=()=>{if(!R||R.tp!==q||id!==PID)return;const u=(c.currentTime-K.latency(c)-q.t0)/b,n=u<0?String(Math.max(1,Math.min(4,Math.floor(u+4)+1))):T('pad');if(pad.textContent!==n)pad.textContent=n;Q('.gmB').querySelectorAll('.dt').forEach(e=>e.classList.toggle('on',u>=0&&Math.floor(u)===+e.dataset.b));if(u>4.35)return tapEnd(q);requestAnimationFrame(f)};requestAnimationFrame(f)}
function tapHit(q){const c=q.c,t=c.currentTime-K.latency(c)-q.t0;K.hit(q.o,'conga',c.currentTime,.9);q.cs.forEach(x=>{x.d.act('th');restart(x.el.querySelector('.dr'),'on')});if(t<-.5*q.b)return;
 let k=-1,d=9;q.on.forEach((o,i)=>{const e=Math.abs(t-o*q.b);if(!q.h[i]&&e<d){d=e;k=i}});if(k>=0&&d<=q.win){q.h[k]=1;const n=Q(`.gmRh .n[data-t="${q.on[k]}"]`);n&&n.classList.add('ok')}else q.ex++}
function tapEnd(q){q.run=0;q.done=1;hush();const n=q.on.length,k=q.h.reduce((a,x)=>a+x,0),ok=k/n>=.7&&q.ex<=Math.max(1,Math.round(n*.34));q.on.forEach((o,i)=>{if(!q.h[i]){const e=Q(`.gmRh .n[data-t="${o}"]`);e&&e.classList.add('bad')}});Q('.gmB').onclick=null;
 if(ok){R.ok++;R.got++;S.n++;S.c.r++;lvUp('r',true)}R.dots[4]=ok?'y':'n';save();dots();if(ok)restart(Q('.gmN'),'up');
 q.cs[1].d.pose(ok?'ok':'no').act(ok?'hop':'sad');q.cs[0].d.pose(ok?'ok':'idle');say(q.cs[1].p,q.cs[1].d,P(ok?'tOg':'tNg'));wait(()=>say(q.cs[0].p,q.cs[0].d,P(ok?'tOb':'tNb')),1100);
 result(ok,(ok?P('ok')+plus():T('tapR',{n,k})),ok?T('tapR',{n,k}):T('tapT'))}

/* ── 한 판 끝 ── */
const due=()=>Math.floor(S.n/10)>S.cr;
const sprs=(n,m=10)=>`<span class="gm10" aria-hidden="true">${Array.from({length:m},(_,i)=>spr(i<n?'':'no')).join('')}</span>`;
function fin(){lock();const n=R.ok,d=day();if(!R.end){R.end=1;S.rd++;if(!S.dy.includes(d))S.dy=[...S.dy,d].slice(-5);if(n===5&&!R.hint)S.nh++;save();K.pAct('game',R.kind)}
 R.cs=null;killD();const sp=n===0&&!S.aw.zero,ce=due()||sp,e=L.e[n],M=Q('.gmM');dots();ask(e[0]);
 M.className='gmM';M.innerHTML=`<div class="gmSt gmFi"><i class="flo"></i><div class="dh b" data-w="1.3"></div><div class="dh g" data-w="1.3"></div><p class="gmS l" hidden></p><p class="gmS r" hidden></p></div><div class="gmPr">${sprs(S.n%10||(S.n&&due()?10:0))}<p>${T('eN',{n:R.got})}${ce?'':' · '+T('aN',{n:10-S.n%10})}</p></div>`;
 const h=[...M.querySelectorAll('.dh')],p=[...M.querySelectorAll('.gmS')],b=dino('b',h[0],n>2?'ok':'idle'),g=dino('g',h[1],n>2?'ok':n?'pad':'no');fit();wait(()=>{if(n>2)b.act('hop');say(p[0],b,e[1])},350);wait(()=>{if(n>2)g.act('hop');say(p[1],g,e[2])},1700+e[1].length*40);
 const z=zone(`<button type="button" class="hmCta" data-a="${ce?'ce':'mo'}">${T(ce?'cere':'more')}</button><button type="button" class="gmLk" data-a="by">${T('bye')}</button>`),x=z.querySelector('.hmCta');x.onclick=()=>ce?cere(sp?'zero':nextAw(),{sp}):go(R.kind);z.querySelector('[data-a=by]').onclick=out;x.focus({preventScroll:true})}

/* ── 황금콩나물상(金豆芽獎): 콩나물 열 개마다 시상식 한 번. 받을 상 = 새싹상 → 아직 안 받은 별난 상(부르기·힌트 없이·믿어 주기·급한 성질·또 왔네·한 번 더) → 가장 많이 맞힌 종류의 상 → 대상. '다 틀리기도 어려운 상'은 다 틀린 그 자리에서 ── */
const AW=['new','ear','beat','read','harm','sing','nohint','trust','fast','again','days','zero'],AN={ear:()=>S.c.p,beat:()=>S.c.r,read:()=>S.c.s,harm:()=>S.c.h,trust:()=>S.tr,grand:()=>Math.floor(S.n/10)*10};
function nextAw(){const no=id=>!S.aw[id];if(no('new'))return'new';const a=[['sing',S.sg>0],['nohint',S.nh>0],['trust',S.tr>=10],['fast',S.fa>=10],['days',S.dy.length>=3],['again',S.ag>=20]].filter(([k,ok])=>ok&&no(k)).map(x=>x[0]),c=['ear','beat','read','harm'].filter(k=>no(k)&&AN[k]()>=3).sort((x,y)=>AN[y]()-AN[x]());
 return(S.cr%2?c.concat(a):a.concat(c))[0]||'grand'}/* 별난 상과 과목 상이 번갈아 나오게 */
const awT=(id,i)=>fill(L.aw[id][i],AN[id]&&{n:AN[id]()});
const spk=(id,n)=>L.aw[id][3][n%L.aw[id][3].length];
let CE=null;
/* o.sp 특별상 · o.view 이미 받은 상 다시 보기 */
function cere(id,o={}){lock();quiet();killD();document.body.classList.add('gmPlay');scrollTo(0,0);if(!o.view){if(!o.sp)S.cr=Math.max(S.cr+1,Math.floor(S.n/10));if(id==='grand')S.gr++;S.aw[id]=day();save()}
 const no=o.view?0:S.cr,w=W(),C=CE={id,o,no,sp:rnd(2),d:o.view&&S.aw[id]||day(),file:null,url:null};w.className='gm';
 w.innerHTML=`<div class="gmP gmCe"><div class="gmTh"><i class="cone a"></i><i class="cone z"></i><div class="hd"><h2 class="gmCT" tabindex="-1">${o.sp?T('cS'):no?T('cT',{n:no}):T('cA')}</h2><p class="gmCN" role="status"></p><p class="gmCD"></p></div><div class="sc"><i class="flo"></i><i class="glow"></i><div class="rain" aria-hidden="true"></div><div class="dh b" data-w="1.24"></div><div class="dh g" data-w="1.24"></div><div class="pod"><i class="lid"></i></div><div class="env"><i class="bk"></i><i class="ltr"></i><i class="fr"></i><i class="fp"></i></div><div class="tro">${cup()}</div><p class="gmS l" hidden></p><p class="gmS r" hidden></p></div></div><div class="gmZ"></div></div>`;
 const h=[...w.querySelectorAll('.dh')],p=[...w.querySelectorAll('.gmS')];C.b=dino('b',h[0],'idle');C.g=dino('g',h[1],'pad');C.p=p;fit();
 if(o.view)return cereOpen(true);
 const z=zone(`<button type="button" class="hmCta" data-a="op">${T('open')}</button>`),b=z.querySelector('button');b.onclick=()=>cereOpen();w.querySelector('.gmCT').focus({preventScroll:true});
 let t=500;bag('cL',L.cL).forEach(([k,x])=>{const i=k==='b'?0:1,q=t;wait(()=>say(p[i],i?C.g:C.b,x),q);t+=900+x.length*75});wait(()=>w.querySelector('.env')&&w.querySelector('.env').classList.add('sh'),t+500)}
async function cereOpen(now){const C=CE,w=W(),Z=Q('.gmCe');if(C.op)return;C.op=1;clr();const p=C.p;say(p[0],null,'');say(p[1],null,'');zone('');
 if(!now){Z.classList.add('op');beat([...Array.from({length:15},(_,i)=>['snare',i*.075,.25+i*.045]),['kick',1.2,1],['ride',1.2,1],['cowbell',1.2,.8]]).then(r=>{if(r&&CE===C)song([[60,0,.24,.2],[64,.14,.24,.2],[67,.28,.24,.2],...chord([60,64,67,72],.46,1.5,.2)])});await new Promise(r=>wait(r,1250));if(CE!==C||!w.querySelector('.gmCe'))return}
 Z.classList.add('won');Q('.gmCN').textContent=awT(C.id,0);Q('.gmCD').textContent=awT(C.id,1);C.b.pose('ok').act('hop');C.g.pose('ok').act('hop');
 if(!calm()&&!now)Q('.rain').innerHTML=Array.from({length:16},()=>spr('',{a:` style="left:${rnd(96)}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s;animation-duration:${(2+Math.random()*1.4).toFixed(2)}s"`})).join('');
 const z=zone(`<div class="gmSp"><small>${T('spL')}</small><p role="status"></p><button type="button" class="gmLk" data-a="sp">${T('spN')}</button></div><div class="gmAb"><button type="button" class="hmCta" data-a="sh" disabled>${T('mk')}</button><button type="button" class="gmBt" data-a="cl">${T('cls')}</button></div>`),q=z.querySelector('.gmSp p'),sh=z.querySelector('[data-a=sh]');fit();
 const draw=async()=>{const n=C.dn=(C.dn||0)+1;sh.disabled=true;sh.textContent=T('mk');let f=null;try{f=await card(C)}catch(e){console.warn(e)}if(CE!==C||C.dn!==n)return;C.file=f;let can=false;try{can=!!(f&&navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}C.can=can;sh.disabled=false;sh.textContent=T(f?can?'shr':'sav':'mkNo')};
 const sp=()=>{q.textContent=LG==='en'?`“${spk(C.id,C.sp)}”`:LG==='ko'?`“${spk(C.id,C.sp)}”`:`「${spk(C.id,C.sp)}」`;draw()};sp();
 z.querySelector('[data-a=sp]').onclick=()=>{C.sp++;sp()};z.querySelector('[data-a=cl]').onclick=()=>{if(H!=='game-prize')return out();lock();prize()};
 /* 미리 만든 파일로 누른 순간 바로 공유(iPhone은 누른 직후에만 허락). 공유 창이 없으면 그림으로 저장 */
 sh.onclick=()=>{if(!C.file)return draw();if(C.can){try{navigator.share({files:[C.file]}).catch(()=>{})}catch(e){}return}if(C.url)URL.revokeObjectURL(C.url);const a=document.createElement('a');a.href=C.url=URL.createObjectURL(C.file);a.download=C.file.name;document.body.append(a);a.click();a.remove()};
 Q('.gmCT').focus({preventScroll:true})}
/* 상장 그림 1080×1920(인스타 스토리): 두 공룡·트로피·상 이름·소감. 브랜드 이름 없이 K 로고와 주소만 */
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
async function card(C){const w=1080,h=1920,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),cs=getComputedStyle(document.documentElement),tf=cs.getPropertyValue('--ft').trim()||'serif',bf=cs.getPropertyValue('--fb').trim()||'sans-serif',nm=awT(C.id,0),ds=awT(C.id,1),sp=spk(C.id,C.sp),hd=C.o.sp?T('cS'):C.no?T('cT',{n:C.no}):T('cA');
 try{await Promise.race([Promise.all([document.fonts.load(`700 90px ${tf}`,nm),document.fonts.load(`40px ${bf}`,ds+sp+hd)]),new Promise(r=>setTimeout(r,2000))])}catch(e){}
 const [b,g,c,lg]=await Promise.all([img(PIC('b_ok')),img(PIC('g_ok')),img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cup('xmlns="http://www.w3.org/2000/svg" width="480" height="760"'))),K.pLogo()]);
 const wrap=(t,mx)=>{const sp2=LG==='ko'||LG==='en',sg=sp2?t.match(/\S+\s*/g)||[t]:[...t],o=[];let l='';sg.forEach(s=>{if(l&&x.measureText(l+s.trimEnd()).width>mx){o.push(l.trim());l=''}l+=s});if(l)o.push(l.trim());if(!sp2&&o.length>1&&o[o.length-1].length<3){const a=o[o.length-2];o[o.length-1]=a.slice(-3)+o[o.length-1];o[o.length-2]=a.slice(0,-3)}return o};
 /* 글자부터 재고(이름이 두 줄이면) 무대를 그만큼 아래로 */
 let fs=104;x.font=`700 ${fs}px ${tf}`;let nl=wrap(nm,900);while((nl.length>2||nl.some(l=>x.measureText(l).width>900))&&fs>60){fs-=6;x.font=`700 ${fs}px ${tf}`;nl=wrap(nm,900)}x.font=`40px ${bf}`;const dl=wrap(ds,860).slice(0,3),y0=384+fs+24,yE=y0+nl.length*fs*1.16+4+dl.length*56,DY=Math.max(0,Math.min(150,yE-662)),FY=1330+DY;
 let q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0c1430');q.addColorStop(.62,'#1f2f6c');q.addColorStop(1,'#101a42');x.fillStyle=q;x.fillRect(0,0,w,h);
 q=x.createLinearGradient(0,FY-60,0,h);q.addColorStop(0,'#2d3f8c');q.addColorStop(1,'#101a42');x.fillStyle=q;x.fillRect(0,FY-60,w,h-FY+60);
 [.24,.76].forEach(a=>{const X=w*a;q=x.createLinearGradient(0,0,0,FY+60);q.addColorStop(0,'rgba(214,226,255,.30)');q.addColorStop(1,'rgba(214,226,255,0)');x.fillStyle=q;x.beginPath();x.moveTo(X-34,-10);x.lineTo(X+34,-10);x.lineTo(X+300,FY+60);x.lineTo(X-300,FY+60);x.fill()});
 q=x.createRadialGradient(w/2,960+DY,20,w/2,960+DY,420);q.addColorStop(0,'rgba(255,226,150,.42)');q.addColorStop(1,'rgba(255,226,150,0)');x.fillStyle=q;x.fillRect(w/2-430,540+DY,860,840);
 x.textAlign='center';x.textBaseline='alphabetic';
 if(lg){x.save();K.pRR(x,w/2-54,196,108,108,28);x.clip();x.drawImage(lg,w/2-54,196,108,108);x.restore()}
 x.fillStyle='#c9cee6';x.font=`42px ${bf}`;x.fillText(hd,w/2,384);x.font=`700 ${fs}px ${tf}`;
 let y=y0;nl.forEach(l=>{q=x.createLinearGradient(w/2-420,y-fs,w/2+420,y);[['0','#dcb460'],['.3','#f3d48a'],['.5','#fff1be'],['.7','#e6c06a'],['1','#dcb460']].forEach(([a,k])=>q.addColorStop(+a,k));x.fillStyle=q;x.fillText(l,w/2,y);y+=fs*1.16});
 x.font=`40px ${bf}`;x.fillStyle='#fcf8e8';y+=4;dl.forEach(l=>{x.fillText(l,w/2,y);y+=56});
 /* 시상대·트로피 */q=x.createLinearGradient(w/2-120,0,w/2+120,0);q.addColorStop(0,'#a51921');q.addColorStop(.4,'#dc3b40');q.addColorStop(1,'#96151c');x.fillStyle=q;K.pRR(x,w/2-112,1080+DY,224,280,14);x.fill();q=x.createLinearGradient(w/2-130,0,w/2+130,0);q.addColorStop(0,'#b98933');q.addColorStop(.45,'#fff1be');q.addColorStop(1,'#a97a2a');x.fillStyle=q;K.pRR(x,w/2-128,1062+DY,256,30,10);x.fill();
 x.drawImage(c,w/2-118,690+DY,236,374);
 const dh=560,dw=dh*520/712;[[b,.185],[g,.815]].forEach(([i,a])=>{x.fillStyle='rgba(6,10,30,.35)';x.beginPath();x.ellipse(w*a,FY+36,120,22,0,0,7);x.fill();x.drawImage(i,w*a-dw/2,FY+48-dh,dw,dh)});
 /* 소감 */x.font=`700 46px ${bf}`;const qs=LG==='ko'||LG==='en'?`“${sp}”`:`「${sp}」`,ql=wrap(qs,800).slice(0,3),bh=ql.length*66+64,by=1420+DY;x.fillStyle='#fff';K.pRR(x,90,by,900,bh,40);x.fill();x.beginPath();x.moveTo(w/2-24,by+1);x.lineTo(w/2,by-26);x.lineTo(w/2+24,by+1);x.fill();x.fillStyle='#101c44';ql.forEach((l,i)=>x.fillText(l,w/2,by+78+i*66));
 const dt=C.d.split('-').map(Number).join('.');x.font=`38px ${bf}`;x.fillStyle='#c9cee6';x.fillText(dt,w/2,by+bh+76);x.fillStyle='#fcf8e8';x.font=`42px ${bf}`;x.fillText('kdollmusical.com'+(LG==='ko'?'':LG==='zh'?'/zh-TW':'/'+LG),w/2,by+bh+136);
 const bl=await new Promise(r=>cv.toBlob(r,'image/png'));return bl?new File([bl],'golden-sprout-award.png',{type:'image/png'}):null}

/* ── 받은 상 ── */
function prize(){quiet();killD();CE=null;document.body.classList.remove('gmPlay');const w=W();w.className='gm';const L1=AW.concat(S.aw.grand?['grand']:[]).sort((a,b)=>(S.aw[b]?1:0)-(S.aw[a]?1:0));
 w.innerHTML=`<div class="gt"><h2 class="pgT">${T('aT')}</h2>${cnt(S.n)}</div><div class="gmPr">${sprs(S.n%10||(due()?10:0))}<p>${T('aN',{n:due()?0:10-S.n%10})}</p></div>
 <div class="gmAw">${L1.map(k=>{const y=S.aw[k];return`<button type="button" class="aw${y?'':' no'}" data-w="${k}">${cup()}<b>${T2(k)}</b><small>${y?y.slice(5).split('-').map(Number).join('.'):T('aY')}</small></button>`}).join('')}</div><a class="gmBk" href="#game">${T('aB')}</a>`;
 if(due()){const p=w.querySelector('.gmPr p'),b=document.createElement('button');b.type='button';b.className='hmCta gmDu';b.textContent=T('cere');b.onclick=()=>cere(nextAw());p.replaceWith(b)}w.querySelectorAll('.aw').forEach(b=>b.onclick=()=>{const k=b.dataset.w;if(S.aw[k])return cere(k,{view:1});const s=b.querySelector('small'),o=s.dataset.o!=='1';s.dataset.o=o?'1':'';s.textContent=o?L.aw[k][2]:T('aY')})}
const T2=k=>awT(k,0);

/* ── 화면 오가기 ── */
let H='';
function enter(h){if(H)lock();/* 게임 안에서 화면이 바뀔 때만(다른 탭에서 들어올 때·저절로 다시 그릴 때는 안 막음) */H=h;const pl=h==='game-play';if(pl&&(!R||R.end))return location.replace('#game');if(pl)return play();FR=false;if(h==='game-prize')prize();else home()}
function leave(){if(!H)return;H='';quiet();killD();R=null;CE=null;document.body.classList.remove('gmPlay');const w=W();if(w)w.innerHTML=''}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&H){hush();if(K.micOn()){K.stopLive();if(R&&R.x&&R.x.live){R.x.live=false;xZone('mic')}}if(R&&R.tp&&R.tp.run){R.tp.run=0;const p=$('#gmPad');if(p){p.classList.remove('run');p.textContent='▶ '+T('tgo')}const x=Q('[data-a=ref]');if(x)x.hidden=false;const B=Q('.gmB');B&&B.querySelectorAll('.ok,.on').forEach(e=>e.classList.remove('ok','on'))}if(R&&R.q&&!R.q.done)wait(()=>opn(R.q),50)}});
addEventListener('resize',()=>{if(R&&R.x)xLay()});
document.addEventListener('kw:auth',()=>{if(H==='game')home()});
window.KW_GAME={enter,leave,reload(){S=load();if(H==='game')home();else if(H==='game-prize'&&!CE)prize()},busy:()=>!!H&&(!!MK.length||K.micOn()),
 /* 검사용 */_t:{get S(){return S},set S(v){S=v},get R(){return R},GL,MAKE,TY,ons,rhy,rhyBad,lvl,nextAw,force:t=>{FORCE=t},go,next,say,LK:()=>LK,open:()=>{hush();unmark();R&&R.q&&opn(R.q)},cere,card,save,CE:()=>CE,hold:HOLD}};
})();

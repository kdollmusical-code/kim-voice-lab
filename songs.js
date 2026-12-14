/* 金仁馨工作坊 — 스타일 훈련 '실전 곡'(v1.18, 2026-12-10 Kim 요청) + 익히기 도우미·내 악보 불러오기(v1.25, 2026-12-14) · 악보 PDF 읽기 연결(v1.26, score_pdf.js)
   곡: 미국에서 1930년까지 발표됐고 작곡·작사가가 모두 1955년 이전에 세상을 떠난 곡만(퍼블릭 도메인).
   멜로디·가사는 요즘 널리 불리는 모양을 옮겨 적은 것(초판 악보와 대조하지 못함 — 리듬·음이 조금 다를 수 있음), 코드는 기본 진행으로 이 앱이 새로 적음(시판 악보집의 편곡·조판은 옮기지 않음).
   반주(드럼 drums.js CC0 · 피아노 piano.js CC BY 3.0)는 앱이 그때그때 만듦. 문구는 아래 SL에 ko·zh 함께(번체 빌드 대상 아님). */
(()=>{'use strict';
const K=window.KW_STY;if(!K)return;const SRC=(document.currentScript||{}).src||'';
const ZH=document.documentElement.lang.startsWith('zh');
const SL={ko:{h:'실전 곡',how:'저작권이 끝난 옛 노래를 지금 고른 스타일의 반주로 불러요. 같은 곡도 스타일을 바꾸면 전혀 다른 노래가 돼요.',song:'곡',key:'조',orig:'원래 조',tempo:'빠르기',mel:'멜로디 함께 듣기',dr:'드럼',bs:'베이스',pn:'피아노',loop:'끝나면 처음부터',go:'▶ 시작',stop:'■ 멈추기',load:'■ 소리 불러오는 중…',fail:'소리를 불러오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.',ci:'한 마디 세고 시작해요',pd:'{by} · {yr}년 · 저작권이 끝난 곡(퍼블릭 도메인)',n1:'멜로디는 널리 불리는 모양으로 적었어요. 처음 나온 악보와 조금 다를 수 있고, 가수마다 리듬·음을 바꿔 부르니 익숙해지면 자유롭게 불러 보세요.',nopn:'피아노 소리를 아직 받지 못해 드럼만 나와요. 잠시 뒤 멈췄다가 다시 시작해 보세요.',opt:'들을 소리 고르기',n2:'‘멜로디 함께 듣기’를 끄면 코드 반주만 나와요. 이어폰을 쓰면 반주가 더 잘 들려요.',only34:'이 스타일은 3/4박자라 3/4박자 곡만 보여요.',only44:'3/4박자 곡은 왈츠·재즈 왈츠에서 불러요.',bar:'마디',sheet:'{t} 악보',minor:'단조',from:'구간',to:'~',spd:'속도',soft:'멜로디 작게',met:'메트로놈',barCtl:'재생 조작',tapBar:'악보에서 마디를 누르면 그 마디부터 되풀이해요',fromBar:'↺ {n}마디부터',fromSet:'{n}마디부터 되풀이해요. ‘▶ 시작’을 눌러요',md:'연습 방식',mPlay:'함께 듣기',mEcho:'한 소절씩 따라 부르기',ph:'소절 길이',phN:'{n}마디',lis:'듣기',sing:'내 차례',res:'맞은 음 {a} / {b}',echoN:'‘한 소절씩 따라 부르기’는 피아노가 한 소절을 치면 같은 길이만큼 따라 부르는 방식이에요. 마이크가 음마다 맞음(민트)·놓침(코랄)을 알려 줘요. 어느 옥타브로 불러도 돼요. 스피커로 틀면 반주 소리가 마이크에 들어가 맞음 표시가 틀릴 수 있으니 이어폰을 써 주세요. 음높이만 보고, 발성이 좋은지는 재지 않아요.',lrnN:'어려운 곳은 ‘구간’으로 마디를 고르고 ‘끝나면 처음부터’를 켜서 되풀이해요. 처음엔 속도를 낮추고, 익숙해지면 ‘멜로디 작게’나 ‘멜로디 함께 듣기’ 끄기로 혼자 불러 보세요.',micFail:'마이크를 켜지 못했어요. 듣기만 이어서 해요.',kb:'피아노 건반 — 지금 치는 음이 켜져요',imp:'내 악보 불러오기',impN:'MusicXML(.musicxml·.mxl)·MIDI(.mid) 파일과, 악보 프로그램에서 내보낸 PDF를 읽어요. 선생님 계정에서만 보이고, 악보는 이 기기에만 저장돼요(서버로 보내지 않아요). 시판 악보는 내 연습에만 써 주세요.',impW:'셋잇단음표·꾸밈음·도돌이표는 그대로 옮기지 못해요(16분음표 단위로 맞추고, 화음은 기본 꼴로 줄여요). 불러온 뒤 한 번 들어 보세요.',mine:'내가 불러온 악보 · 이 기기에만 저장',del:'이 곡 지우기',delQ:'‘{t}’ 악보를 이 기기에서 지울까요?',part:'파트',partGo:'이 파트로 불러오기',impOk:'‘{t}’ 악보를 불러왔어요 — {m}박자 · {n}마디.',impOther:' {m}박자 곡이라 {s}에서 보여요.',errFile:'읽을 수 없는 파일이에요. MusicXML(.musicxml·.mxl)·MIDI(.mid)·악보 PDF 파일을 골라 주세요.',pdfRead:'PDF에서 음표를 찾는 중…',errPdf:'이 PDF에서는 음표를 찾지 못했어요. 악보 프로그램(Logic Pro·Sibelius)에서 바로 내보낸 PDF만 읽어요. 스캔하거나 사진으로 만든 PDF는 못 읽어요.',errLib:'PDF 읽는 도구를 받지 못했어요. 인터넷을 확인하고 다시 골라 주세요.',pdfOk:' PDF에서 읽은 악보라 틀린 음·리듬이 있을 수 있어요. 원래 악보를 보며 한 번 들어 보세요.',pdfWarn:' 길이가 안 맞는 마디가 {n}개 있어요 — 그 부분은 리듬이 다를 수 있어요.',pdfMeter:' 박자가 중간에 바뀌는 곡이라 마디 나눔이 원래 악보와 달라져요.',pdf8:' ‘8’이 붙은 높은음자리표(실제 소리는 한 옥타브 아래) 파트라 악보에 적힌 높이대로 옮겼어요.',errMeter:'{m}박자는 아직 읽지 못해요(4/4·3/4·2/4만 읽어요).',errEmpty:'음표를 찾지 못했어요.',errBig:'곡이 너무 길어요(300마디까지 읽어요).',errSave:'이 기기에 저장하지 못했어요. 화면을 닫으면 사라져요.',noCh:'이 악보에는 코드가 없어 드럼과 멜로디만 나와요.'},
zh:{h:'實戰歌曲',how:'用現在選的風格伴奏，唱著作權已過期的老歌。同一首歌換個風格，就會變成完全不同的歌。',song:'歌曲',key:'調',orig:'原調',tempo:'速度',mel:'一起聽旋律',dr:'鼓',bs:'貝斯',pn:'鋼琴',loop:'結束後從頭再來',go:'▶ 開始',stop:'■ 停止',load:'■ 正在載入聲音…',fail:'聲音載入失敗，請確認網路後再按一次。',ci:'先數一小節再開始',pd:'{by} · {yr} 年 · 著作權已過期的歌曲（公有領域）',n1:'旋律是依照現在常見的唱法記下來的，可能和最早出版的樂譜略有不同。每位歌手也會改變節奏和音，熟悉之後請自由發揮。',nopn:'鋼琴聲音還沒載入，目前只有鼓聲。請稍後停止再重新開始。',opt:'選擇要聽的聲音',n2:'關掉「一起聽旋律」就只剩和弦伴奏。戴耳機會更容易聽清楚伴奏。',only34:'這個風格是 3/4 拍，所以只顯示 3/4 拍的歌曲。',only44:'3/4 拍的歌曲請在華爾滋、爵士華爾滋裡唱。',bar:'小節',sheet:'{t} 樂譜',minor:'小調',from:'段落',to:'～',spd:'速度',soft:'旋律小聲',met:'節拍器',barCtl:'播放控制',tapBar:'點樂譜上的小節，就從那一小節開始反覆練習',fromBar:'↺ 從第 {n} 小節',fromSet:'從第 {n} 小節開始反覆練習，請按「▶ 開始」',md:'練習方式',mPlay:'一起聽',mEcho:'一句一句跟著唱',ph:'每句長度',phN:'{n} 小節',lis:'聆聽',sing:'換我唱',res:'唱對的音 {a} / {b}',echoN:'「一句一句跟著唱」是鋼琴先彈一句，您再用同樣的長度跟著唱。麥克風會標示每個音唱對（薄荷綠）或沒唱到（珊瑚色）。用哪個八度唱都可以。用喇叭播放時，伴奏會進到麥克風，標示可能不準，請戴耳機。這裡只看音高，不會評斷發聲好不好。',lrnN:'比較難的地方，請用「段落」選小節，再打開「結束後從頭再來」反覆練習。一開始先放慢速度，熟悉之後用「旋律小聲」或關掉「一起聽旋律」自己唱唱看。',micFail:'無法開啟麥克風，先繼續只聽不評分。',kb:'鋼琴鍵盤 — 現在彈的音會亮起來',imp:'匯入我的樂譜',impN:'可讀取 MusicXML（.musicxml、.mxl）、MIDI（.mid）檔案，以及由打譜軟體匯出的 PDF。只有老師帳號看得到，樂譜只存在這台裝置（不會傳到伺服器）。市售樂譜請只用於自己的練習。',impW:'三連音、裝飾音、反覆記號無法原樣轉入（會對齊到十六分音符，和弦會簡化成基本形式）。匯入後請先聽一遍。',mine:'我匯入的樂譜 · 只存在這台裝置',del:'刪除這首歌',delQ:'要從這台裝置刪除「{t}」的樂譜嗎？',part:'聲部',partGo:'匯入這個聲部',impOk:'已匯入「{t}」的樂譜 — {m} 拍 · {n} 小節。',impOther:' 這是 {m} 拍的歌曲，請在{s}裡練習。',errFile:'無法讀取這個檔案。請選擇 MusicXML（.musicxml、.mxl）、MIDI（.mid）或樂譜 PDF 檔案。',pdfRead:'正在從 PDF 找音符…',errPdf:'在這份 PDF 裡找不到音符。只能讀取由打譜軟體（Logic Pro、Sibelius）直接匯出的 PDF，掃描或拍照做成的 PDF 無法讀取。',errLib:'無法下載讀取 PDF 的工具，請確認網路後再選一次。',pdfOk:' 這是從 PDF 讀出來的樂譜，可能有錯的音或節奏，請對照原譜聽一遍。',pdfWarn:' 有 {n} 個小節的長度對不上，那些地方的節奏可能不一樣。',pdfMeter:' 這首歌中途換了拍號，所以小節的劃分會和原譜不同。',pdf8:' 這個聲部用的是帶「8」的高音譜號（實際音高低八度），所以依照譜上寫的高度轉入。',errMeter:'目前還無法讀取 {m} 拍（只能讀 4/4、3/4、2/4）。',errEmpty:'找不到音符。',errBig:'歌曲太長了（最多讀取 300 小節）。',errSave:'無法存到這台裝置，關閉畫面後就會消失。',noCh:'這份樂譜沒有和弦，所以只有鼓和旋律。'}}[ZH?'zh':'ko'];
const T=(k,o)=>{let s=SL[k]||k;if(o)for(const x in o)s=s.split('{'+x+'}').join(o[x]);return s};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>document.querySelector(s);
const SONGS=[
 {"id": "mybuddy", "t": "My Buddy", "by": "Walter Donaldson · Gus Kahn", "yr": 1922, "key": "C", "m": "3/4", "pk": 0.0, "M": "G4h E4q | G4h E4q | G4q E4q G4q | E4h D4q | C4h A3q | C4h A3q | C4q A3q C4q | A3h G3q | A3q C4h~ | C4h C4q | C#4q E4h~ | E4h E4q | F4q G4h | A3h C4q | D4h. | rh. | G4h E4q | G4h E4q | G4q E4q G4q | E4h D4q | C4h A3q | C4h A3q | C4q A3q C4q | A3h G3q | A3q C4h~ | C4h C4q | C#4q E4h~ | E4h E4q | F4q G4h | E4q E4h | C4h.~ | C4h rq", "L": "Nights are long since you went a- way. I think a- bout you all through the day, my bud- dy, my bud- dy, no bud- dy quite so true. Miss your voice, the touch of your hand, just long to know that you un- der- stand, my bud- dy, my bud- dy, your bud- dy miss- es you.", "C": "Cmaj7 | C#dim7 | Dm7 | G7 | C6 | Ebdim7 | Dm7 | G7 | C6 | C7 | A7 | A7 | Dm7 | D7 | Dm7 | G7 | Cmaj7 | C#dim7 | Dm7 | G7 | C6 | Ebdim7 | Dm7 | G7 | C6 | C7 | A7 | A7 | Dm7 | G7 | C6 | C6"},
 {"id": "myblueheaven", "t": "My Blue Heaven", "by": "Walter Donaldson · George Whiting", "yr": 1927, "key": "C", "m": "4/4", "pk": 3.0, "M": "E4q G4e A4e C5q | A4w~ | A4q C4q E4e G4e A4q | G4w~ | G4q G3q A3e C4e E4q | D4w | E4w | D4q C4h.~ | C4q E4q G4e A4e C5q | A4w~ | A4q C4q E4e G4e A4q | G4w~ | G4q G3q A3e C4e E4q | D4w | E4w | D4q C4h.~ | C4q C5q C5q C5q | C5q B4q B4q A4q | A4q G4q G4q A4q | G4q F4q A4h~ | A4h. B4q | B4q A4q A4q G4q | G4q F4q F4q G4q | F4q E4q G4h~ | G4q E4q G4e A4e C5q | A4w~ | A4q C4q E4e G4e A4q | G4w~ | G4q G3q A3e C4e E4q | D4w | E4w | D4q C4h.~ | C4q rq rh", "L": "When whip- poor- wills call and eve- ning is nigh, I hur- ry to my blue heav- en. A turn to the right, a lit- tle white light will lead you to my blue heav- en. You'll see a smil- ing face, a fi- re- place, a co- zy room, a lit- tle nest that's nes- tled where the ros- es bloom. Just Mol- lie and me and ba- by makes three. We're hap- py in my blue heav- en.", "C": "N | C6 | C6 | C6 | A7 | D7 | G7 | C6 | G7 | C6 | C6 | C6 | A7 | D7 | G7 | C6 | C7 | Fmaj7 | Em7 A7 | Dm7 | Dm7 | G7 | G7 | Cmaj7 | G7 | C6 | C6 | C6 | A7 | D7 | G7 | C6 | C6"},
 {"id": "chicago", "t": "Chicago (That Toddlin' Town)", "by": "Fred Fisher", "yr": 1922, "key": "C", "m": "4/4", "pk": 1.0, "M": "C5q | B4q. A4e~ A4q C5q | B4q. A4e~ A4q E4q | F4e E4e D4e G4e~ G4h | rh. F4q | E4q. D4e~ D4q F4q | E4q. D4e~ D4q B3q | C4e B3e A3e C4e~ C4h | re E4q. E4e D4q. | C4e D4e E4e F4e G4e A4q A4e | B4q G4e A4e~ A4e G4e B4q | E4q. D4e~ D4q A4q | E4q. D4e~ D4q E4q | F4q G4q E4e D4q. | E4e G4e F4e E4e~ E4q D4q | B4w~ | B4h rq C5q | B4q. A4e~ A4q C5q | B4q. A4e~ A4q E4q | F4e E4e D4e G4e~ G4h | rh. F4q | E4q. D4e~ D4q F4q | E4q E4q D4e E4q. | C4w | C#4w | E4e D4q E4e D4q E4e D4e~ | D4e E4e D4q D4h | A4e G4q A4e G4q A4e G4e~ | G4e A4e G4q G4q C5e A4e | B4q. A4e~ A4q C5q | B4q B4q A4e B4q C5e~ | C5w | rw", "L": "Chi- ca- go, Chi- ca- go, that tod- dl- in' town, Chi- ca- go, Chi- ca- go, I'll show you a- round. I love it! Bet your bot- tom dol- lar you lose the blues in Chi- ca- go, Chi- ca- go, the town that Bil- ly Sun- day could not shut down. On State Street, that great street, I just want to say, they do things they don't do on Broad- way. Say, they have the time, the time of their life. I saw a man, he danced with his wife in Chi- ca- go, Chi- ca- go, my home town.", "C": "N | C6 | C6 A7 | Dm7 G7 | Dm7 G7 | Dm7 G7 | Dm7 G7 | C6 | Dm7 G7 | C6 | C6 | D7 | D7 | Dm7 | G7 | Em7 A7 | Dm7 G7 | C6 | C6 A7 | Dm7 G7 | Dm7 G7 | Dm7 | E7 | Am | A7 | F6 | Fm6 | C6 | A7 | C6 | Dm7 G7 | C6 | G7"},
 {"id": "goodman", "t": "A Good Man Is Hard to Find", "by": "Eddie Green", "yr": 1918, "key": "C", "m": "4/4", "pk": 1.0, "M": "G4e G#4e | A4h~ A4e E4e D#4e E4e | A4h~ A4e E4e D#4e E4e | A4h~ A4e D4e C#4e D4e | A4h. A#4q | B4q A4q G4e B4q G4e | A4e G4q B4e~ B4q G4q | C5e G#4e A4e F#4e G4e D#4e E4e D4e | E4e G4e E4e D4e C4q G4e G#4e | A4h~ A4e E4e D#4e E4e | A4h~ A4e E4e D#4e E4e | A4h~ A4e D4e C#4e D4e | A4h~ A4e G#4e A4e B4e | C5q C5q B4q A4q | G4q G#4e A4e~ A4q G4q | C5e A4e G4e E4e D4e C4q. | C5e A4e G4e E4e D4e C4q. | C5e C4e D4e D#4e E4e C5q. | D#4e E4q C4e~ C4q G4e G#4e | A4q B4q A4e B4q A4e~ | A4q B4q A4q G4q | C5w~ | C5q rq rh", "L": "A good man is hard to find. You al- ways get the oth- er kind. Just when you think that he is your pal you look for him and find him fool- ing 'round some oth- er gal. Then you rave; you e- ven crave to see him lay- ing in his grave. So, if your man is nice, take my ad- vice and hug him in the morn- ing, kiss him ev- 'ry night, _ give him plen- ty lov- in', treat him right. For a good man now- a- days is hard to find.", "C": "N | A7 | A7 | D7 | D7 | G7 | G7 | C6 | C6 G7 | A7 | A7 | D7 | D7 G7 | C6 Ebdim7 | Dm7 G7 | C6 | C6 | C6 | Am7 | D7 | Dm7 G7 | C6 | C6 G7"},
 {"id": "poorbutterfly", "t": "Poor Butterfly", "by": "Raymond Hubbell · John L. Golden", "yr": 1916, "key": "G", "m": "4/4", "pk": 3.0, "M": "D4q D#4q E4q | D5w | C5q B4e A4e C5q B4q | B4h B4h | A4q G4q C#4q D4q | G4w~ | G4q C#4e D4e G4q F#4q | F#4w~ | F#4q E4q C#4q D4q | F#4q E4e F#4e E4h~ | E4q D4q C#4q D4q | A4q G4e A4e G4h~ | G4q E4q F#4q G4q | B4q A4e B4e A4h~ | A4q G4q D#4q E4q | B4w | A4q D4q D#4q E4q | D5w | C5q B4e A4e C5q B4q | B4h B4h | A4q G4q C#4q D4q | G4w~ | G4q C#4e D4e G4q F#4q | F#4w~ | F#4h E4q B3q | C4q D4e E4e D5h~ | D5q C5e B4e D5q C5q | C5q A#4e B4e E4h~ | E4q G4q B3q F#4q | E4w~ | E4q C#4e D4e C5q B4q | G4w | rw", "L": "Poor but- ter- fly! _ 'neath the blos- soms wait- ing. _ Poor but- ter- fly! for she loved him so. The mo- ments pass in- to hours, the hours _ pass in- to years. And as she smiles through her tears, she mur- murs low, _ \"The moon and I _ know that he'll be faith- ful, _ I'm sure he'll come to me by and by. But if he don't come back then I nev- er sigh or _ cry, I just mus' die.\" Poor _ but- ter- fly.", "C": "N | Am7 | D7 | Gmaj7 | Gmaj7 | B7#5 | B7#5 | E7 | E7 | A7 | D7 | Em7 B7#5 | Em7 | A7 | A7 | Am7b5 | D7 | Am7 | D7 | Gmaj7 | Gmaj7 | B7#5 | B7#5 | E7 | E7 | Am7 | Cm7 F7 | Gmaj7 C7 | Bm7 E7 | Am7 | D7 | G6 | Am7 D7"},
 {"id": "loveme", "t": "Love Me or Leave Me", "by": "Walter Donaldson · Gus Kahn", "yr": 1928, "key": "Cm", "m": "4/4", "pk": 0.0, "M": "G4e G4q G4e G3e G3q G3e | A3e A3q A3e B3e B3q. | G4e G4q G4e G3e G3q G3e | A3e A3q A3e B3e B3q G4e | D5e D5q D5e Bb3e Bb3q Bb3e | C4e C4e C4e F4e~ F4e Eb4e F4e Eb4e~ | Eb4w~ | Eb4q rq rq F#4q | G4e G4q G4e G3e G3q G3e | A3e A3q A3e B3e B3q B3e | G4e G4q G4e G3e G3q G3e | A3e A3q A3e B3e B3q G4e | D5e D5q D5e Bb3e Bb3q Bb3e | C4e C4e C4e F4e~ F4e Eb4e F4e Eb4e~ | Eb4w~ | Eb4h rh | G4q Bb4e G4e~ G4e Bb4e G4q | E4q G4e D4e~ D4e E4e C4q | Bb4h G4h | F4w | F4q Ab4e F4e~ F4e Ab4e F4q | D4q F4e C4e~ C4e D4e Bb3q | Bb4h A4h | Ab4w | G4e G4q G4e G3e G3q G3e | A3e A3q A3e B3e B3q B3e | G4e G4q G4e G3e G3q G3e | A3e A3q A3e B3e B3q G4e | D5e D5q D5e Bb3e Bb3q Bb3e | C4e C4e C4e F4e~ F4e Eb4e F4e Eb4e~ | Eb4w | rw", "L": "Love me or leave me and let me be lone- ly, you won't be- lieve me, and I love you on- ly. I'd rath- er be lone- ly than hap- py with some- bod- y else. You might find the night- time the right time for kiss- ing, but night- time is my time for just rem- i- nisc- ing. Re- gret- ting in- stead of for- get- ting with some- bod- y else. There'll be no one un- less that some- one is you. _ _ I in- tend to be in- de- pen- dent- ly blue. _ _ I want your love but I don't want to bor- row, to have it to- day and to give back to- mor- row, for my love is your love, there's no love for no- bod- y else.", "C": "Cm7 | D7 G7 | Cm7 | D7 G7 | Ebmaj7 Cm7 | Fm7 Bb7 | Eb6 | Dm7b5 G7 | Cm7 | D7 G7 | Cm7 | D7 G7 | Ebmaj7 Cm7 | Fm7 Bb7 | Eb6 Ab7 | Eb6 | Gm7 | C7 | Fm7 C7 | Fm7 | Fm7 | Bb7 | Gm7 F#dim7 | Fm7 G7 | Cm7 | D7 G7 | Cm7 | D7 G7 | Ebmaj7 Cm7 | Fm7 Bb7 | Eb6 | Dm7b5 G7"},
 {"id": "whoopee", "t": "Makin' Whoopee!", "by": "Walter Donaldson · Gus Kahn", "yr": 1928, "key": "C", "m": "4/4", "pk": 1.5, "M": "G3e A3e G3e | E4h~ E4e G3e A3e G3e | F4h~ F4e G3e A3e G3e | G4h~ G4e C4e D4e C4e | A4h~ A4e G4e A4e G4e | E4q E4q~ E4e G3e A3e G3e | Eb4q E4q~ E4e C#4e D4e D#4e | E4q C4h.~ | C4h re G3e A3e G3e | E4h~ E4e G3e A3e G3e | F4h~ F4e G3e A3e G3e | G4h G4e C4e D4e C4e | A4h~ A4e G4e A4e G4e | E4q E4q~ E4e G3e A3e G3e | Eb4q E4q~ E4e C#4e D4e D#4e | E4q C4h.~ | C4h rh | G4e Bb4q G4e Bb4q G4q | F4q D4h. | F4e Ab4q F4e Ab4q F4q | E4h. rq | G4e Bb4q G4e Bb4q G4q | F4q D4h. | F4e Ab4q F4e Ab4q F4q | E4h~ E4e G3e A3e G3e | E4q E4q~ E4e G3e A3e G3e | F4h~ F4e G3e A3e G3e | G4q G4q~ G4e C4e D4e C4e | A4h~ A4e G4e A4e G4e | E4q E4q~ E4e G3e A3e G3e | Eb4q E4q~ E4e C#4e D4e D#4e | E4q C4h.~ | C4h rh", "L": "An- oth- er bride, an- oth- er June, an- oth- er sun- ny hon- ey- moon; An- oth- er sea- son, an- oth- er rea- son for mak- in' whoop- ee! A lot of shoes, a lot of rice, the groom is ner- vous, he an- swers twice; It's real- ly kill- ing, that he's so will- ing to make _ whoop- ee! Pic- ture a lit- tle love- nest down where the ros- es cling, pic- ture the same sweet love- nest, think what a year can bring. He's wash- ing dish- es and ba- by clothes, he's so am- bi- tious he e- ven sews. But don't for- get, folks, that's what you get, folks, for mak- in' whoop- ee!", "C": "N | Cmaj7 C#dim7 | Dm7 G7 | Gm7 C7 | Fmaj7 Bb7 | Cmaj7 Am7 | Ab7 G7 | C6 Am7 | Dm7 G7 | Cmaj7 C#dim7 | Dm7 G7 | Gm7 C7 | Fmaj7 Bb7 | Cmaj7 Am7 | Ab7 G7 | C6 | C6 | Em7b5 A7 | Dm7 | Fm7 Bb7 | Cmaj7 | Em7b5 A7 | Dm7 | Fm7 Bb7 | Em7 A7 Dm7 G7 | Cmaj7 C#dim7 | Dm7 G7 | Gm7 C7 | Fmaj7 Bb7 | Cmaj7 Am7 | Ab7 G7 | C6 | Dm7 G7"},
 {"id": "meantome", "t": "Mean to Me", "by": "Fred E. Ahlert · Roy Turk", "yr": 1929, "key": "Eb", "m": "4/4", "pk": 1.0, "M": "F#4q | G4q Bb3e C4e~ C4h | Ab4q. C4e~ C4e C#4e D4q | Bb4q D4e Eb4e~ Eb4h | C5q. Eb4e~ Eb4e F4e F#4q | G4q Bb3e C4e~ C4h | Ab4e Bb4e Ab4e Bb4e~ Bb4q G4q | F4q Eb4h. | F4e G4e F4e Bb4e~ Bb4h | G4q Bb3e C4e~ C4h | Ab4q. C4e~ C4e C#4e D4q | Bb4q D4e Eb4e~ Eb4h | C5q. Eb4e~ Eb4e F4e F#4q | G4q Bb3e C4e~ C4h | Ab4e Bb4e Ab4e Bb4e~ Bb4q G4q | F4q Eb4h. | rq C5q C5q Bb4q | Bb4h Ab4h | rq C5e C5e~ C5e Cb5e Bb4q | Ab4w | rq Ab4q Ab4q G4q | G4h F4h | rq Ab4q Ab4q G4q | G4q. C4e~ C4e D4e Eb4q | F4h F#4h | G4q Bb3e C4e~ C4h | Ab4q. C4e~ C4e C#4e D4q | Bb4q D4e Eb4e~ Eb4h | C5q. Eb4e~ Eb4e F4e F#4q | G4q Bb3e C4e~ C4e Eb4e G4q | Bb4h. G4q | G4q Eb4h.~ | Eb4h rh", "L": "You're mean to me. Why must you be mean to me? Gee, hon- ey, it seems to me you love to see me cry- in'. I don't know why I stay home each night, when you say you'll phone. You don't and I'm left a- lone sing- in' the blues and sigh- in'. You treat me cold- ly each day in the year. You al- ways scold me when- ev- er some- bod- y is near, dear. It must be great fun to be mean to me. You should- n't, for can't you see what you mean to me? _", "C": "N | Ebmaj7 C7 | Fm7 Bb7 | Ebmaj7 | Abmaj7 Db7 | Ebmaj7 C7 | Fm7 Bb7 | Eb6 Cm7 | Fm7 Bb7 | Ebmaj7 C7 | Fm7 Bb7 | Ebmaj7 | Abmaj7 Db7 | Ebmaj7 C7 | Fm7 Bb7 | Eb6 | Bbm7 Eb7 | Abmaj7 Fm7 | Bbm7 Eb7 | Ab6 | Db7 C7 | Fm7 | Db7 C7 | F7 | Fm7 Bb7 | Ebmaj7 C7 | Fm7 Bb7 | Ebmaj7 | Abmaj7 Db7 | Ebmaj7 Cm7 | Fm7 Bb7 | Eb6 | Fm7 Bb7"},
 {"id": "illgetby", "t": "I'll Get By (As Long as I Have You)", "by": "Fred E. Ahlert · Roy Turk", "yr": 1928, "key": "G", "m": "4/4", "pk": 0.0, "M": "G3q A3q G3h~ | G3h A3h | B3q D4q B4h~ | B4h G4h | A3w~ | A3h B3h | C4q E4q B4h~ | B4h A4h | G4q F#4q F#4h~ | F#4h G4h | F#4q E4q E4h~ | E4h F#4h | E4q D4q D4h~ | D4w | G3q A3q G3h~ | G3h A3h | B3q D4q B4h~ | B4h G4h | A3w~ | A3h B3h | C4q E4q B4h~ | B4h A4h | G4q B3q F#4h~ | F#4h E4h | D4q C4q E4h~ | E4h B4h | G4w~ | G4h rh", "L": "I'll get by as long as I have you. Tho' there be rain and dark- ness too, I'll not com- plain, I'll see it through. Pov- er- ty may come to me, that's true. But what care I, say I'll get by as long as I have you.", "C": "G6 | G6 D7 | Gmaj7 F#m7 | B7 | C6 | C6 E7 | Am7 A7 | A7 | D7 | D7 Bbdim7 | D7 | D7 | Bm7 Bb7 | Am7 D7 | G6 | G6 D7 | Gmaj7 F#m7 | B7 | C6 | C6 E7 | Am7 F#m7 | B7 | Em7 E7 | E7 | Am7 | D7 | G6 | Am7 D7"}];
const REC={pop:'myblueheaven',rock:'chicago',ballad:'illgetby',shuffle:'goodman',swing:'meantome',bossa:'poorbutterfly',samba:'chicago',funk:'loveme',rnb:'whoopee',hiphop:'loveme',reggae:'myblueheaven',salsa:'poorbutterfly',waltz:'mybuddy',jazzwaltz:'mybuddy',straight:'myblueheaven',swing8:'meantome',ragtime:'chicago'};
/* ── 음·조 ── */
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],DUR={w:4,h:2,q:1,e:.5,s:.25};
const MAJ=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],SIG={Gb:-6,C:0,G:1,D:2,A:3,E:4,B:5,'F#':6,F:-1,Bb:-2,Eb:-3,Ab:-4,Db:-5};
const SHP=[38,35,39,36,33,37,34],FLP=[34,37,33,36,32,35,31],SHL=[3,0,4,1,5,2,6],FLL=[6,2,5,1,4,0,3];
const pcOf=n=>(NAT[LET.indexOf(n[0])]+(n[1]==='#'?1:n[1]==='b'?-1:0)+12)%12;
const acS=a=>a>0?'♯':a<0?'♭':'';
const nm=n=>n[0]+acS(n[1]==='#'?1:n[1]==='b'?-1:0);
function parse(S){if(S._p)return S._p;const nb=+S.m[0],bars=S.M.split(' | ').map(b=>b.split(/\s+/)),syl=S.L.split(/\s+/),ch=S.C.split(' | ');let si=0,tie=false,notes=[];
 bars.forEach((b,bi)=>{let pos=bi===0&&S.pk?nb-S.pk:0;b.forEach(tk=>{const m=/^(r|[A-G][#b]?\d)([whqes])(\.?)(~?)$/.exec(tk);if(!m)return;const d=DUR[m[2]]*(m[3]?1.5:1),n={bar:bi,pos,d,k:m[2],dot:!!m[3],tie:!!m[4]};
   if(m[1]!=='r'){const L=LET.indexOf(m[1][0]),a=m[1].length===3?(m[1][1]==='#'?1:-1):0,o=+m[1].slice(-1);n.L=L;n.a=a;n.o=o;n.cont=tie;if(!tie){const s=syl[si++];n.ly=s==='_'?'':s}tie=n.tie}else{n.r=1;tie=false}
   notes.push(n);pos+=d})});
 const chords=ch.map((c,bi)=>{const a=c.trim().split(/\s+/),o=[];/* 내 악보: '%' = 앞 화음이 이어짐, '=' = 이름을 다시 적지 않는 화음, 'N' = 화음 없음 */a.forEach((x,i)=>{if(x==='N')return;if(x==='%'){if(o.length)o[o.length-1].len+=nb/a.length;return}const hid=x[0]==='=';o.push({x:hid?x.slice(1):x,hid,pos:i*nb/a.length,len:nb/a.length,bar:bi})});return o});
 return S._p={nb,nBars:bars.length,pk:S.pk?1:0,notes,chords}}
const keyMaj=S=>S.key.endsWith('m')?MAJ[(pcOf(S.key)+3)%12]:S.key;
function trans(S,tr){const P=parse(S),k0=keyMaj(S),k1r=MAJ[(pcOf(k0)+tr+120)%12],k1=k1r==='F#'&&S.key.endsWith('m')?'Gb':k1r,/* 단조 곡은 D♯m(♯6) 대신 E♭m(♭6) */dL=(LET.indexOf(k1[0])-LET.indexOf(k0[0])+7)%7,sig=SIG[k1],fl=sig<0||k1==='F';
 const notes=P.notes.map(n=>{if(n.r)return{...n};const m0=12*(n.o+1)+NAT[n.L]+n.a,m1=m0+tr;let L=(n.L+dL)%7,o=Math.round((m1-NAT[L]-12)/12),a=m1-(12*(o+1)+NAT[L]);
   if(Math.abs(a)>1){const pc=((m1%12)+12)%12,nmS=(fl?['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']:['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])[pc];L=LET.indexOf(nmS[0]);a=nmS[1]==='#'?1:nmS[1]==='b'?-1:0;o=Math.round((m1-NAT[L]-a-12)/12)}
   return{...n,L,a,o,m:m1,s:o*7+L}});
 const FLN=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],SHN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],CN=fl?FLN:SHN;
 /* 화음 뿌리 이름은 조표로 정함 — 한 곡·한 조 안에서 같은 뿌리는 늘 한 이름(C♯m7 옆에 D♭7이 나오지 않게) */
 const cnm=pc=>pc===1?(sig>=0?'C♯':'D♭'):pc===3?(sig>=3?'D♯':'E♭'):pc===6?(sig<=-3?'G♭':'F♯'):pc===8?(sig>=2?'G♯':'A♭'):pc===10?(sig>=5?'A♯':'B♭'):FLN[pc];
 const chords=P.chords.map(b=>b.map(c=>{const m=/^([A-G][#b]?)(.*)$/.exec(c.x),pc=(pcOf(m[1])+tr+120)%12,q=m[2];return{...c,pc,q,lb:cnm(pc)+q.replace('dim7','°7').replace('b5','♭5').replace('#5','♯5')}}));
 const tonic=S.key.endsWith('m')?cnm((pcOf(S.key)+tr+120)%12)+'m':nm(k1);
 return{...P,notes,chords,k1,sig,tonic}}
const QT={maj7:[4,7,11],'6':[4,7,9],'7':[4,10,7],m7:[3,10,7],m:[3,7,12],m6:[3,9,7],m7b5:[3,10,6],dim7:[3,9,6],'7#5':[4,10,8],'':[4,7,12]};
const voic=c=>(QT[c.q]||QT['']).map(i=>{let m=c.pc+i;while(m<53)m+=12;while(m>65)m-=12;return m});
const bassOf=pc=>{let m=pc+36;if(m>46)m-=12;if(m<33)m+=12;return m};
/* ── 내 악보 불러오기(v1.25, Kim 2026-12-14 '악보를 올리면 스타일 리듬·메트로놈에 맞춰 피아노가 멜로디를 쳐 주며 익히게') ──
   MusicXML(.musicxml·.mxl)·MIDI(.mid)를 이 기기에서 읽어 위 SONGS와 같은 모양으로 바꿈. 선생님 계정에서만(화면 잠금일 뿐), localStorage 'kw-sg-my'에만 저장 — 서버로 안 보냄.
   한계: 첫 박자표·첫 조표만, 16분음표 단위로 맞춤(셋잇단·꾸밈음 근사), 도돌이표 안 펼침, 한 성부(MIDI는 같은 때 여러 음이면 위 음, MusicXML은 화음의 첫 음), 화음 종류는 QT에 있는 꼴로 줄임. */
const isT=()=>window.__KW_TCH===true||!!(window.KW_ACC&&window.KW_ACC.prof&&window.KW_ACC.prof()&&window.KW_ACC.prof().role==='teacher');
let MY=[];try{const a=JSON.parse(localStorage.getItem('kw-sg-my')||'[]');if(Array.isArray(a))MY=a.filter(s=>s&&typeof s.id==='string'&&typeof s.M==='string'&&typeof s.L==='string'&&typeof s.C==='string'&&/^[234]\/4$/.test(s.m)&&typeof s.key==='string'&&typeof s.t==='string'&&(()=>{try{trans(s,0);return parse(s).nBars>(s.pk?1:0)}catch(e){return false}})())}catch(e){MY=[]}
const saveMy=()=>{try{localStorage.setItem('kw-sg-my',JSON.stringify(MY.map(s=>{const o={...s};delete o._p;return o})));return true}catch(e){return false}};
const all=()=>isT()?SONGS.concat(MY):SONGS;
const KF=['Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B','F#'],KM=['Ebm','Bbm','Fm','Cm','Gm','Dm','Am','Em','Bm','F#m','C#m','G#m','D#m'];
const SH12=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL12=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const KIND={major:'',minor:'m',dominant:'7','major-seventh':'maj7','minor-seventh':'m7',diminished:'dim7','diminished-seventh':'dim7','half-diminished':'m7b5','augmented-seventh':'7#5','major-sixth':'6','minor-sixth':'m6','dominant-ninth':'7','major-ninth':'maj7','minor-ninth':'m7','dominant-11th':'7','dominant-13th':'7','major-11th':'maj7','major-13th':'maj7','minor-11th':'m7','minor-13th':'m7','major-minor':'m'};
function fromXml(txt,fname){const d=new DOMParser().parseFromString(txt,'application/xml');if(d.querySelector('parsererror')||!d.querySelector('score-partwise'))throw 'file';
 const tx=(e,q)=>{const x=e&&e.querySelector(q);return x?x.textContent.trim():''};
 const names={};d.querySelectorAll('part-list score-part').forEach(p=>names[p.getAttribute('id')]=tx(p,'part-name'));
 let nb=0,den=4,fif=null,minor=false,pk=0;const parts=[];
 [...d.querySelectorAll('score-partwise > part')].forEach((p,pi)=>{let div=1,t0=0,voice=null,mi=0;const notes=[],harm=[];
  for(const ms of p.children){if(ms.tagName!=='measure')continue;let cur=0,mx=0,lastOn=0;
   for(const e of ms.children){const tg=e.tagName;
    if(tg==='attributes'){const dv=tx(e,'divisions');if(dv)div=+dv||1;const b=tx(e,'time beats'),bt=tx(e,'time beat-type');if(b&&!nb){nb=+b;den=+bt||4}const f=e.querySelector('key fifths');if(f&&fif==null){fif=+f.textContent||0;minor=tx(e,'key mode')==='minor'}}
    else if(tg==='backup')cur-=(+tx(e,'duration')||0)/div;
    else if(tg==='forward'){cur+=(+tx(e,'duration')||0)/div;mx=Math.max(mx,cur)}
    else if(tg==='harmony'){const st=tx(e,'root root-step'),al=Math.round(+tx(e,'root root-alter')||0),kd=tx(e,'kind');if(st&&kd!=='none'&&'CDEFGAB'.includes(st))harm.push({on:t0+cur,x:st+(al>0?'#':al<0?'b':'')+(KIND[kd]||'')})}
    else if(tg==='note'){if(e.querySelector('grace'))continue;const du=(+tx(e,'duration')||0)/div,ch=!!e.querySelector('chord'),v=tx(e,'voice')||'1',on=ch?lastOn:cur;if(!ch){lastOn=cur;cur+=du;mx=Math.max(mx,cur)}
     if(ch||e.querySelector('rest'))continue;const st=tx(e,'pitch step');if(!st||!'CDEFGAB'.includes(st))continue;if(voice==null)voice=v;if(v!==voice)continue;
     const n={on:t0+on,d:du,L:LET.indexOf(st),a:Math.round(+tx(e,'pitch alter')||0),o:+tx(e,'pitch octave'),ly:''},pv=notes[notes.length-1];
     if([...e.querySelectorAll('tie')].some(x=>x.getAttribute('type')==='stop')&&pv&&pv.L===n.L&&pv.a===n.a&&pv.o===n.o&&Math.abs(pv.on+pv.d-n.on)<1e-6){pv.d+=du;continue}
     const ly=e.querySelector('lyric');if(ly){let s=tx(ly,'text').replace(/\s+/g,'');const sy=tx(ly,'syllabic');if(s&&(sy==='begin'||sy==='middle')&&!s.endsWith('-'))s+='-';n.ly=s}
     notes.push(n)}}
   const full=nb?nb*4/den:4,len=mx>1e-6?mx:full;if(mi===0&&pi===0&&len<full-1e-6)pk=len;t0+=len;mi++}
  if(notes.length)parts.push({name:names[p.getAttribute('id')]||('Part '+(pi+1)),notes,lyr:notes.filter(n=>n.ly).length,harm})});
 const hp=parts.find(x=>x.harm.length);
 return{t:tx(d,'work work-title')||tx(d,'movement-title')||fname,by:tx(d,'identification creator[type=composer]'),nb:nb||4,den,fif:fif||0,minor,pk,harm:hp?hp.harm:[],parts}}
function fromMidi(buf,fname){const dv=new DataView(buf),u=new Uint8Array(buf);if(u.length<22||dv.getUint32(0)!==0x4d546864)throw 'file';const ntr=dv.getUint16(10),div=dv.getUint16(12);if(div&0x8000||!div)throw 'file';
 let p=8+dv.getUint32(4),nb=0,den=4,fif=null,minor=false;const parts=[];
 for(let tr=0;tr<ntr&&p+8<=u.length;tr++){const ln0=dv.getUint32(p+4);if(dv.getUint32(p)!==0x4d54726b){p+=8+ln0;tr--;continue}const end=Math.min(u.length,p+8+ln0);p+=8;let t=0,rs=0,name='';const on={},notes=[];
  const vl=()=>{let v=0,b;do{b=u[p++];v=v*128+(b&127)}while(b&128&&p<end);return v};
  while(p<end){t+=vl();let st=u[p];if(st&128){p++;if(st<0xf0)rs=st}else st=rs;
   if(st===0xff){const ty=u[p++],ln=vl();if(ty===0x58&&!nb&&ln>=2){nb=u[p];den=1<<u[p+1]}else if(ty===0x59&&fif==null&&ln>=2){fif=(u[p]<<24)>>24;minor=u[p+1]===1}else if(ty===3&&!name)name=new TextDecoder().decode(u.subarray(p,p+ln)).trim();p+=ln}
   else if(st===0xf0||st===0xf7){p+=vl()}
   else if(st<0x80){p++}
   else{const hi=st&0xf0,chn=st&15,a=u[p++],b=(hi===0xc0||hi===0xd0)?0:u[p++];
    if(chn!==9){if(hi===0x90&&b>0){if(on[a]==null)on[a]=t}else if(hi===0x80||hi===0x90){if(on[a]!=null){notes.push({on:on[a]/div,d:(t-on[a])/div,m:a,ly:''});delete on[a]}}}}}
  p=end;if(notes.length)parts.push({name:name||('Track '+(parts.length+1)),notes,lyr:0,harm:[]})}
 return{t:fname,by:'',nb:nb||4,den:nb?den:4,fif:fif||0,minor,pk:0,harm:[],parts}}
async function unzip(buf){const u=new Uint8Array(buf),dv=new DataView(buf),td=new TextDecoder();let i=u.length-22;while(i>=0&&dv.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw 'file';
 const n=dv.getUint16(i+10,true),fs={};let p=dv.getUint32(i+16,true);
 for(let k=0;k<n&&p+46<=u.length;k++){if(dv.getUint32(p,true)!==0x02014b50)throw 'file';const nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);fs[td.decode(u.subarray(p+46,p+46+nl))]={meth:dv.getUint16(p+10,true),cs:dv.getUint32(p+20,true),us:dv.getUint32(p+24,true),lo:dv.getUint32(p+42,true)};p+=46+nl+el+cl}
 const get=async nm=>{const f=fs[nm];if(!f||f.us>2e7)return null;const st=f.lo+30+dv.getUint16(f.lo+26,true)+dv.getUint16(f.lo+28,true),raw=u.subarray(st,st+f.cs);if(f.meth===0)return raw;if(f.meth!==8||!window.DecompressionStream)throw 'file';
  return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())};
 let root=null;const c=await get('META-INF/container.xml');if(c){const m=/full-path="([^"]+)"/.exec(td.decode(c));if(m)root=m[1]}
 if(!root||!fs[root])root=Object.keys(fs).find(k=>!k.startsWith('META-INF')&&/\.(xml|musicxml)$/i.test(k));const r=root&&await get(root);if(!r)throw 'file';return r}
const DT=[[4,'w'],[3,'h.'],[2,'h'],[1.5,'q.'],[1,'q'],[.75,'e.'],[.5,'e'],[.25,'s']];
function toSong(pc,pt){const nb=pc.nb,q=x=>Math.round(x*4)/4,fl=pc.fif<0;let sh=pc.pk?nb-q(pc.pk):0;if(sh<=0||sh>=nb)sh=0;
 let ev=pt.notes.map(n=>{const m=n.m!=null?n.m:12*(n.o+1)+NAT[n.L]+n.a;let L=n.L,a=n.a,o=n.o;if(L==null||L<0||Math.abs(a)>1||!(o>=0&&o<=9)){const s=(fl?FL12:SH12)[((m%12)+12)%12];L=LET.indexOf(s[0]);a=s[1]==='#'?1:s[1]==='b'?-1:0;o=Math.round((m-NAT[L]-a)/12)-1}
   return{on:q(n.on+sh),off:q(n.on+n.d+sh),m,L,a,o,ly:n.ly||''}}).filter(n=>n.m>=24&&n.m<=96&&n.on>=0).sort((x,y)=>x.on-y.on||y.m-x.m);
 const mono=[];ev.forEach(n=>{const p=mono[mono.length-1];if(p&&n.on<=p.on)return;if(n.off<=n.on)n.off=n.on+.25;if(p&&p.off>n.on)p.off=n.on;mono.push(n)});
 if(!mono.length)throw 'empty';
 let harm=pc.harm.map(h=>({on:q(h.on+sh),x:h.x}));
 if(!sh){const k=Math.floor(mono[0].on/nb+1e-9);if(k>0){mono.forEach(n=>{n.on-=k*nb;n.off-=k*nb});harm=harm.map(h=>({on:h.on-k*nb,x:h.x})).filter(h=>h.on>=0)}}/* 앞의 빈 마디는 뺌 */
 const nBars=Math.ceil(Math.max(...mono.map(n=>n.off))/nb-1e-9);if(nBars>300)throw 'big';if(nBars-(sh?1:0)<1)throw 'empty';
 const split=(p,len)=>{const out=[];while(len>1e-9){const f=((p%1)+1)%1,half=Math.abs(f-.5)<1e-9,odd=Math.abs(f-.25)<1e-9||Math.abs(f-.75)<1e-9,mx=odd?.25:half?Math.min(len,1.5):len,d=DT.find(x=>x[0]<=mx+1e-9&&(x[0]<4||nb===4)&&!(half&&x[0]===.75));out.push(d);p+=d[0];len-=d[0]}return out};
 const bars=[],syl=[],C=[];let i=0,prev=null;
 for(let b=0;b<nBars;b++){let t=b?b*nb:sh;const b1=(b+1)*nb,tk=[];
  while(t<b1-1e-9){while(i<mono.length&&mono[i].off<=t+1e-9)i++;const n=mono[i];
   if(n&&n.on<=t+1e-9){const e=Math.min(n.off,b1),ps=split(t-b*nb,e-t),nmS=LET[n.L]+(n.a>0?'#':n.a<0?'b':'')+n.o;ps.forEach((d,j)=>tk.push(nmS+d[1]+(j===ps.length-1&&e>=n.off-1e-9?'':'~')));if(!n.cnt){n.cnt=1;syl.push(n.ly||'_')}t=e}
   else{const e=Math.min(n?n.on:b1,b1);split(t-b*nb,e-t).forEach(d=>tk.push('r'+d[1]));t=e}}
  bars.push(tk.join(' '));
  const hs=harm.filter(h=>h.on>=b*nb-1e-9&&h.on<b1-1e-9);if(!hs.length){C.push(prev?'='+prev:'N');continue}
  const ps=hs.map(h=>h.on-b*nb),two=ps.every(x=>Math.abs(x)<1e-9||Math.abs(x-nb/2)<1e-9)&&nb%2===0,one=ps.every(x=>Math.abs(x)<1e-9),ns=one?1:two?2:nb,sl=new Array(ns).fill('%');
  hs.forEach((h,j)=>{sl[Math.min(ns-1,Math.max(0,Math.floor(ps[j]/(nb/ns)+1e-9)))]=h.x});if(sl[0]==='%')sl[0]=prev?'='+prev:'N';for(let j=1;j<ns;j++)if(sl[j]==='%'&&sl[j-1]==='N')sl[j]='N';
  C.push(sl.join(' '));prev=hs[hs.length-1].x}
 const f=Math.max(-6,Math.min(6,pc.fif>6?pc.fif-12:pc.fif<-6?pc.fif+12:pc.fif));
 return{id:'my'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),my:1,t:String(pc.t||'').slice(0,60)||'—',by:String(pc.by||'').slice(0,60),key:(pc.minor?KM:KF)[f+6],m:nb+'/4',pk:sh?nb-sh:0,M:bars.join(' | '),L:syl.join(' '),C:C.join(' | ')}}
/* PDF(v1.26): 악보 프로그램이 내보낸 PDF 속 음표 글자·선을 score_pdf.js가 읽음 — PDF를 고를 때만 받음, 이 기기 안에서만 계산 */
const pdfLib=()=>window.KW_SCOREPDF?Promise.resolve(window.KW_SCOREPDF):new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('score_pdf.js?v=1',SRC||location.href).href;const tm=setTimeout(()=>no('lib'),20000);s.onload=()=>{clearTimeout(tm);window.KW_SCOREPDF?ok(window.KW_SCOREPDF):no('lib')};s.onerror=()=>{clearTimeout(tm);s.remove();no('lib')};document.head.appendChild(s)});
async function readScore(f){if(!f)throw 'file';const head=new Uint8Array(await f.slice(0,5).arrayBuffer()),isPdf=head[0]===0x25&&head[1]===0x50&&head[2]===0x44&&head[3]===0x46;if(f.size>(isPdf?3e7:5e6))throw 'file';
 const buf=await f.arrayBuffer(),u=new Uint8Array(buf),nm=String(f.name||'').replace(/\.[^.]+$/,'');let pc;
 if(isPdf){const lib=await pdfLib();try{pc=await lib.read(buf,nm)}catch(e){throw e==='lib'?'lib':'pdf'}}
 else if(u[0]===0x4d&&u[1]===0x54&&u[2]===0x68&&u[3]===0x64)pc=fromMidi(buf,nm);
 else{let x=u;if(u[0]===0x50&&u[1]===0x4b)x=await unzip(buf);pc=fromXml(new TextDecoder(x[0]===0xff&&x[1]===0xfe?'utf-16le':x[0]===0xfe&&x[1]===0xff?'utf-16be':'utf-8').decode(x),nm)}
 if(pc.nb===2&&pc.den===2){pc.nb=4;pc.den=4}if(pc.den!==4||![2,3,4].includes(pc.nb))throw{meter:pc.nb+'/'+pc.den};if(!pc.parts.length)throw 'empty';return pc}
/* ── 설정 ── */
const P={song:{},tr:{},rg:{},mel:true,dr:true,bs:true,pn:true,loop:false,soft:false,met:false,echo:false,spd:1,ph:2};
try{const o=JSON.parse(localStorage.getItem('kw-sg')||'{}');for(const k in P)if(o[k]!=null&&typeof o[k]===typeof P[k])P[k]=o[k]}catch(e){}
const save=()=>{try{localStorage.setItem('kw-sg',JSON.stringify(P))}catch(e){}};
const fits=(S,St)=>S.m[0]===St.m[0]||(S.m==='4/4'&&St.m==='2/4');
function curSong(St){const ok=all().filter(s=>fits(s,St));return ok.find(s=>s.id===P.song[St.id])||ok.find(s=>s.id===REC[St.id])||ok[0]}
const trOf=S=>{const v=P.tr[S.id]|0;return v>=-3&&v<=8?v:0};
/* ── 악보(SVG) ── */
const st=4,TOP=38;
const cdT=s=>esc(s).replace(/^([A-G])([♯♭])(.?)/,(m,a,b,c)=>a+`<tspan dx="-1.6">${b}</tspan>`+(c?`<tspan dx="-1.2">${c}</tspan>`:''));
/* v1.28: 16분·8분음표를 박마다 빔으로 묶음(16분은 둘째 줄), 내 악보(S.my)는 마디 너비를 내용에 맞춰 한 줄에 여러 마디(쉼표 마디는 좁게) */
const EVW={s:12.5,e:16,q:21,h:28,w:36},CDW=ZH?9.3:8.4;/* 화음 이름 한 글자 폭(글꼴마다 달라 넉넉히) */
function sheet(S,X,per,rg){const nb=X.nb,vr=!!S.my||per===1,/* 내 악보·음이 빽빽한 곡의 폰 화면: 내용에 맞춘 마디 너비 */W=vr?(per>=4?712:332):per===1?330:per*(per===2?162:176)+8,ks=X.sig,KL=Math.abs(ks),L=30+KL*6.5,ss=X.notes.filter(n=>!n.r).map(n=>n.s),lo=Math.min(30,...ss),hi=Math.max(38,...ss);
 const y0=30+Math.max(0,hi-40)*st,Y=s=>y0+(TOP-s)*st,yL=Y(lo)+20,H=yL+18,sigL=(ks>0?SHL:FLL).slice(0,KL),keyAcc=l=>sigL.includes(l)?(ks>0?1:-1):0;
 const N=X.notes,nB=X.nBars,RW=[],BX=[],BW=[],NX=[],rowOf=[],rows=[],byBar=[];for(let i=0;i<nB;i++)byBar.push([]);N.forEach((n,i)=>{if(byBar[n.bar])byBar[n.bar].push(i)});
 /* 빔 묶음: 같은 마디·같은 박 안에서 이어진 8분·16분음표 2개 이상 */
 const grp={};for(let i=0;i<N.length;){const n=N[i];if(n.r||(n.k!=='e'&&n.k!=='s')){i++;continue}let j=i+1;while(j<N.length&&!N[j].r&&(N[j].k==='e'||N[j].k==='s')&&N[j].bar===n.bar&&Math.floor(N[j].pos+1e-6)===Math.floor(n.pos+1e-6))j++;
  if(j-i>=2){const ids=[];for(let k=i;k<j;k++)ids.push(k);const u=ids.reduce((t,k)=>t+N[k].s,0)/ids.length<34,ys=ids.map(k=>Y(N[k].s)),ye=u?Math.min(...ys)-25:Math.max(...ys)+25;ids.forEach(k=>{grp[k]={ids,u,ye}})}i=j}
 const SA=[];byBar.forEach(a=>{const acc={};a.forEach(i=>{const n=N[i];if(n.r)return;const cur=n.s in acc?acc[n.s]:keyAcc(n.L);SA[i]=!n.cont&&n.a!==cur;acc[n.s]=n.a})});
 if(!vr){const bw=(W-L-4)/per;for(let bi=0;bi<nB;bi++){const r=Math.floor(bi/per);BX[bi]=L+(bi%per)*bw;BW[bi]=bw;rowOf[bi]=r;(rows[r]=rows[r]||[]).push(bi)}N.forEach((n,i)=>{NX[i]=BX[n.bar]+11+n.pos/nb*(BW[n.bar]-15)})}
 else{const bud=W-L-4,mx=per>=4?8:5,ew=n=>{let w=(EVW[n.k]||16)*(n.dot?1.15:1);if(!n.r&&n.ly)w=Math.max(w,Math.min(n.ly.length,4)*4.6+4);return w},
   /* 앞 음과의 간격: 임시표(왼쪽 16)·혼자 선 8분·16분음표의 꼬리(오른쪽 11.5)가 겹치지 않게. */
   pre=(a,q)=>{const n=N[a[q]],ac=!!SA[a[q]];if(!q)return ac?9:0;const pi=a[q-1],p0=N[pi],fl=!p0.r&&(p0.k==='e'||p0.k==='s')&&!grp[pi]&&p0.s<34;return Math.max(0,(ac?(fl?31:25):fl&&!n.r?17.5:0)-ew(p0))},
   cdw=bi=>(X.chords[bi]||[]).reduce((t,c)=>t+(c.hid?0:c.lb.length*CDW+6),0),base=byBar.map(a=>15+a.reduce((t,i,q)=>t+ew(N[i])+pre(a,q),0)),
   req=byBar.map((a,bi)=>{const only=a.every(i=>N[i].r);return Math.max(only?38:base[bi],cdw(bi)+10)});
  let r=0,sum=0;for(let bi=0;bi<nB;bi++){const cur=rows[r]||(rows[r]=[]);if(cur.length>=2&&(sum+req[bi]>bud||cur.length>=mx)){r++;rows[r]=[];sum=0}rows[r].push(bi);sum+=req[bi]}
  /* Kim 2026-12-14: 한 줄에 적어도 두 마디 — 두 마디가 줄보다 넓으면 그 줄만 작게 그림(viewBox를 넓힘). 마지막 줄에 한 마디만 남으면 앞 줄에서 하나 가져옴 */
  if(rows.length>1&&rows[rows.length-1].length===1&&rows[rows.length-2].length>=3)rows[rows.length-1].unshift(rows[rows.length-2].pop());rows.forEach((row,ri)=>row.forEach(bi=>{rowOf[bi]=ri}));
  rows.forEach((row,ri)=>{const t=row.reduce((q,bi)=>q+req[bi],0),f=t>bud?1:Math.min(bud/t,1.7);if(t>bud)RW[ri]=L+t+4;let x=L;row.forEach(bi=>{const w=req[bi]*f,a=byBar[bi],only=a.every(i=>N[i].r);BX[bi]=x;BW[bi]=w;
    if(only)a.forEach((i,q)=>{NX[i]=x+w*(q+1)/(a.length+1)-4});else{const k=(w-15)/(base[bi]-15);let ex=x+11;a.forEach((i,q)=>{ex+=pre(a,q)*k;NX[i]=ex;ex+=ew(N[i])*k})}x+=w})})}
 /* 화음 이름 자리: 그 박에 걸친 음의 자리에서 */
 const cx=(bi,pos)=>{const a=byBar[bi]||[];if(vr&&a.every(i=>N[i].r))return BX[bi]+11+pos/nb*(BW[bi]-15);let j=-1;a.forEach(i=>{if(N[i].pos<=pos+1e-6)j=i});if(j<0)return BX[bi]+11;const n=N[j],k=a.indexOf(j),nx=k+1<a.length?NX[a[k+1]]:BX[bi]+BW[bi]-4;return NX[j]+(n.d>0?Math.min(1,(pos-n.pos)/n.d):0)*(nx-NX[j])};
 const out=[];
 rows.forEach((row,sy)=>{let g='',last=[-99,-99],rw=0,cde=-99;const lb=row[row.length-1],RE=vr?BX[lb]+BW[lb]:W-2;
  for(let l=30;l<=38;l+=2)g+=`<line class="sl" x1="2" x2="${RE}" y1="${Y(l)}" y2="${Y(l)}"/>`;
  g+=`<text class="clef" x="3" y="${Y(30)+4.5}" font-size="42">𝄞</text>`;
  (ks>0?SHP:FLP).slice(0,KL).forEach((s,i)=>g+=`<text class="ac" x="${27+i*6.5}" y="${Y(s)+4}">${ks>0?'♯':'♭'}</text>`);
  row.forEach(bi=>{const bx=BX[bi],bw=BW[bi];
   g+=`<rect class="bh" data-b="${bi}" x="${bx+1}" y="${Y(38)-4}" width="${bw-2}" height="${8*st+8}" rx="4"/>`;
   g+=`<line class="bl" x1="${bx+bw}" x2="${bx+bw}" y1="${Y(38)}" y2="${Y(30)}"/>`;if(bi===nB-1)g+=`<line class="bl end" x1="${bx+bw-3}" x2="${bx+bw-3}" y1="${Y(38)}" y2="${Y(30)}"/>`;
   if(!(X.pk&&bi===0))g+=`<text class="bn${rg&&bi===rg[0]?' st':rg&&(bi<rg[0]||bi>rg[1])?' out':''}" ${(()=>{const f=byBar[bi][0],hiN=f!=null&&!N[f].r&&N[f].s>=40&&row[0]!==bi;return hiN?`text-anchor="end" x="${bx-2}"`:`x="${bx+3}"`})()} y="${Y(38)-6}">${rg&&bi===rg[0]?'▶':''}${bi+1-X.pk}</text>`;
   (X.chords[bi]||[]).forEach(c=>{if(c.hid)return;let x=cx(bi,c.pos)-5;if(vr){x=Math.max(x,cde+4);cde=x+c.lb.length*CDW}g+=`<text class="cd" data-b="${bi}" data-p="${c.pos}" x="${x}" y="${y0-19}">${cdT(c.lb)}</text>`});
   byBar[bi].forEach(i=>{const n=N[i],x=NX[i];
    if(n.r){const yr=Y(34);if(n.k==='w'||(n.k==='h'&&n.dot&&nb===3))g+=`<rect class="rs" x="${bx+bw/2-5}" y="${Y(36)}" width="10" height="4"/>`;else if(n.k==='h')g+=`<rect class="rs" x="${x-1}" y="${yr-4}" width="10" height="4"/>${n.dot?`<circle class="rs" cx="${x+13}" cy="${yr-5}" r="1.4"/>`:''}`;
     else if(n.k==='q')g+=`<path class="rq" d="M${x+1} ${yr-9}l5 6l-4 5l5 6m-5-5q-5-2 -2 5"/>`;else g+=`<path class="rq" d="M${x+6} ${yr-5}l-4 11m4-11q-2 3-6 2"/><circle class="rs" cx="${x+.5}" cy="${yr-3.5}" r="1.8"/>`+(n.k==='s'?`<path class="rq" d="M${x+4.6} ${yr-.5}q-2 3-6 2"/><circle class="rs" cx="${x-1}" cy="${yr+1}" r="1.8"/>`:'');return}
    const y=Y(n.s),up=n.s<34,open=n.k==='w'||n.k==='h';let h='';
    for(let l=28;l>=n.s;l-=2)h+=`<line class="sl" x1="${x-7.5}" x2="${x+7.5}" y1="${Y(l)}" y2="${Y(l)}"/>`;for(let l=40;l<=n.s;l+=2)h+=`<line class="sl" x1="${x-7.5}" x2="${x+7.5}" y1="${Y(l)}" y2="${Y(l)}"/>`;
    if(SA[i])h+=`<text class="ac" x="${x-13}" y="${y+4}">${n.a>0?'♯':n.a<0?'♭':'♮'}</text>`;
    h+=`<ellipse class="${open?'nh o':'nh'}" cx="${x}" cy="${y}" rx="${open?4.6:5}" ry="3.5" transform="rotate(-18 ${x} ${y})"/>`;
    if(n.dot)h+=`<circle class="nd" cx="${x+8.5}" cy="${y-(n.s%2?0:2)}" r="1.4"/>`;
    if(n.k!=='w'){const G=grp[i],u=G?G.u:up,ye=G?G.ye:(u?y-25:y+25),sx=u?x+4.4:x-4.4;h+=`<line class="stm" x1="${sx}" x2="${sx}" y1="${y}" y2="${ye}"/>`;
     if(G){if(G.ids[0]===i){const o=u?4.4:-4.4,X1=NX[G.ids[0]]+o,X2=NX[G.ids[G.ids.length-1]]+o,y2=ye+(u?4.6:-4.6);h+=`<line class="bm" x1="${X1}" x2="${X2}" y1="${ye}" y2="${ye}"/>`;
       for(let a=0;a<G.ids.length;){if(N[G.ids[a]].k!=='s'){a++;continue}let b2=a;while(b2+1<G.ids.length&&N[G.ids[b2+1]].k==='s')b2++;const xa=NX[G.ids[a]]+o,xb=NX[G.ids[b2]]+o;
        h+=b2>a?`<line class="bm b2" x1="${xa}" x2="${xb}" y1="${y2}" y2="${y2}"/>`:`<line class="bm b2" x1="${a>0?xa-6.5:xa}" x2="${a>0?xa:xa+6.5}" y1="${y2}" y2="${y2}"/>`;a=b2+1}}}
     else if(n.k==='e'||n.k==='s')h+=`<path class="fl" d="M${sx} ${ye}q7 ${u?5:-5} 4 ${u?13:-13}"/>`+(n.k==='s'?`<path class="fl" d="M${sx} ${ye+(u?5:-5)}q7 ${u?5:-5} 4 ${u?13:-13}"/>`:'')}
    if(n.cont&&row[0]===bi&&n.pos===0){const d=up?1:-1;h+=`<path class="ti" d="M${x-15} ${y+d*7}Q${x-10} ${y+d*11} ${x-6} ${y+d*6}"/>`}
    if(n.tie){const nx=N[i+1],same=nx&&rowOf[nx.bar]===sy,d=up?1:-1;let xa=x+6,x2=same?NX[i+1]-6:(vr?RE:W)-3;if(x2-xa<7){const m=(xa+x2)/2;xa=m-3.5;x2=m+3.5}h+=`<path class="ti" d="M${xa} ${y+d*6}Q${(xa+x2)/2} ${y+d*13} ${x2} ${y+d*6}"/>`}
    g+=`<g class="nt" data-i="${i}">${h}</g>`;
    if(n.ly){const w=n.ly.length*(ZH?5.9:5.2);rw=x-w/2>=last[0]+2?0:x-w/2>=last[1]+2?1:(last[0]<=last[1]?0:1);last[rw]=x+w/2;g+=`<text class="ly" data-i="${i}" x="${x}" y="${yL+rw*11}">${esc(n.ly)}</text>`}})});
  out.push(`<svg class="sgSys" data-s="${sy}" viewBox="0 0 ${Math.max(RW[sy]||W,cde+4)} ${H+8}" role="img" aria-label="${esc(T('sheet',{t:S.t}))} ${sy+1}/${rows.length}">${g}</svg>`)});
 return out.join('')}
/* ── 화면 ── */
const CSS=`.sgCard .sgBy{font-size:13.5px;color:var(--mut);margin:0 0 10px;text-align:left;line-height:1.6}.sgOpt{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:0 0 10px;font-size:14px;color:var(--mut)}.sgOpt select{max-width:100%;min-height:44px}
.sgChk{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.sgChk button{min-height:44px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line,var(--soft));background:var(--card);color:var(--ink);font:inherit;font-size:14px}.sgChk button[aria-pressed=true]{background:var(--soft);border-color:var(--acc);font-weight:700}
.sgSheet{margin:10px 0 6px;background:var(--card);border-radius:14px;padding:6px 2px}.sgSys{display:block;width:100%;height:auto;margin:0 0 2px}
.sgSys .sl,.sgSys .bl,.sgSys .stm{stroke:var(--ink);stroke-width:.7;opacity:.75}.sgSys .bl.end{stroke-width:2}.sgSys .stm{stroke-width:1;opacity:1}.sgSys .bm{stroke:var(--ink);stroke-width:3}.sgSys .bm.b2{stroke-width:2.6}.sgSys .fl,.sgSys .ti,.sgSys .rq{fill:none;stroke:var(--ink);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.sgSys .nh,.sgSys .nd,.sgSys .rs{fill:var(--ink)}.sgSys .nh.o{fill:var(--card);stroke:var(--ink);stroke-width:1.5}.sgSys .clef,.sgSys .ac{fill:var(--ink)}.sgSys .ac{font-size:12px;text-anchor:middle}
.sgSys .cd{fill:var(--ink);font-size:12px;font-weight:700}.sgSys .cd.on{fill:var(--acc)}.sgSys .ly{fill:var(--ink);font-size:10.5px;text-anchor:middle}.sgSys .bn{fill:var(--ink);font-size:9.5px;font-weight:700}.sgSys .bn.st{fill:var(--acc)}.sgSys .bn.out{fill:var(--mut);font-weight:400}.sgSys .bl{stroke-width:1.2;opacity:1}.sgSheet .sgSys{cursor:pointer}
body[data-cat=sty]:has(#sgBar){padding-bottom:calc(72px + env(safe-area-inset-bottom))}.sgBar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;align-items:center;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line,var(--soft))}.sgBar button{min-height:44px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line,var(--soft));background:var(--card);color:var(--ink);font:inherit;font-size:14px;white-space:nowrap;flex:none}.sgBar button.pri{background:var(--acc);border-color:var(--acc);color:var(--onc)}.sgBar button[aria-pressed=true]{background:var(--soft);border-color:var(--acc);font-weight:700}.sgBar .sgBarT{flex:1;min-width:0;font-size:13px;line-height:1.35;color:var(--mut);text-align:left}.sgBar #sgBarMet{margin-left:auto}.sgBar [hidden]{display:none!important}
.sgSys .bh{fill:var(--acc);opacity:0}.sgSys .bh.on{opacity:.1}.sgSys .nt.on .nh,.sgSys .nt.on .nd{fill:var(--acc)}.sgSys .nt.on .nh.o{fill:var(--card);stroke:var(--acc)}.sgSys .nt.on .stm,.sgSys .nt.on .bm,.sgSys .nt.on .fl{stroke:var(--acc)}.sgSys .ly.on{fill:var(--acc);font-weight:700}
.sgNow{min-height:1.6em;text-align:center;font-weight:700;color:var(--ink);margin:4px 0}
.sgCard h3,.sgCard .sgBy,.sgCard .earRes{overflow-wrap:anywhere}.sgOpt label{display:inline-flex;align-items:center;gap:6px;max-width:100%;min-width:0}.sgOpt select{min-width:0}
.sgMd{align-items:center}.sgPhL{font-size:14px;color:var(--mut);display:inline-flex;align-items:center;gap:6px}.sgPhL select{min-height:44px}
.sgKb{margin:6px 0 2px}.sgKb svg{display:block;width:100%;height:auto}.sgKb .w{fill:var(--card);stroke:var(--ink);stroke-width:.6}.sgKb .b{fill:var(--ink)}.sgKb .w.on,.sgKb .b.on{fill:var(--acc)}.sgKb .kc{fill:var(--mut);font-size:7px;text-anchor:middle}
.sgSys .nt.hit .nh,.sgSys .nt.hit .nd{fill:var(--teal)}.sgSys .nt.hit .nh.o{fill:var(--card);stroke:var(--teal)}.sgSys .nt.hit .stm,.sgSys .nt.hit .bm,.sgSys .nt.hit .fl{stroke:var(--teal)}
.sgSys .nt.miss .nh,.sgSys .nt.miss .nd{fill:var(--red)}.sgSys .nt.miss .nh.o{fill:var(--card);stroke:var(--red)}.sgSys .nt.miss .stm,.sgSys .nt.miss .bm,.sgSys .nt.miss .fl{stroke:var(--red)}
.sgImp{margin:14px 0 0;padding:12px 0 0;border-top:1px solid var(--line,var(--soft))}.sgImp button{min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid var(--acc);background:var(--card);color:var(--ink);font:inherit;font-size:14px;margin:0 8px 8px 0}.sgImp select{min-height:44px;max-width:100%}`;
let V=null,RUN=null,TOK=0,FLASH='',PEND=null,micMine=false,IMPN=0;
const SPD=[.5,.6,.7,.8,.9,1],PHS=[1,2,4];
const rgOf=(S,X)=>{const nat=X.pk?1:0,r=P.rg[S.id];let a=nat,b=X.nBars-1;if(Array.isArray(r)&&Number.isInteger(r[0])&&Number.isInteger(r[1])&&r[0]>=nat&&r[1]>=r[0]&&r[1]<X.nBars){a=r[0];b=r[1]}return[a,b,nat]};
/* 건반(v1.25): 곡 음역을 옥타브 단위로 넓혀 그림, 지금 치는 음이 켜짐 */
function kbd(X){const ms=X.notes.filter(n=>!n.r).map(n=>n.m);const lo=Math.floor(Math.min(...ms)/12)*12,hi=Math.floor(Math.max(...ms)/12)*12+11,wh=[];for(let m=lo;m<=hi;m++)if(NAT.includes(m%12))wh.push(m);
 const W=330,ww=W/wh.length,H=Math.min(64,Math.max(40,ww*4.2));let g='',bk='';
 wh.forEach((m,i)=>{g+=`<rect class="w" data-m="${m}" x="${(i*ww).toFixed(2)}" y=".5" width="${ww.toFixed(2)}" height="${H}" rx="2"/>`;if(m%12===0)g+=`<text class="kc" x="${(i*ww+ww/2).toFixed(2)}" y="${H-4}">C${m/12-1}</text>`;
  if(m+1<=hi&&!NAT.includes((m+1)%12))bk+=`<rect class="b" data-m="${m+1}" x="${((i+1)*ww-ww*.3).toFixed(2)}" y=".5" width="${(ww*.6).toFixed(2)}" height="${(H*.62).toFixed(1)}" rx="1.5"/>`});
 return`<svg viewBox="0 0 ${W} ${H+1}" role="img" aria-label="${esc(T('kb'))}">${g}${bk}</svg>`}
const imsg=(m,bad)=>{const e=$('#sgImpMsg');if(e){e.textContent=m;e.hidden=!m;e.classList.toggle('no',!!bad)}};
const ifail=er=>imsg(er&&er.meter?T('errMeter',{m:er.meter}):T(er==='empty'?'errEmpty':er==='big'?'errBig':er==='pdf'?'errPdf':er==='lib'?'errLib':'errFile'),1);
function addMy(pc,pt){if(!V)return;const up8=!!(pc.pdf&&pt.g8);if(pc.pdf&&pt.fif!=null)pc={...pc,fif:pt.fif};/* 조표는 고른 파트 것 */const S=toSong(pc,pt);MY.push(S);while(MY.length>20)MY.shift();const okS=saveMy(),St=V.St;let m=T('impOk',{t:S.t,m:S.m,n:parse(S).nBars-(S.pk?1:0)});
 if(fits(S,St)){P.song[St.id]=S.id;save()}else m+=T('impOther',{m:S.m,s:K.STY.filter(x=>fits(S,x)).map(x=>K.lr('st_'+x.id)).join(ZH?'、':' · ')});
 if(pc.pdf){m+=T('pdfOk');if(up8)m+=T('pdf8');if(pt.warn&&pt.warn.length)m+=T('pdfWarn',{n:pt.warn.length});if(pt.mc)m+=T('pdfMeter')}
 if(!okS)m+=' '+T('errSave');FLASH=m;render(V.w)}
function pickPart(){const b=$('#sgImpBox'),pc=PEND;if(!b||!pc)return;const d=Math.max(0,pc.parts.findIndex(p=>p.lyr>0));
 b.innerHTML=`<label>${T('part')} <select id="sgPart">${pc.parts.map((p,i)=>`<option value="${i}"${i===d?' selected':''}>${esc(p.name)} (${p.notes.length})</option>`).join('')}</select></label> <button type="button" id="sgPartGo">${T('partGo')}</button>`;
 $('#sgPartGo').onclick=()=>{const p=pc.parts[+$('#sgPart').value];PEND=null;try{addMy(pc,p)}catch(er){ifail(er)}};$('#sgPart').focus()}
function render(w){stop();PEND=null;if(!document.getElementById('sgCss')){const s=document.createElement('style');s.id='sgCss';s.textContent=CSS;document.head.appendChild(s)}
 const St=K.sOf(),S=curSong(St),tr=trOf(S),X=trans(S,tr),bpm=K.sBpm(St),ok=all().filter(s=>fits(s,St)),bs=[];for(let v=St.bpm[1];v<=St.bpm[2];v+=5)bs.push(v);if(!bs.includes(bpm)){bs.push(bpm);bs.sort((a,b)=>a-b)}
 const P0=parse(S),cnt={};P0.notes.forEach(n=>{if(!n.r)cnt[n.bar]=(cnt[n.bar]||0)+1});const dense=Math.max(...Object.values(cnt))>=7||P0.chords.some(b=>b.length>=3),wd=w.clientWidth||360,per=wd>=640?4:dense&&wd<480?1:2,keys=[];for(let t=-3;t<=8;t++){const k=trans(S,t).tonic;keys.push(`<option value="${t}"${t===tr?' selected':''}>${k}${t===0?' ('+T('orig')+')':''}</option>`)}
 const tg=(k)=>`<button type="button" data-k="${k}" aria-pressed="${!!P[k]}">${T(k)}</button>`;
 const [ra,rb,nat]=rgOf(S,X),bo=sel=>{let h='';for(let b=nat;b<X.nBars;b++)h+=`<option value="${b}"${b===sel?' selected':''}>${b+1-X.pk}</option>`;return h},tch=isT(),noCh=!X.chords.some(b=>b.length),spd=SPD.includes(P.spd)?P.spd:1,ph=PHS.includes(P.ph)?P.ph:2;
 w.innerHTML=`<article class="earCard stCard sgCard"><h3 class="h3">${esc(S.t)}<small>${S.m} · ${K.lr('st_'+St.id)}</small></h3><p class="sgBy">${esc(S.my?T('mine')+(S.by?' · '+S.by:''):T('pd',{by:S.by,yr:S.yr}))}</p><p class="stD">${T('how')}</p>
 <div class="rhOpt sgOpt"><label>${T('song')} <select id="sgSong">${ok.map(s=>`<option value="${esc(s.id)}"${s===S?' selected':''}>${s.my?'★ ':''}${esc(s.t)}</option>`).join('')}</select></label>
 <label>${T('key')} <select id="sgKey">${keys.join('')}</select></label><label>${T('tempo')} <select id="sgBpm">${bs.map(v=>`<option value="${v}"${v===bpm?' selected':''}>♩=${v}</option>`).join('')}</select></label></div>
 <div class="rhOpt sgOpt"><label>${T('from')} <select id="sgA" aria-label="${T('from')} ${T('bar')} 1">${bo(ra)}</select></label><label>${T('to')} <select id="sgB" aria-label="${T('from')} ${T('bar')} 2">${bo(rb)}</select></label><label>${T('spd')} <select id="sgSpd">${SPD.map(v=>`<option value="${v}"${v===spd?' selected':''}>${Math.round(v*100)}%</option>`).join('')}</select></label></div>
 <div class="sgChk" role="group" aria-label="${T('opt')}">${['mel','soft','met','dr','bs','pn','loop'].map(tg).join('')}</div>
 <div class="sgChk sgMd" role="group" aria-label="${T('md')}"><button type="button" data-e="0" aria-pressed="${!P.echo}">${T('mPlay')}</button><button type="button" data-e="1" aria-pressed="${!!P.echo}">${T('mEcho')}</button>${P.echo?`<label class="sgPhL">${T('ph')} <select id="sgPh">${PHS.map(v=>`<option value="${v}"${v===ph?' selected':''}>${T('phN',{n:v})}</option>`).join('')}</select></label>`:''}</div>
 <p class="earRes no" id="sgMsg" role="alert" hidden></p><div class="earBtns"><button type="button" class="pri" id="sgGo">${T('go')}</button></div><p class="sgNow" id="sgNow" aria-live="off"></p><p class="earRes ok" id="sgRes" role="status" hidden></p>
 <div class="sgKb" id="sgKb">${kbd(X)}</div>
 <div class="sgSheet" id="sgSheet">${sheet(S,X,per,[ra,rb])}</div>
 <p class="note">${T(St.m==='3/4'?'only34':'only44')}</p>${S.my?'':`<p class="note">${T('n1')}</p>`}${noCh?`<p class="note">${T('noCh')}</p>`:''}<p class="note">${T('n2')}</p><p class="note">${T('lrnN')}</p><p class="note">${T('echoN')}</p><p class="note stCr">${K.lr('credit')}</p>
 ${tch?`<div class="sgImp"><button type="button" id="sgImpB">${T('imp')}</button>${S.my?`<button type="button" id="sgDel">${T('del')}</button>`:''}<input type="file" id="sgFile" hidden><div class="sgOpt" id="sgImpBox"></div><p class="earRes" id="sgImpMsg" role="status" hidden></p><p class="note">${T('impN')}</p><p class="note">${T('impW')}</p></div>`:''}</article>
 <div class="sgBar" id="sgBar" role="group" aria-label="${T('barCtl')}"><button type="button" class="pri" id="sgBarGo">${T('go')}</button><button type="button" id="sgBarRe" hidden></button><span class="sgBarT" id="sgBarT" aria-live="polite">${T('tapBar')}</span><button type="button" id="sgBarMet" aria-pressed="${!!P.met}">${T('met')}</button></div>`;
 V={w,St,S,X,per,tch};
 const rer=id=>{render(w);const e=$(id);e&&e.focus()};
 $('#sgSong').onchange=e=>{P.song[St.id]=e.target.value;save();render(w)};
 $('#sgKey').onchange=e=>{P.tr[S.id]=+e.target.value;save();render(w)};
 $('#sgBpm').onchange=e=>{K.setBpm(St.id,+e.target.value);if(RUN){stop();start()}};
 $('#sgA').onchange=e=>{const a=+e.target.value;P.rg[S.id]=[a,Math.max(a,rb)];save();rer('#sgA')};
 $('#sgB').onchange=e=>{const b=+e.target.value;P.rg[S.id]=[Math.min(ra,b),b];save();rer('#sgB')};
 $('#sgSpd').onchange=e=>{P.spd=+e.target.value;save();if(RUN){stop();start()}};
 w.querySelector('.sgChk').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;P[k]=!P[k];b.setAttribute('aria-pressed',String(P[k]));save();if(k==='met'){const m=$('#sgBarMet');m&&m.setAttribute('aria-pressed',String(!!P.met))}};
 w.querySelector('.sgMd').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.e==='1';if(v===!!P.echo)return;P.echo=v;save();render(w);const n=w.querySelector(`.sgMd [data-e="${v?1:0}"]`);n&&n.focus()};
 const phS=$('#sgPh');if(phS)phS.onchange=e=>{P.ph=+e.target.value;save();if(RUN)stop()};
 if(tch){$('#sgImpB').onclick=()=>$('#sgFile').click();
  $('#sgFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;imsg(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)?T('pdfRead'):'');$('#sgImpBox').innerHTML='';const my=++IMPN;/* 읽는 중에 다른 파일을 또 고르면 앞 것은 버림 */try{const pc=await readScore(f);if(my!==IMPN||V.w!==w||!document.body.contains(w))return;imsg('');if(pc.parts.length>1){PEND=pc;pickPart()}else addMy(pc,pc.parts[0])}catch(er){if(my===IMPN)ifail(er)}};
  const d=$('#sgDel');if(d)d.onclick=()=>{if(!confirm(T('delQ',{t:S.t})))return;MY=MY.filter(s=>s.id!==S.id);saveMy();delete P.rg[S.id];delete P.tr[S.id];save();render(w);const n=$('#sgImpB');n&&n.focus()}}
 if(FLASH){imsg(FLASH);FLASH=''}
 $('#sgGo').onclick=$('#sgBarGo').onclick=()=>RUN||V.starting?stop():start();
 /* v1.28: 아래 고정 막대(멈추기·이 마디부터·메트로놈) + 악보의 마디를 누르면 그 마디부터 되풀이 */
 $('#sgBarMet').onclick=e=>{P.met=!P.met;save();e.currentTarget.setAttribute('aria-pressed',String(!!P.met));const m=w.querySelector('.sgChk [data-k=met]');m&&m.setAttribute('aria-pressed',String(!!P.met))};
 $('#sgBarRe').onclick=e=>fromBar(+e.currentTarget.dataset.b);
 $('#sgSheet').onclick=e=>{const sv=e.target.closest('svg.sgSys');if(!sv)return;const r=sv.getBoundingClientRect(),vx=(e.clientX-r.left)/r.width*sv.viewBox.baseVal.width;const vy=(e.clientY-r.top)/r.height*sv.viewBox.baseVal.height;for(const h of sv.querySelectorAll('.bh')){const x=+h.getAttribute('x'),wd=+h.getAttribute('width'),hy=+h.getAttribute('y'),hh=+h.getAttribute('height');if(vx>=x-1&&vx<=x+wd+1&&vy>=hy-8&&vy<=hy+hh+8){fromBar(+h.dataset.b);break}}}}
function fromBar(b){const v=V;if(!v||PEND||!Number.isInteger(b))return;const [ra,rb,nat]=rgOf(v.S,v.X);if(b<nat||b>=v.X.nBars)return;const run=!!(RUN||v.starting),y=scrollY;P.rg[v.S.id]=[b,rb>=b?rb:v.X.nBars-1];P.loop=true;save();render(v.w);scrollTo(0,y);
 if(run)start();else{const t=$('#sgBarT');if(t)t.textContent=T('fromSet',{n:b+1-v.X.pk})}const g=$('#sgBarGo');if(g)try{g.focus({preventScroll:true})}catch(e){}}
document.addEventListener('kw:auth',()=>{if(V&&document.body.contains(V.w)&&!RUN&&!V.starting&&!!V.tch!==isT())render(V.w)});
const msg=m=>{const e=$('#sgMsg');if(e){e.textContent=m;e.hidden=!m}};
const btn=()=>{const on=!!(RUN||(V&&V.starting));[$('#sgGo'),$('#sgBarGo')].forEach((b,i)=>{if(b){b.textContent=T((i?on:RUN)?'stop':'go');b.classList.toggle('pri',!(i?on:RUN))}});const re=$('#sgBarRe'),t=$('#sgBarT');if(re&&!RUN)re.hidden=true;if(t)t.hidden=on};
/* ── 반주 ── */
const SWG=x=>{const b=Math.floor(x),f=x-b;return b+(f<.5?f*4/3:2/3+(f-.5)*2/3)};
/* 스타일별 베이스·피아노 리듬(한 마디, 박 단위). b: [박, 길이, 무엇(r 근음·5 5도·3 3도·a 다음 화음으로 가는 반음)], p: [박, 길이, 세기] */
const GRV={swing:{b:[[0,1,'r'],[1,1,'3'],[2,1,'5'],[3,1,'a']],p:[[0,1.3,.9],[1.5,.5,.7],[3.5,.5,.6]]},shuffle:{b:[[0,1,'r'],[1,1,'3'],[2,1,'5'],[3,1,'3']],p:[[0,.6,.8],[1.5,.5,.6],[2,.6,.8],[3.5,.5,.6]]},
 bossa:{b:[[0,1.5,'r'],[1.5,.5,'5'],[2,1.5,'5'],[3.5,.5,'r']],p:[[0,1,.8],[1.5,1,.7],[3,.5,.7]]},samba:{b:[[0,.75,'r'],[.75,.25,'5'],[1,.75,'5'],[1.75,.25,'r'],[2,.75,'r'],[2.75,.25,'5'],[3,.75,'5'],[3.75,.25,'r']],p:[[0,.5,.8],[.75,.5,.6],[1.5,.5,.7],[2.5,.5,.7],[3.25,.5,.6]]},
 ballad:{b:[[0,2,'r'],[2,1.5,'5'],[3.5,.5,'r']],p:[[0,2,.8],[2,2,.6]]},pop:{b:[[0,1.5,'r'],[1.5,.5,'r'],[2,1,'r'],[3,1,'5']],p:[[0,2,.8],[2,1.5,.6],[3.5,.5,.5]]},rock:{b:[0,.5,1,1.5,2,2.5,3,3.5].map(x=>[x,.5,'r']),p:[[0,1,.8],[1,1,.6],[2,1,.8],[3,1,.6]]},
 funk:{b:[[0,.5,'r'],[.75,.25,'r'],[1.5,.5,'5'],[2.5,.25,'r'],[3,.5,'r'],[3.5,.5,'a']],p:[[1,.2,.8],[1.75,.2,.6],[3,.2,.8],[3.5,.2,.6]]},rnb:{b:[[0,1.5,'r'],[1.75,.25,'r'],[2.5,1,'5']],p:[[0,2,.7],[2,2,.6]]},hiphop:{b:[[0,1.25,'r'],[1.5,.5,'r'],[2.5,.75,'r'],[3.5,.5,'5']],p:[[0,1.5,.7],[2,1.5,.6]]},
 reggae:{b:[[0,.5,'r'],[1.5,.5,'5'],[2,1,'r'],[3,.67,'5']],p:[[1,.3,.8],[3,.3,.8]]},salsa:{b:[[1.5,.5,'5'],[3,1,'n']],p:[[0,.4,.8],[1,.4,.6],[1.5,.4,.8],[2.5,.4,.7],[3,.4,.6],[3.5,.4,.8]]},
 waltz:{b:[[0,2.5,'r']],p:[[1,.5,.6],[2,.5,.6]]},jazzwaltz:{b:[[0,1,'r'],[1,1,'5'],[2,1,'a']],p:[[0,1.2,.8],[1.5,.6,.6]]},
 straight:{b:[[0,1.5,'r'],[1.5,.5,'5'],[2,1.5,'r'],[3.5,.5,'a']],p:[[0,1.5,.8],[2.5,1,.6]]},swing8:{b:[[0,2,'r'],[2,2,'5']],p:[[0,1.3,.9],[1.5,.5,.7],[3.5,.5,.6]]},ragtime:{b:[[0,1,'r'],[2,1,'5']],p:[[1,.4,.7],[3,.4,.7]]}};
const chAt=(X,bi,pos)=>{const b=X.chords[bi]||[];let c=b[0];b.forEach(x=>{if(x.pos<=pos+1e-6)c=x});return c};
const nextCh=(X,bi,pos)=>{const b=X.chords[bi]||[];for(const x of b)if(x.pos>pos+1e-6)return x;for(let k=1;k<=X.nBars;k++){const nb=X.chords[(bi+k)%X.nBars];if(nb&&nb.length)return nb[0]}return null};
async function start(){if(RUN||!V||V.starting)return;V.starting=1;const tok=++TOK,v=V,b=$('#sgGo');let c;msg('');btn();const rs=$('#sgRes');if(rs)rs.hidden=true;v.w.querySelectorAll('.hit,.miss').forEach(e=>e.classList.remove('hit','miss'));
 let pn=true,mic=false;try{c=await K.actx();if(tok!==TOK)return;if(b)b.textContent=T('load');
  if(P.echo){const was=K.micOn();try{await K.startLive()}catch(e){}mic=K.micOn();if(tok!==TOK){if(mic&&!was){if(!RUN&&!(V&&V.starting))K.stopLive();else if(!P.echo)micMine=true/* 그사이 '함께 듣기'로 다시 시작했으면 멈출 때 끄게 */}/* 그사이 다시 시작했으면 그쪽이 같은 마이크를 씀 */return}if(mic&&!was)micMine=true}
  await K.drumsLoad(c);pn=await K.pianoReady(c,6000)}catch(e){if(tok===TOK){v.starting=0;K.soundIdle();if(micMine){micMine=false;K.stopLive()}btn();msg(e&&e.message==='audio'?'':T('fail'))}return}
 if(tok!==TOK||V!==v)return;v.starting=0;if(document.body.dataset.cat!=='sty'||!document.body.contains(v.w)){K.soundIdle();if(micMine){micMine=false;K.stopLive()}return btn()}
 if(!pn)msg(T('nopn'));else if(P.echo&&!mic)msg(T('micFail'));
 const St=v.St,X=v.X,nb=X.nb,bd=60/K.sBpm(St)/(SPD.includes(P.spd)?P.spd:1),I=K.sInfo(St),sw=St.sub===3,mg=c.createGain();mg.gain.value=.9;mg.connect(c.destination);
 const T0=c.currentTime+.15+nb*bd;for(let k=0;k<nb;k++)K.tick(c,T0-(nb-k)*bd,k===0?2:1);
 const [ra,rb,nat]=rgOf(v.S,X),first=ra,len=rb-ra+1,echo=!!P.echo,pkOn=!echo&&ra===nat&&!!X.pk,tm=x=>T0+(sw?SWG(x):x)*bd;
 /* 멜로디: 붙임줄은 한 음으로. 시작 박(구간 첫 마디 = 0) */
 const mel=[];X.notes.forEach((n,i)=>{const x=(n.bar-first)*nb+n.pos;n.x=x;if(n.r)return;if(n.cont&&mel.length){const p=mel[mel.length-1];p.d+=n.d;p.ids.push(i);return}mel.push({x,d:n.d,m:n.m,i,ids:[i]})});
 /* 한 소절씩 따라 부르기: 소절마다 [듣기, 내 차례] */
 let seq=null;if(echo){seq=[];const ph=PHS.includes(P.ph)?P.ph:2;for(let p0=ra;p0<=rb;p0+=ph){const e=Math.min(rb,p0+ph-1);for(let s2=0;s2<2;s2++)for(let bi=p0;bi<=e;bi++)seq.push({bi,sing:!!s2,p0,pe:e})}}
 RUN={c,mg,v,St,X,nb,bd,T0,tm,first,len,seq,echo,mic,pkOn,I,k:0,mel,O:{c,mg,oh:null,S:St},t0:c.currentTime,ac:0,hit:0,tot:0,je:null};
 if(P.mel&&pkOn)mel.filter(e=>e.x<0).forEach(e=>K.pno(c,K.m2f(e.m),tm(e.x),(tm(e.x+e.d)-tm(e.x))*.95,P.soft?.18:.5,mg));
 sched();RUN.iv=setInterval(sched,40);btn();if(!RUN.raf)RUN.raf=requestAnimationFrame(draw)}
function sched(){const R=RUN;if(!R)return;const c=R.c,{X,nb,bd,St,I}=R;if(!R.ac&&c.currentTime-R.T0>=30){R.ac=1;K.pAct('sty',St.id)}
 while(R.T0+R.k*nb*bd<c.currentTime+.35){const Lt=R.seq?R.seq.length:R.len,rep=Math.floor(R.k/Lt),bk=R.k%Lt,E=R.seq?R.seq[bk]:null,bi=E?E.bi:bk+R.first,sb=bi-R.first,x0=R.k*nb,mv=P.soft&&!R.echo?.18:.5;if(rep>0&&bk===0&&!P.loop){R.end=R.T0+R.k*nb*bd;clearInterval(R.iv);return}
  const late=R.T0+x0*bd<c.currentTime-.05;/* 화면이 멈췄다 돌아오면 지난 마디는 건너뜀 */
  if(!late){const sd=bd/St.sub,cells=nb*St.sub;
   if(P.met)for(let j=0;j<nb;j++)K.tick(c,R.T0+(x0+j)*bd,j===0?2:1);
   if(P.dr)for(let j=0;j<cells;j++){const g=R.k*cells+j,i=g%I.N,t=R.T0+g*sd+(St.sw&&St.sub===4&&g%2?St.sw*sd:0);I.L.forEach(l=>{const vv=l.h[i];if(vv!=null)K.hit(R.O,l.k,t,vv)})}
   const G=GRV[St.id]||GRV.pop;
   if(P.bs)G.b.forEach(([p,d,w])=>{if(p>=nb)return;const ch=chAt(X,bi,p);if(!ch)return;const r=bassOf(ch.pc),t3=(QT[ch.q]||QT[''])[0],f5=ch.q==='m7b5'||ch.q==='dim7'?6:ch.q==='7#5'?8:7;let m=r;
     if(w==='5')m=r+f5>48?r+f5-12:r+f5;else if(w==='3')m=r+t3;else if(w==='a'||w==='n'){const nx=nextCh(X,bi,p);if(nx){const nr=bassOf(nx.pc);m=w==='n'?nr:(nx===ch||nr===r?r+f5-12<33?r+f5:r+f5-12:nr+(nr>r?-1:1))}}
     K.pno(c,K.m2f(m),R.tm(x0+p),(R.tm(x0+p+d)-R.tm(x0+p))*.92,.62,R.mg)});
   if(P.pn){const hits=G.p.filter(h=>h[0]<nb),bc=X.chords[bi]||[];bc.forEach(ch=>{let hs=hits.filter(h=>h[0]>=ch.pos-1e-6&&h[0]<ch.pos+ch.len-1e-6);if(!hs.length)hs=[[ch.pos,Math.min(1,ch.len),.7]];
     hs.forEach(([p,d,vv])=>{const t=R.tm(x0+p),du=Math.max(.12,(R.tm(x0+Math.min(p+d,nb))-t)*.95);voic(ch).forEach(m=>K.pno(c,K.m2f(m),t,du,.2*vv,R.mg))})})}
   /* 소절·구간 끝을 넘는 음은 거기서 끊고, 앞 마디에서 붙임줄로 넘어온 음은 소절·구간 첫 마디에서 남은 길이만큼 침 */
   if((P.mel||R.echo)&&!(E&&E.sing)){const b0=sb*nb,lim=E?(E.pe-R.first+1)*nb:R.len*nb,head=E?bi===E.p0:(bk===0&&!R.pkOn);R.mel.forEach(e=>{let s0=e.x;const en=Math.min(e.x+e.d,lim);if(s0>=b0-1e-6&&s0<b0+nb-1e-6){}else if(head&&s0<b0-1e-6&&en>b0+1e-6)s0=b0;else return;if(en-s0<1e-6)return;const xx=x0+(s0-b0);K.pno(c,K.m2f(e.m),R.tm(xx),(R.tm(xx+en-s0)-R.tm(xx))*.95,mv,R.mg)})}
   if(bk===Lt-1&&P.loop&&P.mel&&R.pkOn)R.mel.filter(e=>e.x<0).forEach(e=>{const xx=x0+nb+e.x;K.pno(c,K.m2f(e.m),R.tm(xx),(R.tm(xx+e.d)-R.tm(xx))*.95,mv,R.mg)})}/* 다음 바퀴의 못갖춘마디 음은 마지막 마디와 함께 예약 */
  R.k++}}
/* 따라 부르기 채점: 내 차례 동안 그 음(옥타브 무시 ±45센트)을 min(0.15초, 음 길이의 35%) 넘게 냈으면 맞음 */
function fin(R,e){if(!e||e.j||!R.mic)return;e.j=1;const hit=e.ok>=Math.min(.15,.35*(e.jd||e.d)*R.bd);R.tot++;if(hit)R.hit++;e.ids.forEach(i=>{const g=R.v.w.querySelector(`.nt[data-i="${i}"]`);g&&g.classList.add(hit?'hit':'miss')})}
function draw(){const R=RUN;if(!R)return;R.raf=0;const c=R.c,now=c.currentTime-K.latency(c),w=R.v.w,nb=R.nb;if(R.end&&now>R.end+.2)return stop(true);
 let x=(now-R.T0)/R.bd;const nowEl=$('#sgNow');
 if(x<0){const k=Math.floor(x+nb)+1,s=x<-nb?'':T('ci')+' · '+Math.min(nb,Math.max(1,k));if(nowEl&&nowEl.textContent!==s)nowEl.textContent=s}
 if(R.St.sub===3){const b=Math.floor(x),f=x-b;x=b+(f<2/3?f*.75:.5+(f-2/3)*1.5)}/* 스윙 시간을 악보 박으로 */
 const Lt=R.seq?R.seq.length:R.len,tot=Lt*nb;let bi=-1,xs=x,sing=false,ph0=0,ph1=0;
 if(x>=0){const xk=x%tot,k=Math.min(Lt-1,Math.floor(xk/nb)),E=R.seq?R.seq[k]:null;bi=E?E.bi:R.first+k;sing=!!(E&&E.sing);if(E){ph0=(E.p0-R.first)*nb;ph1=(E.pe-R.first+1)*nb}xs=(bi-R.first)*nb+(xk-k*nb)}else if(R.pkOn)bi=0;
 let cur=-1;if(x>=0||R.pkOn)R.X.notes.forEach((n,i)=>{if(n.x<=xs+1e-3&&xs<n.x+n.d&&!(x<0&&n.x>=0))cur=i});
 if(x>=0&&R.pkOn&&P.loop&&(cur<0||R.X.notes[cur].r)){const st=R.len*nb;R.X.notes.forEach((n,i)=>{if(n.x<0&&!n.r&&n.x+st<=xs+1e-3&&xs<n.x+st+n.d)cur=i})}
 if(cur>=0&&R.X.notes[cur].cont){let j=cur;while(j>0&&R.X.notes[j].cont)j--;R.hl2=cur;cur=j}else R.hl2=-1;
 if(R.echo){const ce=sing&&x>=0?R.mel.find(e=>e.x<=xs+1e-3&&xs<e.x+e.d&&e.x>=ph0-1e-6)||null:null;/* 그 소절에서 시작한 음만 채점(붙임줄로 넘어온 음은 앞 소절에서 한 번만) */
  if(ce!==R.je){fin(R,R.je);R.je=ce;if(ce){ce.ok=0;ce.j=0;ce.jd=Math.min(ce.d,ph1-ce.x);ce.ids.forEach(i=>{const g=w.querySelector(`.nt[data-i="${i}"]`);g&&g.classList.remove('hit','miss')})}}
  if(ce&&R.mic){const f=K.lastF(),dt=Math.min(.1,Math.max(0,now-(R.pn==null?now:R.pn)));if(f&&f.m!=null){const d=(((f.m-ce.m)%12)+18)%12-6;if(Math.abs(d)<=.45)ce.ok+=dt}}
  R.pn=now}
 if(cur!==R.cur||bi!==R.bi||sing!==R.sg){w.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));const nn=cur>=0&&!R.X.notes[cur].r?R.X.notes[cur]:null;
  if(nn){w.querySelectorAll(`[data-i="${cur}"]`+(R.hl2>=0?`,.nt[data-i="${R.hl2}"]`:'')).forEach(e=>e.classList.add('on'));const ky=w.querySelector(`.sgKb [data-m="${nn.m}"]`);ky&&ky.classList.add('on')}
  if(x>=0&&nowEl)nowEl.textContent=(R.echo?T(sing?'sing':'lis')+(nn?' · ':''):'')+(nn?LET[nn.L]+acS(nn.a)+nn.o:'');
  const bh=w.querySelector(`.bh[data-b="${bi}"]`);if(bh){bh.classList.add('on');if(bi!==R.bi){const sy=bh.closest('svg');if(sy&&sy!==R.sy){R.sy=sy;const r=sy.getBoundingClientRect();const bh0=($('#sgBar')||{}).offsetHeight||0;if(r.top<70||r.bottom>innerHeight-bh0-12)sy.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}}
  if(bi>=0){const pos=xs-(bi-R.first)*nb;let on=null;w.querySelectorAll(`.cd[data-b="${bi}"]`).forEach(e=>{if(+e.dataset.p<=pos+1e-3)on=e});on&&on.classList.add('on')}
  if(bi!==R.bi){const re=$('#sgBarRe');if(re){const okb=bi>=0&&!(R.X.pk&&bi===0);re.hidden=!okb;if(okb){re.textContent=T('fromBar',{n:bi+1-R.X.pk});re.dataset.b=bi}}}
  R.cur=cur;R.bi=bi;R.sg=sing}
 R.raf=requestAnimationFrame(draw)}
function stop(done){TOK++;if(V&&V.starting){V.starting=0;K.soundIdle()}const R=RUN;if(R){RUN=null;clearInterval(R.iv);cancelAnimationFrame(R.raf);if(!done)K.sndStop();try{R.mg.gain.setTargetAtTime(0,R.c.currentTime,done?.4:.02);setTimeout(()=>{try{R.mg.disconnect()}catch(e){}},done?2500:200)}catch(e){}K.soundIdle();
  if(R.echo&&R.mic){fin(R,R.je);const e=$('#sgRes');if(e&&R.tot){e.textContent=T('res',{a:R.hit,b:R.tot});e.hidden=false}}
  R.v.w.querySelectorAll('.on').forEach(e=>e.classList.remove('on'))}if(micMine){micMine=false;K.stopLive()}const n=$('#sgNow');if(n)n.textContent='';btn()}
window.KW_SONGS={render,stop,busy:()=>!!(RUN||(V&&V.starting)),_t:{SONGS,parse,trans,voic,GRV,REC,fits,run:()=>RUN,P,readScore,toSong,my:()=>MY,isT,SL}};
})();

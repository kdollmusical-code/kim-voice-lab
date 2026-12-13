/* 金仁馨工作坊 — 스타일 훈련 '실전 곡'(v1.18, 2026-12-10 Kim 요청)
   곡: 미국에서 1930년까지 발표됐고 작곡·작사가가 모두 1955년 이전에 세상을 떠난 곡만(퍼블릭 도메인).
   멜로디·가사는 요즘 널리 불리는 모양을 옮겨 적은 것(초판 악보와 대조하지 못함 — 리듬·음이 조금 다를 수 있음), 코드는 기본 진행으로 이 앱이 새로 적음(시판 악보집의 편곡·조판은 옮기지 않음).
   반주(드럼 drums.js CC0 · 피아노 piano.js CC BY 3.0)는 앱이 그때그때 만듦. 문구는 아래 SL에 ko·zh 함께(번체 빌드 대상 아님). */
(()=>{'use strict';
const K=window.KW_STY;if(!K)return;
const ZH=document.documentElement.lang.startsWith('zh');
const SL={ko:{h:'실전 곡',how:'저작권이 끝난 옛 노래를 지금 고른 스타일의 반주로 불러요. 같은 곡도 스타일을 바꾸면 전혀 다른 노래가 돼요.',song:'곡',key:'조',orig:'원래 조',tempo:'빠르기',mel:'멜로디 함께 듣기',dr:'드럼',bs:'베이스',pn:'피아노',loop:'끝나면 처음부터',go:'▶ 시작',stop:'■ 멈추기',load:'■ 소리 불러오는 중…',fail:'소리를 불러오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.',ci:'한 마디 세고 시작해요',pd:'{by} · {yr}년 · 저작권이 끝난 곡(퍼블릭 도메인)',n1:'멜로디는 널리 불리는 모양으로 적었어요. 처음 나온 악보와 조금 다를 수 있고, 가수마다 리듬·음을 바꿔 부르니 익숙해지면 자유롭게 불러 보세요.',nopn:'피아노 소리를 아직 받지 못해 드럼만 나와요. 잠시 뒤 멈췄다가 다시 시작해 보세요.',opt:'들을 소리 고르기',n2:'‘멜로디 함께 듣기’를 끄면 코드 반주만 나와요. 이어폰을 쓰면 반주가 더 잘 들려요.',only34:'이 스타일은 3/4박자라 3/4박자 곡만 보여요.',only44:'3/4박자 곡은 왈츠·재즈 왈츠에서 불러요.',bar:'마디',sheet:'{t} 악보',minor:'단조'},
zh:{h:'實戰歌曲',how:'用現在選的風格伴奏，唱著作權已過期的老歌。同一首歌換個風格，就會變成完全不同的歌。',song:'歌曲',key:'調',orig:'原調',tempo:'速度',mel:'一起聽旋律',dr:'鼓',bs:'貝斯',pn:'鋼琴',loop:'結束後從頭再來',go:'▶ 開始',stop:'■ 停止',load:'■ 正在載入聲音…',fail:'聲音載入失敗，請確認網路後再按一次。',ci:'先數一小節再開始',pd:'{by} · {yr} 年 · 著作權已過期的歌曲（公有領域）',n1:'旋律是依照現在常見的唱法記下來的，可能和最早出版的樂譜略有不同。每位歌手也會改變節奏和音，熟悉之後請自由發揮。',nopn:'鋼琴聲音還沒載入，目前只有鼓聲。請稍後停止再重新開始。',opt:'選擇要聽的聲音',n2:'關掉「一起聽旋律」就只剩和弦伴奏。戴耳機會更容易聽清楚伴奏。',only34:'這個風格是 3/4 拍，所以只顯示 3/4 拍的歌曲。',only44:'3/4 拍的歌曲請在華爾滋、爵士華爾滋裡唱。',bar:'小節',sheet:'{t} 樂譜',minor:'小調'}}[ZH?'zh':'ko'];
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
const REC={pop:'myblueheaven',rock:'chicago',ballad:'illgetby',shuffle:'goodman',swing:'meantome',bossa:'poorbutterfly',samba:'chicago',funk:'loveme',rnb:'whoopee',hiphop:'loveme',reggae:'myblueheaven',salsa:'poorbutterfly',waltz:'mybuddy',jazzwaltz:'mybuddy'};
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
 const chords=ch.map((c,bi)=>{const a=c.trim().split(/\s+/).filter(x=>x!=='N');return a.map((x,i)=>({x,pos:i*nb/a.length,len:nb/a.length,bar:bi}))});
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
/* ── 설정 ── */
const P={song:{},tr:{},mel:true,dr:true,bs:true,pn:true,loop:false};
try{const o=JSON.parse(localStorage.getItem('kw-sg')||'{}');for(const k in P)if(o[k]!=null&&typeof o[k]===typeof P[k])P[k]=o[k]}catch(e){}
const save=()=>{try{localStorage.setItem('kw-sg',JSON.stringify(P))}catch(e){}};
const fits=(S,St)=>S.m[0]===St.m[0]||(S.m==='4/4'&&St.m==='2/4');
function curSong(St){const ok=SONGS.filter(s=>fits(s,St));return ok.find(s=>s.id===P.song[St.id])||ok.find(s=>s.id===REC[St.id])||ok[0]}
const trOf=S=>{const v=P.tr[S.id]|0;return v>=-3&&v<=8?v:0};
/* ── 악보(SVG) ── */
const st=4,TOP=38;
const cdT=s=>esc(s).replace(/^([A-G])([♯♭])(.?)/,(m,a,b,c)=>a+`<tspan dx="-1.6">${b}</tspan>`+(c?`<tspan dx="-1.2">${c}</tspan>`:''));
function sheet(S,X,per){const nb=X.nb,W=per===1?330:per*(per===2?162:176)+8,ks=X.sig,KL=Math.abs(ks),L=30+KL*6.5,bw=(W-L-4)/per,ss=X.notes.filter(n=>!n.r).map(n=>n.s),lo=Math.min(30,...ss),hi=Math.max(38,...ss);
 const y0=30+Math.max(0,hi-40)*st,Y=s=>y0+(TOP-s)*st,yL=Y(lo)+20,H=yL+18,sigL=(ks>0?SHL:FLL).slice(0,KL),keyAcc=l=>sigL.includes(l)?(ks>0?1:-1):0;
 const sysN=Math.ceil(X.nBars/per),out=[];let ni=0;const N=X.notes;
 const xOf=(bi,pos)=>L+(bi%per)*bw+11+pos/nb*(bw-15);
 for(let sy=0;sy<sysN;sy++){let g='',last=[-99,-99],row=0;
  for(let l=30;l<=38;l+=2)g+=`<line class="sl" x1="2" x2="${W-2}" y1="${Y(l)}" y2="${Y(l)}"/>`;
  g+=`<text class="clef" x="3" y="${Y(30)+4.5}" font-size="42">𝄞</text>`;
  (ks>0?SHP:FLP).slice(0,KL).forEach((s,i)=>g+=`<text class="ac" x="${27+i*6.5}" y="${Y(s)+4}">${ks>0?'♯':'♭'}</text>`);
  for(let b=0;b<per;b++){const bi=sy*per+b;if(bi>=X.nBars)break;const bx=L+b*bw;
   g+=`<rect class="bh" data-b="${bi}" x="${bx+1}" y="${Y(38)-4}" width="${bw-2}" height="${8*st+8}" rx="4"/>`;
   g+=`<line class="bl" x1="${bx+bw}" x2="${bx+bw}" y1="${Y(38)}" y2="${Y(30)}"/>`;if(bi===X.nBars-1)g+=`<line class="bl end" x1="${bx+bw-3}" x2="${bx+bw-3}" y1="${Y(38)}" y2="${Y(30)}"/>`;
   if(!(X.pk&&bi===0))g+=`<text class="bn" x="${bx+3}" y="${Y(38)-7}">${bi+1-X.pk}</text>`;
   (X.chords[bi]||[]).forEach(c=>g+=`<text class="cd" data-b="${bi}" data-p="${c.pos}" x="${xOf(bi,c.pos)-5}" y="${y0-16}">${cdT(c.lb)}</text>`);
   const acc={};
   while(ni<N.length&&N[ni].bar===bi){const n=N[ni],x=xOf(bi,n.pos),i=ni;ni++;
    if(n.r){const yr=Y(34);if(n.k==='w'||(n.k==='h'&&n.dot&&nb===3))g+=`<rect class="rs" x="${L+b*bw+bw/2-5}" y="${Y(36)}" width="10" height="4"/>`;else if(n.k==='h')g+=`<rect class="rs" x="${x-1}" y="${yr-4}" width="10" height="4"/>${n.dot?`<circle class="rs" cx="${x+13}" cy="${yr-5}" r="1.4"/>`:''}`;
     else if(n.k==='q')g+=`<path class="rq" d="M${x+1} ${yr-9}l5 6l-4 5l5 6m-5-5q-5-2 -2 5"/>`;else g+=`<path class="rq" d="M${x+6} ${yr-5}l-4 11m4-11q-2 3-6 2"/><circle class="rs" cx="${x+.5}" cy="${yr-3.5}" r="1.8"/>`;continue}
    const y=Y(n.s),up=n.s<34,open=n.k==='w'||n.k==='h';let h='';
    for(let l=28;l>=n.s;l-=2)h+=`<line class="sl" x1="${x-7.5}" x2="${x+7.5}" y1="${Y(l)}" y2="${Y(l)}"/>`;for(let l=40;l<=n.s;l+=2)h+=`<line class="sl" x1="${x-7.5}" x2="${x+7.5}" y1="${Y(l)}" y2="${Y(l)}"/>`;
    const key=n.s,cur=key in acc?acc[key]:keyAcc(n.L);if(!n.cont&&n.a!==cur){h+=`<text class="ac" x="${x-13}" y="${y+4}">${n.a>0?'♯':n.a<0?'♭':'♮'}</text>`}acc[key]=n.a;
    h+=`<ellipse class="${open?'nh o':'nh'}" cx="${x}" cy="${y}" rx="${open?4.6:5}" ry="3.5" transform="rotate(-18 ${x} ${y})"/>`;
    if(n.dot)h+=`<circle class="nd" cx="${x+8.5}" cy="${y-(n.s%2?0:2)}" r="1.4"/>`;
    if(n.k!=='w'){const sx=up?x+4.4:x-4.4,nx=N[i+1],pv=N[i-1],b2=n.k==='e'&&!n.dot&&nx&&!nx.r&&nx.k==='e'&&!nx.dot&&nx.bar===bi&&n.pos%1===0,b0=n.k==='e'&&!n.dot&&pv&&!pv.r&&pv.k==='e'&&!pv.dot&&pv.bar===bi&&pv.pos%1===0&&i>0;
     let u=up,ye;if(b2||b0){const a=b2?n:pv,c=b2?nx:n;u=(a.s+c.s)/2<34;const e=u?Math.min(Y(a.s),Y(c.s))-25:Math.max(Y(a.s),Y(c.s))+25;ye=e;if(b2){const x2=xOf(bi,nx.pos);h+=`<line class="bm" x1="${(u?x+4.4:x-4.4)}" x2="${u?x2+4.4:x2-4.4}" y1="${e}" y2="${e}"/>`}}
     else ye=u?y-25:y+25;const sx2=u?x+4.4:x-4.4;h+=`<line class="stm" x1="${sx2}" x2="${sx2}" y1="${y}" y2="${ye}"/>`;
     if((n.k==='e'||n.k==='s')&&!(b2||b0))h+=`<path class="fl" d="M${sx2} ${ye}q7 ${u?5:-5} 4 ${u?13:-13}"/>`}
    if(n.cont&&bi%per===0&&n.pos===0){const d=up?1:-1;h+=`<path class="ti" d="M${x-15} ${y+d*7}Q${x-10} ${y+d*11} ${x-6} ${y+d*6}"/>`}
    if(n.tie){const nx=N[i+1],same=nx&&Math.floor(nx.bar/per)===sy,x2=same?xOf(nx.bar,nx.pos)-6:W-3,d=up?1:-1;h+=`<path class="ti" d="M${x+6} ${y+d*6}Q${(x+6+x2)/2} ${y+d*13} ${x2} ${y+d*6}"/>`}
    g+=`<g class="nt" data-i="${i}">${h}</g>`;
    if(n.ly){const w=n.ly.length*(ZH?5.9:5.2);row=x-w/2>=last[0]+2?0:x-w/2>=last[1]+2?1:(last[0]<=last[1]?0:1);last[row]=x+w/2;g+=`<text class="ly" data-i="${i}" x="${x}" y="${yL+row*11}">${esc(n.ly)}</text>`}}}
  out.push(`<svg class="sgSys" data-s="${sy}" viewBox="0 0 ${W} ${H+8}" role="img" aria-label="${esc(T('sheet',{t:S.t}))} ${sy+1}/${sysN}">${g}</svg>`)}
 return out.join('')}
/* ── 화면 ── */
const CSS=`.sgCard .sgBy{font-size:13.5px;color:var(--mut);margin:0 0 10px;text-align:left;line-height:1.6}.sgOpt{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:0 0 10px;font-size:14px;color:var(--mut)}.sgOpt select{max-width:100%;min-height:44px}
.sgChk{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.sgChk button{min-height:44px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line,var(--soft));background:var(--card);color:var(--ink);font:inherit;font-size:14px}.sgChk button[aria-pressed=true]{background:var(--soft);border-color:var(--acc);font-weight:700}
.sgSheet{margin:10px 0 6px;background:var(--card);border-radius:14px;padding:6px 2px}.sgSys{display:block;width:100%;height:auto;margin:0 0 2px}
.sgSys .sl,.sgSys .bl,.sgSys .stm{stroke:var(--ink);stroke-width:.7;opacity:.75}.sgSys .bl.end{stroke-width:2}.sgSys .stm{stroke-width:1;opacity:1}.sgSys .bm{stroke:var(--ink);stroke-width:3}.sgSys .fl,.sgSys .ti,.sgSys .rq{fill:none;stroke:var(--ink);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.sgSys .nh,.sgSys .nd,.sgSys .rs{fill:var(--ink)}.sgSys .nh.o{fill:var(--card);stroke:var(--ink);stroke-width:1.5}.sgSys .clef,.sgSys .ac{fill:var(--ink)}.sgSys .ac{font-size:12px;text-anchor:middle}
.sgSys .cd{fill:var(--ink);font-size:12px;font-weight:700}.sgSys .cd.on{fill:var(--acc)}.sgSys .ly{fill:var(--ink);font-size:10.5px;text-anchor:middle}.sgSys .bn{fill:var(--mut);font-size:8px}
.sgSys .bh{fill:var(--acc);opacity:0}.sgSys .bh.on{opacity:.1}.sgSys .nt.on .nh,.sgSys .nt.on .nd{fill:var(--acc)}.sgSys .nt.on .nh.o{fill:var(--card);stroke:var(--acc)}.sgSys .nt.on .stm,.sgSys .nt.on .bm,.sgSys .nt.on .fl{stroke:var(--acc)}.sgSys .ly.on{fill:var(--acc);font-weight:700}
.sgNow{min-height:1.6em;text-align:center;font-weight:700;color:var(--acc);margin:4px 0}`;
let V=null,RUN=null,TOK=0;
function render(w){stop();if(!document.getElementById('sgCss')){const s=document.createElement('style');s.id='sgCss';s.textContent=CSS;document.head.appendChild(s)}
 const St=K.sOf(),S=curSong(St),tr=trOf(S),X=trans(S,tr),bpm=K.sBpm(St),ok=SONGS.filter(s=>fits(s,St)),bs=[];for(let v=St.bpm[1];v<=St.bpm[2];v+=5)bs.push(v);if(!bs.includes(bpm)){bs.push(bpm);bs.sort((a,b)=>a-b)}
 const P0=parse(S),cnt={};P0.notes.forEach(n=>{if(!n.r)cnt[n.bar]=(cnt[n.bar]||0)+1});const dense=Math.max(...Object.values(cnt))>=7||P0.chords.some(b=>b.length>=3),wd=w.clientWidth||360,per=wd>=640?4:dense&&wd<480?1:2,keys=[];for(let t=-3;t<=8;t++){const k=trans(S,t).tonic;keys.push(`<option value="${t}"${t===tr?' selected':''}>${k}${t===0?' ('+T('orig')+')':''}</option>`)}
 const tg=(k)=>`<button type="button" data-k="${k}" aria-pressed="${!!P[k]}">${T(k)}</button>`;
 w.innerHTML=`<article class="earCard stCard sgCard"><h3 class="h3">${esc(S.t)}<small>${S.m} · ${K.lr('st_'+St.id)}</small></h3><p class="sgBy">${esc(T('pd',{by:S.by,yr:S.yr}))}</p><p class="stD">${T('how')}</p>
 <div class="rhOpt sgOpt"><label>${T('song')} <select id="sgSong">${ok.map(s=>`<option value="${s.id}"${s===S?' selected':''}>${esc(s.t)}</option>`).join('')}</select></label>
 <label>${T('key')} <select id="sgKey">${keys.join('')}</select></label><label>${T('tempo')} <select id="sgBpm">${bs.map(v=>`<option value="${v}"${v===bpm?' selected':''}>♩=${v}</option>`).join('')}</select></label></div>
 <div class="sgChk" role="group" aria-label="${T('opt')}">${['mel','dr','bs','pn','loop'].map(tg).join('')}</div>
 <p class="earRes no" id="sgMsg" role="alert" hidden></p><div class="earBtns"><button type="button" class="pri" id="sgGo">${T('go')}</button></div><p class="sgNow" id="sgNow" aria-live="off"></p>
 <div class="sgSheet" id="sgSheet">${sheet(S,X,per)}</div>
 <p class="note">${T(St.m==='3/4'?'only34':'only44')}</p><p class="note">${T('n1')}</p><p class="note">${T('n2')}</p><p class="note stCr">${K.lr('credit')}</p></article>`;
 V={w,St,S,X,per};
 $('#sgSong').onchange=e=>{P.song[St.id]=e.target.value;save();render(w)};
 $('#sgKey').onchange=e=>{P.tr[S.id]=+e.target.value;save();render(w)};
 $('#sgBpm').onchange=e=>{K.setBpm(St.id,+e.target.value);if(RUN){stop();start()}};
 w.querySelector('.sgChk').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;P[k]=!P[k];b.setAttribute('aria-pressed',String(P[k]));save()};
 $('#sgGo').onclick=()=>RUN||V.starting?stop():start()}
const msg=m=>{const e=$('#sgMsg');if(e){e.textContent=m;e.hidden=!m}};
const btn=()=>{const b=$('#sgGo');if(b){b.textContent=T(RUN?'stop':'go');b.classList.toggle('pri',!RUN)}};
/* ── 반주 ── */
const SWG=x=>{const b=Math.floor(x),f=x-b;return b+(f<.5?f*4/3:2/3+(f-.5)*2/3)};
/* 스타일별 베이스·피아노 리듬(한 마디, 박 단위). b: [박, 길이, 무엇(r 근음·5 5도·3 3도·a 다음 화음으로 가는 반음)], p: [박, 길이, 세기] */
const GRV={swing:{b:[[0,1,'r'],[1,1,'3'],[2,1,'5'],[3,1,'a']],p:[[0,1.3,.9],[1.5,.5,.7],[3.5,.5,.6]]},shuffle:{b:[[0,1,'r'],[1,1,'3'],[2,1,'5'],[3,1,'3']],p:[[0,.6,.8],[1.5,.5,.6],[2,.6,.8],[3.5,.5,.6]]},
 bossa:{b:[[0,1.5,'r'],[1.5,.5,'5'],[2,1.5,'5'],[3.5,.5,'r']],p:[[0,1,.8],[1.5,1,.7],[3,.5,.7]]},samba:{b:[[0,.75,'r'],[.75,.25,'5'],[1,.75,'5'],[1.75,.25,'r'],[2,.75,'r'],[2.75,.25,'5'],[3,.75,'5'],[3.75,.25,'r']],p:[[0,.5,.8],[.75,.5,.6],[1.5,.5,.7],[2.5,.5,.7],[3.25,.5,.6]]},
 ballad:{b:[[0,2,'r'],[2,1.5,'5'],[3.5,.5,'r']],p:[[0,2,.8],[2,2,.6]]},pop:{b:[[0,1.5,'r'],[1.5,.5,'r'],[2,1,'r'],[3,1,'5']],p:[[0,2,.8],[2,1.5,.6],[3.5,.5,.5]]},rock:{b:[0,.5,1,1.5,2,2.5,3,3.5].map(x=>[x,.5,'r']),p:[[0,1,.8],[1,1,.6],[2,1,.8],[3,1,.6]]},
 funk:{b:[[0,.5,'r'],[.75,.25,'r'],[1.5,.5,'5'],[2.5,.25,'r'],[3,.5,'r'],[3.5,.5,'a']],p:[[1,.2,.8],[1.75,.2,.6],[3,.2,.8],[3.5,.2,.6]]},rnb:{b:[[0,1.5,'r'],[1.75,.25,'r'],[2.5,1,'5']],p:[[0,2,.7],[2,2,.6]]},hiphop:{b:[[0,1.25,'r'],[1.5,.5,'r'],[2.5,.75,'r'],[3.5,.5,'5']],p:[[0,1.5,.7],[2,1.5,.6]]},
 reggae:{b:[[0,.5,'r'],[1.5,.5,'5'],[2,1,'r'],[3,.67,'5']],p:[[1,.3,.8],[3,.3,.8]]},salsa:{b:[[1.5,.5,'5'],[3,1,'n']],p:[[0,.4,.8],[1,.4,.6],[1.5,.4,.8],[2.5,.4,.7],[3,.4,.6],[3.5,.4,.8]]},
 waltz:{b:[[0,2.5,'r']],p:[[1,.5,.6],[2,.5,.6]]},jazzwaltz:{b:[[0,1,'r'],[1,1,'5'],[2,1,'a']],p:[[0,1.2,.8],[1.5,.6,.6]]}};
const chAt=(X,bi,pos)=>{const b=X.chords[bi]||[];let c=b[0];b.forEach(x=>{if(x.pos<=pos+1e-6)c=x});return c};
const nextCh=(X,bi,pos)=>{const b=X.chords[bi]||[];for(const x of b)if(x.pos>pos+1e-6)return x;for(let k=1;k<=X.nBars;k++){const nb=X.chords[(bi+k)%X.nBars];if(nb&&nb.length)return nb[0]}return null};
async function start(){if(RUN||!V||V.starting)return;V.starting=1;const tok=++TOK,v=V,b=$('#sgGo');let c;msg('');
 let pn=true;try{c=await K.actx();if(tok!==TOK)return;if(b)b.textContent=T('load');await K.drumsLoad(c);pn=await K.pianoReady(c,6000)}catch(e){if(tok===TOK){v.starting=0;K.soundIdle();btn();msg(e&&e.message==='audio'?'':T('fail'))}return}
 if(tok!==TOK||V!==v)return;v.starting=0;if(document.body.dataset.cat!=='sty'||!document.body.contains(v.w)){K.soundIdle();return btn()}
 if(!pn)msg(T('nopn'));const St=v.St,X=v.X,nb=X.nb,bd=60/K.sBpm(St),I=K.sInfo(St),sw=St.sub===3,mg=c.createGain();mg.gain.value=.9;mg.connect(c.destination);
 const T0=c.currentTime+.15+nb*bd;for(let k=0;k<nb;k++)K.tick(c,T0-(nb-k)*bd,k===0?2:1);
 const tm=x=>T0+(sw?SWG(x):x)*bd,first=X.pk?1:0,len=X.nBars-first;
 /* 멜로디: 붙임줄은 한 음으로. 시작 박(첫 온마디 = 0) */
 const mel=[];X.notes.forEach((n,i)=>{const x=(n.bar-first)*nb+n.pos;n.x=x;if(n.r)return;if(n.cont&&mel.length){mel[mel.length-1].d+=n.d;return}mel.push({x,d:n.d,m:n.m,i})});
 RUN={c,mg,v,St,X,nb,bd,T0,tm,first,len,I,k:0,mel,O:{c,mg,oh:null,S:St},t0:c.currentTime,ac:0};
 if(P.mel)mel.filter(e=>e.x<0).forEach(e=>K.pno(c,K.m2f(e.m),tm(e.x),(tm(e.x+e.d)-tm(e.x))*.95,.5,mg));
 sched();RUN.iv=setInterval(sched,40);btn();if(!RUN.raf)RUN.raf=requestAnimationFrame(draw)}
function sched(){const R=RUN;if(!R)return;const c=R.c,{X,nb,bd,St,I}=R;if(!R.ac&&c.currentTime-R.T0>=30){R.ac=1;K.pAct('sty',St.id)}
 while(R.T0+R.k*nb*bd<c.currentTime+.35){const rep=Math.floor(R.k/R.len),bk=R.k%R.len,bi=bk+R.first,x0=R.k*nb;if(rep>0&&bk===0&&!P.loop){R.end=R.T0+R.k*nb*bd;clearInterval(R.iv);return}
  const late=R.T0+x0*bd<c.currentTime-.05;/* 화면이 멈췄다 돌아오면 지난 마디는 건너뜀 */
  if(!late){const sd=bd/St.sub,cells=nb*St.sub;
   if(P.dr)for(let j=0;j<cells;j++){const g=R.k*cells+j,i=g%I.N,t=R.T0+g*sd+(St.sw&&St.sub===4&&g%2?St.sw*sd:0);I.L.forEach(l=>{const vv=l.h[i];if(vv!=null)K.hit(R.O,l.k,t,vv)})}
   const G=GRV[St.id]||GRV.pop;
   if(P.bs)G.b.forEach(([p,d,w])=>{if(p>=nb)return;const ch=chAt(X,bi,p);if(!ch)return;const r=bassOf(ch.pc),t3=(QT[ch.q]||QT[''])[0],f5=ch.q==='m7b5'||ch.q==='dim7'?6:ch.q==='7#5'?8:7;let m=r;
     if(w==='5')m=r+f5>48?r+f5-12:r+f5;else if(w==='3')m=r+t3;else if(w==='a'||w==='n'){const nx=nextCh(X,bi,p);if(nx){const nr=bassOf(nx.pc);m=w==='n'?nr:(nx===ch||nr===r?r+f5-12<33?r+f5:r+f5-12:nr+(nr>r?-1:1))}}
     K.pno(c,K.m2f(m),R.tm(x0+p),(R.tm(x0+p+d)-R.tm(x0+p))*.92,.62,R.mg)});
   if(P.pn){const hits=G.p.filter(h=>h[0]<nb),bc=X.chords[bi]||[];bc.forEach(ch=>{let hs=hits.filter(h=>h[0]>=ch.pos-1e-6&&h[0]<ch.pos+ch.len-1e-6);if(!hs.length)hs=[[ch.pos,Math.min(1,ch.len),.7]];
     hs.forEach(([p,d,vv])=>{const t=R.tm(x0+p),du=Math.max(.12,(R.tm(x0+Math.min(p+d,nb))-t)*.95);voic(ch).forEach(m=>K.pno(c,K.m2f(m),t,du,.2*vv,R.mg))})})}
   if(P.mel)R.mel.forEach(e=>{if(e.x>=bk*nb-1e-6&&e.x<(bk+1)*nb-1e-6){const xx=x0+(e.x-bk*nb);K.pno(c,K.m2f(e.m),R.tm(xx),(R.tm(xx+e.d)-R.tm(xx))*.95,.5,R.mg)}});
   if(bk===R.len-1&&P.loop&&P.mel&&R.first)R.mel.filter(e=>e.x<0).forEach(e=>{const xx=x0+nb+e.x;K.pno(c,K.m2f(e.m),R.tm(xx),(R.tm(xx+e.d)-R.tm(xx))*.95,.5,R.mg)})}/* 다음 바퀴의 못갖춘마디 음은 마지막 마디와 함께 예약 */
  R.k++}}
function draw(){const R=RUN;if(!R)return;R.raf=0;const c=R.c,now=c.currentTime-K.latency(c),w=R.v.w;if(R.end&&now>R.end+.2)return stop(true);
 let x=(now-R.T0)/R.bd;const nowEl=$('#sgNow');
 if(x<0){const k=Math.floor(x+R.nb)+1;if(nowEl)nowEl.textContent=x<-R.nb?'':T('ci')+' · '+Math.min(R.nb,Math.max(1,k))}else if(nowEl&&nowEl.textContent)nowEl.textContent='';
 if(R.St.sub===3){const b=Math.floor(x),f=x-b;x=b+(f<2/3?f*.75:.5+(f-2/3)*1.5)}/* 스윙 시간을 악보 박으로 */
 const tot=R.len*R.nb,xs=x<0?x:(x%tot),bi=x<0?(R.first?0:-1):Math.floor(xs/R.nb)+R.first;let cur=-1;R.X.notes.forEach((n,i)=>{if(n.x<=xs+1e-3&&xs<n.x+n.d&&!(x<0&&n.x>=0))cur=i});
 if(x>=0&&R.first&&P.loop&&(cur<0||R.X.notes[cur].r))R.X.notes.forEach((n,i)=>{if(n.x<0&&!n.r&&n.x+tot<=xs+1e-3&&xs<n.x+tot+n.d)cur=i});
 if(cur>=0&&R.X.notes[cur].cont){let j=cur;while(j>0&&R.X.notes[j].cont)j--;R.hl2=cur;cur=j}else R.hl2=-1;
 if(cur!==R.cur||bi!==R.bi){w.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));if(cur>=0&&!R.X.notes[cur].r)w.querySelectorAll(`[data-i="${cur}"]`+(R.hl2>=0?`,.nt[data-i="${R.hl2}"]`:'')).forEach(e=>e.classList.add('on'));
  const bh=w.querySelector(`.bh[data-b="${bi}"]`);if(bh){bh.classList.add('on');if(bi!==R.bi){const sy=bh.closest('svg');if(sy&&sy!==R.sy){R.sy=sy;const r=sy.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-40)sy.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}}
  if(bi>=0){const pos=xs-(bi-R.first)*R.nb;let on=null;w.querySelectorAll(`.cd[data-b="${bi}"]`).forEach(e=>{if(+e.dataset.p<=pos+1e-3)on=e});on&&on.classList.add('on')}
  R.cur=cur;R.bi=bi}
 R.raf=requestAnimationFrame(draw)}
function stop(done){TOK++;if(V&&V.starting){V.starting=0;K.soundIdle()}const R=RUN;if(R){RUN=null;clearInterval(R.iv);cancelAnimationFrame(R.raf);if(!done)K.sndStop();try{R.mg.gain.setTargetAtTime(0,R.c.currentTime,done?.4:.02);setTimeout(()=>{try{R.mg.disconnect()}catch(e){}},done?2500:200)}catch(e){}K.soundIdle();
  R.v.w.querySelectorAll('.on').forEach(e=>e.classList.remove('on'))}const n=$('#sgNow');if(n)n.textContent='';btn()}
window.KW_SONGS={render,stop,busy:()=>!!(RUN||(V&&V.starting)),_t:{SONGS,parse,trans,voic,GRV,REC,fits,run:()=>RUN,P}};
})();

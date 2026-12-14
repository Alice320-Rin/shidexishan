export type Career = {
  title: string;
  traits: string;
  link: string;
};

export type QuizOption = {
  id: string;
  text: string;
  correct: boolean;
};

export type Level = {
  id: number;
  key: string;
  title: string;
  subtitle: string;
  passageHint: string;
  excerpt: string;
  modern: string;
  focusPhrase: string;
  focusMeaning: string;
  mapLabel: string;
  /** Position on the SVG map, percent */
  x: number;
  y: number;
  career: Career;
  discussion: string[];
  questions: {
    id: string;
    prompt: string;
    options: QuizOption[];
    tip: string;
  }[];
};

export const LEVELS: Level[] = [
  {
    id: 1,
    key: "anxiety",
    title: "惴慄之境",
    subtitle: "對應第一段 · 謫居心境",
    passageHint: "第一段",
    excerpt:
      "自余為僇人，居是州，恒惴慄。其隙也，則施施而行，漫漫而遊。",
    modern:
      "自從我成為罪人，居住在這個州，常常恐懼戰慄。空閒的時候，我就慢慢地行走，不受拘束地隨意遊玩。",
    focusPhrase: "恒惴慄",
    focusMeaning: "常常憂懼不安。惴：恐懼；慄：發抖。寫出被貶後長期的心理壓力。",
    mapLabel: "永州居處",
    x: 18,
    y: 72,
    career: {
      title: "社工 / 輔導員",
      traits: "陪伴與同理心",
      link: "理解他人的不安，願意傾聽、陪伴，並協助走出困境。",
    },
    discussion: [
      "柳宗元為什麼「恒惴慄」？這反映了他怎樣的處境？",
      "若你身邊有人長期焦慮不安，你可以怎樣陪伴？",
      "同理心與「施施而行，漫漫而遊」的自我調適有何關聯？",
    ],
    questions: [
      {
        id: "q1-1",
        prompt: "「恒惴慄」最能表現作者什麼心境？",
        options: [
          { id: "a", text: "被貶後長期憂懼不安", correct: true },
          { id: "b", text: "遊山玩水時的興奮", correct: false },
          { id: "c", text: "對西山風景的讚歎", correct: false },
          { id: "d", text: "與友人宴飲的歡樂", correct: false },
        ],
        tip: "「恒」＝常常；「惴慄」＝恐懼戰慄。寫的是謫居心態，而非遊覽之樂。",
      },
      {
        id: "q1-2",
        prompt: "作者以「施施而行，漫漫而遊」暫時排遣不安，你認為他這種行為和哪種職業要求的能力相近？",
        options: [
          { id: "a", text: "情緒管理與自我調適", correct: true },
          { id: "b", text: "時間管理與任務安排", correct: false },
          { id: "c", text: "解決問題與批判性思維", correct: false },
          { id: "d", text: "適應力與創意思維", correct: false },
        ],
        tip: "理解情緒、尋找出口，正是社工／輔導工作重視的陪伴與同理。",
      },
    ],
  },
  {
    id: 2,
    key: "pioneer",
    title: "披荊斬棘",
    subtitle: "對應開路 · 斫榛莽",
    passageHint: "開路登程",
    excerpt:
      "遂命僕過湘江，緣染溪，斫榛莽，焚茅茷，窮山之高而止。",
    modern:
      "我於是命令僕人渡過湘江，沿著染溪，砍伐雜亂叢生的草木，焚燒茂盛的茅草，一直走到山的最高處才停下來。",
    focusPhrase: "斫榛莽",
    focusMeaning: "砍伐雜亂叢生的草木。斫：砍；榛莽：叢雜的草木。象徵克服障礙、開創新路。",
    mapLabel: "染溪開路",
    x: 38,
    y: 58,
    career: {
      title: "環境設計師",
      traits: "克服困難與開創",
      link: "面對荒蕪與阻隔，仍能動手改造環境，開出可行之路。",
    },
    discussion: [
      "為什麼要「斫榛莽，焚茅茷」才能登西山？",
      "這段開路過程象徵怎樣的人生態度？",
      "環境設計師如何在限制中創造可用、可遊的空間？",
    ],
    questions: [
      {
        id: "q2-1",
        prompt: "「斫榛莽」在文中的直接意思是？",
        options: [
          { id: "a", text: "砍去雜亂叢生的草木以便登山", correct: true },
          { id: "b", text: "在山頂飲酒作樂", correct: false },
          { id: "c", text: "描寫西山的青白景色", correct: false },
          { id: "d", text: "表達與萬物合一的哲理", correct: false },
        ],
        tip: "斫＝砍；榛莽＝叢雜的草木。此句寫開路之艱，為後文登覽鋪墊。",
      },
      {
        id: "q2-2",
        prompt: "從「過湘江→緣染溪→斫榛莽→窮山之高」的順序，可見作者怎樣的特質？",
        options: [
          { id: "a", text: "逐步克服困難、堅持開創", correct: true },
          { id: "b", text: "隨意漫遊、毫無目標", correct: false },
          { id: "c", text: "只顧享樂、逃避責任", correct: false },
          { id: "d", text: "安於現狀、不求突破", correct: false },
        ],
        tip: "連串動詞寫出開路過程，呼應環境設計師「改造困境」的精神。",
      },
    ],
  },
  {
    id: 3,
    key: "summit",
    title: "登峰攬勝",
    subtitle: "對應山頂 · 尺寸千里",
    passageHint: "登頂俯瞰",
    excerpt:
      "攀援而登，箕踞而遨，則凡數州之土壤，皆在衽席之下。其高下之勢，岈然窪然，若垤若穴，尺寸千里，攢蹙累積，莫得遯隱。",
    modern:
      "我們攀援著登上山頂，隨意地伸著兩腿坐著觀賞風景，凡是附近幾個州的土地，都在臥席之下。它們高低起伏的地勢，山勢隆起的樣子，山谷低陷的樣子，有的像小土堆，有的像洞穴，眼前看似只有尺寸的土地，實際上卻有千里那麼遼闊，景物聚集緊縮，層疊堆積在一起，沒有能逃避、隱藏在視線之外的。",
    focusPhrase: "尺寸千里",
    focusMeaning:
      "從高處望去，看上去只有尺寸之遙，實際卻有千里之遠。寫出居高臨下的宏觀視野。",
    mapLabel: "西山絕頂",
    x: 55,
    y: 32,
    career: {
      title: "城市規劃師",
      traits: "宏觀視野與責任感",
      link: "能從高處看見整體格局，並為眾人的生活空間負起規劃責任。",
    },
    discussion: [
      "「尺寸千里」如何寫出西山的「特立」？",
      "登高望遠與城市規劃師的「宏觀視野」有何相似？",
      "規劃一座城市時，為什麼需要責任感？",
    ],
    questions: [
      {
        id: "q3-1",
        prompt: "「尺寸千里」主要表現什麼？",
        options: [
          { id: "a", text: "登高俯瞰，視野開闊，遠近濃縮於眼前", correct: true },
          { id: "b", text: "山路狹窄，寸步難行", correct: false },
          { id: "c", text: "作者仍處於惴慄不安", correct: false },
          { id: "d", text: "暮色降臨，不願回家", correct: false },
        ],
        tip: "這是高視點的空間描寫：遠景被壓縮到尺寸之間，凸顯西山之高與特立。",
      },
      {
        id: "q3-2",
        prompt: "「然後知是山之特立，不與培塿為類」說明作者領悟到什麼？",
        options: [
          { id: "a", text: "西山卓然獨立，不同於一般小土丘", correct: true },
          { id: "b", text: "永州所有山都一樣平凡", correct: false },
          { id: "c", text: "自己再也不必遊山", correct: false },
          { id: "d", text: "培塿比西山更高更美", correct: false },
        ],
        tip: "特立＝卓然獨立；培塿＝小土丘。作者由景入理，看見與眾不同的格局。",
      },
    ],
  },
  {
    id: 4,
    key: "scape",
    title: "山水縈繞",
    subtitle: "對應景致 · 猶不欲歸",
    passageHint: "宴遊景致",
    excerpt:
      "縈青繚白，外與天際，四望如一。……蒼然暮色，自遠而至，至無所見，而猶不欲歸。",
    modern:
      "青山白雲互相纏繞，向外伸展，與天連接，向四面望去都是一樣的景色。……昏暗的暮色從遠處籠罩過來，直到什麼也看不見，但仍不想回去。",
    focusPhrase: "猶不欲歸",
    focusMeaning: "仍舊不想回去。寫出沉浸美景、流連忘返的感受，也反映精神上的安頓。",
    mapLabel: "蒼然暮色",
    x: 72,
    y: 48,
    career: {
      title: "導遊 / 酒店管理",
      traits: "發現與傳遞美",
      link: "善於發現風景與體驗的價值，並把美好感受傳遞給旅客。",
    },
    discussion: [
      "「縈青繚白」「四望如一」創造了怎樣的美感？",
      "為什麼「至無所見，而猶不欲歸」？",
      "旅遊策劃如何把「不欲歸」的感動設計成可分享的體驗？",
    ],
    questions: [
      {
        id: "q4-1",
        prompt: "「猶不欲歸」最直接寫出作者什麼感受？",
        options: [
          { id: "a", text: "沉浸山水之美，流連忘返", correct: true },
          { id: "b", text: "害怕回城受罰", correct: false },
          { id: "c", text: "山路太險無法下山", correct: false },
          { id: "d", text: "與僕人走失而不知所措", correct: false },
        ],
        tip: "前文寫青白縈繞、暮色自遠而至；「猶」字強調天色已晚仍捨不得離開。",
      },
      {
        id: "q4-2",
        prompt: "「縈青繚白，外與天際」這句景物描寫最能體現中國山水畫中的哪一種美感？",
        options: [
          { id: "a", text: "青白縈繚、天際渾融的意境之美", correct: true },
          { id: "b", text: "工筆細描、纖毫畢現的寫實之美", correct: false },
          { id: "c", text: "墨分五色、層次遞進的水墨之美", correct: false },
          { id: "d", text: "疏密對比、虛實相應的構圖之美", correct: false },
        ],
        tip: "青＝山色，白＝雲光，寫視覺美感，正是旅遊與接待業要傳遞的「美的體驗」。",
      },
    ],
  },
  {
    id: 5,
    key: "unity",
    title: "萬化冥合",
    subtitle: "對應哲理 · 心凝形釋",
    passageHint: "物我合一",
    excerpt:
      "心凝形釋，與萬化冥合。然後知吾嚮之未始遊，遊於是乎始，故為之文以志。",
    modern:
      "我只覺得心神凝聚，形體不受拘束，與天地萬物暗暗融為一體。這樣我才知道以前不曾真正游覽過，真正的游覽從這次開始，所以為此事寫了這篇文章來記錄。",
    focusPhrase: "心凝形釋",
    focusMeaning:
      "心神凝聚安定，形體放鬆解脫。寫出精神昇華、物我兩忘的境界。",
    mapLabel: "萬化冥合",
    x: 82,
    y: 28,
    career: {
      title: "心理治療師 / 教師",
      traits: "啟發心靈",
      link: "幫助他人安定心神、釋放壓力，並啟發更深的自我認識與成長。",
    },
    discussion: [
      "「心凝形釋，與萬化冥合」描寫怎樣的精神境界？",
      "為什麼說「遊於是乎始」？這與標題「始得」如何呼應？",
      "教師或心理治療師如何啟發他人「看見真正的自己」？",
    ],
    questions: [
      {
        id: "q5-1",
        prompt: "「心凝形釋」的意思最接近？",
        options: [
          { id: "a", text: "心神安定凝聚，形體得到解脫", correct: true },
          { id: "b", text: "身體僵硬，思緒混亂", correct: false },
          { id: "c", text: "專心寫作，忘記吃飯", correct: false },
          { id: "d", text: "因恐懼而發抖", correct: false },
        ],
        tip: "凝＝凝聚安定；釋＝解脫。與開頭「恒惴慄」形成強烈對照。",
      },
      {
        id: "q5-2",
        prompt: "作者在「然後知吾嚮之未始遊，遊於是乎始」這句話中，表達了什麼看法？",
        options: [
          {
            id: "a",
            text: "從前只是排遣，此刻才真正以心體悟山水",
            correct: true,
          },
          { id: "b", text: "作者第一次遊玩永州", correct: false },
          { id: "c", text: "西山其實並不特別", correct: false },
          { id: "d", text: "宴會比遊山更重要", correct: false },
        ],
        tip: "呼應標題「始得」：真正的發現不只是地理上的到達，更是心靈的開啟。",
      },
    ],
  },
];

export const GUIDE_SCRIPT = {
  opening:
    "各位旅人，歡迎來到永州西山。今日兩位導遊將帶領大家，循着柳宗元的足跡，從惴慄不安走到與萬化冥合。各組請準備討論與搶答！",
  between:
    "請各組先閱讀關卡原文與語譯，圍繞討論題交流兩分鐘，再舉手搶答。",
  closing:
    "遊於是乎始——願同學們既讀懂西山，也看見自己可走的人生路。請教師公布總分，並邀請各組分享最觸動自己的一關。",
};

export const DEFAULT_TEAMS = [
  { id: "t1", name: "染溪組", color: "#2F6F5E" },
  { id: "t2", name: "西亭組", color: "#3D6B8C" },
  { id: "t3", name: "湘江組", color: "#8B5A2B" },
  { id: "t4", name: "永州組", color: "#A65D4E" },
];

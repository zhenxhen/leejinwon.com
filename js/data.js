/* 좌표의 유일한 진실.
   x: -1 Physical    ↔ +1 Digital   (실물·몸으로 쓰는 것 ↔ 화면 속)
   y: -1 Theoretical ↔ +1 Practical
   z: -1 Media Art   ↔ +1 Product

   pos  : Figma "Draft" 아트보드(4:204)의 2D 배치를 축 기저로 역산한 값.
          2D 그림 한 장으로는 3개 축 성분이 유일하게 안 나와서(식 2개·미지수 3개),
          가로 성분을 각 작업의 성격에 따라 x와 z로 나눴다.
          x 는 축을 Personal–Team 에서 Physical–Digital 로 바꾸며 새로 매겼다.
          그 뒤 home 시점(1440×900)과 그 좌우 ±0.35rad 에서 이미지·이름·축 라벨이
          서로 겹치지 않도록 x 는 분류 띠 안에서, y·z 는 원래 값 ±0.2 안에서 맞췄다.
   scale: 이미지 폭 ÷ 축 반경(670px). Draft 노드의 '높이'가 맞도록 계산했다.
          calendar·clock·garden 은 Draft 에서 크롭해 쓰고 있어 원본이 더 넓다.
   img  : Figma 에 올라가 있는 배경 제거본(원본 PNG)을 그대로 받은 것. 알파 그대로다.
          노드 export 는 쓰면 안 된다 — Figma MCP 가 흰색으로 합성해서 내려준다.
          InterPlay·Aerobox·Wheeling·View 는 Figma 노드 5:2~5:5 에서 받았다.
   tags : 왼쪽 위 분류 필터(.hud-cats button[data-cat])와 잇는 값. 사용자가 바꿀 수 있는 초안.
          ai-medium · ai-tool | service · system · development · universal-design | samsung · multi-device · media-art · installation · magazine · exhibition
   recent : 같은 해 안에서의 최신 순서. 클수록 최근(없으면 0). 분류 정렬(js/lineup.js)이 연도 다음으로 쓴다.
   satellites (아직 없음) : magazine·exhibition 을 고르면 작품 옆에 뜰 표지·전시 타이틀 이미지.
          들어오면 satellites:[{ cat:'magazine', img:'…', caption:'…' }] 꼴로 노드에 단다.
          js/cats.js 의 satellites() 가 그 자리다.
   card : 누끼가 아닌 사진을 라운드+그림자로 감싸는 플래그. 지금은 쓰는 노드가 없다
          (13장 전부 투명 처리됨). 나중에 배경 있는 이미지를 넣을 때를 위해 남겨둠.    */
window.NW = window.NW || {};
NW.data = {
  axes: {
    x: { neg:'Physical',    pos:'Digital'   },
    y: { neg:'Theoretical', pos:'Practical' },
    z: { neg:'Media Art',   pos:'Product'   }
  },
  /* Figma Draft 의 시점. 이 각도에서 아트보드와 가장 비슷하게 보인다. */
  home: { yaw: 0.72, pitch: -0.28 },

  /* Figma 는 세로팔(375px)을 가로팔(682 / 706px)보다 훨씬 짧게 그렸다.
     길이가 같은 직교축 3개를 투영해서는 절대 안 나오는 비율이라,
     축마다 반경을 따로 준다. 개념 다이어그램이니 등방일 이유가 없다.
     y 는 '가장 납작할 때'의 하한이다 — scene.fit() 이 화면에 남는 세로
     공간만큼 1.0(등방)까지 늘려서, 폭이 좁아도 가운데로 몰리지 않게 한다. */
  axisRatio: { x: 1, y: 0.45, z: 1.13 },

  /* blurb = leejinwon.com 각 프로젝트 페이지 Mission 문단을 두 줄 분량으로 줄인 것.
     url   = 그 페이지. 오른쪽 사이드 패널(js/detail.js)이 쓴다.

     삼성 4개(Reminder / Calendar / Widget / Clock)는 실무 제품이라
     Practical(+y) 쪽 위로 몰아 둔다. 같은 방향이라 x·z 로 흩어 놓아야
     겹치지 않는다(warnOverlaps 기준 0.35). Aerobox 는 y 를 0 근처로 내려
     위쪽 띠에서 빼냈다. */
  nodes: [
    /* ── leejinwon.com WORK_ITEMS 기준 10개 ───────────────────────────── */
    { id:'samsung-reminder', title:'Samsung Reminder', role:'Galaxy One UI', year:'2025',
      blurb:'Turning the smartphone into a proactive assistant — on-device AI and an intuitive category system that keep you organised with minimal effort.',
      url:'https://leejinwon.com/project/samsung-reminder',
      tags:['ai-tool', 'service', 'samsung', 'multi-device'],
      pos:{ x: 0.85, y: 0.43, z: 0.52 }, scale:0.258, img:'assets/cutout/samsung-reminder.png' },
    { id:'samsung-calendar', title:'Samsung Calendar', role:'Galaxy One UI', year:'2025',
      blurb:'Making shared planning intuitive: on-device AI reads intent so staying organised feels effortless in daily life.',
      url:'https://leejinwon.com/project/samsung-calendar',
      tags:['ai-tool', 'service', 'samsung', 'multi-device'],
      pos:{ x: 0.50, y: 0.57, z: 0.08 }, scale:0.463, img:'assets/cutout/samsung-calendar.png' },
    { id:'galaxy-one-ui-widget', title:'Galaxy One UI Widget', role:'Galaxy One UI', year:'2024',
      blurb:'Turning the home screen into an active, personal control space — past read-only widgets, to tasks you run on the spot.',
      url:'https://leejinwon.com/project/galaxy-one-ui-widget',
      tags:['ai-tool', 'system', 'samsung', 'multi-device'],
      pos:{ x: 0.80, y: 0.65, z: 0.28 }, scale:0.277, img:'assets/cutout/galaxy-widget.png' },
    { id:'samsung-clock', title:'Samsung Clock', role:'Galaxy One UI', year:'2024',
      blurb:'Past a simple alarm tool: grouped alarms, unified time-tracking and a richer world clock for everyday time management.',
      url:'https://leejinwon.com/project/samsung-clock',
      tags:['ai-tool', 'service', 'samsung', 'multi-device'],
      pos:{ x: 0.85, y: 0.97, z: 0.46 }, scale:0.464, img:'assets/cutout/samsung-clock.png' },
    { id:'review', title:'Review', role:'AI Computing Project', year:'2025',
      blurb:'An AI installation with a camera and a printer that answers in distorted, negative language — a look at what harmful comments do.',
      url:'https://leejinwon.com/project/review',
      tags:['ai-medium', 'development', 'universal-design', 'media-art', 'installation'],
      pos:{ x:-0.40, y: 0.08, z:-0.39 }, scale:0.253, img:'assets/cutout/review.png' },
    { id:'bloomy', title:'Bloomy', role:'Universal Wearable Product', year:'2023',
      blurb:'A smartwatch and service for people who are deaf or find conversation hard, easing the psychological weight of talking.',
      url:'https://leejinwon.com/project/bloomy',
      tags:['service', 'universal-design', 'multi-device'],
      pos:{ x:-0.70, y:-0.79, z:-0.17 }, scale:0.352, img:'assets/cutout/bloomy.png' },
    { id:'digital-garden', title:'Digital Garden', role:'Sound Engineering Project', year:'2026',
      blurb:'Visualising digital conversion — instruments turned into MIDI, networks turned into a new way of expressing our lives.',
      url:'https://leejinwon.com/project/digital-garden',
      tags:['ai-medium', 'development', 'media-art', 'installation', 'exhibition'],
      pos:{ x:-0.05, y: 0.51, z:-0.27 }, scale:0.402, img:'assets/cutout/digital-garden.png' },
    { id:'interplay', title:'InterPlay', role:'Exhibition Identity & Website', year:'2026',
      blurb:'UAL Creative Computing Institute\'s postgraduate exhibition — 28 works from five continents. Visual direction and the website.',
      url:'https://leejinwon.com/project/interplay',
      tags:['system', 'development', 'exhibition'],
      pos:{ x: 0.35, y: 0.25, z:-0.19 }, scale:0.31, img:'assets/cutout/interplay-sphere.webp' },   // 구만 꼭 맞게 — 보이는 높이 ≈ Digital Garden·Calendar(≈200)
    { id:'post-literature', title:'Post Literature', role:'AI New Media Installation', year:'2026', recent:1,   // Ectomnesia 다음, Digital Garden 보다 최근
      blurb:'A robot arm scrolls a phone, a model reads the screen, a thermal printer prints it — what is literature once it lives in the feed?',
      url:'https://leejinwon.com/project/post-literature',
      tags:['ai-medium', 'development', 'media-art', 'installation', 'exhibition'],
      pos:{ x:-0.85, y: 0.18, z:-0.39 }, scale:0.234, img:'assets/cutout/post-literature.png' },
    { id:'ectomnesia', title:'Ectomnesia', role:'ChatGPT MCP plugin', year:'2026', recent:2,   // 지금 가장 최신 작업
      blurb:'A panel beside the chat where you meet the memory an AI keeps of you — strange enough to argue with.',
      url:'https://leejinwon.com/project/ectomnesia',
      tags:['ai-medium', 'service', 'development', 'universal-design', 'media-art', 'exhibition'],
      pos:{ x: 0.75, y:-0.36, z:-0.29 }, scale:0.400, img:'assets/cutout/ectomnesia.png' },

    /* ── leejinwon.com 에도 Figma Draft 에도 없어서 그대로 유지하는 3개 ──
         누끼는 Figma 노드 5:3 / 5:4 / 5:5 에서 받았다.
         사이트에 상세 페이지가 없어 blurb/url 도 없다 — 패널은 제목·분류만
         띄우고 Detail 버튼은 숨긴다. 페이지가 생기면 두 줄만 넣으면 된다. */
    { id:'wheeling', title:'Wheeling', role:'Personal · Product design', year:'2021',
      tags:['service', 'universal-design', 'magazine', 'multi-device'],
      pos:{ x:-0.90, y: 0.12, z: 0.37 }, scale:0.260, img:'assets/cutout/wheeling.png' },
    { id:'view', title:'View', role:'Personal · AR Product design', year:'2020',
      tags:['ai-tool', 'service', 'universal-design', 'magazine', 'multi-device'],
      pos:{ x:-0.05, y:-0.45, z: 0.45 }, scale:0.229, img:'assets/cutout/view.png' },
    /* Garden — 포트폴리오 p.34–37 의 아동 금융교육 핀테크 앱(2020, 3인 팀).
       팀 작업(+x) · 컨셉 프로젝트라 Theoretical 쪽(−y) · 디자인(+z).
       누끼는 PDF p.37 의 카드 렌더(알파 그대로). 가장 가까운 Aerobox 와 0.49. */
    { id:'garden', title:'Garden', role:'FinTech App for Children', year:'2020',
      tags:['service', 'universal-design'],
      pos:{ x: 0.70, y:-0.40, z: 0.45 }, scale:0.220, img:'assets/cutout/garden.png' },
    { id:'aerobox', title:'Aerobox', role:'Team · Product design', year:'2021',
      tags:['service', 'system', 'multi-device'],
      pos:{ x:-0.55, y:-0.01, z: 0.43 }, scale:0.247, img:'assets/cutout/aerobox.png' }
  ]
};

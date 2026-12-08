/* DOM 생성 + 매 프레임 transform. */
window.NW = window.NW || {};
(function(){
  const E = () => NW.engine;

  /* 기본 시점(yaw .72 / pitch -.28)에서 길이 1인 각 축이 화면에 투영되는 길이.
     engine.viewZ 와 같은 행렬에서 나온 값이고, 레이아웃 계산에만 쓴다. */
  const PROJ = { x:0.775, y:0.961, z:0.710 };
  const LABEL_OUT = 1.14;        // 라벨은 축 끝보다 조금 바깥
  const MOBILE_W = 760;          // css 브레이크포인트와 같은 값
  const LABEL_OUT_MOBILE = 1.04; // 폰에서는 라벨을 축에 더 붙인다
  const RZ_MOBILE_MAX = 0.92;    // 폰에서는 깊이축을 눌러 가로 여유를 번다
  const MARGIN = 20;             // 화면 가장자리에 남길 숨 쉴 틈
  const PAD_FALLBACK = { w:44, h:9 };   // 라벨을 아직 못 재봤을 때의 글자 반치수
  /* 세로 비율 상한. 1 을 넘으면 세로팔이 가로팔보다 길어지지만, 세로로 긴
     화면에서는 그게 자연스럽다 — 낮게 묶어 두면 위아래가 허옇게 빈다.
     fit() 은 '남는 높이만큼만' 늘리므로 넓은 화면에서는 이 값에 닿지 않는다
     (16:9 에서 0.6 안팎). 폰(375x812)에서 화면을 채우려면 2.2 쯤이 필요하다. */
  const RY_MAX = 2.4;
  const R_MIN = 120, R_MAX = 1600;   // 이분법 탐색 범위
  const NODE_REF_R = 620;            // 이 R(노트북 16:9 쯤)에서 Draft 비율 그대로
  const NODE_BOOST_MAX = 1.65;       // 좁은 화면에서 썸네일을 키우는 한도
  const NODE_BOOST_MAX_MOBILE = 2.4; // 폰은 축 틀보다 작품이 주인공이라 더 키운다
  const NODE_BOOST_POW = 0.45;       // 1 이면 안 줄고, 0 이면 공간에 그대로 비례
  const NODE_BOOST_POW_MOBILE = 0.78;
  const NODE_SCALE_MOBILE = 0.88;    // 폰 — 위 값으로 맞춘 크기에서 살짝 줄여 작품 사이 틈을 벌린다
  const YAW_STEPS = 48;          // 한 바퀴를 몇 등분해서 최악 반경을 재는가
  const PITCH_SPREAD = 0.06;     // idle 이 흔드는 pitch 폭 (engine.IDLE.pitchAmp 와 동일)

  /* 6개 축 라벨의 단위 방향. fit 이 '한 바퀴 돌려도 안 잘리는 R' 을 찾을 때 쓴다. */
  const DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];

  const scene = {
    root:null, nodes:[], labels:[], axisEls:{}, R:320, maxR:1,
    ratio:{x:1,y:1,z:1},
    ratioBase:{x:1,y:1,z:1},     /* data.axisRatio — y 는 '가장 납작할 때' 값(하한) */
    fitPitch:-0.28,              /* 레이아웃을 맞출 기준 시점 (data.home.pitch) */
    labelOut:LABEL_OUT,          /* 라벨이 축 끝보다 얼마나 바깥인지 (tune 이 정함) */
    boostMax:NODE_BOOST_MAX,     /* 썸네일 확대 한도 (tune 이 정함) */
    boostPow:NODE_BOOST_POW,     /* 좁아질수록 얼마나 덜 줄일지 (tune 이 정함) */
    nodeK:1,                     /* 썸네일 최종 배율 — 폰은 NODE_SCALE_MOBILE (tune 이 정함) */
    float:true,

    /* data.scale 은 'Figma 가로팔 길이 대비 이미지 폭'이다.
       화면에서 그 팔은 R*ratio.x*PROJ.x 로 보이므로 폭에도 같은 계수를 곱한다.

       다만 R 에 그대로 비례시키면 창을 좁힐수록 썸네일이 같은 비율로 줄어서
       작품이 안 보인다. 좁은 화면에서는 '공간이 작아진 만큼' 보다 천천히
       줄도록 √ 로 눌러 준다(면적 기준으로 보정). NODE_REF_R 근처(노트북
       16:9)에서는 boost 가 1 이라 Draft 비율이 그대로 유지된다. */
    nodeWidth(scale){
      const boost = Math.min(this.boostMax,
                             Math.max(1, Math.pow(NODE_REF_R/this.R, this.boostPow)));
      return this.R * this.ratio.x * PROJ.x * scale * boost * this.nodeK;
    },

    /* 원근(--perspective)과 월드를 뒤로 밀어둔 거리(CAM_Z)가 화면 크기를 줄인다.
       (1400 / (1400+620) ≈ 0.69, 모바일은 1100 이라 ≈ 0.64)
       이 계수를 빼먹으면 fit 이 실제보다 큰 그림을 가정해서, 구도가 화면
       가운데에 작게 몰린 채로 남는다. */
    depthScale(){
      this._P = parseFloat(getComputedStyle(document.documentElement)
                  .getPropertyValue('--perspective')) || 1400;
      this._camZ = (NW.engine && NW.engine.camZ) || 620;
      if (NW.engine) NW.engine.persp = this._P;   // faceTo 의 화면 px → 월드 px 환산용
      return this._P / (this._P + this._camZ);
    },

    /* 무대 안에 떠 있는 UI(왼쪽 위 이름·보기 스위치)를 피해서 쓸 수 있는 반높이 여백.
       구도는 화면 정중앙 기준이라, 위아래 중 더 큰 쪽을 양쪽에 똑같이 적용한다.
       이걸 빼먹으면 세로로 긴 화면에서 축 라벨이 이름 위로 올라탄다. */
    /* s = 무대(.stage) 상자. 무대와 겹치는 UI 만 센다 — 모바일 메뉴가 열려 무대가
       이름·토글 사이로 줄어들면 둘 다 무대 밖이라 여백은 MARGIN 만 남는다. */
    chromeInsetV(s){
      let top = MARGIN, bot = MARGIN;
      for (const sel of ['.hud .masthead','.hud .toggle','.viewswitch']){
        const el = document.querySelector(sel);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (!r.height || r.bottom <= s.top || r.top >= s.bottom) continue;
        if (r.top + r.height/2 > s.top + s.height/2) bot = Math.max(bot, s.bottom - r.top + MARGIN);
        else                                         top = Math.max(top, r.bottom - s.top + MARGIN);
      }
      return Math.max(top, bot);
    },

    /* 화면 폭에 따라 달라지는 레이아웃 상수. fit() 이 맨 먼저 부른다.
       폰은 가로가 전부라, 깊이축(z)을 눌러 R 을 벌고 라벨도 축 가까이 붙인다.
       R 이 커지면 썸네일도 그만큼 커진다. */
    tune(){
      const m = window.innerWidth <= MOBILE_W, b = this.ratioBase;
      this.labelOut = m ? LABEL_OUT_MOBILE : LABEL_OUT;
      this.boostMax = m ? NODE_BOOST_MAX_MOBILE : NODE_BOOST_MAX;
      this.boostPow = m ? NODE_BOOST_POW_MOBILE : NODE_BOOST_POW;
      this.nodeK = m ? NODE_SCALE_MOBILE : 1;
      this._base = m ? { x:b.x, y:b.y, z:Math.min(b.z, RZ_MOBILE_MAX) } : { x:b.x, y:b.y, z:b.z };
      return this._base;
    },

    /* 라벨마다 '축 방향 + 글자 상자 반치수'. 글자 폭을 reach() 안으로 넣으면
       화면 여백은 MARGIN 하나로 끝나고, 어림짐작한 패딩이 사라진다.
       라벨은 평면 레이어에 있어 원근으로 줄지 않는다 — reach() 가 글자 상자를 그대로 더하는 것과 맞다. */
    fitPoints(){
      if (!this.labels.length)
        return DIRS.map(([ux,uy,uz])=>({ ux,uy,uz, hw:PAD_FALLBACK.w, hh:PAD_FALLBACK.h }));
      return this.labels.map(l=>({
        ux:l.ux, uy:l.uy, uz:l.uz,
        hw:(l.el.offsetWidth||PAD_FALLBACK.w*2)/2,
        hh:(l.el.offsetHeight||PAD_FALLBACK.h*2)/2
      }));
    },

    /* 주어진 R·ry 에서, 한 바퀴 돌리는 동안 축 라벨이 화면에서 차지하는
       최대 |x|, |y| (px, 글자 상자 포함). PROJ 는 기본 시점에서만 맞는 값이라
       레이아웃 기준으로 쓰면 돌릴 때 라벨이 화면 밖으로 밀려난다 — 그래서 직접 쓸어본다. */
    reach(R, ry, pitch0, pts){
      const r = { x:this._base.x, y:ry, z:this._base.z };
      const P = this._P, cam = this._camZ, out = this.labelOut;
      let w = 0, h = 0;
      for (const dp of [-PITCH_SPREAD, 0, PITCH_SPREAD]){
        const p = pitch0 + dp, cp = Math.cos(p), sp = Math.sin(p);
        for (let i=0;i<YAW_STEPS;i++){
          const a = i/YAW_STEPS*Math.PI*2, ca = Math.cos(a), sa = Math.sin(a);
          for (const q of pts){
            const px =  q.ux*R*r.x*out,
                  py = -q.uy*R*r.y*out,
                  pz =  q.uz*R*r.z*out;
            const x1 = px*ca + pz*sa, z1 = -px*sa + pz*ca;   // rotateY
            const y2 = py*cp - z1*sp, z2 = py*sp + z1*cp;    // rotateX
            const k  = P / (P + cam - z2);                   // 원근 분할
            const ax = Math.abs(x1*k) + q.hw, ay = Math.abs(y2*k) + q.hh;
            if (ax > w) w = ax;
            if (ay > h) h = ay;
          }
        }
      }
      return { w:Math.max(1,w), h:Math.max(1,h) };
    },

    /* R 과 세로 비율을 뷰포트에 맞춘다.

       1) 주어진 ry 에서 안 잘리는 가장 큰 R 을 이분법으로 찾는다.
       2) 그 R 을 유지한 채 ry 를 남는 세로 공간만큼 키운다.
       즉 '가로를 최대한 쓰고, 공짜로 쓸 수 있는 세로만 더 쓴다'.
       16:9 처럼 납작한 화면에서는 ry 가 하한(Draft 비율)에 머물고,
       정사각·세로형 화면에서는 위아래로 펴져 가운데에 몰리지 않는다.

       반복 대입(R *= avail/reach) 이 아니라 이분법인 이유: reach 안의 원근
       분할 k = P/(P+cam-z2) 는 R 이 커질수록 가팔라져서, 단순 대입은 수렴하지
       않고 진동한다(1920x1080 에서 화면의 77% 만 쓰고 멈췄다). reach 는 R 에
       대해 단조 증가라 이분법은 항상 수렴한다. */
    fit(){
      this.depthScale();
      const b = this.tune(), pts = this.fitPoints(), p0 = this.fitPitch;
      /* 창이 아니라 무대 상자에 맞춘다 — 모바일 메뉴가 무대를 줄이면 창을 줄인 것과 똑같이 다시 맞는다 */
      const s = this.stageEl ? this.stageEl.getBoundingClientRect()
                             : { top:0, bottom:innerHeight, width:innerWidth, height:innerHeight };
      const availH = Math.max(60, s.width /2 - MARGIN);
      const availV = Math.max(60, s.height/2 - this.chromeInsetV(s));
      const fits = (R, ry) => {
        const m = this.reach(R, ry, p0, pts);
        return m.w <= availH && m.h <= availV;
      };

      let lo = R_MIN, hi = R_MAX;                       // 1) 하한 비율에서의 최대 R
      for (let i=0;i<22;i++){
        const mid = (lo+hi)/2;
        if (fits(mid, b.y)) lo = mid; else hi = mid;
      }
      const R = lo;

      let ryLo = b.y, ryHi = RY_MAX;                    // 2) 공짜로 늘릴 수 있는 만큼만
      for (let i=0;i<18;i++){
        const mid = (ryLo+ryHi)/2;
        if (this.reach(R, mid, p0, pts).h <= availV) ryLo = mid; else ryHi = mid;
      }

      this.ratio = { x:b.x, y:ryLo, z:b.z };
      this.R = R;
    },

    build(root, data){
      this.root      = root;
      this.stageEl   = root.parentElement;          // .stage — fit() 이 이 상자에 맞춘다
      this.ratioBase = Object.assign({x:1,y:1,z:1}, data.axisRatio);
      this.fitPitch  = (data.home && data.home.pitch) || -0.28;
      this.fit();

      const frag = document.createDocumentFragment();

      /* 축선·원점은 평면 SVG 에 그린다(.world 앞 = 작품 뒤). render() 가 양 끝을 투영한다 */
      const NS = 'http://www.w3.org/2000/svg';
      this.axisLayer = document.createElementNS(NS, 'svg');
      this.axisLayer.setAttribute('class', 'axis-lines');
      this.axisLayer.setAttribute('aria-hidden', 'true');
      ['x','y','z'].forEach(ax=>{
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('class', 'axis axis--'+ax);
        this.axisEls[ax] = l;
        this.axisLayer.appendChild(l);
      });
      this.originEl = document.createElementNS(NS, 'circle');
      this.originEl.setAttribute('class', 'origin'); this.originEl.setAttribute('r', '2.5');
      this.axisLayer.appendChild(this.originEl);
      this.stageEl.insertBefore(this.axisLayer, root);

      /* 축 라벨은 작품 층(.world) 밖 레이어에 둔다 — 원근 때문에 커지고 작아지거나 뭉개지지 않게.
         render() 가 축 끝 지점을 화면 좌표로 투영해 2D 로 놓는다.
         레이어는 .world 뒤(=작품·축선 위)에 두고 차이 합성으로 겹친 작품 위에서도 읽히게 한다 */
      this.labelLayer = document.createElement('div');
      this.labelLayer.className = 'axis-labels';
      this.stageEl.insertBefore(this.labelLayer, root.nextSibling);

      [['x','pos',1,0,0],['x','neg',-1,0,0],
       ['y','pos',0,1,0],['y','neg',0,-1,0],
       ['z','pos',0,0,1],['z','neg',0,0,-1]].forEach(([ax,end,ux,uy,uz])=>{
        const el = document.createElement('span');
        el.className = 'axis-label';
        el.dataset.ax = ax;                       // 분류 정렬 중 X 만 남기고 흐리려고
        el.textContent = data.axes[ax][end];
        this.labels.push({ el, ux, uy, uz, px:0, py:0, pz:0 });
        this.labelLayer.appendChild(el);
      });

      data.nodes.forEach((n,i)=>{
        const a = document.createElement('a');
        a.className = 'node' + (n.card ? ' node--card' : '');
        a.href = '#'+n.id;
        a.dataset.id = n.id;
        a.setAttribute('aria-label', n.title + (n.role ? ' — '+n.role : ''));

        const depth = document.createElement('span'); depth.className='node-depth';
        const card  = document.createElement('span'); card.className ='node-card';

        const img = document.createElement('img');
        img.className='node-thumb'; img.src=n.img; img.alt=n.title;
        img.loading='lazy'; img.draggable=false;
        card.appendChild(img);

        const meta = document.createElement('span');
        meta.className='node-meta';
        meta.innerHTML = '<b></b><span></span>';
        meta.querySelector('b').textContent = n.title;
        meta.querySelector('span').textContent =
          [n.role, n.year].filter(Boolean).join('\n');      // 역할 / 연도 — 두 줄(중간점 없이)
        card.appendChild(meta);

        const dbg = document.createElement('span');
        dbg.className='node-dbg';
        dbg.textContent = `${n.pos.x} ${n.pos.y} ${n.pos.z}`;
        card.appendChild(dbg);

        depth.appendChild(card); a.appendChild(depth);
        frag.appendChild(a);

        this.nodes.push({ data:n, el:a, phase:i*1.7, scale:n.scale||0.28 });
      });

      root.appendChild(frag);
      this.fit();            // 라벨이 DOM 에 들어온 뒤 글자 상자를 재서 한 번 더
      this.layout();
      this.warnOverlaps(data.nodes);

      /* 무대 크기가 바뀌면(메뉴가 여닫히며 높이가 트랜지션되는 동안 매 프레임) 바로 다시 맞춘다 */
      if ('ResizeObserver' in window){
        let first = true;
        new ResizeObserver(()=>{ if (first){ first = false; return; } this.resize(true); }).observe(this.stageEl);
      }
    },

    /* R 또는 비율이 바뀔 때마다 픽셀 좌표를 다시 계산한다. */
    layout(){
      const r = this.ratio, R = this.R;
      /* 축 양 끝(월드 좌표) — render() 가 매 프레임 화면에 투영한다 */
      this.axisEnds = {
        x:[[-R*r.x,0,0],[R*r.x,0,0]],
        y:[[0,-R*r.y,0],[0,R*r.y,0]],
        z:[[0,0,-R*r.z],[0,0,R*r.z]]
      };

      const out = this.labelOut;
      for (const l of this.labels){
        l.px =  l.ux * R * r.x * out;
        l.py = -l.uy * R * r.y * out;
        l.pz =  l.uz * R * r.z * out;
      }
      for (const n of this.nodes){
        const p = n.data.pos;
        n.px =  p.x * R * r.x;
        n.py = -p.y * R * r.y;
        n.pz =  p.z * R * r.z;
        n.wHome = this.nodeWidth(n.scale);
        if (!n.lu) n.el.style.setProperty('--w', n.wHome.toFixed(1)+'px');
      }
      this.maxR = Math.max(1, ...this.nodes.map(n=>Math.hypot(n.px,n.py,n.pz)));
      if (NW.lineup && NW.lineup.active) NW.lineup.refit(0);   // 축 길이가 바뀌면 정렬도 다시
    },

    /* live = 무대가 움직이는 중(메뉴 여닫기) — 1px 미만 변화도 그대로 따라가야 매끄럽다 */
    resize(live){
      const R0 = this.R, ry0 = this.ratio.y, rz0 = this.ratio.z, out0 = this.labelOut;
      this.fit();
      if (!live && Math.abs(this.R-R0) < 1 && Math.abs(this.ratio.y-ry0) < 0.005
          && this.ratio.z === rz0 && this.labelOut === out0) return;   // 브레이크포인트를 넘으면 z·라벨도 바뀐다
      this.layout();
    },

    render(t){
      const e = E(), s = e.state;
      /* 평면 배치 — 작품은 늘 화면을 마주 보는 빌보드라, 3D(preserve-3d)에 넣는 대신 각 점을
         축 라벨과 같은 식으로 투영해 translate + scale 로 놓는다(보이는 결과는 같다).
         iOS Safari 가 3D 레이어를 쪼개 그리면서 카드 밖으로 넘친 제목 왼쪽을 잘라먹던 문제가 이걸로 없어진다.
         앞뒤 순서는 깊이로 z-index 를 매긴다 */
      const bobOn = this.float && !e.reduced;

      const lu = NW.lineup;
      for (const n of this.nodes){
        const bob = bobOn ? Math.sin(t*0.5 + n.phase)*3 : 0;
        let x = n.px, y = n.py + bob, z = n.pz;
        /* 분류 정렬 — 제자리(home)와 축 위 자리 사이를 오간다. 폭(--w)도 같이 */
        if (n.lu && lu){
          const p = lu.pose(n, x, y, z);
          x = p.x; y = p.y; z = p.z; n.rw = p.w;
          n.el.style.setProperty('--w', p.w.toFixed(1)+'px');
        } else n.rw = n.wHome;
        n.rx = x; n.ry = y; n.rz = z;          // 지금 그려진 자리 — 정렬이 여기서 출발한다
        const q = e.place(x, y, z, s.yaw, s.pitch);
        n.el.style.transform =
          `translate(${((q.x + s.panX)/q.k).toFixed(2)}px,${((q.y + s.panY)/q.k).toFixed(2)}px) scale(${(1/q.k).toFixed(4)}) translate(-50%,-50%)`;
        const zi = String(Math.round(5000 - q.k*1000));     // 가까울수록(k 작을수록) 위
        if (n.zi !== zi){ n.zi = zi; n.el.style.zIndex = zi; }
        const d = 0.5 + e.viewZ(x,y,z)/(2*this.maxR);
        n.el.style.setProperty('--d', (d<0.02?0.02:d>1?1:d).toFixed(3));
      }
      /* 축 라벨 — 3D 점을 world 와 똑같이 돌리고(회전 → 카메라 거리 → pan) 원근으로 나눠
         무대 가운데 기준 화면 px 로. 글자 크기·진하기는 깊이와 상관없이 그대로다 */
      const scr = (px,py,pz)=>{ const q = e.place(px, py, pz, s.yaw, s.pitch); return [(q.x + s.panX)/q.k, (q.y + s.panY)/q.k]; };
      /* 축선 — SVG 는 무대 왼쪽 위가 0 이라 가운데만큼 민다 */
      if (this.axisEnds){
        const cx = this.stageEl.clientWidth/2, cy = this.stageEl.clientHeight/2;
        for (const ax of ['x','y','z']){
          const [a, b] = this.axisEnds[ax], A = scr(...a), B = scr(...b), l = this.axisEls[ax];
          l.setAttribute('x1', (A[0]+cx).toFixed(1)); l.setAttribute('y1', (A[1]+cy).toFixed(1));
          l.setAttribute('x2', (B[0]+cx).toFixed(1)); l.setAttribute('y2', (B[1]+cy).toFixed(1));
        }
        const O = scr(0,0,0);
        this.originEl.setAttribute('cx', (O[0]+cx).toFixed(1)); this.originEl.setAttribute('cy', (O[1]+cy).toFixed(1));
      }
      for (const l of this.labels){
        const q = e.place(l.px, l.py, l.pz, s.yaw, s.pitch);
        const x = (q.x + s.panX) / q.k, y = (q.y + s.panY) / q.k;
        l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
      }
      if (NW.cats) NW.cats.draw();        // 분류 연결선·정렬 눈금이 회전·줌을 따라온다
    },

    warnOverlaps(list){
      for (let i=0;i<list.length;i++) for (let j=i+1;j<list.length;j++){
        const a=list[i].pos, b=list[j].pos;
        const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
        if (d<0.40) console.warn(`[space] 너무 가까움: ${list[i].id} ↔ ${list[j].id} (${d.toFixed(2)})`);
      }
    }
  };
  NW.scene = scene;
})();

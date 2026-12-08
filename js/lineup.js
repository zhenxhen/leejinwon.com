/* 분류 정렬 — 왼쪽 아래 분류를 클릭(고정)하면 그 작품들이 X축 위에 한 줄로 선다.

   선 하나로 말한다: 클릭하는 순간 그 분류 작품을 최신순으로 잇는 실선 하나가 생기고,
   작품이 X축으로 미끄러져 들어가는 동안 그 선이 저절로 펴져 X축에 겹친다.
   다 도착하면 점선이 실선이 된다. 축은 다른 축과 똑같이 연하게 둔다. (눈금·연도·위아래 엇갈림 없음)

   1) 카메라: 자동 회전을 멈추고 CAM_DUR 동안 정면 시점으로 — X축(Physical–Digital)이
      화면 가운데를 수평으로 가로지른다(왼쪽 Physical). Z 가 점으로 겹치지 않게 살짝 비튼다.
      X축 라벨까지 그래프 영역(패널이 열려 있으면 그 왼쪽)에 꽉 차게 거리를 맞춘다.
   2) 정렬: 카메라가 돌기 시작하고 LEAD 뒤부터 작품이 함께 움직인다(기다렸다 출발하지 않는다).
      최신순으로 왼쪽부터 축 가운데를 기준으로 일정한 틈(GAP)을 두고 선다 — 작품이 적어도 벌어지지 않고,
      많아서 축을 넘치면 이미지 높이 → 틈 순으로 줄인다. 이미지는 선 위(바닥이 축 IMG_GAP 위),
      제목은 선 아래. 선은 움직이는 동안 점선, 다 도착하면 실선이 된다.
      작품은 '화면 위에서' 곧게 간다 — 매 프레임 지금 보이는 제자리와 축 위 자리를 화면에서 섞고,
      그 화면 자리를 지금 카메라로 되돌려 월드 좌표로 만든다. 그래서 카메라가 도는 중에도 휘지 않는다.
   3) 해제: 작품이 제자리로 돌아가고(선은 사라진다) 카메라가 원래 시점으로 → 자동 회전.
      드래그로 풀면 기다리지 않고 바로 손에 넘긴다.
   4) 다른 분류로 바로 바꾸면 카메라는 그대로, 작품만 바꿔 세운다.
   5) 폰(≤760px, vert)은 세로 — Y축이 화면 가운데에서 살짝 왼쪽에 곧게 서고, 작품은 최신순으로
      위에서부터 선 오른쪽에 쌓인다. 제목은 선 왼쪽(오른쪽 맞춤) — 가로에서 이미지 위·제목 아래인 것과 같다.
      위·아래 끝은 이름·스위치 아래 ~ 분류 목록 위. 축 라벨은 이름·목록과 겹치니 숨긴다. */
window.NW = window.NW || {};
(function(){
  const CAM_DUR = 0.9;               // 초
  const LEAD = 120;                  // ms — 카메라가 돌기 시작하고 작품이 따라 출발하기까지
  const MOVE = 900, STAGGER = 35;    // ms
  const YAW = 0.3, PITCH = -0.35;    // 정면 시점
  const H_MAX = 110, H_MIN = 60;     // 이미지 높이
  const H_FLOOR = 24, GAP_FLOOR = 6; // 폰처럼 좁아 위 값까지 줄여도 넘칠 때만 더 줄인다
  const EDGE = 12;                   // 화면 가장자리 ↔ 맨 끝 이미지
  const GAP = 48, GAP_MIN = 16;      // 이웃한 두 이미지 사이 가로 틈 — 작품 수와 상관없이 이만큼. 넘치면 줄인다
  const IMG_GAP = 14;                // 축 ↔ 이미지 바닥 (이미지는 선 위에, 겹치지 않게)
  const TITLE_GAP = 9;               // 축 ↔ 제목 (제목은 선 아래)
  const MARGIN = 32;                 // 그래프 영역 가장자리 ↔ X축 라벨
  const DIST_MIN = 0.6, DIST_MAX = 2.2;
  /* 세로(폰) */
  const VERT_W = 760;                // 이 폭 이하 = 세로 정렬 (css 브레이크포인트와 같은 값)
  const LINE_F = .44;                // 세로선 자리 = 무대 폭의 44% — 가운데에서 살짝 왼쪽
  const V_H_MAX = 96, V_H_MIN = 28;  // 이미지 높이
  const V_GAP = 20, V_GAP_MIN = 6;   // 위아래 이미지 사이 틈
  const V_W_MAX = .46;               // 이미지 폭 상한(무대 폭 비) — 선 오른쪽 자리 안에
  const V_PAD = 24;                  // 위 UI(이름·스위치) 아래 · 아래 UI(분류 목록) 위 여백
  const NS = 'http://www.w3.org/2000/svg';

  /* 빠르게 출발해 부드럽게 내려앉는다 — '삭' 들어오는 느낌 */
  const ease = bezier(.35, 0, .1, 1);

  const lineup = {
    active:false,      // 정면 시점에 있거나 그리로 가는 중 / 돌아오는 중
    phase:null,        // 'lined' 정렬 중·정렬됨 · 'leaving' 제자리로 돌아가는 중
    cat:null, view:null, snap:null, timers:[],
    dragged:false,

    stage(){ return document.querySelector('.stage'); },
    later(fn, ms){ this.timers.push(setTimeout(fn, ms)); },
    clear(){ this.timers.forEach(clearTimeout); this.timers = []; },

    /* cats.pin() 이 부른다 */
    set(cat){
      if (!cat){ this.leave(); return; }
      this.clear();
      this.cat = cat;
      const st = this.stage();
      st.classList.remove('is-axis', 'is-leaving');
      if (!this.active){
        this.active = true;
        const d = NW.detail;
        this.snap = (d && d.snap) || NW.engine.snapshot();      // 선택 전 시점이 있으면 그리로 돌아간다
        if (d) d.snap = null;
        st.classList.add('is-front');
        this.view = this.fitView();
        NW.engine.frontTo(this.view, CAM_DUR);
        this.arrange(LEAD);
      } else {
        this.arrange(0);                                         // 카메라는 그대로 — 작품만 바꿔 세운다
      }
    },

    /* 고정 해제 */
    leave(){
      const dragged = this.dragged; this.dragged = false;
      if (!this.active) return;
      this.clear();
      this.cat = null;
      const st = this.stage();
      st.classList.remove('is-lined', 'is-axis');
      st.classList.add('is-leaving');                            // 선이 사라진다
      if (this.phase !== 'leaving'){
        const lined = this.lined();
        const now = performance.now();
        lined.forEach((n, i)=>{
          const a = this.anim(n, 'home', now + i*STAGGER*.5);
          a.i = n.lu.i; a.to = n.lu.to; n.lu = a;          // 선이 작품을 따라가며 사라지게 순서를 남긴다
        });
        this.phase = 'leaving';
        this.backAt = now + MOVE + STAGGER*.5*Math.max(0, lined.length - 1);
      }
      if (this.handing){ this.finish('handoff'); return; }
      if (dragged){ this.finish(true); return; }
      /* 작품이 거의 다 돌아갈 즈음 카메라도 돌아가기 시작한다 */
      this.later(()=>this.finish(false), Math.max(0, this.backAt - performance.now() - MOVE*.45));
    },

    /* 카메라를 돌려준다 */
    finish(dragged){
      this.clear();
      this.active = false; this.phase = null;
      this.stage().classList.remove('is-front', 'is-vert');
      const e = NW.engine, d = NW.detail, snap = this.snap;
      this.snap = null;
      if (dragged === 'handoff'){ e.front = false; e.panHold = false; return; }   // 카메라는 detail 이 곧 돌린다
      if (dragged){
        e.leaveFront(snap ? snap.dist : 1);
        if (d && d.isOpen()) d.snap = snap;
      } else if (d && d.isOpen()){
        d.snap = snap;                    // 패널을 닫으면 정렬 전 시점으로
        e.front = false; e.hold = true;
        d.aim();                          // 고른 작품을 남은 공간 가운데로
      } else if (snap) e.returnTo(snap, CAM_DUR);
      else e.front = false;
    },

    /* 정렬에 없는 작품을 눌렀다 — 정렬을 풀고 카메라를 상세 패널에 바로 넘긴다.
       작품은 제자리로 돌아가고, 돌려줄 '정렬 전 시점'을 내준다 (detail.open 이 부른다) */
    handoff(){
      const snap = this.snap;
      this.handing = true;
      if (NW.cats && NW.cats.pinned) NW.cats.pin(null); else this.leave();
      this.handing = false;
      return snap;
    },

    /* 드래그를 시작하면 정렬을 풀고 바로 손에 넘긴다 (interaction 이 부른다) */
    grab(){
      this.dragged = true;
      if (NW.cats && NW.cats.pinned) NW.cats.pin(null);
      else this.leave();
    },

    /* 패널이 열리고 닫히거나 창 크기가 바뀌면 다시 맞춘다. dur 0 = 바로 */
    refit(dur){
      if (!this.active || this.phase === 'leaving') return;
      const d = dur === 0 ? 0 : (dur || CAM_DUR);
      this.view = this.fitView();
      NW.engine.frontTo(this.view, d);
      const lined = this.lined().sort((a,b)=>a.lu.i - b.lu.i);
      const slots = this.slots(lined), now = performance.now();
      lined.forEach((n, i)=>{
        if (!d){ n.lu.to = slots[i]; return; }
        const a = this.anim(n, 'line', now, d*1000);
        a.i = n.lu.i; a.to = slots[i]; n.lu = a;
      });
    },

    lined(){ return NW.scene.nodes.filter(n=>n.lu && n.lu.mode === 'line'); },

    /* 새 움직임. 출발점은 지금 화면에 보이는 자리 — 처음 나서는 작품이면 제자리(매 프레임 새로 잰다) */
    anim(n, mode, t0, dur){
      const fresh = !n.lu;
      /* 축으로 가던(또는 이미 선) 작품이 자리만 바꾸는 거면(패널 여닫기·작품 바꿔 고르기·분류 바꾸기)
         선과 제목이 지금 내려앉아 있는 만큼에서 이어 간다 — 처음부터 다시 시작해 이미지 쪽으로 튀지 않게 */
      const prev = !fresh && mode === 'line' && n.lu.mode === 'line' ? n.lu : null;
      const land = fresh || n.lu.land == null ? (mode === 'line' ? 0 : 1) : n.lu.land;
      return { mode, t0, dur:dur || MOVE, from: fresh ? null : screenOf(n), arrived:false,
               land0: mode === 'line' ? (prev ? land : 0) : land,
               drop0: prev ? prev.dropNow : null };
    },

    /* 고정된 분류 작품을 세우고, 앞 분류 작품은 돌려보낸다. delay = 출발까지(ms) */
    arrange(delay){
      const cat = this.cat; if (!cat) return;
      const members = NW.cats.members(cat).slice().sort((a,b)=>
        (+b.data.year || 0) - (+a.data.year || 0) || (b.data.recent || 0) - (a.data.recent || 0)
        || NW.scene.nodes.indexOf(a) - NW.scene.nodes.indexOf(b));
      const now = performance.now() + delay;
      this.lined().filter(n=>!members.includes(n)).forEach((n, i)=>{ n.lu = this.anim(n, 'home', now + i*STAGGER*.5); });
      const slots = this.slots(members);
      members.forEach((n, i)=>{
        const a = this.anim(n, 'line', now + i*STAGGER);
        a.i = i; a.to = slots[i]; n.lu = a;
      });
      this.phase = 'lined';
      const st = this.stage();
      st.classList.add('is-lined');
      /* 다 도착하면 — 점선이 실선으로 */
      this.later(()=>{ if (this.phase === 'lined') st.classList.add('is-axis'); },
        delay + MOVE + STAGGER*Math.max(0, members.length - 1) - 120);
    },

    /* 정면 시점 — X축 라벨이 그래프 영역에 꽉 차는 가장 가까운 거리 */
    fitView(){
      const e = NW.engine, sc = NW.scene;
      const s = this.stage().getBoundingClientRect();
      this.vert = window.innerWidth <= VERT_W;
      this.stage().classList.toggle('is-vert', this.vert);
      if (this.vert) return this.fitVert(s);
      let left = 0, right = s.width;
      const d = NW.detail;
      if (d && d.isOpen() && !d.mobile()){
        const inset = parseFloat(getComputedStyle(d.el).getPropertyValue('--inset')) || 0;
        right = s.width - (d.el.offsetWidth + inset);
      }
      const cx = (left + right)/2 - s.width/2, half = (right - left)/2 - MARGIN;
      const roll = Math.atan2(-Math.sin(YAW)*Math.sin(PITCH), Math.cos(YAW));   // X축을 화면에 수평으로
      const ends = sc.labels.filter(l=>l.el.dataset.ax === 'x')
        .map(l=>({ x:l.ux*sc.R*sc.ratio.x*sc.labelOut, hw:l.el.offsetWidth/2 }));
      const view = dist=>{
        const k0 = (e.persp + e.camZ/dist)/e.persp;
        return { yaw:YAW, pitch:PITCH, roll, dist, panX:cx*k0, panY:0 };
      };
      const fits = v=> ends.every(q=>{
        const p = e.project(q.x, 0, 0, v);
        return p.x - q.hw >= cx - half && p.x + q.hw <= cx + half;
      });
      let lo = DIST_MIN, hi = DIST_MAX;
      if (!fits(view(lo))) return view(lo);
      for (let i=0;i<24;i++){ const m = (lo+hi)/2; if (fits(view(m))) lo = m; else hi = m; }
      return view(lo);
    },

    /* 세로 정면 시점 — roll·pitch 0 이라 Y축이 화면에 곧게 선다. Y축을 LINE_F 자리에 두고
       위아래 끝이 쓸 수 있는 영역(이름·스위치 아래 ~ 분류 목록 위)에 꽉 차는 거리 */
    fitVert(s){
      const e = NW.engine, sc = NW.scene;
      const below = sel=>{ const el = document.querySelector(sel), r = el && el.getBoundingClientRect(); return r && r.height ? r : null; };
      const sw = below('.viewswitch'), ct = below('.hud-cats');
      const top = Math.max(V_PAD, (sw ? sw.bottom - s.top : 0) + V_PAD);
      let bot = s.height - Math.max(V_PAD, ct ? s.bottom - ct.top + V_PAD : 0);
      if (bot - top < 200) bot = s.height - V_PAD;          // 메뉴가 열려 무대가 줄었을 때 — 분류 목록과 겹쳐도 자리를 쓴다
      const t = top - s.height/2, b = bot - s.height/2, lx = s.width*(LINE_F - .5);
      this.region = { t, b, lx };
      const ry = sc.R*sc.ratio.y;
      const view = dist=>{
        const k0 = (e.persp + e.camZ/dist)/e.persp;
        return { yaw:YAW, pitch:0, roll:0, dist, panX:lx*k0, panY:(t + b)/2*k0 };
      };
      const fits = v=>{ const A = e.project(0, -ry, 0, v), B = e.project(0, ry, 0, v); return Math.min(A.y, B.y) >= t && Math.max(A.y, B.y) <= b; };
      let lo = DIST_MIN, hi = DIST_MAX;
      if (!fits(view(lo))) return view(lo);
      for (let i=0;i<24;i++){ const m = (lo+hi)/2; if (fits(view(m))) lo = m; else hi = m; }
      return view(lo);
    },

    /* 세로 자리 — 높이를 맞춰 위에서부터 쌓는다. 넘치면 높이 → 틈 순으로 줄인다. 너무 넓은 이미지는 폭 상한으로 */
    slotsVert(nodes){
      const N = nodes.length, r = this.region, len = r.b - r.t;
      const wMax = this.stage().clientWidth*V_W_MAX;
      const asp = nodes.map(aspect);
      let gap = V_GAP, H = V_H_MAX;
      const hs = H=>asp.map(a=>Math.min(H, wMax/a));
      const total = (H, gap)=>hs(H).reduce((t, h)=>t + h, 0) + gap*(N - 1);
      for (let i=0; i<20 && total(H, gap) > len && H > V_H_MIN; i++) H = Math.max(V_H_MIN, H*len/total(H, gap));
      if (total(H, gap) > len && N > 1) gap = Math.max(V_GAP_MIN, gap - (total(H, gap) - len)/(N - 1));
      const h = hs(H);
      let y = (r.t + r.b)/2 - total(H, gap)/2;
      return nodes.map((n, i)=>{
        const w = h[i]*asp[i], cx = r.lx + IMG_GAP + w/2, cy = y + h[i]/2; y += h[i] + gap;
        return { x:cx, y:cy, w, h:h[i], dx:r.lx - cx, dy:0 };
      });
    },

    /* 축 위 자리 — 화면 좌표(무대 가운데 기준) {x, y(이미지 중심), w(화면 폭), h, ay(축)}.
       틈은 작품 수와 상관없이 GAP — 축 길이를 넘치면 이미지 높이를 H_MIN 까지, 그래도 넘치면 틈을 줄인다 */
    slots(nodes){
      const e = NW.engine, sc = NW.scene, v = this.view, N = nodes.length;
      if (!N) return [];
      if (this.vert) return this.slotsVert(nodes);
      const A = e.project(-sc.R*sc.ratio.x, 0, 0, v), B = e.project(sc.R*sc.ratio.x, 0, 0, v);
      const sw = this.stage().clientWidth;
      const axisY = e.project(0, 0, 0, v).y, mid = (A.x + B.x)/2;
      const wide = sw - 2*EDGE - 2*Math.abs(mid);                       // 화면 안쪽 폭
      let len = Math.min(B.x - A.x, wide);
      const asp = nodes.map(aspect), sumA = asp.reduce((t, a)=>t + a, 0);
      let gap = GAP, H = H_MAX;
      if (H*sumA + gap*(N - 1) > len) H = Math.max(H_MIN, (len - gap*(N - 1))/sumA);
      if (H*sumA + gap*(N - 1) > len && N > 1) gap = Math.max(GAP_MIN, (len - H*sumA)/(N - 1));
      /* 폰 — 그래도 넘치면 축 끝을 넘어 화면 폭까지 쓰고, 틈을 GAP_FLOOR 까지, 그다음 이미지를 H_FLOOR 까지 */
      if (H*sumA + gap*(N - 1) > len) len = Math.max(len, wide);
      if (H*sumA + gap*(N - 1) > len && N > 1) gap = Math.max(GAP_FLOOR, (len - H*sumA)/(N - 1));
      if (H*sumA + gap*(N - 1) > len) H = Math.max(H_FLOOR, (len - gap*(N - 1))/sumA);
      const total = H*sumA + gap*(N - 1);
      let x = mid - total/2;
      return nodes.map((n, i)=>{
        const w = H*asp[i], cx = x + w/2; x += w + gap;
        return { x:cx, y:axisY - IMG_GAP - H/2, w, h:H, dx:0, dy:IMG_GAP + H/2 };   // dx·dy = 이미지 중심 → 선 위 점
      });
    },

    /* scene.render() 가 노드마다 — 지금 그릴 월드 자리와 CSS 폭 */
    pose(n, hx, hy, hz){
      const e = NW.engine, s = e.state, a = n.lu, now = performance.now();
      const home = homeScreen(n, hx, hy, hz);
      const slot = a.to ? { x:a.to.x, y:a.to.y, w:a.to.w, z:0 } : home;
      const A = a.mode === 'line' ? (a.from || home) : (a.from || slot);
      const B = a.mode === 'line' ? slot : home;
      const k = now < a.t0 ? 0 : Math.min(1, (now - a.t0)/a.dur);
      if (k >= 1){
        if (a.mode === 'home'){ n.lu = null; n.el.style.removeProperty('--meta-dy'); n.el.style.removeProperty('--meta-dx'); return { x:hx, y:hy, z:hz, w:n.wHome }; }
        a.arrived = true;
      }
      const q = (k <= 0 && a.mode === 'line' && !a.from) ? 0 : ease(k);
      const P = { x:A.x + (B.x - A.x)*q, y:A.y + (B.y - A.y)*q, w:A.w + (B.w - A.w)*q, z:A.z + (B.z - A.z)*q };
      /* 선 위 자리 — 이미지 중심에서 출발해 축(이미지 아래)으로 내려앉는다. draw() 가 이 점들을 잇는다 */
      /* t: 축에 내려앉은 정도(1 = 다 섰다). 이어 가는 움직임이면 지금 값에서 1 로 */
      const t = a.mode === 'line' ? a.land0 + (1 - a.land0)*q : a.land0*(1 - q);
      const d1 = a.to ? { x:a.to.dx, y:a.to.dy } : { x:0, y:0 }, d0 = a.drop0;
      const drop = d0 ? { x:d0.x + (d1.x - d0.x)*q, y:d0.y + (d1.y - d0.y)*q } : d1;
      a.land = t; a.dropNow = drop;
      a.ax = P.x + drop.x*t; a.ay = P.y + drop.y*t;
      /* 화면 자리 → 지금 카메라에서의 월드 좌표 */
      const kk = (e.persp + e.camZ/s.dist - P.z)/e.persp;
      /* 제목은 선 아래로 — 이미지 바닥에서 (IMG_GAP + TITLE_GAP) 만큼, 원근만큼 키워서 */
      if (lineup.vert){                                             // 세로는 제목이 선 왼쪽 (css .is-vert) — 원근만큼 키워서
        n.el.style.removeProperty('--meta-dy');
        n.el.style.setProperty('--meta-dx', ((IMG_GAP + TITLE_GAP)*kk).toFixed(1) + 'px');
      }
      else n.el.style.setProperty('--meta-dy', (9 + ((IMG_GAP + TITLE_GAP)*kk - 9)*t).toFixed(1) + 'px');
      if (k <= 0 && a.mode === 'line' && !a.from) return { x:hx, y:hy, z:hz, w:n.wHome };
      const w = e.unrotate(P.x*kk - s.panX, P.y*kk - s.panY, P.z);
      return { x:w.x, y:w.y, z:w.z, w:P.w*kk };
    },

    /* 연결선 하나 — cats.draw() 가 매 프레임. g = SVG 그룹, s = SVG 상자 */
    draw(g, s){
      const cx = s.width/2, cy = s.height/2;
      const nodes = NW.scene.nodes.filter(n=>n.lu && n.lu.i !== undefined).sort((a,b)=>a.lu.i - b.lu.i);
      if (!nodes.length && !this.active){ g.textContent = ''; return; }
      let line = g.querySelector('polyline');
      if (!line){ line = document.createElementNS(NS, 'polyline'); g.appendChild(line); }
      const chain = nodes.filter(n=>(n.lu.mode === 'line' || this.phase === 'leaving') && n.lu.ax !== undefined);
      line.setAttribute('points', chain.length > 1 ? chain.map(n=>(n.lu.ax + cx).toFixed(1)+','+(n.lu.ay + cy).toFixed(1)).join(' ') : '');
    }
  };

  /* 노드의 지금 화면 자리 — 무대 가운데 기준 x·y, 화면 폭 w, 카메라 깊이 z */
  function screenOf(n){
    const e = NW.engine, p = e.project(n.rx, n.ry, n.rz);
    return { x:p.x, y:p.y, w:(n.rw || n.wHome)/p.k, z:e.rotate(n.rx, n.ry, n.rz).z };
  }
  function homeScreen(n, hx, hy, hz){
    const e = NW.engine, p = e.project(hx, hy, hz);
    return { x:p.x, y:p.y, w:n.wHome/p.k, z:e.rotate(hx, hy, hz).z };
  }

  /* 이미지 가로/세로 */
  function aspect(n){
    if (n._asp) return n._asp;
    const img = n.thumb || (n.thumb = n.el.querySelector('.node-thumb') || n.el);
    if (n.el.classList.contains('node--card')) return (n._asp = 14/15);
    const w = img.naturalWidth || img.offsetWidth, h = img.naturalHeight || img.offsetHeight;
    return w && h ? (img.naturalWidth ? (n._asp = w/h) : w/h) : 1;
  }

  /* CSS cubic-bezier 와 같은 곡선 (x → y) */
  function bezier(x1, y1, x2, y2){
    const B = (t, a, b)=> 3*a*t*(1-t)*(1-t) + 3*b*t*t*(1-t) + t*t*t;
    const dB = (t, a, b)=> 3*a*(1-t)*(1-t) + 6*(b-a)*t*(1-t) + 3*(1-b)*t*t;
    return x=>{
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i=0;i<8;i++){
        const d = dB(t, x1, x2); if (Math.abs(d) < 1e-6) break;
        t -= (B(t, x1, x2) - x)/d; t = Math.min(1, Math.max(0, t));
      }
      return B(t, y1, y2);
    };
  }

  NW.lineup = lineup;
})();

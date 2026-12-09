/* 작품 선택 → 오른쪽 사이드 패널.

   순서
   1) 클릭: 직전 시점을 찍어 두고(snapshot) 패널을 바로 밀어 넣는다.
      동시에 그 작품을 '패널을 뺀 나머지 공간'의 가운데로 돌린다
      (데스크톱은 왼쪽으로, 모바일 시트는 위로 비켜 세운다).
   2) 다른 작품을 고르면 패널은 그대로 두고 내용만 갈아 끼운다.
   3) 닫기: 패널이 빠지고, 찍어 둔 시점으로 곧장 돌아간 뒤
      기다림 없이 자동 회전을 이어 간다.

   제목·분류는 data.js, 본문(개요·섹션·이미지·도식)은 projects.js 가 가진다.
   도식은 viz.js 가 코드로 그린다. */
window.NW = window.NW || {};
(function(){

  const AIM_DUR = 0.7, RETURN_DUR = 0.6;   // 초
  /* 작품을 고를 때 회전 시간 — 많이 돌수록 길게. 0.7초(조금) ~ 1.8초(반 바퀴 가까이) */
  const TURN_BASE = 0.7, TURN_PER_RAD = 0.6, TURN_MAX = 1.8;
  const SWAP_MS = 140;                      // 내용 갈아 끼울 때 빠지는 시간 (detail.css 와 같은 값)
  const PANEL_MIN = 320, PANEL_MAX = .7;    // 끌어서 바꿀 수 있는 폭: 320px ~ 화면의 70%
  const PANEL_KEY = 'nw.panelWidth.v2';   // 기본 폭을 1/3 → 절반으로 바꾸며 예전 저장값은 버린다
  /* 패널 본문 폭이 이 이상이면 2단 — 섹션마다 글은 왼쪽, 이미지·영상·도식은 오른쪽 */
  const WIDE_AT = 760;
  const MEDIA = new Set(['img','imgs','video','vimeo','viz','stats']);

  const detail = {
    el:null, bodyEl:null, mediaEl:null, infoEl:null, titleEl:null, metaEl:null, contentEl:null,
    sections:[],           // [{el, head, items:[{e, media}]}] — 2단/1단을 오갈 때 다시 배치한다
    wide:null,
    sel:null,              // 선택된 scene 노드 {el, data, px, py, pz}
    snap:null,             // 선택 직전 시점
    swapT:0,
    lastFocus:null,
    restoring:false,       // 포커스를 돌려주는 중 — 그 focusin 으로 다시 열리면 안 된다

    attach(){
      this.el = document.querySelector('.detail');
      if (!this.el) return;
      const q = c => this.el.querySelector(c);
      this.bodyEl  = q('.detail-body');  this.mediaEl = q('.detail-media');
      this.titleEl = q('.detail-title'); this.metaEl  = q('.detail-meta');
      this.infoEl  = q('.detail-info');
      this.contentEl = q('.detail-content');

      /* 본문 속 '다른 작업' 링크 → 그 작업으로 바로 넘어간다 */
      this.contentEl.addEventListener('click', ev=>{
        const a = ev.target.closest('[data-to]'); if (!a) return;
        ev.preventDefault();
        const sn = NW.scene.nodes.find(x=>x.data.id === a.dataset.to);
        if (sn) this.open(sn);
      });

      q('.detail-close').addEventListener('click', ()=> this.close(true));

      /* 패널 안에서의 클릭이 '빈 곳 클릭 = 닫기'로 흘러가지 않게 */
      this.el.addEventListener('pointerdown', ev=> ev.stopPropagation());
      this.el.addEventListener('click',       ev=> ev.stopPropagation());

      document.addEventListener('keydown', ev=>{
        if (ev.key === 'Escape' && this.isOpen()) this.close(true);
      });

      /* 창 크기가 바뀌면 패널 크기·남는 공간이 바뀐다 — 다시 가운데로 맞춘다 */
      let rt;
      window.addEventListener('resize', ()=>{
        if (this.userW) this.setWidth(this.userW);      // 창이 줄면 최대폭도 준다
        if (!this.sel) return;
        clearTimeout(rt); rt = setTimeout(()=>{ if (this.sel) this.aim(); }, 200);
      });

      this.grip();
      this.sheet();

      /* 상단 바(애플식) — 본문이 스크롤되면 흐림+그라데이션 배경이 깔리고,
         제목이 닫기 버튼 높이까지 올라가면 작은 제목·메타가 위에 고정된다 */
      this.barEl = document.createElement('div');
      this.barEl.className = 'detail-bar';
      this.barEl.setAttribute('aria-hidden', 'true');
      this.barEl.innerHTML = '<i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bb"></i><b></b><span></span>';
      this.el.insertBefore(this.barEl, this.bodyEl);
      let br = 0;
      this.bodyEl.addEventListener('scroll', ()=>{
        if (!br) br = requestAnimationFrame(()=>{ br = 0; this.bar(); });
      }, { passive:true });

      /* 패널 폭이 바뀌면(끌기·창 크기) 1단/2단을 다시 정한다 */
      if ('ResizeObserver' in window) new ResizeObserver(()=>this.layout()).observe(this.bodyEl);
    },

    /* ── 폭 조절 ───────────────────────────────────────────
       패널 왼쪽 가장자리 근처에 가면 커서가 가장자리 선 위의 동그라미로 바뀌고(위아래로만 따라온다), 끌면 폭이 바뀐다.
       폭은 --panel-w 하나로 — 패널·이름(masthead)·그래프 비킴이 함께 따라온다.
       고른 폭은 기억해 두고, 동그라미를 두 번 누르면 기본(화면 1/3)으로. 모바일은 풀스크린이라 없다. */
    userW:0,
    setWidth(w){
      const max = Math.max(PANEL_MIN, window.innerWidth * PANEL_MAX);
      w = Math.round(Math.min(max, Math.max(PANEL_MIN, w)));
      document.documentElement.style.setProperty('--panel-w', w + 'px');
      return w;
    },
    grip(){
      const g = document.createElement('div');
      g.className = 'detail-grip';
      g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<i></i>';
      this.el.appendChild(g);

      try { const saved = +localStorage.getItem(PANEL_KEY); if (saved) this.userW = this.setWidth(saved); } catch(e){}

      let drag = null, raf = 0;
      const follow = ev=>{ g.style.setProperty('--gy', (ev.clientY - g.getBoundingClientRect().top) + 'px'); };
      g.addEventListener('pointerenter', follow);
      g.addEventListener('pointermove', ev=>{
        follow(ev);
        if (!drag) return;
        this.userW = this.setWidth(drag.w0 + (drag.x0 - ev.clientX));
        if (!raf) raf = requestAnimationFrame(()=>{ raf = 0; this.aim(0.18); });
      });
      g.addEventListener('pointerdown', ev=>{
        if (this.mobile() || ev.button !== 0) return;
        ev.preventDefault();
        g.setPointerCapture(ev.pointerId);
        drag = { x0:ev.clientX, w0:this.el.offsetWidth };
        g.classList.add('is-active');
        document.body.classList.add('is-resizing');
      });
      const end = ()=>{
        if (!drag) return;
        drag = null;
        g.classList.remove('is-active');
        document.body.classList.remove('is-resizing');
        try { localStorage.setItem(PANEL_KEY, this.userW); } catch(e){}
        this.aim();
      };
      g.addEventListener('pointerup', end);
      g.addEventListener('pointercancel', end);
      g.addEventListener('lostpointercapture', end);
      g.addEventListener('dblclick', ()=>{
        this.userW = 0;
        document.documentElement.style.removeProperty('--panel-w');
        try { localStorage.removeItem(PANEL_KEY); } catch(e){}
        this.aim();
      });
    },

    isOpen(){ return !!this.sel; },
    mobile(){ return window.innerWidth <= 760; },

    bar(){
      if (!this.barEl) return;
      this.el.classList.toggle('is-scrolled', this.bodyEl.scrollTop > 2);
      const btn = this.el.querySelector('.detail-close').getBoundingClientRect();
      const t = this.titleEl.getBoundingClientRect();
      /* 왼쪽 선 = 본문 제목의 왼쪽(2단이면 본문 여백). 모바일은 ‹ 가 왼쪽에 있으니 그 오른쪽부터 */
      const box = this.el.getBoundingClientRect();
      let left = parseFloat(getComputedStyle(this.bodyEl).paddingLeft) + 2;
      if (btn.left - box.left < box.width / 2) left = Math.max(left, btn.right - box.left + 8);
      this.barEl.style.setProperty('--bar-left', left + 'px');
      this.el.classList.toggle('is-titled', t.top < btn.bottom);   // 제목이 뒤로가기·닫기 높이에 닿으면
    },

    /* 모바일 시트 끌어내리기 — 앱의 바텀 시트처럼.
       · 위 핸들: 누른 채 끌면 바로 따라온다(마우스·터치 모두).
       · 본문: 맨 위까지 올려 둔 상태에서 아래로 당기면 따라온다(터치).
       손을 떼면 충분히 내렸거나(110px) 빠르게 튕겼으면 닫고, 아니면 제자리로 돌아간다. */
    sheet(){
      const el = this.el, body = this.bodyEl, handle = this.el.querySelector('.detail-handle');
      let d = null;                                   // { y0, dy, t, v }
      const move = y=>{
        const dy = Math.max(0, y - d.y0), now = performance.now();
        d.v = (dy - d.dy) / Math.max(1, now - d.t); d.dy = dy; d.t = now;
        el.style.transform = 'translateY(' + dy + 'px)';
      };
      const start = y=>{ d = { y0:y, dy:0, t:performance.now(), v:0 }; el.classList.add('is-dragging'); };
      const end = ()=>{
        if (!d) return;
        const close = d.dy > 110 || (!d.wheel && d.v > 0.6);   // 휠은 한 번에 크게 와서 속도로는 안 본다
        d = null;
        el.classList.remove('is-dragging');
        el.style.transform = '';                      // 지금 자리에서 트랜지션으로 이어 간다
        if (close) this.close(true);
      };

      if (handle){
        handle.addEventListener('pointerdown', ev=>{
          if (!this.mobile() || !this.isOpen()) return;
          ev.preventDefault(); handle.setPointerCapture(ev.pointerId); start(ev.clientY);
        });
        handle.addEventListener('pointermove', ev=>{ if (d) move(ev.clientY); });
        handle.addEventListener('pointerup', end);
        handle.addEventListener('pointercancel', end);
      }

      /* 시트 위로 남은 띠(이름이 보이는 곳)를 탭하면 닫고 맵 뷰로.
         캡처 단계에서 먼저 받아, 그 탭이 메뉴·공간 클릭으로 흘러가지 않게 한다 */
      document.addEventListener('click', ev=>{
        if (!this.mobile() || !this.isOpen() || el.contains(ev.target)) return;
        if (ev.clientY >= el.getBoundingClientRect().top) return;
        ev.preventDefault(); ev.stopPropagation();
        this.close(true);
      }, true);

      /* 휠·트랙패드 — 본문이 맨 위인데 더 위로 스크롤하면 그만큼 시트가 내려온다.
         스크롤이 멈추면(140ms) 충분히 내려왔으면 닫고, 아니면 제자리로 */
      let wheelT = 0, wheelY = 0, wheelAt = 0;
      body.addEventListener('wheel', ev=>{
        if (!this.mobile() || !this.isOpen()) return;
        if (!d){
          if (ev.deltaY >= 0 || body.scrollTop > 0) return;
          if (performance.now() - wheelAt < 300) return;      // 맨 위에 닿은 관성 꼬리로는 시작하지 않는다
          start(0); d.wheel = true; wheelY = 0;
        }
        ev.preventDefault();
        wheelY = Math.max(0, wheelY - ev.deltaY * (ev.deltaMode === 1 ? 16 : 1));
        move(wheelY);
        if (wheelY === 0 && ev.deltaY > 0){ clearTimeout(wheelT); end(); return; }
        clearTimeout(wheelT); wheelT = setTimeout(end, 140);
      }, { passive:false });
      body.addEventListener('scroll', ()=>{ if (body.scrollTop > 0) wheelAt = performance.now(); }, { passive:true });

      /* 본문 당기기 — 스크롤이 맨 위일 때 아래로 끌면 시트가 내려온다 */
      let ty = null;
      body.addEventListener('touchstart', ev=>{
        ty = (this.mobile() && this.isOpen() && body.scrollTop <= 0) ? ev.touches[0].clientY : null;
      }, { passive:true });
      body.addEventListener('touchmove', ev=>{
        if (ty === null) return;
        const y = ev.touches[0].clientY;
        if (!d){
          if (y - ty > 6 && body.scrollTop <= 0) start(ty);
          else { if (y < ty) ty = null; return; }      // 위로 밀면 평소 스크롤
        }
        ev.preventDefault(); move(y);
      }, { passive:false });
      body.addEventListener('touchend', ()=>{ ty = null; end(); });
      body.addEventListener('touchcancel', ()=>{ ty = null; end(); });
    },

    /* sn = scene 노드 */
    open(sn){
      if (!this.el || !sn) return;
      if (this.sel && this.sel.el === sn.el) return;      // 같은 작품이면 그대로
      if (NW.side && NW.side.isOpen()) NW.side.close();   // 왼쪽 About · Contact 는 닫고 연다 — 패널은 한 번에 하나
      const swapping = !!this.sel;
      /* 분류 정렬 중 — 정렬된 작품이면 시점은 lineup 이 쥐고 있고,
         정렬 밖 작품이면 정렬을 풀고 그 작품으로 바로 간다(닫으면 정렬 전 시점으로) */
      const lu = NW.lineup;
      let lined = lu && lu.active && lu.phase !== 'leaving';
      if (lined && !(sn.lu && sn.lu.mode === 'line')){
        const snap = lu.handoff();
        this.snap = snap || this.snap || NW.engine.snapshot();
        this.distTo = snap ? snap.dist : undefined;
        lined = false;
      } else if (!swapping && !lined) this.snap = NW.engine.snapshot();     // 처음 고를 때만 — 바꿔 고르면 원래 시점 유지

      this.sel = sn;
      this.lastFocus = sn.el;
      document.body.classList.add('detail-open');
      this.mark(sn.el);
      NW.engine.select();                  // 선택 중엔 저절로 움직이지 않는다

      clearTimeout(this.swapT);
      if (swapping){
        /* 내용이 잠깐 빠졌다가 새 작품으로 들어온다 */
        this.el.classList.add('is-swapping');
        this.swapT = setTimeout(()=>{
          this.fill(sn.data);
          this.el.classList.remove('is-swapping');
          /* 여기서 다시 aim 하지 않는다 — 가던 트윈이 멈췄다 다시 출발해 좌우로 툭 끊긴다 */
        }, SWAP_MS);
        this.aim(this.turnDur(sn));
      } else {
        this.el.classList.remove('is-swapping');
        this.fill(sn.data);
        this.el.classList.add('is-open');
        this.aim(this.turnDur(sn));
      }
    },

    fill(n){
      NW.viz.cleanup();                    // 앞 작업에서 돌던 도식 타이머를 멈춘다
      const pr = (NW.projects && NW.projects[n.id]) || {};
      this.titleEl.textContent = n.title;
      this.metaEl.textContent  = [n.role, n.year].filter(Boolean).join(' · ');
      this.mediaEl.innerHTML = '';
      this.mediaEl.appendChild(hero(pr.hero, n));
      this.mediaEl.classList.toggle('is-cutout', !pr.hero || !!pr.hero.cutout);

      /* 개요 표는 제목 아래(머리말) — 2단일 땐 대표 이미지 옆에 선다 */
      const oldFacts = this.infoEl.querySelector('.facts'); if (oldFacts) oldFacts.remove();
      if (pr.facts) this.infoEl.appendChild(facts(pr.facts));

      /* 본문은 제목(h) 마다 한 섹션으로 묶는다 */
      const c = this.contentEl; c.innerHTML = '';
      this.sections = [];
      let sec = null;
      (pr.blocks || (n.blurb ? [{t:'p', text:n.blurb}] : [])).forEach(b=>{
        const e = block(b); if (!e) return;
        if (b.t === 'h' || !sec){
          sec = { el:el('section', 'psect'), head:null, items:[] };
          c.appendChild(sec.el); this.sections.push(sec);
        }
        if (b.t === 'h') sec.head = e;
        else sec.items.push({ e, media: MEDIA.has(b.t) });
      });
      this.wide = null;
      this.layout();
      this.bodyEl.scrollTop = 0;
      if (this.barEl){
        this.barEl.querySelector('b').textContent = n.title;
        this.barEl.querySelector('span').textContent = this.metaEl.textContent;
        this.bar();
      }
    },

    /* 1단 ↔ 2단. 블록 요소는 그대로 두고 자리만 옮긴다(도식의 상태·이벤트가 남는다).
       2단: 섹션 제목은 위에 가로질러, 아래는 글 | 이미지·영상·도식.
       글만 있는 섹션은 두 단으로 흘리고, 이미지·도식만 여럿이면 두 칸 격자, 하나면 가로 전체. */
    layout(){
      if (!this.el || !this.sections.length) return;
      const wide = !this.mobile() && this.bodyEl.clientWidth >= WIDE_AT;
      if (wide === this.wide) return;
      this.wide = wide;
      this.el.classList.toggle('is-wide', wide);
      this.sections.forEach(sec=>{
        const box = sec.el;
        const hasMedia = sec.items.some(i=>i.media), hasText = sec.items.some(i=>!i.media);
        box.textContent = '';
        box.className = 'psect';
        if (sec.head) box.appendChild(sec.head);
        if (wide && hasMedia && hasText){
          box.classList.add('is-split');
          const a = el('div', 'psect-text'), m = el('div', 'psect-media');
          sec.items.forEach(i=>(i.media ? m : a).appendChild(i.e));
          box.append(a, m);
        } else {
          if (wide) box.classList.add(hasMedia ? (sec.items.length > 1 ? 'is-grid' : 'is-single') : 'is-text');
          sec.items.forEach(i=>box.appendChild(i.e));
        }
      });
      /* 문서에서 잠깐 빠졌던 영상은 멈춘다 — 다시 튼다 */
      this.el.querySelectorAll('video[autoplay]').forEach(v=>{ if (v.paused) v.play().catch(()=>{}); });
    },

    /* 그래프 크기는 그대로 두고, 패널이 가린 만큼 왼쪽으로 비켜
       남은 공간의 가운데로 돌린다. 모바일은 패널이 풀스크린이라 비킬 곳이 없다.
       offsetWidth 는 transform(슬라이드 중)의 영향을 받지 않는다. */
    /* 돌 거리에 비례한 시간 — 멀리 있는 작품으로 넘어갈 때 좌우로 홱 휩쓸리지 않게 */
    turnDur(sn){
      const a = NW.engine.turnTo(sn.px, sn.py, sn.pz);
      return Math.min(TURN_MAX, TURN_BASE + a * TURN_PER_RAD);
    },

    aim(dur){
      const sn = this.sel; if (!sn) return;
      /* 분류 정렬 중엔 작품을 돌려 세우지 않고, 정렬 전체를 패널 왼쪽 공간에 다시 맞춘다 */
      if (NW.lineup && NW.lineup.active){ NW.lineup.refit(dur); return; }
      const inset = parseFloat(getComputedStyle(this.el).getPropertyValue('--inset')) || 0;
      const offX = this.mobile() ? 0 : -(this.el.offsetWidth + inset) / 2;
      NW.engine.faceTo(sn.px, sn.py, sn.pz, dur || AIM_DUR, 0, offX, this.distTo);
      this.distTo = undefined;
    },

    /* 선택된 노드 표시 — 나머지를 흐리게 하는 건 css 몫 */
    mark(el){
      const stage = document.querySelector('.stage');
      document.querySelectorAll('.node.is-selected').forEach(n=>n.classList.remove('is-selected'));
      if (el){ el.classList.add('is-selected'); stage && stage.classList.add('has-selection'); }
      else   { stage && stage.classList.remove('has-selection'); }
      /* 리스트 뷰 카드도 같이 */
      document.querySelectorAll('.lv-card.is-selected').forEach(c=>c.classList.remove('is-selected'));
      if (el && this.sel){
        const c = document.querySelector('.lv-card[data-id="'+this.sel.data.id+'"]');
        if (c) c.classList.add('is-selected');
      }
    },

    /* keepCam — 분류를 눌러 패널을 닫을 때(js/cats.js). 원래 시점으로 돌아가지 않고 시점을
       분류 정렬에 넘긴다. 선택 전 시점(snap)은 남겨 두어 lineup.set() 이 해제 때 돌아갈 곳으로 가져간다 */
    close(restoreFocus, keepCam){
      if (!this.el || !this.sel) return;
      clearTimeout(this.swapT);
      this.el.classList.remove('is-open', 'is-swapping');
      NW.viz.cleanup();
      /* 영상·임베드가 닫힌 패널 뒤에서 계속 돌지 않게 — 빠지는 애니메이션이 끝난 뒤 비운다 */
      this.el.querySelectorAll('video').forEach(v=>v.pause());
      setTimeout(()=>{ if (!this.sel){ this.mediaEl.innerHTML = ''; this.contentEl.innerHTML = ''; this.sections = []; } }, 400);
      this.mark(null);
      document.body.classList.remove('detail-open');
      this.sel = null;
      /* 곧장 원래 시점으로 — 끝나면 기다림 없이 자동 회전. 분류 정렬 중이면 정렬을 화면 전체로 다시 펼친다 */
      if (keepCam){ NW.engine.hold = false; return; }
      if (NW.lineup && NW.lineup.active){ NW.engine.hold = false; NW.lineup.refit(); }
      else if (this.snap) NW.engine.returnTo(this.snap, RETURN_DUR);
      else NW.engine.deselect();
      this.snap = null;

      if (restoreFocus && this.lastFocus && document.contains(this.lastFocus)){
        /* focus() 안에서 focusin 이 동기로 뜬다. 깃발 없이 돌려주면
           interaction 의 focusin 이 패널을 곧바로 다시 연다. */
        this.restoring = true;
        try { this.lastFocus.focus({ preventScroll:true }); }
        finally { this.restoring = false; }
      }
      this.lastFocus = null;
    }
  };

  /* ── 본문 블록 ─────────────────────────────────────────── */
  const esc = t => String(t).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const el = (tag, cls, html)=>{ const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ratio: 'w/h'. 세로 영상(<1)은 세로로 길게 — 화면 높이를 넘지 않게 폭을 줄인다 */
  function vimeo(id, ratio){
    const w = el('div', 'pvideo is-embed');
    if (ratio){
      w.style.setProperty('--ar', ratio); w.style.aspectRatio = ratio;
      const [a, b] = String(ratio).split('/').map(Number);
      if (b && a/b < 1) w.classList.add('is-tall');
    }
    w.innerHTML = `<iframe src="https://player.vimeo.com/video/${esc(id)}?badge=0&autopause=0&autoplay=1&loop=1&muted=1&dnt=1&title=0&byline=0&portrait=0"
      allow="autoplay; fullscreen; picture-in-picture" title="Video" loading="lazy"></iframe>`;
    return w;
  }
  function video(src, poster){
    const w = el('div', 'pvideo');
    w.innerHTML = `<video src="${esc(src)}"${NW.dims(src)} ${poster ? `poster="${esc(poster)}"` : ''} autoplay muted loop playsinline preload="metadata"></video>`;
    return w;
  }
  function hero(hr, n){
    if (hr && hr.vimeo) return vimeo(hr.vimeo, hr.ratio);
    if (hr && hr.video) return video(hr.video, hr.poster);
    const img = el('img', 'detail-img');
    img.src = (hr && hr.img) || n.img; img.alt = n.title; img.draggable = false;
    const d = NW.mediaSizes && NW.mediaSizes[img.getAttribute('src')]; if (d){ img.width = d[0]; img.height = d[1]; }
    if (isTall(img.getAttribute('src'))) img.classList.add('is-tall');
    return img;
  }
  function facts(rows){
    const dl = el('dl', 'facts');
    rows.forEach(r=>{ dl.appendChild(el('dt', '', esc(r[0]))); dl.appendChild(el('dd', '', esc(r[1]))); });
    return dl;
  }
  /* 세로로 긴(높이 ≥ 폭×1.25) 그림 — 높이 상한 대신 폭으로 맞춰 조금 크게 보인다 */
  const isTall = src=>{ const d = NW.mediaSizes && NW.mediaSizes[src]; return !!d && d[1] >= d[0]*1.25; };
  const isCut  = src=>!!(NW.mediaCut && NW.mediaCut.has(src));
  /* notes: [[이름, 설명], …] — 그림(렌더) 바로 아래 번호 목록으로 붙는 부품·구역 설명 */
  function figure(src, cap, notes){
    const f = el('figure', 'pimg' + (isTall(src) ? ' is-tall' : '') + (isCut(src) ? ' is-cut' : ''), `<img src="${esc(src)}"${NW.dims(src)} alt="${esc(cap||'')}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}`);
    if (notes) f.appendChild(el('ol', 'r-list pimg-notes',
      notes.map((n, i)=>`<li><i>${i+1}</i><div><b>${esc(n[0])}</b><p>${esc(n[1])}</p></div></li>`).join('')));
    return f;
  }
  function block(b){
    switch (b.t){
      case 'h':  return el('h3', 'psec', (b.kicker ? `<small>${esc(b.kicker)}</small>` : '') + esc(b.text));
      case 'p':  return el('p', 'ptext', b.text);           // 직접 쓴 글이라 <em> 을 허용한다
      case 'list': {
        const w = el('div', 'plist');
        if (b.title) w.appendChild(el('p', 'plist-h', esc(b.title)));
        const l = el(b.ordered ? 'ol' : 'ul');
        b.items.forEach(i=>l.appendChild(el('li', '', i)));
        w.appendChild(l); return w;
      }
      case 'quote': return el('blockquote', 'pquote', `<p>${esc(b.text)}</p>${b.by ? `<cite>${esc(b.by)}</cite>` : ''}`);
      case 'img':   return figure(b.src, b.cap, b.notes);
      /* 여러 장 — 나란히. 세로로 긴 사진·누끼(컴포넌트·폰 화면)는 잘라 내지 않고 2·3단으로,
         가로 사진 두 장은 정사각으로 잘라 2단. 폰 폭에서 세로 사진 3단은 2단(+ 가운데 한 장)으로 */
      case 'imgs': {
        const n = b.items.length, srcs = b.items.map(i=>i.src);
        const tall = srcs.every(s=>isTall(s) || isCut(s)), cut = srcs.every(isCut);
        const cls = !tall ? (n === 2 ? ' two' : '')
          : ` cols cols-${Math.min(n, 3)}${cut ? ' all-cut' : ''}${srcs.some(isTall) ? ' has-tall' : ''}`;
        const g = el('div', 'pimgs' + cls);
        b.items.forEach(i=>g.appendChild(figure(i.src, i.cap))); return g;
      }
      case 'video': return video(b.src, b.poster);
      case 'vimeo': return vimeo(b.id, b.ratio);
      case 'stats': {
        const g = el('div', 'pstats');
        b.items.forEach(i=>{
          const num = typeof i.v === 'number';
          const c = el('div', 'pstat', `<b data-v="${num ? i.v : ''}">${num ? '0' : esc(i.v)}${esc(i.suffix||'')}</b><span>${esc(i.label)}</span><p>${esc(i.desc)}</p>`);
          g.appendChild(c);
        });
        NW.viz.onIn(g, ()=>countUp(g));
        return g;
      }
      case 'links': {
        const g = el('div', 'plinks');
        b.items.forEach(i=>{
          /* 유튜브 링크는 썸네일을 함께 */
          const yt = !i.to && /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(i.href || '');
          const a = el('a', 'plink' + (yt ? ' has-thumb' : ''),
            (yt ? `<img class="plink-thumb" src="https://i.ytimg.com/vi/${yt[1]}/mqdefault.jpg" alt="" loading="lazy">` : '')
            + `<span>${esc(i.label)}${i.sub ? `<small>${esc(i.sub)}</small>` : ''}</span><em>${i.to ? '→' : '↗'}</em>`);
          if (i.to){ a.href = '#'+i.to; a.dataset.to = i.to; }
          else { a.href = i.href; a.target = '_blank'; a.rel = 'noopener'; }
          g.appendChild(a);
        });
        return g;
      }
      case 'viz': return NW.viz.render(b);
    }
    return null;
  }
  /* 숫자가 0 에서 올라온다 */
  function countUp(g){
    g.querySelectorAll('b[data-v]').forEach(b=>{
      const to = +b.dataset.v; if (!to) return;
      const suf = b.textContent.replace(/^[\d.]+/, '');
      const t0 = performance.now(), D = 900;
      (function step(now){
        const k = Math.min(1, (now - t0)/D), e = 1 - Math.pow(1-k, 3);
        b.textContent = Math.round(to*e) + suf;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }

  /* 리스트 뷰 작업 페이지(js/workpage.js)가 같은 블록 그리기를 쓴다 */
  detail.parts = { block, hero, vimeo, video, figure, el, esc, isTall, isCut, MEDIA };
  NW.detail = detail;
})();

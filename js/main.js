window.NW = window.NW || {};
(function(){
  const stage = document.querySelector('.stage');
  const world = document.querySelector('.world');

  if (new URLSearchParams(location.search).has('debug')) document.body.classList.add('debug');

  if (NW.data.home) NW.engine.setHome(NW.data.home.yaw, NW.data.home.pitch);
  NW.scene.build(world, NW.data);
  NW.detail.attach();
  NW.side.attach();
  NW.workpage.attach();
  NW.interaction.attach(stage);
  NW.cats.attach();

  /* 맵 ↔ 리스트. 열려 있던 패널은 그대로 둔다 — 같은 작품을 다른 보기로 이어서 본다 */
  const listEl = document.querySelector('.listview');
  /* 리스트는 최신순 — 연도, 같은 해면 recent(클수록 최근), 그다음 data.js 순서(분류 정렬 js/lineup.js 와 같은 기준) */
  buildList(NW.data.nodes.slice().sort((a, b)=>
    (+b.year || 0) - (+a.year || 0) || (b.recent || 0) - (a.recent || 0)));   // listEl 을 쓰니 그 선언 뒤에서
  /* 보기 전환은 스위치(.vs) 하나 — 데스크톱 오른쪽 위, 모바일 이름 아래.
     아래 알약 토글(.toggle / .lv-back)은 CSS 로 숨겨 두었다. 스위치로 바꾸면 포커스는 스위치에 그대로 */
  const vs = document.querySelector('.vs');
  function setList(on, fromSwitch){
    if (!on && NW.workpage) NW.workpage.close();      // 맵으로 가면 작업 페이지는 닫는다
    document.body.classList.toggle('list-mode', on);
    vs.setAttribute('aria-checked', on);
    if (on) listEl.scrollTop = 0;
    if (!fromSwitch) (on ? listEl.querySelector('.lv-back') : document.querySelector('.hud .toggle')).focus({ preventScroll:true });
  }
  document.querySelector('.hud .toggle').addEventListener('click', ()=>setList(true));
  /* 글자를 누르면 그 보기로, 트랙·키보드는 뒤집기 */
  vs.addEventListener('click', ev=>{
    const l = ev.target.closest('.vs-l');
    setList(l ? l.dataset.v === 'list' : !document.body.classList.contains('list-mode'), true);
  });

  /* 모바일 메뉴 — 열면 공간 뷰(.stage)가 메뉴 아래 영역으로 서서히 줄어든다.
     scene 이 무대 크기를 ResizeObserver 로 보고 매 프레임 다시 맞춘다(창을 줄일 때와 같다) */
  const menuBtn = document.querySelector('.hud-menu');
  function setMenu(on){
    document.body.classList.toggle('menu-open', on);
    menuBtn.setAttribute('aria-expanded', on);
    menuBtn.setAttribute('aria-label', on ? 'Close menu' : 'Menu');
  }
  menuBtn.addEventListener('click', ()=>setMenu(!document.body.classList.contains('menu-open')));
  window.addEventListener('resize', ()=>{ if (window.innerWidth > 760) setMenu(false); });
  listEl.querySelector('.lv-back').addEventListener('click', ()=>setList(false));

  /* 키보드로 움직이는 중인지 — Tab·화살표면 켜고, 누르거나 터치하면 끈다(포커스 테두리용, css/space.css) */
  document.addEventListener('keydown', ev=>{ if (ev.key === 'Tab' || ev.key.startsWith('Arrow')) document.body.classList.add('kbd'); }, true);
  document.addEventListener('pointerdown', ()=>document.body.classList.remove('kbd'), true);

  let prev = performance.now();
  let floatT = 0;                         // 둥둥 뜨는 흔들림 전용 시계
  function frame(now){
    let dt = (now - prev)/1000; prev = now;
    if (dt > 0.1) dt = 0.1;               // 탭 복귀 시 홱 돌지 않게
    NW.engine.update(dt);
    /* 선택 중에는 흔들림 시계를 멈춘다 — 0 으로 되돌리면 툭 튀니 '멈춤' 이다 */
    if (!NW.engine.hold) floatT += dt;
    NW.scene.render(floatT);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  document.addEventListener('visibilitychange', ()=>{ prev = performance.now(); });

  let rt;
  window.addEventListener('resize', ()=>{
    clearTimeout(rt); rt = setTimeout(()=>NW.scene.resize(), 120);
  });

  /* 리스트 뷰 — 카드 격자 + 분류 필터.
     분류는 축에서 온다: z(+Product / −Media Art), x(+Digital / −Physical). */
  function buildList(nodes){
    const ax = NW.data.axes;
    const filters = [
      { id:'all', label:'All', test:()=>true },
      { id:'z+', label:ax.z.pos, test:n=>n.pos.z >= 0 },
      { id:'z-', label:ax.z.neg, test:n=>n.pos.z <  0 },
      null,                                   // 구분선
      { id:'x-', label:ax.x.neg, test:n=>n.pos.x <  0 },
      { id:'x+', label:ax.x.pos, test:n=>n.pos.x >= 0 }
    ];

    /* 띠 아래 바탕이 어두운가 — 카드에 꽉 찬(cover) 그대로 작게 그려 아래 띠 자리(아래 28%)의
       평균 밝기를 잰다. 투명한 곳은 카드 흰 바탕이 비치니 흰색으로 친다.
       어두우면 .is-dark — 띠가 어둡게 빠지고 글씨가 흰색 */
    const TONE = 48, BAND_F = 0.28, DARK_AT = 0.58;   // Samsung Calendar(0.56)까지 어둡게, Bloomy(0.59)는 밝게
    const cv = document.createElement('canvas'); cv.width = cv.height = TONE;
    const cx = cv.getContext('2d', { willReadFrequently:true });
    function tone(img, card){
      const w = img.naturalWidth, h = img.naturalHeight; if (!w || !h) return;
      const sc = Math.max(TONE / w, TONE / h);                   // object-fit:cover
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, TONE, TONE);
      cx.drawImage(img, (TONE - w*sc)/2, (TONE - h*sc)/2, w*sc, h*sc);
      const y0 = Math.round(TONE * (1 - BAND_F));
      let px; try { px = cx.getImageData(0, y0, TONE, TONE - y0).data; } catch (e){ return; }
      let sum = 0;
      for (let i = 0; i < px.length; i += 4) sum += (0.2126*px[i] + 0.7152*px[i+1] + 0.0722*px[i+2]) / 255;
      card.classList.toggle('is-dark', sum / (px.length/4) < DARK_AT);
    }

    const ul = listEl.querySelector('.lv-grid');
    const items = nodes.map(n=>{
      const li = document.createElement('li');
      /* 정사각 카드 — 맵 뷰 누끼가 흰 상자를 꽉 채우고, 아래 블러 띠(.lv-band) 안에 제목·설명 | 연도.
         ↗ 칩은 호버 때만 */
      li.innerHTML = '<a class="lv-card" href="#'+n.id+'" data-id="'+n.id+'">'
        + '<span class="lv-img"><img alt="" loading="lazy" draggable="false"></span>'
        + '<span class="lv-band" aria-hidden="true"><i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bw"></i></span>'
        + '<span class="lv-info"><span class="lv-t"></span><span class="lv-m"></span><span class="lv-year"></span></span>'
        + '<span class="lv-go" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M5 11l6-6M6.5 5H11v4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>';
      if (n.img){
        const img = li.querySelector('img');
        img.addEventListener('load', ()=>tone(img, li.firstChild), { once:true });
        img.src = n.img;
      }
      li.querySelector('.lv-t').textContent = n.title;
      /* 설명은 작업 설명(role)만 — 앞의 'Personal · ' / 'Team · ' 은 리스트에선 뺀다(데이터·상세 패널엔 그대로 둔다) */
      li.querySelector('.lv-m').textContent = (n.role || '').replace(/^(Personal|Team)\s*·\s*/, '');
      li.querySelector('.lv-year').textContent = n.year || '';
      ul.appendChild(li);
      return { n, li };
    });

    const nav = listEl.querySelector('.lv-filter');
    filters.forEach(f=>{
      if (!f){ const s = document.createElement('span'); s.className = 'lv-sep'; nav.appendChild(s); return; }
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = f.label; b.dataset.f = f.id;
      b.setAttribute('aria-pressed', f.id === 'all');
      b.addEventListener('click', ()=>{
        nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed', x === b));
        items.forEach(({n, li})=>{ li.hidden = !f.test(n); });
      });
      nav.appendChild(b);
    });

    /* 카드 → 화면 전체 작업 페이지(js/workpage.js). 맵 뷰는 오른쪽 패널 그대로. 빈 곳을 누르면 열린 패널을 닫는다 */
    listEl.addEventListener('click', ev=>{
      const a = ev.target.closest('.lv-card');
      if (a){
        ev.preventDefault();
        NW.workpage.open(a.dataset.id, a);
        return;
      }
      if (!ev.target.closest('.lv-top, .lv-filter')){ NW.detail.close(); NW.side.close(); }
    });
  }
})();

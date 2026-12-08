/* 패널 안의 그래프·도식 — 그림 대신 코드로 그리고, 만지면 반응한다.
   NW.viz.render(block) → 요소 하나.  NW.viz.cleanup() → 돌던 타이머를 멈춘다(패널 내용 바꿀 때).
   색은 사이트와 같은 무채색: 강조 = --ink, 나머지는 회색 단계. */
window.NW = window.NW || {};
(function(){

  const SVGNS = 'http://www.w3.org/2000/svg';
  const timers = new Set();
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver(es=>{
    es.forEach(e=>{ if (e.isIntersecting){ e.target.classList.add('is-in'); e.target._onIn && e.target._onIn(); io.unobserve(e.target); } });
  }, { threshold:.25 }) : null;

  /* ── 작은 도구 ─────────────────────────────────────────────── */
  function h(tag, cls, html){
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function s(tag, attrs, parent){
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  /* 원본 크기를 width/height 속성으로 — 불러오기 전에도 높이가 잡힌다 */
  const dims = src => { const d = NW.mediaSizes && NW.mediaSizes[src]; return d ? ` width="${d[0]}" height="${d[1]}"` : ''; };
  NW.dims = dims;
  const esc = t => String(t).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fmt = (v,u) => (Number.isInteger(v) ? v : v.toFixed(1)) + (u||'');
  /* 무채색 단계 — 0 이 가장 진하다 */
  const tone = i => ['#111','#6b6b6b','#a3a3a3','#cfcfcf','#e6e6e6','#f1f1f1'][Math.min(i,5)];

  function frame(b, extraCls){
    const f = h('figure', 'viz' + (extraCls ? ' '+extraCls : ''));
    if (b.title) f.appendChild(h('figcaption', 'viz-title', esc(b.title)));
    return f;
  }
  function foot(f, b){
    if (b.note)   f.appendChild(h('p', 'viz-note', b.note));
    if (b.source) f.appendChild(h('p', 'viz-source', 'Source — ' + esc(b.source)));
  }
  function onIn(el, fn){ el._onIn = fn; io ? io.observe(el) : fn(); }
  /* 스크롤에 따라 움직인다 — 저절로 도는 애니메이션은 두지 않는다.
     p: 요소 윗변이 패널 아래쪽(80%)에 닿을 때 0, 아랫변이 위쪽(40%)을 지날 때 1 */
  const scrollers = new Set(); let sRaf = 0;
  function progress(el){
    const r = el.getBoundingClientRect();
    const box = el.closest('.detail-body');
    const rb = box ? box.getBoundingClientRect() : { top:0, height:window.innerHeight };
    const top = r.top - rb.top, vh = rb.height;
    return Math.max(0, Math.min(1, (vh*.8 - top) / (r.height + vh*.4)));
  }
  function tick(){
    sRaf = 0;
    scrollers.forEach(o=>{
      if (!document.contains(o.el)) return;
      const p = progress(o.el);
      if (Math.abs(p - o.p) > .0005){ o.p = p; o.fn(p); }
    });
  }
  function queue(){ if (!sRaf) sRaf = requestAnimationFrame(tick); }
  document.addEventListener('scroll', queue, true);
  window.addEventListener('resize', queue);
  function onScroll(el, fn){ scrollers.add({ el, fn, p:-1 }); queue(); }

  /* ── 종류별 ─────────────────────────────────────────────── */
  const K = {};

  /* 막대(커뮤니티) + 선(전체) — 해를 누르면 두 값이 뜬다 */
  K.growth = b => {
    const f = frame(b);
    const W=400, H=210, L=8, R=8, T=26, B=24, n=b.data.length;
    const max = Math.max(...b.data.map(d=>Math.max(d[1],d[2]))) * 1.08;
    const x = i => L + (i+.5) * (W-L-R)/n, y = v => T + (H-T-B) * (1 - v/max);
    const svg = s('svg', {viewBox:`0 0 ${W} ${H}`, class:'viz-svg', role:'img', 'aria-label':b.title||''});
    const bw = (W-L-R)/n * .44;
    const bars = b.data.map((d,i)=> s('rect', {x:x(i)-bw/2, y:y(d[2]), width:bw, height:H-B-y(d[2]), class:'g-bar', style:`--i:${i}`}, svg));
    const path = b.data.map((d,i)=>(i?'L':'M')+x(i)+' '+y(d[1])).join(' ');
    s('path', {d:path, class:'g-line', pathLength:1}, svg);
    const dots = b.data.map((d,i)=> s('circle', {cx:x(i), cy:y(d[1]), r:3.2, class:'g-dot', style:`--i:${i}`}, svg));
    b.data.forEach((d,i)=>{ const t = s('text', {x:x(i), y:H-7, class:'g-axis'}, svg); t.textContent = d[0]; });
    const tip = s('text', {x:W/2, y:14, class:'g-tip'}, svg);
    const hits = b.data.map((d,i)=> s('rect', {x:x(i)-(W-L-R)/n/2, y:0, width:(W-L-R)/n, height:H, class:'g-hit'}, svg));
    function show(i){
      bars.forEach((r,j)=>r.classList.toggle('on', j===i)); dots.forEach((c,j)=>c.classList.toggle('on', j===i));
      const d = b.data[i];
      tip.textContent = `${d[0]} — ${b.series[0]} ${d[1]}B · ${b.series[1]} ${d[2]}B`;
    }
    hits.forEach((r,i)=>{ r.addEventListener('pointerenter', ()=>show(i)); r.addEventListener('click', ()=>show(i)); });
    f.appendChild(svg);
    const lg = h('div', 'viz-legend');
    lg.innerHTML = `<span><i class="k-line"></i>${esc(b.series[0])}</span><span><i class="k-bar"></i>${esc(b.series[1])}</span>`;
    f.appendChild(lg);
    foot(f, b);
    onIn(f, ()=>show(n-1));
    return f;
  };

  /* 100% 가로 띠 — 조각이나 범례를 누르면 그 값이 크게 */
  K.share = b => {
    const f = frame(b);
    const big = h('div', 'share-big');
    const bar = h('div', 'share-bar');
    const lg = h('ul', 'share-legend');
    const segs = [], rows = [];
    b.data.forEach((d,i)=>{
      const sg = h('span', 'share-seg'); sg.style.setProperty('--w', d[1]+'%'); sg.style.background = tone(i);
      bar.appendChild(sg); segs.push(sg);
      const li = h('li', '', `<i style="background:${tone(i)}"></i><span>${esc(d[0])}</span><b>${fmt(d[1], b.unit)}</b>`);
      lg.appendChild(li); rows.push(li);
      [sg, li].forEach(e=>{ e.addEventListener('pointerenter', ()=>pick(i)); e.addEventListener('click', ()=>pick(i)); });
    });
    function pick(i){
      segs.forEach((e,j)=>e.classList.toggle('dim', j!==i)); rows.forEach((e,j)=>e.classList.toggle('on', j===i));
      big.innerHTML = `<b>${fmt(b.data[i][1], b.unit)}</b><span>${esc(b.data[i][0])}</span>`;
    }
    f.append(big, bar, lg); foot(f, b);
    pick(0);
    onIn(f, ()=>{});                       // 보이면 띠가 차오른다 (.is-in)
    return f;
  };

  /* 왼쪽 → 오른쪽으로 옮겨지는 성질 — 설명까지 모두 펼쳐 둔다 */
  K.pairs = b => {
    const f = frame(b, 'pairs');
    f.appendChild(h('div', 'pairs-head', `<span>${esc(b.left)}</span><span></span><span>${esc(b.right)}</span>`));
    b.data.forEach(d=>{
      f.appendChild(h('div', 'pairs-row', `<span>${esc(d[0])}</span><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M0 4h21M18 1l3 3-3 3"/></svg><span>${esc(d[1])}</span>${d[2] ? `<p class="pairs-d">${esc(d[2])}</p>` : ''}`));
    });
    if (b.hint) f.appendChild(h('p', 'viz-note', esc(b.hint)));
    return f;
  };

  /* 단계 흐름 — 스크롤을 내리면 다음 단계로 넘어간다. 눌러서 골라도 된다 */
  K.flow = b => {
    const f = frame(b, 'flow' + (b.loop ? ' is-loop' : ''));
    const ol = h('ol', 'flow-list');
    let cur = -1;
    const items = b.data.map((d,i)=>{
      const li = h('li', 'flow-step');
      const btn = h('button', '', `<span class="flow-n">${i+1}</span><span class="flow-t">${esc(d[0])}</span>`);
      btn.type = 'button';
      btn.addEventListener('click', ()=>pick(i));
      li.appendChild(btn);
      li.appendChild(h('p', 'flow-d', esc(d[1])));
      ol.appendChild(li); return li;
    });
    function pick(i){ if (i === cur) return; cur = i; items.forEach((li,j)=>{ li.classList.toggle('on', i===j); li.classList.toggle('done', j<i); }); }
    f.appendChild(ol);
    let loopIc = null;
    if (b.loop){
      const lp = h('div', 'flow-loop', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2v3h-3"/></svg><span>Repeats</span>');
      loopIc = lp.querySelector('svg'); f.appendChild(lp);
    }
    foot(f, b);
    pick(0);
    const n = b.data.length;
    onScroll(f, p=>{
      pick(Math.min(n-1, Math.floor(p * n)));
      if (loopIc) loopIc.style.transform = `rotate(${p*360}deg)`;
    });
    return f;
  };

  /* 단계 수 줄이기 — Before 와 After 를 나란히 */
  K.layers = b => {
    const f = frame(b, 'layers');
    b.data.forEach((d,k)=>{
      const steps = d.slice(1), taps = steps.length - 1;
      f.appendChild(h('div', 'layers-g' + (k ? ' after' : ''),
        `<p class="layers-h"><span>${esc(d[0])}</span><span class="layers-count"><b>${taps}</b> tap${taps>1?'s':''} away</span></p>`
        + `<div class="layers-row">${steps.map(st=>`<span class="layers-chip">${esc(st)}</span>`).join('<span class="layers-arr">→</span>')}</div>`));
    });
    foot(f, b);
    return f;
  };

  /* 둘 비교 — 나란히 */
  K.compare = b => {
    const f = frame(b, 'compare');
    const g = h('div', 'compare-grid');
    b.data.forEach(d=>{
      g.appendChild(h('div', 'compare-col', `<img src="${esc(d.img)}" alt="" loading="lazy">
        <p class="compare-name">${esc(d.name)}</p><p class="compare-price">${esc(d.price)}</p><p class="compare-tag">${esc(d.tag)}</p>
        <ul>${d.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`));
    });
    f.appendChild(g); foot(f, b);
    return f;
  };

  /* 탭 + 가로 막대 */
  function barList(rows, unit, max){
    const ul = h('ul', 'bars');
    max = max || Math.max(...rows.map(r=>r[1]));
    rows.forEach((r,i)=>{
      const li = h('li', r[2] ? 'key' : '', `<span class="bars-l">${esc(r[0])}</span><span class="bars-t"><i style="--w:${r[1]/max*100}%;--i:${i}"></i></span><b>${fmt(r[1], unit)}</b>`);
      ul.appendChild(li);
    });
    requestAnimationFrame(()=>requestAnimationFrame(()=>ul.classList.add('go')));
    return ul;
  }
  K.tabsBars = b => {
    const f = frame(b, 'tabsbars');
    b.data.forEach(d=>{
      const g = h('div', 'tb-group');
      g.appendChild(h('p', 'tb-h', esc(d[0])));
      g.appendChild(barList(d[1], b.unit, 100));
      if (d[2]) g.appendChild(h('p', 'viz-source', 'Source — ' + esc(d[2])));
      f.appendChild(g);
    });
    return f;
  };
  K.bars = b => {
    const f = frame(b, 'barsviz');
    onIn(f, ()=>{ f.insertBefore(barList(b.data, b.unit, b.unit === '%' ? 100 : null), f.querySelector('.viz-note,.viz-source')); });
    foot(f, b);
    return f;
  };

  /* 가운데 하나 + 둘레 — 원만 둔다(잇는 선·떠 있는 이름 없음). 번호 원과 아래 목록이 짝을 이룬다.
     하나에 올리면 그 원과 항목이 함께 짙어지고 나머지는 물러난다 */
  K.radial = b => {
    const f = frame(b, 'radial');
    const W = 400, H = 250, cx = W/2, cy = H/2, R = 92, n = b.data.length;
    const svg = s('svg', {viewBox:`0 0 ${W} ${H}`, class:'viz-svg'});
    const nodes = [], rows = [];
    const list = h('ol', 'r-list');
    b.data.forEach((d,i)=>{
      const a = -Math.PI/2 + i * 2*Math.PI/n;
      const x = cx + Math.cos(a)*R*1.4, y = cy + Math.sin(a)*R;
      const g = s('g', {class:'r-node'}, svg);
      s('circle', {cx:x, cy:y, r:12}, g);
      s('text', {x, y:y+3.5, class:'r-num'}, g).textContent = i+1;
      nodes.push(g);
      const li = h('li', '', `<i>${i+1}</i><div><b>${esc(d[0])}</b>${d[1] ? `<span>${esc(d[1])}</span>` : ''}<p>${esc(d[2])}</p></div>`);
      list.appendChild(li); rows.push(li);
      [g, li].forEach(e=>{ e.addEventListener('pointerenter', ()=>hi(i)); e.addEventListener('pointerleave', ()=>hi(-1)); });
    });
    s('circle', {cx, cy, r:40, class:'r-center'}, svg);
    /* 가운데 글자는 두 줄까지 원 안에 */
    const words = b.center.split(' '), half = Math.ceil(words.length/2);
    const l1 = words.length > 2 ? words.slice(0, half).join(' ') : b.center, l2 = words.length > 2 ? words.slice(half).join(' ') : '';
    const ct = s('text', {x:cx, y: l2 ? cy-2 : cy+3.5, class:'r-center-t'}, svg); ct.textContent = l1;
    if (l2){ const c2 = s('text', {x:cx, y:cy+11, class:'r-center-t'}, svg); c2.textContent = l2; }
    function hi(i){
      f.classList.toggle('has-hi', i >= 0);
      nodes.forEach((g,j)=>g.classList.toggle('on', i===j));
      rows.forEach((r,j)=>r.classList.toggle('on', i===j));
    }
    f.append(svg, list); foot(f, b);
    return f;
  };
  /* 허브(기기 하나에 여럿) 는 radial 과 같은 모양 */
  K.hub = b => K.radial({ center:b.center, title:b.title, data:b.data.map(d=>[d[1], d[0], d[2]]) });

  /* 카드 묶음 */
  K.cards = b => {
    const f = frame(b, 'cards');
    b.data.forEach(d=>{
      const c = h('div', 'card' + (d[2] ? ' has-img' : ''));
      if (d[2]) c.appendChild(h('img', '')).setAttribute('src', d[2]);
      c.appendChild(h('b', '', esc(d[0])));
      c.appendChild(h('p', '', esc(d[1])));
      f.appendChild(c);
    });
    f.querySelectorAll('img').forEach(i=>{ i.loading = 'lazy'; i.alt = ''; });
    return f;
  };

  /* HMW — 문장 속 칩과, 그 아래 기둥마다의 설명 */
  K.hmw = b => {
    const f = frame(b, 'hmw');
    const sent = h('p', 'hmw-sent');
    if (b.lead) sent.appendChild(document.createTextNode(b.lead + ' '));
    b.data.forEach((d,i)=>{
      sent.appendChild(h('span', 'hmw-chip', `<i>${i+1}</i>${esc(d[0])}`));
      sent.appendChild(document.createTextNode(' '));
    });
    if (b.tail) sent.appendChild(document.createTextNode(b.tail));
    const list = h('ol', 'hmw-list');
    b.data.forEach((d,i)=>{
      list.appendChild(h('li', d[3] ? 'has-img' : '', (d[3] ? `<img src="${esc(d[3])}"${dims(d[3])} alt="" loading="lazy">` : '')
        + `<div><b><i>${i+1}</i>${esc(d[0])}</b><p>${esc(d[2])}</p></div>`));
    });
    f.append(sent, list);
    return f;
  };

  /* 시계(감지·즉시) → 앱(저장·관리) — 시계 기능마다 무엇을 하고 앱의 어디로 이어지는지 */
  K.workflow = b => {
    const f = frame({title:'Watch acts, app keeps'}, 'workflow');
    const map = [[0],[1],[],[1,2]];
    const rows = h('div', 'wf-rows');
    rows.appendChild(h('div', 'wf-row wf-headrow', '<p class="wf-h">Smart watch</p><span></span><p class="wf-h">Application</p>'));
    b.data.watch.forEach((d,i)=>{
      const to = (map[i]||[]).map(j=>b.data.app[j]).filter(Boolean);
      rows.appendChild(h('div', 'wf-row',
        `<div class="wf-item"><b>${esc(d[0])}</b><span>${esc(d[1])}</span><p>${esc(d[2])}</p></div>`
        + `<span class="wf-arrow">${to.length ? '→' : ''}</span>`
        + `<div class="wf-to">${to.length ? to.map(a=>`<div class="wf-item app"><b>${esc(a[0])}</b><span>${esc(a[1])}</span></div>`).join('') : '<p class="wf-none">On the watch only</p>'}</div>`));
    });
    f.appendChild(rows);
    return f;
  };

  /* 전시 사이트 생성기(interplay-cci.co.uk/generator.html)의 알고리즘을 그대로 옮겼다.
     - 시드: Math.sin(seed++)*10000 의 소수부
     - 로고 잉크 영역 안에 박스 넷, 픽셀 크기 8·12·16·18, 박스마다 그 크기로 모자이크 + 흑백 임계(127)
     - 원작 인덱스 페이지에선 박스가 저절로 흘러가지만, 여기선 스크롤이 흘린다.
       스크롤 가운데(p=.5)에서 시드 그대로의 정지 배치가 된다. */
  K.seed = b => {
    const f = frame({}, 'seed');
    const cv = h('canvas', 'seed-cv'); const ctx = cv.getContext('2d');
    const row = h('div', 'seed-row');
    const input = h('input', 'seed-in'); input.type = 'number'; input.min = 1; input.value = b.seed; input.setAttribute('aria-label','Seed');
    const gen = h('button', 'viz-btn', 'Random'); gen.type = 'button';
    const off = h('button', 'viz-btn ghost', 'Official seed'); off.type = 'button';
    row.append(input, gen, off);
    const img = new Image();
    const work = document.createElement('canvas'), wctx = work.getContext('2d');
    const INT = [8,12,16,18];
    let tiles = null, bounds = null, crop = null, boxes = [], drift = 0, state = 0;
    const rnd = ()=>{ const x = Math.sin(state++) * 10000; return x - Math.floor(x); };

    function prepare(){
      const W = img.naturalWidth, H = img.naturalHeight;
      work.width = W; work.height = H;
      wctx.drawImage(img, 0, 0);
      const a = wctx.getImageData(0, 0, W, H).data;
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[(y*W+x)*4+3] > 5){ if (x<x0) x0=x; if (x>x1) x1=x; if (y<y0) y0=y; if (y>y1) y1=y; }
      bounds = { x:x0, y:y0, w:x1-x0, h:y1-y0 };
      const pad = 48;
      crop = { x:Math.max(0,x0-pad), y:Math.max(0,y0-pad) }; crop.w = Math.min(W, x1+pad) - crop.x; crop.h = Math.min(H, y1+pad) - crop.y;
      cv.width = crop.w; cv.height = crop.h;
      /* 픽셀 크기별 모자이크 + 흑백을 한 번만 만들어 둔다(원작은 매 프레임 계산) */
      tiles = INT.map(px=>{
        const sw = Math.ceil(W/px), sh = Math.ceil(H/px);
        const small = document.createElement('canvas'); small.width = sw; small.height = sh;
        const sc = small.getContext('2d'); sc.imageSmoothingEnabled = false;
        sc.save(); sc.scale(1/px, 1/px); sc.drawImage(img, 0, 0); sc.restore();
        const t = document.createElement('canvas'); t.width = sw*px; t.height = sh*px;
        const tc = t.getContext('2d'); tc.imageSmoothingEnabled = false;
        tc.save(); tc.scale(px, px); tc.drawImage(small, 0, 0); tc.restore();
        const id = tc.getImageData(0, 0, t.width, t.height), d = id.data;
        for (let i = 0; i < d.length; i += 4){
          if (d[i+3] < 128){ d[i+3] = 0; continue; }
          const v = .299*d[i] + .587*d[i+1] + .114*d[i+2] > 127 ? 255 : 0;
          d[i] = d[i+1] = d[i+2] = v; d[i+3] = v ? 0 : 255;
        }
        tc.putImageData(id, 0, 0);
        return t;
      });
    }
    function layout(seed){
      state = seed; boxes = [];
      const { x:sx, y:sy, w:mw, h:mh } = bounds;
      INT.forEach((px, i)=>{
        const bw = rnd()*(mw*.4) + mw*.3, bh = rnd()*(mh*.3) + mh*.2;
        const bx = sx + rnd()*Math.max(0, mw-bw), by = sy + rnd()*Math.max(0, mh-bh);
        boxes.push({ fx:bx, y:Math.round(by/px)*px, w:Math.max(px, Math.round(bw/px)*px), h:Math.max(px, Math.round(bh/px)*px),
          px, speed:px*.2, dir: i%2 === 1 ? 1 : -1 });
      });
    }
    function render(){
      if (!tiles) return;
      const { x:sx, w:mw } = bounds;
      wctx.clearRect(0, 0, work.width, work.height);
      wctx.drawImage(img, 0, 0);
      boxes.forEach((bx, i)=>{
        /* 스크롤 만큼 흘린다. 로고 폭 밖으로 나가면 반대편에서 다시 들어온다(원작과 같은 고리) */
        const lo = sx - bx.w - 50, span = mw + bx.w + 80;
        let fx = bx.fx + drift * bx.speed * bx.dir;
        fx = lo + (((fx - lo) % span) + span) % span;
        const x = Math.round(fx / bx.px) * bx.px;
        const x0 = Math.max(0, x), y0 = Math.max(0, bx.y);
        const w = Math.min(bx.w - (x0 - x), tiles[i].width - x0), hh = Math.min(bx.h - (y0 - bx.y), tiles[i].height - y0);
        if (w <= 0 || hh <= 0) return;
        wctx.clearRect(x0, y0, w, hh);
        wctx.drawImage(tiles[i], x0, y0, w, hh, x0, y0, w, hh);
      });
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(work, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    }
    function run(seed){ seed = Math.max(1, seed|0); input.value = seed; layout(seed); render(); }
    gen.addEventListener('click', ()=>run(Math.floor(Math.random()*89999999) + 10000000));
    input.addEventListener('input', ()=>{ const v = parseInt(input.value, 10); if (v) run(v); });
    off.addEventListener('click', ()=>run(b.seed));
    cv.addEventListener('click', ()=>gen.click());
    f.append(cv, row, h('p', 'viz-note', `Four boxes at 8, 12, 16 and 18 px, each placed by the seed and pixelating the mark beneath it. Seed ${b.seed} is the official logo. Scroll and the boxes slide at speeds set by their coarseness; click the mark for a new seed.`));
    img.onload = ()=>{ prepare(); run(+input.value || b.seed); };
    img.src = b.src || 'assets/p/interplay/logo-mark.png';
    onScroll(f, p=>{ drift = (p - .5) * 320; render(); });
    return f;
  };

  /* 1–5 척도 평균 + 동의/비동의 — 묶음을 모두 펼친다 */
  K.likert = b => {
    const f = frame(b, 'likert');
    b.data.forEach(([title, rows, n])=>{
      const body = h('div', 'likert-g');
      body.innerHTML = `<p class="likert-sub">${esc(title)}</p>` + rows.map((r,j)=>`
        <div class="likert-row" style="--i:${j}">
          <span class="likert-l">${esc(r[0])}</span>
          <span class="likert-t"><i style="--m:${(r[1]-1)/4*100}%"></i></span>
          <b>${r[1].toFixed(2)}</b>
          <small>${r[2]} agree · ${r[3]} disagree</small>
        </div>`).join('') + '<div class="likert-axis"><span>1 disagree</span><span>3</span><span>5 agree</span></div>'
        + (n ? `<p class="viz-note">${esc(n)}</p>` : '');
      f.appendChild(body);
      onIn(body, ()=>body.classList.add('go'));
    });
    return f;
  };

  /* 작은 켜기/끄기 스위치 (.tg) */
  function toggle(on){
    const el = h('span', 'tg'); const input = h('input'); input.type = 'checkbox'; input.checked = on;
    el.append(input, h('i')); return { el, input };
  }

  /* 기억 하나 — 문장 먼저, 라벨은 뒤에 붙는 AI 의 읽기 */
  K.memory = () => {
    const f = frame({title:'One memory — the remark and the reading'}, 'memory');
    const card = h('div', 'mem-card');
    card.innerHTML = `<p class="mem-sent">“The remark, kept in its own words.”</p>
      <div class="mem-tags">${['topic','kind','source','date','weight','sensitivity'].map((t,i)=>`<span style="--i:${i}">${t}</span>`).join('')}</div>`;
    const tg = toggle(true);
    const lab = h('label', 'mem-toggle', '<span>Show the AI’s reading</span>'); lab.appendChild(tg.el);
    tg.input.addEventListener('change', ()=>card.classList.toggle('bare', !tg.input.checked));
    f.append(card, lab);
    return f;
  };

  /* 단계별 시안 — 모두 차례로 펼친다. d = [이름, 부제, 글, 사진, 사진 캡션, 영상 링크]
     영상이 유튜브면 사진·링크 대신 그 자리에 플레이어를 바로 띄운다 */
  K.steps = b => {
    const f = frame(b, 'stepsviz');
    b.data.forEach(d=>{
      const yt = youtubeId(d[5]);
      f.appendChild(h('div', 'steps-item', `<p class="steps-name">${esc(d[0])}</p><p class="steps-sub">${esc(d[1])}</p><p>${esc(d[2])}</p>`
        + (yt ? `<div class="pvideo is-embed"><iframe src="https://www.youtube-nocookie.com/embed/${esc(yt)}?rel=0&playsinline=1"
            title="${esc(d[4] || d[0])}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
          + (d[4] ? `<p class="steps-cap">${esc(d[4])}</p>` : '') : '')
        + (!yt && d[3] ? `<figure class="pimg${(NW.mediaSizes[d[3]]||[1,0])[1] >= (NW.mediaSizes[d[3]]||[1,0])[0]*1.25 ? ' is-tall' : ''}"><img src="${esc(d[3])}"${dims(d[3])} alt="" loading="lazy"><figcaption>${esc(d[4]||'')}</figcaption></figure>` : '')
        + (!yt && d[5] ? `<a class="plink" href="${esc(d[5])}" target="_blank" rel="noopener"><span>Watch the prototype</span><em>↗</em></a>` : '')));
    });
    return f;
  };

  /* youtu.be/ID · youtube.com/watch?v=ID · /embed/ID → ID. 유튜브가 아니면 null */
  function youtubeId(url){
    const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(url || '');
    return m ? m[1] : null;
  }

  /* 용어 — 모두 펼친 정의 목록 */
  K.glossary = b => {
    const f = frame(b, 'gloss');
    b.data.forEach(([group, rows])=>{
      f.appendChild(h('p', 'gloss-h', esc(group)));
      const dl = h('dl', 'gloss-dl');
      rows.forEach(r=>{ dl.appendChild(h('dt', '', esc(r[0]))); dl.appendChild(h('dd', '', esc(r[1]))); });
      f.appendChild(dl);
    });
    return f;
  };

  /* n / 전체 점 */
  K.dots = b => {
    const f = frame(b, 'dotsviz');
    b.data.forEach((r,j)=>{
      const row = h('div', 'dots-row');
      row.innerHTML = `<span class="dots-d">${Array.from({length:b.total}, (_,i)=>`<i class="${i<r[0]?'on':''}" style="--i:${i+j*2}"></i>`).join('')}</span><b>${r[0]} of ${b.total}</b><span>${esc(r[1])}</span>`;
      f.appendChild(row);
    });
    foot(f, b);
    onIn(f, ()=>{});
    return f;
  };

  /* 누적 가로 띠 여러 줄 */
  K.stack = b => {
    const f = frame(b, 'stack');
    const info = h('p', 'viz-desc');
    b.rows.forEach(([name, parts])=>{
      f.appendChild(h('p', 'stack-h', esc(name)));
      const bar = h('div', 'share-bar');
      parts.forEach((p,i)=>{
        const sg = h('span', 'share-seg', `<em>${fmt(p[1], b.unit)}</em>`); sg.style.setProperty('--w', p[1]+'%'); sg.style.background = tone(i);
        if (i < 2) sg.classList.add('dark');
        const show = ()=>{ f.querySelectorAll('.share-seg').forEach(x=>x.classList.toggle('dim', x!==sg)); info.innerHTML = `<b>${fmt(p[1], b.unit)}</b> ${esc(p[0])}`; };
        sg.addEventListener('pointerenter', show); sg.addEventListener('click', show);
        bar.appendChild(sg);
      });
      f.appendChild(bar);
    });
    const lg = h('ul', 'share-legend');
    b.rows[0][1].forEach((p,i)=>lg.appendChild(h('li', '', `<i style="background:${tone(i)}"></i><span>${esc(p[0])}</span>`)));
    f.append(lg, info); foot(f, b);
    onIn(f, ()=>{});
    return f;
  };

  /* 하루의 감정 곡선 — 아래에 순간마다의 설명을 모두 */
  K.journey = b => {
    const f = frame({title:'Emotion through the day'}, 'journey');
    const W = 400, H = 170, L = 14, R = 14, T = 22, B = 40, n = b.data.length;
    const x = i => L + i*(W-L-R)/(n-1), y = v => T + (H-T-B)*(1 - (v+1)/2);
    const svg = s('svg', {viewBox:`0 0 ${W} ${H}`, class:'viz-svg'});
    s('line', {x1:L, x2:W-R, y1:y(0), y2:y(0), class:'j-zero'}, svg);
    /* Catmull-Rom → Bézier 로 부드럽게 */
    const P = b.data.map((d,i)=>[x(i), y(d[2])]);
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i=0; i<n-1; i++){
      const p0 = P[i-1]||P[i], p1 = P[i], p2 = P[i+1], p3 = P[i+2]||p2;
      d += ` C${p1[0]+(p2[0]-p0[0])/6} ${p1[1]+(p2[1]-p0[1])/6}, ${p2[0]-(p3[0]-p1[0])/6} ${p2[1]-(p3[1]-p1[1])/6}, ${p2[0]} ${p2[1]}`;
    }
    s('path', {d, class:'j-curve', pathLength:1}, svg);
    const pts = b.data.map((dd,i)=>{
      const g = s('g', {class:'j-pt' + (dd[5] ? ' pain' : '') + (dd[4] ? ' ci' : ''), tabindex:0, role:'button'}, svg);
      s('circle', {cx:P[i][0], cy:P[i][1], r: dd[4] ? 6 : 4}, g);
      if (dd[4]){ const t = s('text', {x:P[i][0], y:P[i][1]-11}, g); t.textContent = dd[4]; }
      const tl = s('text', {x:P[i][0], y:H-22, class:'j-time'}, svg); tl.textContent = i%2 ? '' : dd[0];
      g.addEventListener('click', ()=>pick(i)); g.addEventListener('pointerenter', ()=>pick(i)); g.addEventListener('focus', ()=>pick(i));
      return g;
    });
    s('text', {x:L, y:T-8, class:'j-axis'}, svg).textContent = '+ emotion';
    s('text', {x:L, y:H-B+12, class:'j-axis'}, svg).textContent = '−';
    const list = h('ol', 'j-list');
    const rows = b.data.map(dd=>{
      const li = h('li', (dd[4] ? 'ci' : '') + (dd[5] ? ' pain' : ''), `<span class="j-t">${esc(dd[0])}</span><div><b>${esc(dd[1])}</b>${dd[4] ? `<em>Critical incident ${esc(dd[4])}</em>` : ''}${dd[5] ? `<em>Pain point</em>` : ''}${dd[3] ? `<p>${esc(dd[3])}</p>` : ''}</div>`);
      list.appendChild(li); return li;
    });
    function pick(i){ pts.forEach((g,j)=>g.classList.toggle('on', i===j)); rows.forEach((r,j)=>r.classList.toggle('on', i===j)); }
    rows.forEach((r,i)=>r.addEventListener('pointerenter', ()=>pick(i)));
    f.append(svg, list);
    onIn(f, ()=>{});                       // 곡선이 그려진다
    return f;
  };

  /* 순환 — 가운데 하나를 여럿이 둘러싼다. 원만 둔다(고리·도는 선 없음). 마디 설명은 아래에 모두.
     스크롤을 내리면 마디가 차례로 켜지고, 원이나 항목에 올려도 켜진다 */
  K.cycle = b => {
    const f = frame(b, 'cycle');
    const W = 400, H = 230, cx = W/2, cy = H/2, R = 84, n = b.data.length;
    const svg = s('svg', {viewBox:`0 0 ${W} ${H}`, class:'viz-svg'});
    const ct = s('text', {x:cx, y:cy+4, class:'c-center'}, svg); ct.textContent = b.center;
    const nodes = [], rows = [];
    const list = h('ol', 'r-list');
    b.data.forEach((d,i)=>{
      const a = -Math.PI/2 + i*2*Math.PI/n, nx = cx+Math.cos(a)*R, ny = cy+Math.sin(a)*R;
      const g = s('g', {class:'c-node'}, svg);
      s('circle', {cx:nx, cy:ny, r:26}, g);
      s('text', {x:nx, y:ny+4}, g).textContent = d[0];
      nodes.push(g);
      const li = h('li', '', `<i>${i+1}</i><div><b>${esc(d[0])}</b><p>${esc(d[1])}</p></div>`);
      list.appendChild(li); rows.push(li);
      [g, li].forEach(e=>e.addEventListener('pointerenter', ()=>pick(i)));
    });
    let cur = -1;
    function pick(i){ if (i === cur) return; cur = i; nodes.forEach((g,j)=>g.classList.toggle('on', i===j)); rows.forEach((r,j)=>r.classList.toggle('on', i===j)); }
    f.append(svg, list);
    pick(0);
    /* 스크롤이 고리를 한 바퀴 돌리고, 지나가는 마디가 켜진다 */
    onScroll(f, p=>pick(Math.min(n-1, Math.floor(p*n))));
    return f;
  };

  /* 반원 게이지 */
  K.gauges = b => {
    const f = frame(b, 'gauges');
    const row = h('div', 'gauge-row');
    b.data.forEach((d,i)=>{
      const R = 34, LEN = Math.PI*R;
      const g = h('div', 'gauge');
      g.innerHTML = `<svg viewBox="0 0 84 50"><path d="M8 44 A${R} ${R} 0 0 1 76 44" class="ga-track"/><path d="M8 44 A${R} ${R} 0 0 1 76 44" class="ga-val" style="--off:${LEN*(1-d[1]/100)};--i:${i}" stroke-dasharray="${LEN}" stroke-dashoffset="${LEN}"/></svg><b>${d[1]}%</b><span>${esc(d[0])} increased</span>`;
      row.appendChild(g);
    });
    f.appendChild(row); foot(f, b);
    onIn(f, ()=>{});
    return f;
  };

  /* 두 해 사이 기울기 — 두 선이 엇갈린다 */
  K.slope = b => {
    const f = frame(b, 'slope');
    const W = 400, H = 190, L = 70, R = 70, T = 18, B = 26;
    const y = v => T + (H-T-B) * (1 - v/80);
    const svg = s('svg', {viewBox:`0 0 ${W} ${H}`, class:'viz-svg'});
    [L, W-R].forEach(x=>s('line', {x1:x, x2:x, y1:T-6, y2:H-B+4, class:'sl-axis'}, svg));
    s('text', {x:L, y:H-6, class:'g-axis'}, svg).textContent = b.from;
    s('text', {x:W-R, y:H-6, class:'g-axis'}, svg).textContent = b.to;
    const info = h('p', 'viz-desc');
    const gs = b.data.map((d,i)=>{
      const g = s('g', {class:'sl-g' + (d[3] ? ' key' : ''), tabindex:0, role:'button'}, svg);
      s('line', {x1:L, y1:y(d[1]), x2:W-R, y2:y(d[2]), class:'sl-line', pathLength:1}, g);
      s('circle', {cx:L, cy:y(d[1]), r:4}, g); s('circle', {cx:W-R, cy:y(d[2]), r:4}, g);
      s('text', {x:L-10, y:y(d[1])+4, class:'sl-v l'}, g).textContent = fmt(d[1], b.unit);
      s('text', {x:W-R+10, y:y(d[2])+4, class:'sl-v'}, g).textContent = fmt(d[2], b.unit);
      const show = ()=>{
        gs.forEach((x,j)=>x.classList.toggle('dim', j!==i));
        const diff = d[2]-d[1];
      };
      g.addEventListener('pointerenter', show); g.addEventListener('click', show); g.addEventListener('focus', show);
      return g;
    });
    const sum = h('ul', 'sl-sum');
    b.data.forEach(d=>{ const diff = d[2]-d[1]; sum.appendChild(h('li', d[3] ? 'key' : '', `<b>${esc(d[0])}</b><span>${fmt(d[1], b.unit)} → ${fmt(d[2], b.unit)}</span><em>${diff>0?'+':''}${diff.toFixed(1)} pt</em>`)); });
    f.append(svg, sum); foot(f, b);
    onIn(f, ()=>{});
    return f;
  };

  /* 브랜드 색과 서체 */
  K.palette = b => {
    const f = frame(b, 'palette');
    const row = h('div', 'pl-row');
    b.colors.forEach(c=>{
      const dark = parseInt(c[1].slice(1,3),16)*.299 + parseInt(c[1].slice(3,5),16)*.587 + parseInt(c[1].slice(5,7),16)*.114 < 150;
      row.appendChild(h('div', 'pl-sw' + (dark ? ' dark' : ''), `<i style="background:${c[1]}"></i><b>${esc(c[0])}</b><span>${esc(c[1])} ${esc(c[2])}</span>`));
    });
    f.appendChild(row);
    if (b.type){
      const t = h('div', 'pl-type');
      t.innerHTML = `<p class="pl-spec">${esc(b.type.sample)}</p><p class="pl-fam">${esc(b.type.family)}</p>`
        + `<ul>${b.type.styles.map(s=>`<li><b style="font-weight:${s[1]}">${s[3]}</b><span>${esc(s[0])} ${s[2]} px</span></li>`).join('')}</ul>`;
      f.appendChild(t);
    }
    return f;
  };

  /* 사양표 */
  K.specs = b => {
    const f = frame(b, 'specs');
    const dl = h('dl', 'facts');
    b.data.forEach(r=>{ dl.appendChild(h('dt', '', esc(r[0]))); dl.appendChild(h('dd', '', esc(r[1]))); });
    f.appendChild(dl);
    return f;
  };

  NW.viz = {
    render(b){
      const fn = K[b.kind];
      if (!fn){ console.warn('viz: unknown kind', b.kind); return h('div'); }
      return fn(b);
    },
    cleanup(){
      timers.forEach(t=>{ if (t && t.stop) t.stop(); else clearInterval(t); });
      timers.clear();
      scrollers.clear();
    },
    onIn
  };
})();

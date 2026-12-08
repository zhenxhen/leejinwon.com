/* 분류 필터 — 왼쪽 위 목록(.hud-cats). Figma 키스크린 09(호버)·10(클릭).
   같은 분류의 작품은 자리를 그대로 둔 채 또렷해지고(깊이 흐림만 걷힘), 나머지는 dim
   (dim 된 작품에 호버하면 다시 올라온다),
   이미지 중심끼리 화면 거리 기준 최소 신장 트리(MST)로 잇는다.
     호버 = 미리보기(점선 3/3, 50%) · 클릭 = 고정(실선). 다시 클릭·Esc 로 푼다.
     고정은 한 번에 하나. 고정된 채로 다른 분류에 호버하면 그 미리보기가 위에 겹친다.
   선은 작품 이미지 뒤(.stage 맨 앞 SVG)에 그리고, scene.render() 가 매 프레임 draw() 를 불러
   드래그·회전·줌을 따라간다. 나머지 작품은 건드리지 않는다. */
window.NW = window.NW || {};
(function(){
  const NS = 'http://www.w3.org/2000/svg';

  NW.cats = {
    pinned:null, preview:null,
    svg:null, gPin:null, gPrev:null, btns:[],

    attach(){
      const stage = document.querySelector('.stage');
      this.svg = document.createElementNS(NS, 'svg');
      this.svg.setAttribute('class', 'cat-lines');
      this.svg.setAttribute('aria-hidden', 'true');
      this.gPin  = document.createElementNS(NS, 'g'); this.gPin.setAttribute('class', 'cat-pin');
      this.gPrev = document.createElementNS(NS, 'g'); this.gPrev.setAttribute('class', 'cat-prev');
      this.gLine = document.createElementNS(NS, 'g'); this.gLine.setAttribute('class', 'cat-line');   // 정렬 눈금·연도 (js/lineup.js)
      this.svg.append(this.gPin, this.gPrev, this.gLine);
      stage.insertBefore(this.svg, stage.querySelector('.world'));   // 축선(.axis-lines) 위·이미지 뒤 — 정렬 선이 연한 축선에 덮이지 않게

      this.btns = [...document.querySelectorAll('.hud-cats button[data-cat]')];
      this.btns.forEach(b=>{
        const cat = b.dataset.cat;
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('pointerenter', ()=>this.hover(cat));
        b.addEventListener('pointerleave', ()=>this.hover(null));
        b.addEventListener('focus', ()=>this.hover(cat));
        b.addEventListener('blur',  ()=>this.hover(null));
        b.addEventListener('click', ()=>this.choose(cat));
      });

      /* 모바일 폭(≤760px)에선 앞 두 그룹만 보인다 — 숨은 분류가 골라져 있었으면 푼다 */
      const narrow = window.matchMedia('(max-width:760px)');
      const hidden = cat=>{ const b = this.btns.find(x=>x.dataset.cat === cat); return !b || !b.getClientRects().length; };
      const drop = ()=>{
        if (this.preview && hidden(this.preview)) this.preview = null;
        if (this.pinned && hidden(this.pinned)) this.pin(null); else this.mark();
      };
      narrow.addEventListener('change', drop);

      /* Esc — 상세 패널이 열려 있으면 패널 닫기가 먼저다 */
      document.addEventListener('keydown', ev=>{
        if (ev.key !== 'Escape' || !this.pinned) return;
        if (NW.detail && NW.detail.isOpen()) return;
        this.pin(null);
      });
    },

    /* 분류 클릭. 패널이 열려 있으면 패널을 빼고 그 분류 정렬을 보여 준다:
       - 이미 고정된 분류 → 해제하지 않고 패널만 닫는다(정렬이 화면 전체로 다시 펼쳐진다)
       - 정렬 중 다른 분류 → 패널을 닫고(정렬 다시 맞춤) 새 분류로 바꿔 세운다
       - 정렬 전 → 원래 시점으로 돌아가지 않고 곧장 정면 시점으로 */
    choose(cat){
      const d = NW.detail, lu = NW.lineup;
      if (d && d.isOpen()){
        if (this.pinned === cat){ d.close(); return; }
        d.close(false, !(lu && lu.active));
        this.pin(cat);
        return;
      }
      this.pin(this.pinned === cat ? null : cat);
    },

    members(cat){
      return cat ? NW.scene.nodes.filter(n=>(n.data.tags || []).includes(cat)) : [];
    },

    pin(cat){
      this.pinned = cat;
      if (this.preview === cat) this.preview = null;
      this.btns.forEach(b=>b.setAttribute('aria-pressed', b.dataset.cat === cat));
      this.satellites(cat);
      this.mark();
      if (NW.lineup) NW.lineup.set(cat);   // 고정 = 정면 시점 + X축 위 정렬
    },
    hover(cat){
      this.preview = cat === this.pinned ? null : cat;
      this.mark();
    },

    /* 고정·미리보기 작품을 또렷하게 */
    mark(){
      const on = new Set([...this.members(this.pinned), ...this.members(this.preview)]);
      NW.scene.nodes.forEach(n=>n.el.classList.toggle('is-cat', on.has(n)));
      document.querySelector('.stage').classList.toggle('has-cat', on.size > 0);   // 나머지는 dim
      if (!this.pinned || (NW.lineup && NW.lineup.active)) this.gPin.textContent = '';
      if (!this.preview) this.gPrev.textContent = '';
      this.draw();
    },

    /* 매 프레임 — scene.render() 끝에서 */
    draw(){
      if (!this.svg || document.body.classList.contains('list-mode')) return;
      const lu = NW.lineup;
      if (lu && (lu.active || this.gLine.firstChild)) lu.draw(this.gLine, this.svg.getBoundingClientRect());
      if (!this.pinned && !this.preview) return;
      const s = this.svg.getBoundingClientRect();
      /* 정렬 중엔 고정 분류의 연결선 대신 X축이 그 역할을 한다 */
      if (this.pinned && !(lu && lu.active)) tree(this.gPin, this.members(this.pinned), s);
      else this.gPin.textContent = '';
      if (this.preview) tree(this.gPrev, this.members(this.preview), s);
    },

    /* magazine·exhibition 위성 이미지(표지·전시 타이틀)가 들어올 자리.
       노드에 satellites:[{cat, img, caption}] 가 생기면 여기서 작품 옆에 띄운다. 지금은 아무것도 안 한다. */
    satellites(cat){ /* 시안 대기 중 */ }
  };

  /* 이미지 중심(화면 좌표) → Prim 으로 MST → <line> 재사용 */
  function tree(g, nodes, s){
    const pts = nodes.map(n=>{
      const img = n.thumb || (n.thumb = n.el.querySelector('.node-thumb') || n.el);
      const r = img.getBoundingClientRect();
      return [r.left + r.width/2 - s.left, r.top + r.height/2 - s.top];
    });
    const edges = [];
    if (pts.length > 1){
      const inT = pts.map((_, i)=>i === 0), best = pts.map(()=>Infinity), from = pts.map(()=>0);
      for (let i = 1; i < pts.length; i++) best[i] = d2(pts[0], pts[i]);
      for (let k = 1; k < pts.length; k++){
        let j = -1;
        for (let i = 0; i < pts.length; i++) if (!inT[i] && (j < 0 || best[i] < best[j])) j = i;
        inT[j] = true; edges.push([from[j], j]);
        for (let i = 0; i < pts.length; i++){
          if (inT[i]) continue;
          const d = d2(pts[j], pts[i]);
          if (d < best[i]){ best[i] = d; from[i] = j; }
        }
      }
    }
    while (g.childNodes.length < edges.length) g.appendChild(document.createElementNS(NS, 'line'));
    while (g.childNodes.length > edges.length) g.lastChild.remove();
    edges.forEach(([a, b], i)=>{
      const l = g.childNodes[i];
      l.setAttribute('x1', pts[a][0].toFixed(1)); l.setAttribute('y1', pts[a][1].toFixed(1));
      l.setAttribute('x2', pts[b][0].toFixed(1)); l.setAttribute('y2', pts[b][1].toFixed(1));
    });
  }
  const d2 = (a, b)=> (a[0]-b[0])**2 + (a[1]-b[1])**2;
})();

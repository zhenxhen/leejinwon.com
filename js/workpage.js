/* 리스트 뷰 작업 페이지 — 카드를 누르면 화면 전체로 열리는 케이스 스터디(맵 뷰는 오른쪽 패널 그대로).
   구조: 위 바(← List · 작은 제목 · ← Prev / Next → · ×) → 머리(분류 알약·제목·역할 · 연도) → 대표 이미지 →
   줄(row)들 → 다음 작업.
   줄은 projects.js 블록을 이렇게 나눈다:
     · 첫 줄: 왼쪽 'Overview' + 개요 표 / 오른쪽 첫 제목(h)과 그 글
     · 제목(h) 마다 새 줄: 왼쪽 윗글·제목 / 오른쪽 글·인용·도식·목록·링크
     · 제목이 달린 목록(list.title): 따로 한 줄 — 왼쪽 목록 제목 / 오른쪽 항목을 큰 글(한 줄에 하나), 뒤따르는 글은 그 아래
     · 제목 바로 뒤 성과 숫자(stats): 따로 한 줄 — 오른쪽에 큰 제목 + 3단 숫자
     · 사진·영상(img · imgs · video · vimeo): 그 줄이 끝난 뒤 가로 전체 그림. 그 뒤에 글이 더 있으면 왼쪽이 빈 이어진 줄
   블록 하나하나는 패널과 같은 함수(NW.detail.parts.block)로 그린다. */
window.NW = window.NW || {};
(function(){

  const SWAP_MS = 140;                      // 내용 갈아 끼울 때 빠지는 시간 (css 와 같은 값)
  const PAGE_MS = 340;                      // 닫히는 애니메이션(.32s) 뒤 비운다
  const IMG_SET = new Set(['img', 'imgs', 'video', 'vimeo']);
  const FIG_W = 1350, FIG_H = 620;         // 가로 전체 그림 상한 (css 와 같은 값)

  const wp = {
    el:null, mainEl:null, cur:null, opener:null, pushed:false, swapT:0,

    attach(){
      const P = NW.detail.parts, el = P.el;
      this.el = el('div', 'workpage');
      this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true');
      this.el.setAttribute('aria-labelledby', 'wp-title'); this.el.setAttribute('inert', '');
      this.el.innerHTML =
        '<div class="wp-bar">'
        + '<div class="detail-bar" aria-hidden="true"><i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bb"></i></div>'
        + '<button class="wp-back" type="button">← List</button>'
        + '<p class="wp-mini" aria-hidden="true"><b></b><span></span></p>'
        + '<nav class="wp-nav" aria-label="Works"><button class="wp-prev" type="button">← Prev</button><button class="wp-nextb" type="button">Next →</button></nav>'
        + '<button class="wp-close" type="button" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>'
        + '</div><div class="wp-main"></div>';
      document.body.appendChild(this.el);
      this.mainEl = this.el.querySelector('.wp-main');

      const q = c => this.el.querySelector(c);
      q('.wp-back').addEventListener('click', ()=>this.close(true));
      q('.wp-close').addEventListener('click', ()=>this.close(true));
      q('.wp-prev').addEventListener('click', ()=>this.step(-1));
      q('.wp-nextb').addEventListener('click', ()=>this.step(1));
      document.addEventListener('keydown', ev=>{ if (ev.key === 'Escape' && this.cur) this.close(true); });

      /* 본문 속 '다른 작업' 링크·끝의 다음 작업 → 이 페이지 안에서 넘어간다 */
      this.mainEl.addEventListener('click', ev=>{
        const a = ev.target.closest('[data-to]'); if (!a) return;
        ev.preventDefault(); this.show(a.dataset.to);
      });

      /* 스크롤 — 위 바에 흐림이 깔리고, 머리 제목이 바 뒤로 넘어가면 작은 제목이 뜬다 */
      let br = 0;
      this.el.addEventListener('scroll', ()=>{ if (!br) br = requestAnimationFrame(()=>{ br = 0; this.bar(); }); }, { passive:true });

      /* 브라우저 뒤로 — 열 때 넣어 둔 기록에서 빠져나오면 닫는다 */
      window.addEventListener('popstate', ()=>{
        if (this.cur && !(history.state && history.state.wp)){ this.pushed = false; this.close(false); }
      });
    },

    isOpen(){ return !!this.cur; },

    /* 리스트의 지금 순서·필터 그대로 */
    order(){ return [...document.querySelectorAll('.lv-grid li:not([hidden]) .lv-card')].map(a=>a.dataset.id); },

    open(id, opener){
      const n = NW.data.nodes.find(x=>x.id === id); if (!n) return;
      if (NW.side && NW.side.isOpen()) NW.side.close();
      if (NW.detail && NW.detail.isOpen()) NW.detail.close();
      this.opener = opener || null;
      this.render(n);
      this.el.removeAttribute('inert');
      this.el.classList.add('is-open');
      document.body.classList.add('work-open');
      if (!this.pushed){ history.pushState({ wp:id }, '', '#'+id); this.pushed = true; }
      else history.replaceState({ wp:id }, '', '#'+id);
      this.el.querySelector('.wp-back').focus({ preventScroll:true });
    },

    /* 다른 작업으로 — 패널처럼 내용만 잠깐 빠졌다 들어온다 */
    show(id){
      if (!this.cur || id === this.cur) return;
      const n = NW.data.nodes.find(x=>x.id === id); if (!n) return;
      clearTimeout(this.swapT);
      this.el.classList.add('is-swapping');
      this.swapT = setTimeout(()=>{
        this.render(n);
        this.el.classList.remove('is-swapping');
        history.replaceState({ wp:id }, '', '#'+id);
      }, SWAP_MS);
    },

    step(d){
      const o = this.order(), i = o.indexOf(this.cur), to = o[i + d];
      if (i >= 0 && to) this.show(to);
    },

    /* byUser — ← List · × · Esc. 열 때 넣은 기록을 뒤로 가기로 걷어 낸다(뒤로 가기가 popstate 로 다시 닫는다) */
    close(byUser){
      if (!this.cur) return;
      if (byUser && this.pushed && history.state && history.state.wp){ history.back(); return; }
      const was = this.cur;
      if (this.pushed) history.replaceState(null, '', location.pathname + location.search);
      this.pushed = false;
      clearTimeout(this.swapT);
      this.cur = null;
      this.el.classList.remove('is-open', 'is-swapping');
      this.el.setAttribute('inert', '');
      document.body.classList.remove('work-open');
      this.el.querySelectorAll('video').forEach(v=>v.pause());
      setTimeout(()=>{ if (!this.cur){ NW.viz.cleanup(); this.mainEl.innerHTML = ''; } }, PAGE_MS + 60);
      /* 리스트는 뒤에 그대로 있어 스크롤 자리가 남아 있다 — 마지막에 보던 작업의 칸으로 포커스를 돌려준다.
         연 칸 그대로면 스크롤은 두고, 다음·이전으로 넘어가 다른 칸이면 그 칸이 보이게 */
      const back = document.querySelector('.lv-grid li:not([hidden]) .lv-card[data-id="'+was+'"]');
      if (back && back !== this.opener) back.focus();
      else if (this.opener && document.contains(this.opener)) this.opener.focus({ preventScroll:true });
      this.opener = null;
    },

    bar(){
      this.el.classList.toggle('is-scrolled', this.el.scrollTop > 2);
      const t = this.mainEl.querySelector('.wp-title');
      this.el.classList.toggle('is-titled', !!t && t.getBoundingClientRect().bottom < 64);
    },

    /* ── 그리기 ─────────────────────────────────────────── */
    render(n){
      const P = NW.detail.parts, el = P.el, esc = P.esc;
      NW.viz.cleanup();
      this.cur = n.id;
      const pr = (NW.projects && NW.projects[n.id]) || {};
      const meta = [n.role, n.year].filter(Boolean).join(' · ');
      const m = this.mainEl; m.innerHTML = '';

      /* 위 바 — 작은 제목, 앞뒤 작업 */
      this.el.querySelector('.wp-mini b').textContent = n.title;
      this.el.querySelector('.wp-mini span').textContent = meta;
      const o = this.order(), i = o.indexOf(n.id);
      const prev = this.el.querySelector('.wp-prev'), next = this.el.querySelector('.wp-nextb');
      prev.disabled = !(i > 0); next.disabled = !(i >= 0 && i < o.length - 1);

      /* 머리 — 분류 알약(HUD 분류 이름 그대로) · 제목 · 역할 · 연도 */
      const tags = (n.tags || []).map(t=>{ const b = document.querySelector(`.hud-cats [data-cat="${t}"]`); return b ? b.textContent : null; }).filter(Boolean);
      const headEl = el('header', 'wp-head',
        (tags.length ? `<ul class="wp-tags">${tags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>` : '')
        + `<h1 class="wp-title" id="wp-title">${esc(n.title)}</h1>`
        + (meta ? `<p class="wp-sub">${esc(meta)}</p>` : ''));
      const factsHTML = pr.facts ? `<dl class="wp-facts">${pr.facts.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>` : '';

      /* 대표 이미지·영상 */
      const hr = pr.hero || {};
      /* 세로(가로/세로 < 1) 대표인가 — vimeo 는 ratio, 영상·그림은 원래 크기(js/media-sizes.js).
         누끼로 대신 채우는 경우(hero 없음)는 따지지 않는다 */
      const ar = (()=>{
        if (hr.vimeo){ const [a, b] = String(hr.ratio || '').split('/').map(Number); return a && b ? a/b : 0; }
        const d = NW.mediaSizes && NW.mediaSizes[hr.video || hr.img];
        return d ? d[0]/d[1] : 0;
      })();
      const tall = ar > 0 && ar < 1;
      const hero = el('div', 'wp-hero');
      if (hr.vimeo){
        const v = P.vimeo(hr.vimeo, hr.ratio);
        if (hr.ratio && !tall){ hero.classList.add('has-ratio'); hero.style.setProperty('--ar', hr.ratio); }
        hero.appendChild(v);
      } else if (hr.video){
        hero.innerHTML = `<video src="${esc(hr.video)}"${hr.poster ? ` poster="${esc(hr.poster)}"` : ''} autoplay muted loop playsinline preload="metadata"></video>`;
      } else {
        const src = hr.img || n.img;
        hero.innerHTML = `<img src="${esc(src)}"${NW.dims(src)} alt="${esc(n.title)}">`;
        if (!hr.img || hr.cutout) hero.classList.add('is-cutout');   // 누끼 — hero 가 없거나 cutout:true
      }
      if (tall){
        /* 세로 대표 — 왼쪽(1–5단) 머리 + 아래에 사실 목록, 오른쪽(9–12단) 원래 비율 그대로.
           사실 목록은 여기로 옮긴다(데스크톱). 모바일은 머리 → 영상 순으로 쌓고 사실 목록은 Overview 줄에 그대로 */
        hero.style.setProperty('--ar', ar.toFixed(4));
        const split = el('div', 'wp-split');
        const l = el('div', 'wp-split-l');
        l.appendChild(headEl);
        if (factsHTML) l.insertAdjacentHTML('beforeend', factsHTML);
        split.append(l, hero);
        m.appendChild(split);
      } else {
        m.appendChild(headEl);
        m.appendChild(hero);
      }

      /* 줄 */
      const row = cls=>{
        const r = el('section', 'wp-row' + (cls ? ' '+cls : ''), '<div class="wp-l"></div><div class="wp-r"></div>');
        m.appendChild(r); return { el:r, l:r.firstChild, r:r.lastChild };
      };
      const head = (b, big)=>`<div class="wp-hd">${b.kicker ? `<p class="wp-kicker">${esc(b.kicker)}</p>` : ''}${b.text ? `<h2 class="wp-h${big ? ' wp-h--big' : ''}">${esc(b.text)}</h2>` : ''}</div>`;
      const media = b=>{
        const w = el('div', 'wp-media');
        if (b.t === 'img') w.appendChild(fig(b.src, b.cap, b.notes));
        else if (b.t === 'imgs'){
          const g = el('div', 'wp-figs'); g.style.setProperty('--n', Math.min(b.items.length, 3));
          b.items.forEach(it=>g.appendChild(fig(it.src, it.cap))); w.appendChild(g);
        }
        else if (b.t === 'video'){ const f = el('figure', 'wp-fig is-video'); f.appendChild(P.video(b.src, b.poster)); w.appendChild(f); }
        else if (b.t === 'vimeo'){ const f = el('figure', 'wp-fig is-embed'); f.appendChild(P.vimeo(b.id, b.ratio)); if (b.ratio) f.style.setProperty('--ar', b.ratio); w.appendChild(f); }
        m.appendChild(w);
      };
      function fig(src, cap, notes){
        const f = el('figure', 'wp-fig', `<img src="${esc(src)}"${NW.dims(src)} alt="${esc(cap || '')}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}`);
        /* 그림 상자 폭 = 실제로 그려질 폭(원래 폭 · 높이 620 상한 · 1350 중 작은 것) — 캡션이 그림 왼쪽 끝에 맞는다 */
        const d = NW.mediaSizes && NW.mediaSizes[src];
        if (d) f.style.setProperty('--fw', Math.round(Math.min(d[0], FIG_H * d[0] / d[1], FIG_W)) + 'px');
        if (notes) f.appendChild(el('ol', 'r-list pimg-notes', notes.map((x, k)=>`<li><i>${k+1}</i><div><b>${esc(x[0])}</b><p>${esc(x[1])}</p></div></li>`).join('')));
        return f;
      }
      const blocks = pr.blocks || (n.blurb ? [{ t:'p', text:n.blurb }] : []);

      /* 첫 줄 — Overview | 첫 제목 */
      let cur = row('is-first'), k = 0;
      cur.l.innerHTML = '<p class="wp-label">Overview</p>' + factsHTML;
      if (blocks[0] && blocks[0].t === 'h'){ cur.r.insertAdjacentHTML('beforeend', head(blocks[0])); k = 1; }

      for (; k < blocks.length; k++){
        const b = blocks[k];
        if (b.t === 'h'){
          if (blocks[k+1] && blocks[k+1].t === 'stats'){          // 제목 + 성과 숫자 = 따로 한 줄
            cur = row('is-stats');
            cur.r.insertAdjacentHTML('beforeend', head(b, true));
            cur.r.appendChild(P.block(blocks[k+1])); k++;
            continue;
          }
          cur = row(); cur.l.innerHTML = head(b);
          continue;
        }
        if (b.t === 'list' && b.title){                             // 제목 달린 목록 = 큰 글 한 줄
          cur = row('is-statement');
          cur.l.innerHTML = `<p class="wp-label">${esc(b.title)}</p>`;
          cur.r.appendChild(el('p', 'wp-statement', b.items.map(x=>`<span>${x}</span>`).join('')));
          continue;
        }
        if (IMG_SET.has(b.t)){ media(b); cur = null; continue; }    // 줄이 끝난 뒤 가로 전체
        if (!cur) cur = row('is-cont');                             // 그림 뒤에 이어지는 글
        const e = P.block(b); if (e) cur.r.appendChild(e);
      }

      /* 다음 작업 — 리스트 순서에서 다음(끝이면 처음으로) */
      const nid = o.length ? o[(i + 1) % o.length] : null;
      const nn = nid && nid !== n.id && NW.data.nodes.find(x=>x.id === nid);
      if (nn){
        const card = document.querySelector(`.lv-card[data-id="${nid}"]`);
        const a = el('a', 'wp-next',
          `<div class="wp-next-t"><p class="wp-label">Next project</p><p class="wp-next-title">${esc(nn.title)} →</p>`
          + `<p class="wp-next-sub">${esc([nn.role, nn.year].filter(Boolean).join(' · '))}</p></div>`);
        a.href = '#'+nid; a.dataset.to = nid;
        if (card){ const c = el('div', card.className, card.innerHTML); c.setAttribute('aria-hidden', 'true'); c.classList.remove('is-selected'); a.appendChild(c); }
        m.appendChild(a);
      }

      this.el.scrollTop = 0;
      this.bar();
    }
  };

  NW.workpage = wp;
})();

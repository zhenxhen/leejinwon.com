/* About · Contact — 왼쪽에서 밀려 들어오는 사이드 패널(화면 1/3, 모바일 풀스크린).
   작품 패널(js/detail.js)과 한 번에 하나만 열린다: 이걸 열면 작품 패널이 닫히고,
   작품을 고르면 이게 닫힌다(detail.open). 닫기 = × · Esc · 맵(리스트) 빈 곳 클릭.
   글은 아래 TEXT 한 곳에 모여 있다 — 문구를 바꿀 땐 여기만 고친다. */
window.NW = window.NW || {};
(function(){

  const EMAIL = 'jinn.human@gmail.com';
  const LINKS = {
    email:     { label:EMAIL, sub:'Email', href:'mailto:'+EMAIL },
    linkedin:  { label:'LinkedIn', sub:'linkedin.com/in/jinwon-eugene-lee', href:'https://www.linkedin.com/in/jinwon-eugene-lee/' },
    instagram: { label:'Instagram', sub:'@eeezeen', href:'https://www.instagram.com/eeezeen/' },
    cv:        { label:'CV', sub:'PDF · updated Nov 2026', href:'assets/CV_JinwonLee.pdf' }
  };

  /* 블록: lead · intro · facts · sec(제목) · text · cols · entries · quote · links
     entry = { t:제목, d:날짜, p:[둘째 줄 조각…]( | 로 잇는다), n:메모(줄바꿈 유지) } */
  const TEXT = {
    about: [
      { k:'lead', text:'I’m Jinwon Lee (Eugene), a Product Designer & New Media Artist.' },
      { k:'intro', text:'I design systems that connect people with technology across diverse devices and platforms. My focus is on universal, intuitive experiences that bridge human needs and emerging technology.' },
      { k:'facts', rows:[
        ['Currently', 'Samsung Electronics — Interaction Designer, Mobile UX Team'],
        ['Studying',  'UAL Creative Computing Institute — MSc Creative Computing'],
        ['Based in',  'Seoul · London'],
        ['Contact',   { text:EMAIL, href:'mailto:'+EMAIL }]
      ]},

      { k:'sec', text:'Introduction' },
      { k:'text', text:'Specializing in visual design and human-computer interaction, I explore how technology shapes our daily lives. I focus on creating universal, intuitive, and meaningful interactions across diverse platforms, from mobile to virtual reality.' },
      { k:'text', text:'I believe great design is not just about aesthetics, but about solving problems and enhancing human capabilities. I design for diverse audiences to validate ideas and discover new possibilities.' },
      { k:'text', text:'I increased sales by approximately 40% through designs that improved accessibility and universality, and enhanced internal productivity by integrating design development guidelines. This ethos led to international design competition wins and international patents.' },
      { k:'cols', cols:[
        { h:'Human-centered', items:['System design', 'Universal Design', 'Real-World Feedback', 'Device Ecosystem Integration', 'W3C / EAA Design Guidelines'] },
        { h:'Technology-driven', items:['Platform design', 'Cross-Device & Platform', 'AI Experience Optimization', 'Framework Driven Design', 'Readability & Command Alignment'] }
      ]},

      { k:'sec', text:'Experience' },
      { k:'entries', items:[
        { t:'Samsung Electronics', d:'Jan 2022 – Present', p:['Interaction Designer · Mobile UX Team', 'Seoul, Korea'],
          n:'I work within the PIMS (Personal Information Management System) team, designing the UX for the applications closest to users’ everyday lives. In particular, I have driven projects focused on personalization by leveraging AI, including Gemini and Galaxy AI.' },
        { t:'Samsung Design Membership', d:'Jan 2020 – Dec 2021', p:['Product Designer · Corporate Design Office', 'Seoul, Korea'],
          n:'I led advanced user experience work while executing projects between industry and academia, from home IoT environments to extended reality scenarios, covering initial concept development through to production.' }
      ]},

      { k:'sec', text:'Education' },
      { k:'entries', items:[
        { t:'UAL Creative Computing Institute', d:'Aug 2025 – Dec 2026', p:['MSc Creative Computing', 'London, UK'],
          n:'Advanced study at the intersection of creative computing and human-centered design — creative coding, interactive systems, and experimental approaches to human-computer interaction.' },
        { t:'SADI', d:'Feb 2015 – Feb 2022', p:['BA Visual Communication Design', 'Seoul, Korea · GPA 3.77 / 4.0'],
          n:'A nine-semester interdisciplinary program in creative computation, UX, visual design, product design, fashion, and typography.' }
      ]},

      { k:'sec', text:'Exhibitions' },
      { k:'entries', items:[
        { t:'UAL: Creative Computing Winterfestival', d:'Dec 2026', p:['UAL', 'London, UK'], n:'Ectomnesia: A ChatGPT MCP Plugin' },
        { t:'Instagram’s @design', d:'May 2026', p:['Meta, Online'], n:'Class of 2026' },
        { t:'UAL: Creative Computing Exhibition', d:'May 2026', p:['Copeland gallery', 'London, UK'], n:'New Media Art and Performance (Live coding)' },
        { t:'AI Art Magazine Exhibition', d:'Apr 2026', p:['OFFF, Load gallery', 'Barcelona, Spain'], n:'AI New Media Art: AI-powered generative language model' },
        { t:'Korea Young Designer Exhibition', d:'May 2022', p:['Sookmyung Women’s University', 'Seoul, Korea'], n:'XR Schooling Universal Design Project Utilising AI' },
        { t:'Graduation Exhibition', d:'Dec 2021', p:['SADI', 'Seoul, Korea'],
          n:'XR Expand User-Customised Theme Park Experiences\nSeniors Online Community and Social Rehabilitation Services\nGraduation Preparation Committee' },
        { t:'Samsung Design Membership Project', d:'Aug 2020, Aug 2021', p:['Samsung Seoul R&D Center', 'Seoul, Korea'],
          n:'AI Playlist Project Utilising AR and IoT (2021)\nProducts for Home Office Environments (2020)' },
        { t:'Busan Design Week', d:'Jul 2021', p:['Busan Exhibition Convention Center', 'Busan, Korea'], n:'AI Smartwatch for the Hearing Impaired and People with Communication Difficulties' },
        { t:'Hanul Exhibition', d:'Jul 2021', p:['Korea National Museum', 'Seoul, Korea'], n:'Infographic Poster on the History of the Human Rights Movement in Korea' },
        { t:'Weltformat Korea Festival', d:'Jul 2021', p:['KF Gallery', 'Seoul, Korea'], n:'Typographic Media Art Project: Experimentation with New Types and Visualisation of Historical Information' }
      ]},

      { k:'sec', text:'Invited Talk & Publication' },
      { k:'entries', items:[
        { t:'Instagram Live Talk', d:'2026', p:['AI Art Magazine', 'Hamburg, Germany'] },
        { t:'Orientation Invited Speaker', d:'2026', p:['UAL', 'London, UK'] },
        { t:'AI Artist Talk', d:'2026', p:['Load gallery', 'Barcelona, Spain'] },
        { t:'AI Art Magazine', d:'2026', p:['Printed Magazine', 'Berlin, Germany'] },
        { t:'Podcast Guest', d:'2026', p:['Polardots Studio', 'Hamburg, Germany'] },
        { t:'Seminar Invited Speaker', d:'2026', p:['NordSync', 'Oslo, Norway'] },
        { t:'Neural Magazine', d:'2025', p:['Printed Magazine', 'Rome, Italy'] },
        { t:'Graduation Invited Speaker', d:'2024', p:['Seoul National University', 'Korea'] },
        { t:'Graduation Invited Speaker', d:'2024', p:['Hongik University', 'Seoul, Korea'] },
        { t:'UX Workshop Tutor', d:'2022–Present', p:['Samsung', 'Seoul, Korea'] },
        { t:'Busan Design Week', d:'2021', p:['BEXCO', 'Busan, Korea'] }
      ]},

      { k:'sec', text:'Awards' },
      { k:'entries', items:[
        { t:'AI Art Magazine', d:'Feb 2026', p:['Golden Ticket'] },
        { t:'Runway Gen:48', d:'Aug 2024', p:['Finalist'] },
        { t:'CineTech Future Fest', d:'Aug 2024', p:['Official Selection'] },
        { t:'K-Design Award', d:'Oct 2022', p:['Winner'] },
        { t:'International Busan Design Awards', d:'Jun 2022', p:['Best Designer'] },
        { t:'Korea International Design Awards', d:'Jun 2022', p:['Special Prize, Winner (2)'] },
        { t:'Reddot', d:'Mar 2022', p:['Concept: Finalist (3)'] },
        { t:'Asia Design Prize', d:'Feb 2022', p:['Gold Prize'] },
        { t:'Universal Design', d:'Nov 2020', p:['Special Prize'] },
        { t:'International Busan Design Awards', d:'Aug 2020', p:['Grand Prize'] }
      ]},

      { k:'sec', text:'Patents' },
      { k:'entries', items:[
        { t:'WO2025116227 · US20250173977', n:'Wearable device for providing a virtual object for guiding the capture of an image or video, and method thereof' },
        { t:'WO2025135766 · US20250199612', n:'Wearable and mobile device for providing an immersive experience and control method thereof' },
        { t:'WO2025110493', n:'Wearable device for displaying augmented reality images, operation method thereof, and storage medium' }
      ]},

      { k:'sec', text:'Contact' },
      { k:'links', items:['email', 'linkedin', 'instagram', 'cv'] },

      { k:'quote', text:'Human comes before technology —\nbuilding sustainable systems and platforms together.' }
    ],

    contact: [
      { k:'lead', text:'Please do not hesitate\nto request additional information.' },
      { k:'intro', text:'Open to collaborations, talks, and product design roles.' },
      { k:'facts', rows:[
        ['Email',     { text:EMAIL, href:'mailto:'+EMAIL }],
        ['Based in',  'Seoul · London'],
        ['Currently', 'Samsung Electronics · UAL CCI']
      ]},
      { k:'sec', text:'Elsewhere' },
      { k:'links', items:['linkedin', 'instagram', 'cv'] }
    ]
  };

  const esc = t => String(t).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const val = v => typeof v === 'string' ? esc(v)
    : `<a href="${esc(v.href)}"${/^https?:/.test(v.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(v.text)}</a>`;

  function block(b, i){
    switch (b.k){
      case 'lead':  return `<h2 class="side-lead" id="side-title">${esc(b.text)}</h2>`;
      case 'intro': return `<p class="ptext side-intro">${esc(b.text)}</p>`;
      case 'sec':   return `<h3 class="psec">${esc(b.text)}</h3>`;
      case 'text':  return `<p class="ptext">${esc(b.text)}</p>`;
      case 'facts': return `<dl class="facts${b.cls ? ' '+b.cls : ''}">${b.rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${val(r[1])}</dd>`).join('')}</dl>`;
      case 'cols':  return `<div class="side-cols">${b.cols.map(c=>`<div><p class="side-cols-h">${esc(c.h)}</p><ul>${c.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
      case 'entries': return `<div class="entries">${b.items.map(e=>`<div class="entry">`
          + `<p class="entry-top"><span class="entry-t">${esc(e.t)}</span>${e.d ? `<span class="entry-d">${esc(e.d)}</span>` : ''}</p>`
          + (e.p && e.p.length ? `<p class="entry-p">${esc(e.p.join(' | '))}</p>` : '')
          + (e.n ? `<p class="entry-n">${esc(e.n)}</p>` : '')
          + `</div>`).join('')}</div>`;
      case 'quote': return `<blockquote class="pquote side-quote"><p>${esc(b.text)}</p></blockquote>`;
      case 'links': return `<div class="plinks">${b.items.map(id=>{ const l = LINKS[id];
          const inner = `<span>${esc(l.label)}<small>${esc(l.sub)}</small></span><em>↗</em>`;
          return l.href
            ? `<a class="plink" href="${esc(l.href)}"${/^https?:|\.pdf$/.test(l.href) ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`
            : `<a class="plink is-pending" aria-disabled="true">${inner}</a>`;
        }).join('')}</div>`;
    }
    return '';
  }

  const side = {
    el:null, bodyEl:null, cur:null, lastFocus:null,

    attach(){
      this.el = document.querySelector('.side');
      if (!this.el) return;
      this.bodyEl = this.el.querySelector('.side-body');
      this.el.querySelector('.side-close').addEventListener('click', ()=>this.close(true));

      /* 상단 바 — 작품 패널과 같은 점진 블러. 제목은 띄우지 않는다 */
      const bar = document.createElement('div');
      bar.className = 'detail-bar'; bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = '<i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bb"></i><i class="bb"></i>';
      this.el.insertBefore(bar, this.bodyEl);
      let br = 0;
      this.bodyEl.addEventListener('scroll', ()=>{
        if (!br) br = requestAnimationFrame(()=>{ br = 0; this.el.classList.toggle('is-scrolled', this.bodyEl.scrollTop > 2); });
      }, { passive:true });

      /* 열기 — 이름 아래 링크. 모바일 메뉴 안에서 누르면 메뉴도 닫는다 */
      document.querySelectorAll('.hud-nav [data-side]').forEach(a=>{
        a.addEventListener('click', ev=>{
          ev.preventDefault();
          if (document.body.classList.contains('menu-open')) document.querySelector('.hud-menu').click();
          this.open(a.dataset.side, a);
        });
      });

      document.addEventListener('keydown', ev=>{ if (ev.key === 'Escape' && this.cur) this.close(true); });
      /* CV 처럼 아직 주소가 없는 줄은 눌러도 아무 일 없게 */
      this.bodyEl.addEventListener('click', ev=>{ if (ev.target.closest('.is-pending')) ev.preventDefault(); });

      /* #about · #contact — 처음 열 때, 그리고 주소창에서 바꿀 때 */
      const fromHash = ()=>{ const h = location.hash.slice(1); if (TEXT[h]) this.open(h); else if (this.cur && !h) this.close(); };
      window.addEventListener('hashchange', fromHash);
      fromHash();
    },

    isOpen(){ return !!this.cur; },

    open(kind, from){
      if (!TEXT[kind]) return;
      if (NW.detail && NW.detail.isOpen()) NW.detail.close(false);
      if (NW.workpage && NW.workpage.isOpen()) NW.workpage.close();
      if (this.cur !== kind){
        this.bodyEl.innerHTML = TEXT[kind].map(block).join('');
        this.bodyEl.scrollTop = 0;
        this.el.classList.remove('is-scrolled');
      }
      this.cur = kind;
      this.el.dataset.kind = kind;
      this.el.classList.add('is-open');
      this.el.removeAttribute('inert');
      document.body.classList.add('side-open');
      document.querySelectorAll('.hud-nav [data-side]').forEach(a=>a.setAttribute('aria-expanded', a.dataset.side === kind));
      if (from) this.lastFocus = from;
      history.replaceState(null, '', '#'+kind);
      this.el.querySelector('.side-close').focus({ preventScroll:true });
    },

    close(restoreFocus){
      if (!this.cur) return;
      this.cur = null;
      this.el.classList.remove('is-open');
      this.el.setAttribute('inert', '');
      document.body.classList.remove('side-open');
      document.querySelectorAll('.hud-nav [data-side]').forEach(a=>a.setAttribute('aria-expanded', 'false'));
      history.replaceState(null, '', location.pathname + location.search);
      if (restoreFocus && this.lastFocus && document.contains(this.lastFocus)) this.lastFocus.focus({ preventScroll:true });
      this.lastFocus = null;
    }
  };

  NW.side = side;
})();

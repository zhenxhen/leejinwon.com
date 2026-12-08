/* 포인터/휠/키보드 → engine. 마우스·터치·펜을 pointer 이벤트 하나로 처리. */
window.NW = window.NW || {};
(function(){
  NW.interaction = {
    attach(stage){
      const e = NW.engine, scene = NW.scene;
      const pts = new Map();
      let last = null, moved = 0, pinch = 0;
      /* 포인터가 눌린 노드. setPointerCapture 때문에 pointerup·click 의 target 은
         전부 stage 로 바뀐다 — click 에서 ev.target 으로 노드를 찾으면 절대 못 찾는다. */
      let downNode = null;

      stage.addEventListener('pointerdown', ev=>{
        if (ev.button !== undefined && ev.button !== 0) return;
        ev.preventDefault();          // 네이티브 선택·이미지 드래그 시작을 막는다
        pts.set(ev.pointerId, {x:ev.clientX, y:ev.clientY});
        stage.setPointerCapture(ev.pointerId);
        if (pts.size === 1){
          last = {x:ev.clientX, y:ev.clientY}; moved = 0;
          downNode = ev.target.closest('.node');
          e.dragging = true; e.idleAt = e.t;
          stage.classList.add('is-dragging');
          document.body.classList.add('is-dragging');
        } else if (pts.size === 2){
          pinch = dist(pts);
          moved = Infinity;           // 핀치였으면 손을 뗄 때 클릭으로 치지 않는다
        }
      });

      stage.addEventListener('pointermove', ev=>{
        if (!pts.has(ev.pointerId)) return;
        pts.set(ev.pointerId, {x:ev.clientX, y:ev.clientY});

        if (pts.size >= 2){
          const d = dist(pts);
          if (pinch) e.zoom(d/pinch);
          pinch = d; return;
        }
        if (!last) return;
        const dx = ev.clientX-last.x, dy = ev.clientY-last.y;
        moved += Math.abs(dx)+Math.abs(dy);
        /* 분류 정렬 중(정면 시점) — 작은 떨림은 클릭으로 두고, 진짜 끌기면 정렬을 풀고 손에 넘긴다 */
        if (e.front && NW.lineup){
          if (moved <= 6){ last = {x:ev.clientX, y:ev.clientY}; return; }
          NW.lineup.grab();
        }
        e.drag(dx, dy);
        last = {x:ev.clientX, y:ev.clientY};
      });

      const end = ev=>{
        if (!pts.has(ev.pointerId)) return;
        pts.delete(ev.pointerId);
        if (pts.size < 2) pinch = 0;
        if (pts.size === 0){
          last = null; e.dragging = false; e.release();
          stage.classList.remove('is-dragging');
          document.body.classList.remove('is-dragging');
        }
      };
      /* 드래그 중 포인터가 HUD 위를 지나도 선택이 번지지 않게 */
      stage.addEventListener('dragstart', ev=>ev.preventDefault());
      stage.addEventListener('selectstart', ev=>ev.preventDefault());

      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointercancel', end);

      /* 휠 = 줌. 페이지 스크롤은 stage 밖에서만. */
      stage.addEventListener('wheel', ev=>{
        ev.preventDefault();
        e.zoom(1 - ev.deltaY*0.0008);
      }, {passive:false});

      /* 호버 */
      stage.addEventListener('pointerover', ev=>{
        if (e.dragging) return;
        const n = ev.target.closest('.node'); if (!n) return;
        n.classList.add('is-hover'); stage.classList.add('is-hovering');
      });
      stage.addEventListener('pointerout', ev=>{
        const n = ev.target.closest('.node'); if (!n) return;
        if (n.contains(ev.relatedTarget)) return;
        n.classList.remove('is-hover');
        if (!stage.querySelector('.node.is-hover')) stage.classList.remove('is-hovering');
      });

      /* 클릭 = 정면(=화면 한가운데)으로 돌리고 상세 패널을 연다.
         빈 곳을 누르면 닫는다. 드래그였으면 둘 다 무시. */
      stage.addEventListener('click', ev=>{
        /* 키보드 Enter 는 target 이 노드 그대로 오고, 마우스·터치는 stage 로 온다 */
        const el = ev.target.closest('.node') || downNode;
        downNode = null;
        ev.preventDefault();          // 노드는 <a href="#id"> — 해시가 바뀌지 않게
        if (moved > 6){ moved = 0; return; }
        if (el) face(el);
        else {
          if (NW.detail) NW.detail.close();
          if (NW.side) NW.side.close();          // About · Contact 도 빈 곳을 누르면 닫힌다
          if (NW.cats && NW.cats.pinned) NW.cats.pin(null);   // 빈 곳 = 분류 고정도 푼다
        }
      });

      /* 키보드 탐색 — 포커스된 노드를 정면으로 + 패널도 같이 */
      stage.addEventListener('focusin', ev=>{
        if (NW.detail && NW.detail.restoring) return;   // 패널을 닫으며 돌려준 포커스
        const el = ev.target.closest('.node'); if (el) face(el);
      });

      /* 회전·가운데 정렬·박스 띄우기는 detail 이 순서대로 한다 */
      function face(el){
        const n = scene.nodes.find(x=>x.el===el); if (!n) return;
        if (NW.detail) NW.detail.open(n);
        else e.faceTo(n.px, n.py, n.pz, 0.7);
      }
      function dist(m){
        const [a,b] = [...m.values()];
        return Math.hypot(a.x-b.x, a.y-b.y);
      }
    }
  };
})();

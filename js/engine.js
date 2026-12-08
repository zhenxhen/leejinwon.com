/* 회전 상태 + 수식. DOM을 모른다. */
window.NW = window.NW || {};
(function(){
  const clamp = (v,a,b)=> v<a?a : v>b?b : v;
  const smooth = t => t*t*(3-2*t);
  const TAU = Math.PI*2;

  const PITCH_MIN = -0.72, PITCH_MAX = 0.42;   // 넘기면 축 라벨이 뒤집힌다
  const SENS_X = 0.007, SENS_Y = 0.005;        // rad / px
  const DAMP = 0.92;
  /* 월드를 카메라에서 이 거리만큼 뒤로 밀어 둔다. 원근 투영(--perspective)과 합쳐져
     화면 크기를 P/(P+CAM_Z) 배로 줄이므로, 레이아웃 계산(scene.fit)도
     같은 값을 알아야 한다. */
  const CAM_Z = 620;
  const IDLE = {
    yawSpeed:   TAU/60,          // 60초에 한 바퀴 (rad/s)
    pitchBase:  -0.18,
    pitchAmp:    0.06,           // scene.PITCH_SPREAD 와 같은 값으로 둔다
    pitchPeriod: 14,             // 초
    resumeAfter: 3.0,            // 시점 이동이 끝난 뒤 대기 (초). 드래그를 떼거나 작품을 닫으면 기다리지 않는다
    blendDur:    1.2             // idle 복귀 보간 (초)
  };

  const engine = {
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    camZ: CAM_Z,
    persp: 1400,                 /* --perspective. scene.depthScale() 가 채운다 */
    settled: true,               /* 마지막 트윈이 끝까지 갔나 (드래그로 끊기면 false) */
    state:{ yaw:0.55, pitch:-0.18, roll:0, dist:1, yawVel:0, pitchVel:0, panX:0, panY:0 },
    /* 분류 정렬(js/lineup.js) 중 — 정면 시점에 멈춰 있다. roll 은 이때만 0 이 아니다
       (X축을 화면에 정확히 수평으로 눕히려고 화면 평면에서 살짝 돌린다) */
    front:false,
    rel:null,                    /* 정면 시점에서 손으로 빠져나올 때 roll·dist 를 서서히 되돌린다 {r0,d0,d1,t} */
    panHold:false,               /* 고른 작품을 가운데 붙들고 있는 중인가 */
    hold:false,                  /* 작품이 선택된 상태 — 시간이 지나도 저절로 움직이지 않는다 */
    t:0, idleAt:-99, blend:1,    // blend 1 = 완전 idle, 0 = 완전 수동
    panRel:null,                 /* 고정이 풀린 평행이동이 제자리로 돌아가는 중 {x,y,t} */
    dragging:false,
    tween:null,

    /* 기본 시점을 바꾼다. idle 이 돌아갈 pitch 기준도 같이 옮긴다. */
    setHome(yaw,pitch){
      this.state.yaw = yaw;
      this.state.pitch = clamp(pitch, PITCH_MIN, PITCH_MAX);
      IDLE.pitchBase = this.state.pitch;
    },

    /* ---- 입력 ----
       드래그 중에는 1:1로 바로 돌리고, 속도는 "기록"만 한다(누적 아님).
       누적하면 1/(1-DAMP)=12.5배로 증폭돼서 조금만 끌어도 몇 바퀴가 돈다. */
    drag(dx,dy){
      const s = this.state;
      this.tween = null;
      s.yawVel   = dx * SENS_X;
      s.pitchVel = -dy * SENS_Y;   // 상하 반전: 위로 끌면 위로 돈다
      s.yaw   += s.yawVel;
      s.pitch  = clamp(s.pitch + s.pitchVel, PITCH_MIN, PITCH_MAX);
      this.blend = 0; this.idleAt = this.t;
      this.panHold = false;        // 돌리기 시작하면 가운데 고정은 푼다
    },
    /* 손을 떼면 작품에서 나올 때와 똑같이 — 기다리지 않고 blendDur 동안 자동 회전으로 섞여 든다 */
    release(){ this.idleAt = this.t - IDLE.resumeAfter; },

    /* 선택 상태. 들어가면 자동 회전 복귀가 멈추고, 나오면 그때부터
       resumeAfter 초 뒤에 다시 돈다. 손으로 돌리는 건(드래그·줌) 그대로 된다. */
    select(){ this.hold = true; },
    deselect(){
      this.hold = false;
      this.panHold = false;        // 가운데로 밀어 둔 평행이동은 제자리로
      this.idleAt = this.t;
    },

    /* 선택 직전 시점을 찍어 두고, 선택이 끝나면 거기로 곧장 돌아간다. */
    snapshot(){
      const s = this.state;
      return { yaw:s.yaw, pitch:s.pitch, roll:s.roll, panX:s.panX, panY:s.panY, dist:s.dist };
    },
    returnTo(snap, dur){
      const s = this.state;
      this.hold = false; this.panHold = false; this.front = false; this.rel = null;
      let toYaw = snap.yaw + TAU * Math.round((s.yaw - snap.yaw)/TAU);
      this.tween = { t:0, dur:dur||0.6, resume:true,
        fy:s.yaw, ty:toYaw, fp:s.pitch, tp:snap.pitch, fr:s.roll, tr:0,
        fx:s.panX, tx:snap.panX, fv:s.panY, tv:snap.panY,
        fd:s.dist, td:snap.dist };
      s.yawVel = s.pitchVel = 0;
      this.blend = 0; this.settled = false;
    },
    zoom(f){ if (this.front) return; this.state.dist = clamp(this.state.dist*f, 0.7, 1.45); },

    /* 정면 시점으로 (분류 정렬). v = {yaw,pitch,roll,dist,panX,panY}. 자동 회전은 멈춘다.
       dur 0 이면 바로 (창 크기를 바꾸는 중) */
    frontTo(v, dur){
      const s = this.state;
      this.front = true; this.panHold = true; this.rel = null;
      const toYaw = v.yaw + TAU * Math.round((s.yaw - v.yaw)/TAU);
      s.yawVel = s.pitchVel = 0; this.blend = 0;
      if (!dur){
        this.tween = null;
        Object.assign(s, { yaw:toYaw, pitch:v.pitch, roll:v.roll, dist:v.dist, panX:v.panX, panY:v.panY });
        return;
      }
      this.tween = { t:0, dur,
        fy:s.yaw, ty:toYaw, fp:s.pitch, tp:v.pitch, fr:s.roll, tr:v.roll,
        fx:s.panX, tx:v.panX, fv:s.panY, tv:v.panY, fd:s.dist, td:v.dist };
      this.settled = false;
    },
    /* 정면 시점에서 손(드래그)으로 빠져나온다 — roll 은 0, 거리는 toDist 로 서서히 */
    leaveFront(toDist){
      this.front = false; this.panHold = false; this.tween = null;
      this.rel = { r0:this.state.roll, d0:this.state.dist, d1:toDist, t:0 };
    },

    /* 월드 좌표 → 회전 뒤(카메라 쪽) 좌표. v 가 없으면 지금 시점 */
    rotate(px,py,pz, v){
      v = v || this.state;
      const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw);
      const cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
      const cr = Math.cos(v.roll||0), sr = Math.sin(v.roll||0);
      const x1 =  px*cy + pz*sy, z1 = -px*sy + pz*cy;      // rotateY
      const y2 =  py*cp - z1*sp, z2 =  py*sp + z1*cp;      // rotateX
      return { x:x1*cr - y2*sr, y:x1*sr + y2*cr, z:z2 };   // rotateZ (화면 평면)
    },
    /* rotate 의 역 */
    unrotate(x,y,z, v){
      v = v || this.state;
      const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw);
      const cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
      const cr = Math.cos(v.roll||0), sr = Math.sin(v.roll||0);
      const x1 =  x*cr + y*sr, y2 = -x*sr + y*cr;
      const y1 =  y2*cp + z*sp, z1 = -y2*sp + z*cp;
      return { x:x1*cy - z1*sy, y:y1, z:x1*sy + z1*cy };
    },
    /* 월드 좌표 → 무대 가운데 기준 화면 px. v 가 없으면 지금 시점 */
    project(px,py,pz, v){
      v = v || this.state;
      const r = this.rotate(px,py,pz, v);
      const k = (this.persp + CAM_Z/v.dist - r.z) / this.persp;
      return { x:(r.x + v.panX)/k, y:(r.y + v.panY)/k, k };
    },

    /* 특정 지점을 화면 정중앙으로 (px,py,pz 는 CSS 공간 px).

       회전만으로는 가운데에 못 온다 — pitch 가 [-0.72, 0.42] 로 묶여 있어서
       y 가 큰 작품(Bloomy 등)은 시선 축까지 올라오지 못하고 아래에 남는다.
       그래서 목표 각도에서 그 점이 남기는 화면상 어긋남만큼 월드를 평행이동한다.
       원근의 중심이 화면 중앙이라, 월드를 (-x1, -y2) 만큼 밀면
       그 점은 시선 축에 정확히 올라가 깊이와 무관하게 정중앙에 투영된다. */
    /* offX/offY: 도착점을 화면 정중앙에서 이만큼(화면 px) 비켜 둔다 — 사이드 패널이
       가린 만큼 남은 공간의 가운데로 보내려고.
       pan 은 회전·translateZ 뒤에 걸리니 그 점의 깊이에서 원근으로 늘어난다 —
       화면 px 를 월드 px 로 바꾸려면 (P - z)/P 를 곱한다. */
    /* 그 점을 정면으로 돌리려면 얼마나 돌아야 하나 (rad, yaw+pitch) — 돌 거리에 맞춰 시간을 늘리려고 */
    turnTo(px,py,pz){
      const s = this.state;
      let toYaw = Math.atan2(-px, pz);
      toYaw += TAU * Math.round((s.yaw - toYaw)/TAU);
      const toPitch = clamp(Math.atan2(py, Math.hypot(px,pz) || 1), PITCH_MIN, PITCH_MAX);
      return Math.abs(toYaw - s.yaw) + Math.abs(toPitch - s.pitch);
    },

    /* 그 점을 (yaw,pitch) 로 돌렸을 때 회전 뒤 x·y 와, 평행이동 1px 이 화면에서 몇 px 인지의 역수 k */
    place(px,py,pz, yaw,pitch){
      const r = this.rotate(px,py,pz, { yaw, pitch, roll:this.state.roll });
      const zc = -CAM_Z/this.state.dist + r.z;   // 카메라 쪽 깊이
      return { x:r.x, y:r.y, k:(this.persp - zc) / this.persp };
    },

    /* toDist: 가는 동안 줌도 같이 (분류 정렬에서 바로 넘어올 때 정렬 전 거리로) */
    faceTo(px,py,pz,dur,offY,offX,toDist){
      const s = this.state;
      const r = Math.hypot(px,pz);
      let toYaw   = Math.atan2(-px, pz);
      const toPitch = clamp(Math.atan2(py, r || 1), PITCH_MIN, PITCH_MAX);
      /* 가장 가까운 등가각으로 — 안 하면 한 바퀴 돌아간다 */
      toYaw += TAU * Math.round((s.yaw - toYaw)/TAU);

      const b = this.place(px,py,pz, toYaw, toPitch);

      /* 회전은 각도로 보간하되, 평행이동은 매 프레임 "그 작품이 화면에서 지금 있을 자리"에
         맞춰 다시 구한다 — 작품은 지금 자리에서 도착 자리로 곧게, 회전과 같은 박자로 간다.
         (각도·평행이동을 따로 보간하면 작품이 먼저 반대로 갔다가 뒤늦게 옆으로 홱 쓸려 간다) */
      const a = this.place(px,py,pz, s.yaw, s.pitch);
      this.tween = { t:0, dur:dur||0.7,
        fy:s.yaw, ty:toYaw, fp:s.pitch, tp:toPitch, fr:s.roll, tr:0,
        fx:s.panX, tx:-b.x + (offX||0)*b.k, fv:s.panY, tv:-b.y + (offY||0)*b.k,
        pt:{ px, py, pz,
             sx0:(a.x + s.panX)/a.k, sy0:(a.y + s.panY)/a.k,   // 지금 화면 자리 (중앙 기준 px)
             sx1:offX||0, sy1:offY||0 } };
      if (toDist !== undefined){ this.tween.fd = s.dist; this.tween.td = toDist; }
      s.yawVel = s.pitchVel = 0;
      this.blend = 0; this.idleAt = this.t;
      this.panHold = true; this.settled = false;
    },

    /* ---- 프레임 ---- */
    update(dt){
      const s = this.state;
      this.t += dt;
      if (this.reduced){ s.yaw = 0.6; s.pitch = -0.30; return; }

      if (this.tween){
        const tw = this.tween;
        this.panRel = null;                // 트윈이 평행이동을 직접 잡는다
        /* 내용을 갈아 끼우는 무거운 프레임에서 한 번에 건너뛰지 않게 — 늦어지더라도 이어서 */
        tw.t += Math.min(dt, 1/30);
        const k = smooth(clamp(tw.t/tw.dur, 0, 1));
        s.yaw   = tw.fy + (tw.ty - tw.fy)*k;
        s.pitch = tw.fp + (tw.tp - tw.fp)*k;
        if (tw.tr !== undefined) s.roll = tw.fr + (tw.tr - tw.fr)*k;
        if (tw.pt){
          const p = tw.pt, q = this.place(p.px,p.py,p.pz, s.yaw, s.pitch);
          s.panX = (p.sx0 + (p.sx1 - p.sx0)*k) * q.k - q.x;
          s.panY = (p.sy0 + (p.sy1 - p.sy0)*k) * q.k - q.y;
        } else {
          s.panX  = tw.fx + (tw.tx - tw.fx)*k;
          s.panY  = tw.fv + (tw.tv - tw.fv)*k;
        }
        if (tw.td !== undefined) s.dist = tw.fd + (tw.td - tw.fd)*k;
        if (tw.t >= tw.dur){
          this.tween = null; this.settled = true;
          /* 선택에서 돌아온 거면 기다리지 않고 바로 자동 회전으로 */
          this.idleAt = tw.resume ? this.t - IDLE.resumeAfter : this.t;
        }
        return;
      }

      /* 정면 시점에서 손으로 빠져나온 뒤 — roll·거리를 자동 회전 복귀와 같은 박자로 되돌린다 */
      if (this.rel){
        const r = this.rel; r.t += dt;
        const kr = smooth(Math.min(1, r.t / IDLE.blendDur));
        s.roll = r.r0 * (1 - kr); s.dist = r.d0 + (r.d1 - r.d0)*kr;
        if (kr >= 1){ s.roll = 0; this.rel = null; }
      }
      if (this.front) return;      // 정면 시점에 멈춰 있다 — 관성·자동 회전·평행이동 복귀 없음

      /* 관성 — 손을 뗀 뒤에만. 드래그 중엔 drag()가 이미 적용했다. */
      if (!this.dragging){
        s.yaw   += s.yawVel;   s.yawVel   *= DAMP;
        s.pitch += s.pitchVel; s.pitchVel *= DAMP;
        s.pitch  = clamp(s.pitch, PITCH_MIN, PITCH_MAX);
      }

      /* idle 복귀 */
      if (!this.hold && !this.dragging && this.t - this.idleAt > IDLE.resumeAfter){
        this.blend = Math.min(1, this.blend + dt/IDLE.blendDur);
        this.panHold = false;      // 다시 돌기 시작하면 가운데 고정도 푼다
      }

      /* 고정이 풀리면 평행이동은 원래 자리로 — 회전 복귀와 같은 blendDur 동안 서서히.
         (예전엔 지수 감쇠라 드래그 시작 0.25초 만에 화면이 옆으로 훅 쏠렸다) */
      if (!this.panHold && (s.panX || s.panY)){
        const r = this.panRel || (this.panRel = { x:s.panX, y:s.panY, t:0 });
        r.t += dt;
        const kp = smooth(Math.min(1, r.t / IDLE.blendDur));
        s.panX = r.x * (1 - kp); s.panY = r.y * (1 - kp);
        if (kp >= 1){ s.panX = s.panY = 0; this.panRel = null; }
      } else this.panRel = null;
      const k = smooth(this.blend);
      s.yaw += IDLE.yawSpeed * dt * k;
      const target = IDLE.pitchBase + IDLE.pitchAmp*Math.sin(this.t/IDLE.pitchPeriod*TAU);
      s.pitch += (target - s.pitch) * 0.015 * k;
      s.pitch  = clamp(s.pitch, PITCH_MIN, PITCH_MAX);
    },

    /* ---- 출력 ---- */
    /* CSS 공간 좌표(px) → 카메라 쪽 깊이. 클수록 앞. */
    viewZ(px,py,pz){
      const s=this.state, cy=Math.cos(s.yaw), sy=Math.sin(s.yaw);
      const cx=Math.cos(s.pitch), sx=Math.sin(s.pitch);
      const z1 = -px*sy + pz*cy;          // rotateY
      return py*sx + z1*cx;               // rotateX
    }
  };
  NW.engine = engine;
})();

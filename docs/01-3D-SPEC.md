# 01 — 3D 엔진 & 인터랙션 스펙

## 1. 무대 구성

```html
<div class="stage">            <!-- perspective: 1400px; perspective-origin: 50% 45% -->
  <div class="world">          <!-- transform-style: preserve-3d; 여기에 회전 적용 -->
    <div class="axis axis--x"></div>
    <div class="axis axis--y"></div>
    <div class="axis axis--z"></div>
    <span class="axis-label" data-end="x+">Team</span>
    …
    <a class="node" data-id="reminder">…</a>
  </div>
</div>
```

- `perspective: 1400px` — 작을수록 왜곡이 세다. 레퍼런스의 "살짝 입체" 느낌은 **1200~1600px**.
- `.world`에만 회전을 걸고, 자식은 `translate3d`로 위치만 잡는다. 그래야 회전이 공짜다.

## 2. 회전 상태

```js
const state = {
  yaw:   0,      // Y축 기준 좌우 (rad)
  pitch: -0.18,  // X축 기준 상하, 살짝 내려다보기
  roll:  0,      // 거의 안 씀. 아주 미세한 sine으로만
  dist:  1,      // 줌 배율 0.7 ~ 1.4
};
```

매 프레임:

```js
world.style.transform =
  `translateZ(${-600 / state.dist}px)` +
  `rotateX(${state.pitch}rad)` +
  `rotateY(${state.yaw}rad)` +
  `rotateZ(${state.roll}rad)`;
```

> 순서 주의: CSS transform은 **왼쪽부터** 적용된다. `rotateX → rotateY`면 pitch가 월드 기준, yaw가 로컬 기준이 된다. 여기서는 그게 맞다(지구본처럼 돈다).

## 3. 자동 회전 (idle)

```js
const IDLE = {
  yawSpeed:   (2 * Math.PI) / (60 * 60),  // 60초에 한 바퀴 @60fps
  pitchAmp:   0.10,                        // ±5.7°
  pitchPeriod: 14,                         // 초
};
```

- pitch는 sine으로 흔든다: `pitch = base + amp * sin(t / period)`
- 사용자가 드래그를 놓은 뒤 **3초 대기 → 1.2초 ease-out으로 idle 궤도에 합류**. 뚝 끊기면 싸구려로 보인다.

## 4. 드래그 오빗

```js
yawVel   += dx * 0.0045;
pitchVel += dy * 0.0035;
// 매 프레임
yaw   += yawVel;   yawVel   *= 0.92;   // 관성 감쇠
pitch += pitchVel; pitchVel *= 0.92;
pitch = clamp(pitch, -0.75, 0.45);     // 뒤집히면 라벨이 거울 글씨가 된다
```

- **pitch 클램프 필수.** 안 하면 축 라벨이 뒤집혀서 읽을 수 없다.
- yaw는 무한 회전 허용.
- `pointerdown/move/up` + `setPointerCapture` 하나로 마우스·터치·펜 동시 처리. 터치 이벤트 따로 안 쓴다.

## 5. 줌

- `wheel` → `dist = clamp(dist * (1 - e.deltaY * 0.0008), 0.7, 1.4)`
- 모바일 핀치 → 포인터 2개 거리비
- `e.preventDefault()`는 `.stage` 위에서만. 페이지 스크롤은 살려둔다.

## 6. 노드 배치와 깊이 연출

각 노드는 정규화 좌표 `(x, y, z) ∈ [-1, 1]`를 가진다. 실제 픽셀:

```js
const R = 320;  // 축 반경(px). 뷰포트 너비에 따라 240~420
el.style.transform = `translate3d(${x*R}px, ${-y*R}px, ${z*R}px)`;
//                                            ↑ CSS는 y가 아래로 +
```

**depth cue는 CSS 변수로 JS가 매 프레임 갱신한다.** 회전된 뒤의 실제 z(= 카메라 거리)를 계산해야 한다:

```js
// 월드 회전행렬을 노드 좌표에 적용해서 viewZ를 구한다 (정규화 -1..1)
const d = (viewZ + 1) / 2;              // 0 = 가장 뒤, 1 = 가장 앞
el.style.setProperty('--d', d.toFixed(3));
```

```css
.node {
  opacity:   calc(0.35 + 0.65 * var(--d));
  filter:    blur(calc((1 - var(--d)) * 3.5px));
  /* scale은 perspective가 알아서 해주므로 추가로 주지 않는다 — 이중으로 주면 과하다 */
}
```

### 빌보드 (구현하며 바뀐 부분)

처음엔 라벨·노드를 월드와 같이 돌릴 생각이었는데, yaw가 90°가 되면 평면이 모서리로 서서 **사라진다.**
그래서 둘 다 역회전을 걸어 되돌린다:

```js
`translate3d(…) ` + engine.counterRotate(tilt)   // rotateY(-yaw*t) rotateX(-pitch*t)
```

`tilt`는 **월드 회전을 되돌리는 비율**이다. 반대로 읽기 쉬우니 주의:

| tilt | 결과 |
|---|---|
| `1` | 완전 빌보드. 항상 정면 |
| `0.86` | 14%만 월드를 따라 기움 |
| `0` | 되돌리지 않음 → 월드를 100% 따라 돌아 모서리로 서고 찌그러진다 |

- 축 라벨: **`tilt = 1`** — 항상 똑바로 읽힌다.
- 노드: **`tilt = 1`** — 썸네일은 어느 각도에서도 정면을 본다. 이미지가 기울면 작품이 왜곡돼 보인다.

입체감은 카드를 기울여서가 아니라 **원근 스케일 + 뒤쪽 blur + 3D로 누운 축선**이 만든다.
(레퍼런스의 카드들도 전부 화면과 평행하다. 기운 건 공간이지 카드가 아니다.)

검증: yaw·pitch 6개 조합에서 썸네일 바운딩 박스 비율이 14/15 = `0.933`으로 전부 고정되는지 본다.
`0.47`처럼 줄어들면 카드가 돌고 있다는 뜻이다.

- `z-index`는 **건드리지 않는다.** `preserve-3d`가 깊이 정렬을 해준다. 억지로 z-index를 주면 3D 컨텍스트가 깨진다.
- 그림자: `box-shadow: 0 18px 40px rgba(0,0,0,.08)` 고정. 깊이별로 바꾸면 리페인트가 터진다.

## 7. 호버 / 포커스

- 호버한 노드: `--d`를 1로 강제, `scale(1.06)`, 라벨 텍스트 fade-in
- 나머지: `opacity *= 0.45`
- 전환은 `transition: opacity .3s, filter .3s, transform .3s` — **transform은 매 프레임 쓰니까 transition 걸면 안 된다.** 호버 scale은 **안쪽 래퍼**(`.node > .node-inner`)에 걸어서 분리한다.

```
.node        ← JS가 매 프레임 translate3d (transition 없음)
  .node-inner ← 호버 scale, transition 있음
```

이 분리가 이 구조 전체에서 제일 중요한 디테일이다.

## 8. 클릭 → 상세

1. 클릭한 노드의 현재 화면 좌표를 `getBoundingClientRect()`로 잡는다
2. 월드 회전을 멈추고, 해당 노드가 정면 중앙에 오도록 yaw/pitch를 0.6초 ease로 보간
3. 동시에 다른 노드 `opacity → 0.08`, 축 `opacity → 0.15`
4. 오른쪽에서 패널 슬라이드 인 (또는 모바일은 아래에서)
5. 닫으면 역재생 + idle 복귀

## 9. 접근성

- `prefers-reduced-motion: reduce` → 자동 회전 끔, 고정 아이소메트릭(yaw 0.6rad, pitch -0.3rad), blur 제거
- 노드는 전부 `<a href>`이므로 Tab으로 순회됨. 포커스 시 해당 노드를 정면으로 회전시킨다
- 우상단 **"List view"** 토글 → 3D를 숨기고 평범한 세로 리스트(기존 index.html 구조)를 보여준다. 이게 진짜 폴백이자 접근성 답안
- 축 라벨은 `<span>`이 아니라 실제 텍스트. 스크린리더가 읽는다

## 9-b. 드래그 감도 — 실제로 물린 부분

속도를 **누적**하면(`vel += dx*k`) 감쇠 0.92 때문에 `1/(1-0.92) = 12.5배`로 증폭된다.
포인터 이벤트는 프레임보다 자주 오므로 300px만 끌어도 몇 바퀴가 돌아버린다.

올바른 형태: 드래그 중엔 **1:1로 바로 돌리고, 속도는 기록만** 한다. 관성은 손을 뗀 뒤에만 적분한다.

```js
drag(dx,dy){ s.yawVel = dx*SENS_X; s.yaw += s.yawVel; … }   // = 아님, 주의
update(){ if (!dragging){ s.yaw += s.yawVel; s.yawVel *= DAMP; } }
```

`SENS_X = 0.007 rad/px` 기준 측정값: 300px 드래그 = **120°**, 관성 포함 **170°**.

## 10. 성능 규칙

- rAF 루프는 **하나만**. 모든 노드 업데이트를 그 안에서 처리
- 루프 안에서 `getBoundingClientRect` / `offsetWidth` 금지 (강제 리플로우)
- 노드 DOM은 최초 1회 생성, 이후 `style.transform`과 `--d`만 갱신
- `.node { will-change: transform; }` — 단, 노드 15개 이하일 때만. 남발하면 메모리로 되돌려 받는다
- 탭이 백그라운드면 rAF가 멈추므로 `visibilitychange`에서 시간 델타를 리셋 (안 하면 복귀 시 홱 돈다)
- 목표: 데스크탑 60fps, 모바일 중급기 50fps 이상

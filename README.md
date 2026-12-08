# New_web — leejinwon.com 3D 리뉴얼

- 작업 목록 기준: `~/Documents/GitHub/leejinwon.com` 의 `constants.ts` → `WORK_ITEMS` (10개)
- 배치 기준: Figma `gek8sIkH67dGIJZkK8ErxU` / claude 페이지 / `Draft` 아트보드
- 구 저장소 `~/Documents/GitHub/JinwonLee` 는 건드리지 않음

## 실행

```bash
cd ~/Desktop/New_web && python3 -m http.server 8787
```
→ http://localhost:8787  (`?debug=1` 을 붙이면 각 노드의 좌표가 표시된다)

`file://`로 열어도 돌아간다 — fetch도 ES 모듈도 쓰지 않았다.

## 조작

| | |
|---|---|
| 드래그 | 공간 회전 (손을 떼면 관성과 함께 바로 자동 회전으로 섞여 듦 — 작품을 닫을 때와 같은 1.2초 보간) |
| 휠 / 핀치 | 줌 |
| 노드 클릭·Tab | 오른쪽 1/3 사이드 패널이 열리고, 그 작품이 남은 공간 가운데로 온다 (= 선택 상태). 모바일은 풀스크린 |
| 왼쪽 위 분류 목록 | 호버 = 같은 분류 작품을 점선 트리(50%)로 미리보기, 클릭 = 실선으로 고정(다시 클릭·Esc 로 풀기). 해당 작품만 깊이 흐림이 걷힌다. 매핑은 data.js 의 `tags`, 그리기는 js/cats.js |
| 아래 가운데 List view | 작품 카드 격자(분류 필터: Product·Media Art / Physical·Digital). 카드를 누르면 같은 오른쪽 패널, 아래 가운데 Map view 로 돌아간다. 열린 패널은 보기를 바꿔도 유지 |

## 선택 상태

`detail.sel` 이 있는 동안. `detail.open()` 이 들어가고 `detail.close()` 가 나온다.
CSS 는 `.stage.has-selection` / `.node.is-selected` 로 구분한다.

**순서**
1. 클릭 → 직전 시점을 찍어 두고(`engine.snapshot`) 패널(화면 폭 1/3, 최소 340px)을 오른쪽에서 밀어 넣는다.
   동시에 그 작품을 가운데로 돌리되, 패널 폭의 절반만큼 왼쪽으로 비켜 세운다(`faceTo` 의 `offX`).
   **그래프 크기(줌)는 바꾸지 않는다.** 모바일(≤760px)은 패널이 풀스크린이라 비키지 않는다.
2. 다른 작품 클릭 → 패널은 그대로, 내용만 짧게 갈아 끼우고 그 작품으로 다시 돌린다. 복귀 시점은 처음 것 그대로.
3. 닫기(×, Esc, 빈 곳 클릭) → 패널이 빠지고, 찍어 둔 시점으로 곧장 돌아간 뒤(`engine.returnTo`, 0.6초)
   기다림 없이 자동 회전을 이어 간다.

| | 선택 없음 | 선택됨 |
|---|---|---|
| 자동 회전·둥실 | 3초 가만있으면 시작 | **꺼짐** — 시간이 지나도 안 움직인다 |
| 선택된 작품 | – | 패널 왼쪽 공간 가운데, 같은 크기 |
| 나머지 작품 | 보통 | 22% |
| 다른 작품 호버 | 그 작품 확대+캡션, 나머지 35%로 딤 | 그 작품만 55%로 올라옴. 다른 건 안 바뀜 |
| 드래그·줌 | 회전 | 그대로 됨. 선택과 패널은 유지 |

## 구조

```
index.html
css/  tokens.css  base.css  space.css
js/   data.js     ← 좌표의 유일한 진실. 숫자만 바꾸면 배치가 바뀐다
      engine.js   ← 회전 상태·수식. DOM을 모른다
      scene.js    ← DOM 생성 + 매 프레임 transform
      interaction.js
      main.js     ← rAF 루프
docs/ 00-PLAN.md  01-3D-SPEC.md  02-DATA-MODEL.md
```

## 진행 상황

- [x] Phase 1 3D 코어 — 축 3개, 노드 12개, 자동 회전
- [x] Phase 2 인터랙션 — 드래그·관성·줌·idle 복귀·클릭 정면 정렬
- [x] Phase 3 데이터 바인딩 — leejinwon.com 10개 + 유지 3개 = 13개, Figma Draft 썸네일
- [x] Phase 4 깊이 연출 — 뒤쪽만 blur, opacity, 호버 강조/디밍
- [x] Phase 5 상세 패널 — 오른쪽 1/3 사이드 패널에 작업 전체 내용(개요·섹션·이미지·영상·링크), 모바일은 풀스크린. 닫으면 원래 시점으로
  - 본문은 `js/projects.js` (leejinwon.com + Portfolio PDF + CV 기준). 이미지는 `assets/p/<id>/`
  - 그래프·도식은 그림이 아니라 `{t:'viz', kind}` 블록 — `js/viz.js` 가 SVG/Canvas 로 그리고 인터랙션을 단다
  - 패널 폭: 왼쪽 가장자리 근처에서 커서가 동그라미로 바뀌고, 끌면 320px~화면 70% 사이로 바뀐다(`--panel-w`, localStorage `nw.panelWidth.v2`). 두 번 누르면 기본 화면 절반. 모바일엔 없음
  - 본문 폭이 760px 이상이면 2단(`.is-wide`): 머리는 대표 이미지 | 제목·개요, 섹션은 제목 아래 글 | 이미지·도식(글만이면 두 단, 그림만 여럿이면 격자). 블록은 `h` 마다 섹션(`detail.js layout`). 사진·영상은 최대 높이 `--img-max`(min(64vh, 560px)) 안에서 비율대로. 이미지·영상 크기는 `js/media-sizes.js`(자동 생성)
  - 저절로 도는 애니메이션은 없다. 단계 흐름·순환·Before/After·InterPlay 로고 박스는 패널 스크롤(`onScroll`)에 따라 넘어간다
  - 대문자 변환(text-transform:uppercase)은 쓰지 않는다. 인터뷰 인용은 익명(역할·나이만)
  - 패널이 열리면 그래프와 함께 타이틀(Jinwon Lee)도 남은 공간 가운데로 비켜 선다
  - 노드의 제목·분류 캡션은 늘 보인다
- [x] Phase 4.5 반응형 구도 — 세로 비율·반경·썸네일 크기를 뷰포트에 맞춰 품
- [x] Phase 6 모바일 — 깊이축·라벨을 눌러 R 을 벌고, 세로 비율로 화면을 채움
- [ ] Phase 7 기존 저장소로 이전

## 알아둘 것

- **클릭 → 정중앙.** 회전(`faceTo`)만으로는 안 된다 — pitch 가 [-0.72, 0.42] 로 묶여 있어
  Bloomy 처럼 y 가 큰 작품은 아래에 남는다. 목표 각도에서 남는 어긋남만큼 월드를
  평행이동(`state.panX/panY`)해서 정확히 가운데로 맞춘다. 드래그하거나, 패널을 닫거나,
  자동 회전이 다시 시작되면 평행이동은 제자리로 돌아간다.
- **`.node { transform-origin:0 0 }` 를 지우지 말 것.** 기본값(50% 50%)이면 빌보드 역회전의
  축이 카드 오른쪽 아래에 걸려, 월드가 돌 때 카드가 자기 좌표 둘레를 맴돌고 클릭해도
  정중앙에서 수십 px 어긋났다.
- 소개문(`blurb`)은 leejinwon.com 각 프로젝트 페이지의 Mission 문단을 줄인 것이고,
  `url` 은 `https://leejinwon.com/project/<id>` 다. Wheeling·View·Aerobox 는 사이트에 페이지가
  없어 패널에 제목·분류만 뜨고 버튼은 숨는다.

- `assets/cutout/` 은 Figma 에 올라가 있는 **배경 제거본 원본 PNG** 를 그대로 받은 것이다. 알파 그대로.
  **노드 export 를 쓰면 안 된다** — Figma MCP 의 `download_assets.export` 는 알파를 흰색으로 합성해서 내려준다.
  `rawImages` 쪽을 받아야 한다. 노드마다 {512, 1024} × {흰배경, 알파} 4장이 오므로 1024 알파본을 고른다.
### 누끼 — 전부 완료

13장 모두 투명 처리됨.

| 출처 | 장수 | Figma 노드 |
|---|---|---|
| Draft 아트보드 이미지 | 9 | `4:214`~`4:222` 의 `rawImages` |
| InterPlay | 1 | `5:2` (타원 마스크라 알파본이 따로 필요했음) |
| Aerobox · Wheeling · View | 3 | `5:3` · `5:4` · `5:5` |

받은 뒤 알파 바운딩 박스로 빈 여백만 잘라냈다. `card` 플래그를 쓰는 노드는 이제 없다.
- Aerobox · Wheeling · View 는 Figma 에 없어서 카드(라운드+그림자)로 처리했다. 톤이 다르다.
- 좌표의 x와 z 분배는 2D 그림에서 유일하게 역산되지 않아 판단이 들어갔다 (`docs/02-DATA-MODEL.md` §0).

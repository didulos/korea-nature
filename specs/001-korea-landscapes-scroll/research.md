# Research: 한국의 결 단일 페이지 사이트

**Date**: 2026-12-06 | **Plan**: [plan.md](./plan.md)

Technical Context에 `NEEDS CLARIFICATION`은 남지 않았다. 아래는 계획에 영향을 준 기술 결정과 근거다.
각 항목은 **Decision / Rationale / Alternatives considered** 형식이다.

## 1. GSAP 제공 방식 — 로컬 vendor 파일

- **Decision**: `gsap@3.15.1`의 `dist/gsap.min.js`(73,357 bytes)와 `dist/ScrollTrigger.min.js`(44,683 bytes)를
  `assets/vendor/`에 **수정 없이** 복사하고 `<script defer>`로 읽는다. 파일 머리말의 라이선스 주석을 유지한다.
- **Rationale**:
  - 2026-12-06 기준 npm 최신 버전이 3.15.1이며 `npm pack`으로 두 파일이 패키지에 들어 있음을 확인했다.
  - 두 파일 모두 `Subject to the terms at https://gsap.com/standard-license` 헤더를 가진다. 라이선스는 무료("no charge")
    이용을 허용하는 GSAP Standard License다. 웹사이트에서의 사용은 허용 범위이며, 파일을 수정·재배포 번들링하지 않는다.
  - CDN이 아니라 로컬 파일이므로 헌법 원칙 I·III(외부 의존 최소, 상대 경로)와 맞고 오프라인·CDN 장애에서도 동작한다.
- **Alternatives considered**:
  - jsDelivr/cdnjs CDN: 외부 의존이 늘고 장애 시 연출이 사라진다 → 제외.
  - npm + 번들러: "빌드 과정 없음" 요구 위반 → 제외.
  - GSAP 없이 CSS scroll-driven animation: 사용자가 GSAP/ScrollTrigger를 지정했고 하나의 master timeline과 `scrub` 값
    제어가 필요하다 → 제외(단, 헌법 VII가 권장하는 CSS 기반 대안임을 기록).
- **Follow-up**: 구현 시 `CREDITS.md`의 "소프트웨어" 절에 GSAP 이름·버전·라이선스 URL을 기록한다.

## 2. stage 구조 — 하나의 pin, 하나의 master timeline

- **Decision**: `ScrollTrigger.create`(또는 timeline의 `scrollTrigger` 옵션)로 `.stage` 하나만 pin하고, 모든 장면 전환·텍스트
  등장·시차를 **같은 timeline**에 배치한다. 옵션: `pin: true`, `scrub: 1.2`, `anticipatePin: 1`,
  `invalidateOnRefresh: true`, `end: () => "+=" + total * innerHeight`. timeline 기본값 `ease: "none"`.
- **Rationale**:
  - 장소별 pin은 스크롤이 반복해서 멈췄다 풀리는 느낌을 만든다(스펙 FR-016 금지). 하나의 pin 안에서 timeline 위치만
    scrub으로 움직이면 장면 사이가 끊기지 않는다.
  - `scrub: 1.2`는 스크롤 입력과 장면 사이를 약 1.2초의 관성으로 이어 줘 휠이 빠르게 움직여도 값이 한 번에 튀지 않는다.
    easing `none`은 입력 속도와 장면 속도가 비례하게 한다.
  - timeline 길이를 "뷰포트 높이 단위"로 정의하면 읽기 구간(≥2vh)을 직접 설계·검증할 수 있다.
- **Alternatives considered**:
  - 장소마다 `ScrollTrigger` + pin: 금지 사항과 충돌 → 제외.
  - `scrub: true`: 입력에 즉시 붙어 전환이 거칠게 느껴질 수 있음 → 제외.
  - `ScrollTrigger.snap`, `normalizeScroll`, 휠 이벤트 핸들러: 스냅·하이재킹 금지 → 사용하지 않는다.

## 3. 데스크톱/폴백 분기 — CSS 미디어 쿼리 + `gsap.matchMedia()`

- **Decision**: stage 모드 조건을 한 문자열로 정한다.
  `(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)`.
  CSS는 `.js` 클래스 아래 이 조건에서만 stage 레이아웃을 적용하고, `script.js`는 같은 조건으로 `gsap.matchMedia().add()`
  안에서 timeline을 만든다. 조건이 깨지면 matchMedia가 timeline·ScrollTrigger를 `revert`하고 앵커를 제거한다.
- **Rationale**:
  - 너비 1024px 미만은 DESIGN.md의 Tablet(810px)보다 넉넉하게 잡아, 좁은 노트북 창에서 본문 패널이 잘리지 않게 한다.
  - 높이 600px 미만이면 내비(56px)를 뺀 가용 높이가 약 544px 이하로 줄어 본문 패널(약 360px)과 장소명이 안정적으로 들어가지 않아 일반 문서로 바꾼다. 기준을 720px로 잡으면 1366×768 노트북(창 높이 약 650px)이 연출을 받지 못해 헌법 VII·FR-013(데스크톱 연출 제공)에 어긋나므로 600px로 정했다(분석 F2). 구현 후 1366×650·1280×600에서 겹침·잘림이 확인되면 640px로 올리는 안과 비교한다.
    브라우저 확대(텍스트 200%)도 CSS 뷰포트가 줄어 자연히 폴백된다.
  - CSS와 JS가 같은 조건을 쓰므로 스타일만 stage이고 timeline이 없는(또는 반대) 상태가 생기지 않는다.
  - 사용자가 실행 중에 모션 감소 설정을 바꿔도 매체 조건이 바뀌어 자동 전환된다.
- **Alternatives considered**: JS의 `window.innerWidth` 분기(CSS와 어긋날 수 있음), 고정 UA 감지(불안정) → 제외.

## 4. 장면 전환 설계 — tunnel + 20~30% 겹침

- **Decision**: 전환 길이 T = 1.2(화면 높이 단위). 나가는 장면의 opacity 1→0과 들어오는 장면의 opacity 0→1을 **같은 구간 x = 0.45~0.75**에 맞바꿔 배치한다.
  두 사진이 함께 보이는 구간은 0.30 단위, 즉 **T의 25%**(공칭), opacity > 0.05 기준으로는 22.5%다(둘 다 20~30% 이내).
  구간 안에서 두 opacity의 합이 항상 1이라 중간에 어두워지지 않는다(길게 겹치면 합이 1 아래로 떨어져 검은 캔버스가 비친다).
  scale: 나가는 장면 1.06→1.28(카메라가 지나치는 느낌), 들어오는 장면 0.85→1.0(앞으로 들어오는 느낌).
  정본 숫자는 `contracts/motion-contract.md`.
- **Rationale**: 스펙 요구 "20~30% 겹침"을 수식으로 고정하면 구현·검증이 모호하지 않다. 시작 scale 0.85는 가장자리의 canvas
  색이 잠깐 보이는 "창이 다가오는" 효과를 주며, 실제 사진으로 보고 0.8~0.9 범위에서 조정할 수 있게 열어 둔다.
- **Risks / 튜닝 포인트**:
  - 구간별 속도(enter/hold/exit)가 달라 속도가 꺾이는 지점이 생긴다. scrub 1.2 관성이 대부분 흡수하며, 사진으로 확인 후
    hold 구간 scale 증가량(1.0→1.06)을 조절한다.
  - 내비게이션·CTA로 멀리 점프하면 scrub이 중간 장면을 빠르게 재생한다(1.2초 안팎). 사용자가 직접 요청한 이동이므로 허용하되,
    시각적으로 거슬리면 점프 직후 `animation.progress()`를 맞추는 보정을 후속 개선으로 둔다.

## 5. 성능 — transform/opacity 중심

- **Decision**: 움직이는 속성은 `transform`(scale, translate, yPercent)과 `opacity`뿐이다. `filter`·`backdrop-filter`는 애니메이션하지
  않는다. 읽기 패널의 반투명은 **정적** 배경색 알파로 구현하고 blur는 쓰지 않는다. `will-change: transform, opacity`는
  stage 모드의 장면 이미지 레이어와 패널에만 적용한다.
- **Rationale**: 레이아웃·페인트 재계산을 피해 compositor에서 처리되게 한다. 5장 × 2400px 이미지는 GPU 메모리를 쓰므로
  stage 모드에서만 레이어를 승격하고, 문제가 있으면 인접 장면만 승격하도록 후속 조정한다(측정 항목은 quickstart).
- **Alternatives considered**: `clip-path` 애니메이션 기반 이미지 reveal(레이아웃은 아니지만 페인트 비용↑) → 이미지에는 쓰지 않고
  텍스트 줄 마스크(`overflow: hidden` + `yPercent`)로 mask reveal 요구를 충족한다.

## 6. 접근성 — 겹친 장면에서도 읽히는 DOM

- **Decision**:
  - 장면 텍스트는 `opacity`만 조절하고 `visibility: hidden`/`display: none`/`aria-hidden`은 쓰지 않는다. 장면 안에 포커스 가능한
    요소가 없으므로 투명한 텍스트가 탭 순서를 오염시키지 않는다. DOM 순서 = 화면 순서 = 읽기 순서.
  - 제목 계층: `h1`(한국의 결) → 장소마다 `h2` → CTA `h2`. 한 줄 제목은 `p`.
  - skip link, 포커스 링(2px 파랑 `#0099ff` outline, offset 3px — DESIGN의 "포커스는 accent-blue" 규칙), 내비게이션 현재 표시는
    `aria-current="location"` + 표면 lift + 점 모양으로 색에만 의존하지 않는다.
  - 모션 감소·좁은 화면에서는 일반 문서.
- **Rationale**: 보조기기 사용자와 JS 미실행 환경에서 모든 본문이 항상 접근 가능해야 한다(헌법 IV, FR-019, FR-021~023).
- **Alternatives considered**: 비활성 장면 `aria-hidden`(본문 접근 불가) → 제외.

## 7. DESIGN.md 적용 범위와 의도적 차이

DESIGN.md(Framer 분석 문서)는 검은 canvas + 흰 타이포 + pill CTA + 단일 파란 accent의 어두운 편집형 시스템이다.
이 사이트가 가져오는 것과 다르게 하는 것:

| 항목 | 적용 | 비고 |
|---|---|---|
| 색: canvas `#090909`, surface-1 `#141414`, surface-2 `#1c1c1c`, ink `#ffffff`, ink-muted `#999999`, hairline `#262626` | 그대로 | CSS 커스텀 프로퍼티로 이름 유지 |
| accent-blue `#0099ff` | 포커스 링·선택 표시 신호에만 | 배경·버튼 채움으로 쓰지 않음 |
| gradient 4색(magenta·violet·orange·coral) | **사용하지 않음** | 자연 사진이 색을 담당. "gradient는 카드이지 섹션 배경이 아니다" 규칙을 지키기 위해 사진 위 국소 scrim은 gradient 배경이 아니라 가독성 장치로 최소화 |
| pill CTA(흰 배경, 검정 글자, radius 100px, 패딩 10/15, 높이 ≥44px) | 그대로 | "처음 풍경부터 다시 보기" 버튼 |
| 표면 lift(canvas → surface-1 → surface-2) | 읽기 패널·키워드 칩·내비 선택 표시 | 패널은 `surface-1`에 알파 약 0.82 |
| 반경: card 20px(xl), 키워드·내비 pill 100px | 그대로 | |
| 간격: 5px 기반(5/10/15/20/30/40), section 96px | 그대로 | |
| 폰트 | **차이** | GT Walsheim은 상용이라 파일을 복사하지 않는다. DESIGN 권장 대체(Inter/Geist/Mona Sans)는 한글 글리프가 없어 단독으로 쓸 수 없다. **시스템 폰트 스택**(`"Inter Variable", Inter, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", system-ui, sans-serif`)만 쓰고 폰트 파일은 포함하지 않는다. 사용자 기기에 설치된 폰트가 사용된다. |
| 자간 | 표시 크기에서 음수(−0.04em 안팎), 본문은 −0.01em | DESIGN의 "자간은 크기에 비례"를 따르되 한글 가독성을 위해 표시 자간을 −5%보다 완만하게 |
| 본문 행간 | **차이** | DESIGN 1.3 → 본문 1.75(사용자 요구 1.65~1.85) |
| 본문 크기 | **차이** | DESIGN body 15px → `clamp(1.0625rem, 0.95rem + 0.25vw, 1.25rem)`(17~20px) |
| "라이트 모드 금지" | 지킴 | 전체가 어두운 canvas 위에서 사진이 색을 제공 |

폰트 파일 확장 후보(참고, 이번 범위 아님): Pretendard(SIL OFL)는 합법 재배포가 가능하지만 한글 서브셋만으로도 수백 KB~수 MB이며
"파일은 단순하게" 원칙과 맞지 않아 보류한다.

## 8. 이미지 파이프라인

- **Decision**:
  - 출처 우선순위: Wikimedia Commons(파일 상세 페이지에 작가·라이선스·원본 URL이 명시됨) → Unsplash/Pexels. 후보마다 상세 페이지를
    열어 작가, 라이선스(CC0/CC BY/CC BY-SA/PDM 및 Unsplash·Pexels 라이선스), 원본 해상도를 확인한다. NC·ND, 출처 불명, 블로그, 이미지 검색
    썸네일은 제외한다.
  - 변환: 장변 2400px(데스크톱 stage용)와 1280px(좁은 화면용) 두 종류의 WebP를 만든다(품질 약 78~82, 각 ≤ 400KB / ≤ 180KB 목표).
    원본 파일은 저장소에 넣지 않고 저장소 밖(D: 드라이브 작업 폴더)에 보관한다.
  - 도구: 사용자 환경 제약(Python 3.14는 휠이 있는 패키지만, venv는 스크래치패드에 생성)에 따라 Pillow 휠 또는 npm `sharp`를
    **저장소 밖 작업 폴더**에 설치해 변환한다. 확인 결과 현재 Python에는 Pillow가 없으므로 설치 가능 여부를 첫 작업에서 확인한다.
  - 검증: 다운로드 응답 코드·`Content-Type`, 매직 바이트(RIFF/WEBP), 디코딩 가능 여부, 가로·세로 값을 스크립트로 확인하고, 브라우저에서
    모든 `<img>`의 `naturalWidth > 0`을 확인한다.
  - `<img>`는 `width`·`height`(변환 결과의 실제 값) + CSS `aspect-ratio`, `srcset`(1280w/2400w) + `sizes="100vw"`, Hero 사진만
    `fetchpriority="high"`(즉시 로드), 나머지 네 장은 `loading="lazy" decoding="async"`.
- **Rationale**: 출처·라이선스가 페이지 단위로 확인 가능한 곳만 써야 헌법 VI를 지킬 수 있다. 두 해상도는 모바일 데이터 사용을 줄인다.
- **Alternatives considered**: 단일 해상도(모바일 낭비), AVIF(브라우저 호환·변환 도구 부담) → WebP 단일 형식으로 단순화.
- **Open item**: 어떤 사진을 쓸지는 구현 단계의 검색 결과에 달려 있다. 이번 계획 단계에서는 사진을 내려받지 않았다.

## 9. GitHub Pages 배포 호환

- **Decision**: 루트에 `index.html`과 빈 `.nojekyll`을 두고, 브랜치 `main`의 `/(root)`를 Pages 소스로 쓴다. 모든 참조는 `./...` 또는
  `#id`. `<base>` 태그, 루트 절대 경로, 절대 URL 이미지를 쓰지 않는다. `og:image`는 절대 URL이 필요하므로 생략한다.
- **Rationale**: Project Pages는 `/<repo>/` 하위 경로에서 서비스된다. `.nojekyll`은 사용자가 지정했으며 `_`로 시작하는 폴더 문제를 막는다.
- **Known caveat**: `CREDITS.md`는 `.nojekyll` 때문에 HTML로 렌더링되지 않고 원문 텍스트로 서비스된다(브라우저에 따라 다운로드될
  수 있다). 그래서 방문자가 반드시 볼 수 있어야 하는 출처 정보(촬영자·라이선스·원문 링크)는 **footer에 직접 표기**하고(스펙 clarification),
  `CREDITS.md`는 저장소용 전체 기록으로 둔다.
- **Verification**: 하위 경로 서빙 테스트(`http://localhost:<port>/korea-nature/`)를 quickstart에 포함한다.

## 10. 내비게이션 이동 방식 — 라벨 앵커

- **Decision**: stage 모드에서만 `script.js`가 `.journey` 안에 빈 `<a>`(스크롤 위치 표지)를 만들고, 장면 섹션의 `id`를 그 앵커로
  옮긴다(`data-scene-id`로 보관). 앵커의 `top`은 timeline 라벨 시각 × 뷰포트 높이(px)이며 refresh마다 갱신한다. 조건이 깨지면 `id`를
  섹션으로 되돌리고 앵커를 제거한다. 내비 링크·CTA·초기 `location.hash`는 모두 브라우저 기본 해시 이동으로 처리한다.
- **Rationale**: `scrollTo`를 직접 호출하지 않아 "강제 스크롤 이동" 금지와 충돌하지 않고, 키보드(Enter)·우클릭·딥링크가 그대로 동작한다.
  `scroll-behavior: smooth`는 사용하지 않는다(긴 구간을 통째로 훑는 연출 방지).
- **Alternatives considered**: 클릭 핸들러에서 `window.scrollTo` / `gsap.to(window, {scrollTo})`(ScrollToPlugin 추가 필요, 강제 이동) → 제외.

## 11. 검증 도구 선택

- **Decision**: 저장소 밖 임시 폴더에 Playwright(Chromium)와 axe-core를 설치해 스크립트로 검증한다(저장소에는 스크립트·`package.json` 미포함).
  수동 확인 항목(실제 스크롤 감각, 사진 구도, 폰트 폴백 외관)은 `quickstart.md` 체크리스트로 둔다.
- **Rationale**: "파일을 단순하게" 요구와 "빌드 과정 없음"을 지키면서도 이미지 로딩, 경로, 접근성, 타임라인 연속성을 자동으로 확인한다.
- **Alternatives considered**: 저장소 안에 `tests/`와 `package.json` 추가 → 파일 구조 단순화 요구와 충돌해 제외.

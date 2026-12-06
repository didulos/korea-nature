# Implementation Plan: 한국의 결 (Landscapes of Korea) 단일 페이지 사이트

**Branch**: `001-korea-landscapes-scroll` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-korea-landscapes-scroll/spec.md`

## Summary

한국의 자연 4곳(설악산·제주·순천만·보성 녹차밭)을 큰 사진과 충분한 한국어 본문, 연속된 스크롤 경험으로
보여주는 **빌드 없는 정적 단일 페이지**를 만든다. 핵심 접근은 다음과 같다.

- **구조**: `index.html` 하나에 Hero, 장소 4곳, CTA·footer를 의미 있는 마크업으로 모두 넣는다. JavaScript가
  없거나 좁은 화면·모션 감소 환경에서는 이 마크업이 그대로 **일반 세로 문서**가 된다(점진적 향상).
- **데스크톱 스크롤 연출**: 넓은 화면에서만 Hero와 장소 4곳을 감싸는 **하나의 pinned 전체 화면 stage**와
  **하나의 master GSAP timeline**(ScrollTrigger `pin` 1개, `scrub: 1.2`, easing `none`)을 켠다. 장면은
  tunnel식 scale + 20~30% 겹치는 cross-fade로 이어지고, 텍스트는 mask reveal + fade/translate로 시차를 두고
  등장한다. 장소별 pin은 만들지 않는다.
- **읽기 보장**: 장소마다 본문이 완전히 나타난 뒤 **화면 높이 2.2배** 동안 전환 없이 유지된다(FR-011).
- **스택**: HTML + CSS + Vanilla JS + GSAP 3.15.1 + ScrollTrigger(두 파일을 `assets/vendor/`에 로컬 보관,
  CDN 의존 없음). 프레임워크·번들러·서버 없음. GitHub Pages(`.nojekyll`)에서 그대로 서비스.
- **사진**: 구현 초기에 Wikimedia Commons 등에서 실제 사진을 찾아 `assets/images/`에 WebP로 내려받고,
  `CREDITS.md`와 footer에 출처를 기록한다. placeholder 경로는 계획에 존재하지 않는다.

## Technical Context

**Language/Version**: HTML5, CSS3(커스텀 프로퍼티·`clamp()`·미디어 쿼리), ES2020 JavaScript(모듈 번들 없음, 일반 `defer` 스크립트)

**Primary Dependencies**: GSAP 3.15.1(`gsap.min.js`)와 ScrollTrigger 3.15.1(`ScrollTrigger.min.js`) — npm 패키지 `gsap@3.15.1`의
`dist/` 파일을 `assets/vendor/`에 그대로 복사(수정·재번들 없음). 라이선스: GSAP Standard "no charge" License
(<https://gsap.com/standard-license>). 그 외 의존성 없음.

**Storage**: N/A(정적 파일만. 데이터베이스·쿠키·localStorage 사용 없음)

**Testing**: 빌드 도구 없음. 검증은 `quickstart.md`의 시나리오(로컬 정적 서버 + 하위 경로 서빙 + 헤드리스 브라우저 스크립트 +
접근성 자동 점검 + 수동 확인)로 수행한다. 검증용 도구(Playwright, axe-core, Pillow/sharp)는 **저장소 밖 임시 작업 폴더**에서만
설치하며 저장소에 `package.json`·`node_modules`를 만들지 않는다.

**Target Platform**: 최신 2개 메이저 버전의 Chrome·Edge·Firefox·Safari(데스크톱) 및 iOS Safari·Android Chrome(모바일).
배포 대상은 GitHub Pages Project Pages(`https://<user>.github.io/<repo>/`).

**Project Type**: 정적 단일 페이지 웹사이트(프런트엔드 전용)

**Performance Goals**: 데스크톱 스크롤 중 눈에 띄는 끊김 없음(목표 60fps, transform·opacity 위주 애니메이션);
첫 화면(Hero) 제목·리드문 3초 안에 표시(SC-010); 레이아웃 이동(CLS) 0.05 이하.

**Constraints**:
- 빌드 과정 없음, 서버·DB·API·로그인 없음, 경로는 모두 상대 경로(`./assets/...`)
- 장소별 ScrollTrigger pin 금지(전체에 pin 1개), `scroll-snap`·휠 가로채기·강제 `scrollTo` 금지
- 데스크톱 본문 17~20px, `line-height` 1.65~1.85, 본문 폭 36~48rem
- 이미지는 로컬 파일만, 모든 `<img>`에 `width`/`height`와 구체적인 한국어 `alt`
- `prefers-reduced-motion: reduce`·좁은 화면·JS 실패 시 일반 세로 문서
- 이미지 총 용량 예산: 데스크톱용 5장 합계 약 2MB 이하(2400w 각 ≤ 400KB), 첫 로드 필수 자원 ≤ 1MB

**Scale/Scope**: 페이지 1개, 장면 5개(Hero + 장소 4), 사진 5장(각 2개 해상도), 나머지 파일 7개 이내.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 원칙 | 판정 | 근거 |
|---|---|---|
| I. 단일 페이지 정적 사이트 | 통과 | 서버·DB·로그인 없음. 새 의존성은 GSAP 2파일뿐이며 사용자가 지정했다. 정당화는 Complexity Tracking 참고. |
| II. DESIGN.md 최우선, 원본 수정 금지 | 통과(차이 기록) | 색·표면·pill·반경·간격·타이포 토큰을 CSS 커스텀 프로퍼티로 옮긴다. DESIGN.md는 읽기만 한다. 본문 `line-height`(DESIGN 1.3 → 1.65~1.85), 한글 폰트 대체는 가독성 우선 원칙에 따른 의도적 차이로 `research.md` §7에 기록. |
| III. 상대 경로, Project Pages 호환 | 통과 | `./assets/...`, `#id` 앵커만 사용. 하위 경로 서빙 검증을 quickstart에 포함. |
| IV. 시맨틱 HTML, 키보드, 모션 감소 | 통과 | 단일 `h1`, 순차 제목, skip link, 포커스 링, reduced-motion 시 일반 문서. 장면 텍스트는 `visibility`가 아닌 `opacity`만 써서 보조기기에서도 읽힌다. |
| V. 콘텐츠 우선 | 통과 | 사용자가 준 원문 전체를 `content.md`에 그대로 보관하고 HTML에 옮겨 넣으며, 본문을 독립 패널(17~20px)로 둔다. |
| VI. 실제 사진, 출처 투명성 | 통과(구현 시 검증) | 구현 초반 단계에서 사진 확보·CREDITS.md·footer 표기. 실패 시 완료 처리하지 않음. |
| VII. 연속 스크롤, 모바일 단순화 | 통과 | pin 1개 + 연속 scrub. 하이재킹·스냅·강제 이동 없음. 모바일은 일반 흐름. |

게이트 위반 없음. Phase 1 설계 후 재평가 결과: **여전히 통과**(아래 "설계 후 재평가" 참고).

## Project Structure

### Documentation (this feature)

```text
specs/001-korea-landscapes-scroll/
├── plan.md                         # 이 파일 (/speckit-plan)
├── content.md                      # 사이트 카피 원문 정본(verbatim, 한 글자도 바꾸지 않음)
├── research.md                     # Phase 0: 기술 결정과 근거
├── data-model.md                   # Phase 1: 콘텐츠 엔터티와 장면 일정표
├── quickstart.md                   # Phase 1: 실행·검증 가이드
├── contracts/
│   ├── dom-contract.md             # 마크업 구조·id·data 속성·접근성 계약
│   ├── motion-contract.md          # timeline 단위·라벨·겹침·매체 조건 계약
│   └── credits-format.md           # CREDITS.md·footer 출처 표기 형식 계약
├── checklists/
│   └── requirements.md
└── tasks.md                        # Phase 2 (/speckit-tasks 에서 생성, 이 단계에서는 만들지 않음)
```

### Source Code (repository root)

```text
index.html                 # 모든 콘텐츠(Hero·장소 4·CTA·footer)가 들어간 단일 페이지
styles.css                 # DESIGN.md 토큰, 일반 문서 레이아웃, 데스크톱 stage 레이아웃
script.js                  # 매체 조건 판별, master timeline, 내비게이션 표시, 이미지·폰트 로딩 후 refresh
DESIGN.md                  # (기존) 읽기 전용 시각 기준 — 수정 금지
CREDITS.md                 # 사진별 출처 기록 + GSAP 라이선스 고지
.nojekyll                  # GitHub Pages가 Jekyll 처리를 하지 않도록 하는 빈 파일
assets/
├── images/                # hero-korea, seoraksan, jeju, suncheon-bay, boseong-tea-fields (각 -1280, -2400 .webp)
└── vendor/                # gsap.min.js, ScrollTrigger.min.js (원본 그대로, 라이선스 헤더 유지)
```

**Structure Decision**: 사용자가 지정한 평평한 구조(`index.html`·`styles.css`·`script.js`·`DESIGN.md`·`CREDITS.md`·
`.nojekyll`·`assets/images/`)를 그대로 따른다. 추가는 `assets/vendor/` 하나뿐이며, CDN 장애·오프라인에서도
동작하고 버전을 고정하기 위한 것이다(Complexity Tracking). `src/`, `tests/`, `package.json`은 만들지 않는다.

## Design Overview

세부 계약은 `contracts/`, 근거는 `research.md`에 있고 여기서는 구현의 뼈대만 요약한다.

1. **이중 레이아웃(CSS가 주도, JS가 확인)**
   - 기본(JS 없음·좁은 화면·모션 감소·낮은 화면): 장면 5개가 위에서 아래로 쌓이는 일반 문서. 장면마다 사진 → 본문 순서.
   - 데스크톱 stage 모드 조건: `(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)`.
     `<head>`의 한 줄 인라인 스크립트가 `<html>`에 `js` 클래스를 붙이고, CSS는 `.js` 아래의 위 미디어 쿼리에서만 장면을
     `position: absolute`로 겹쳐 100vh stage에 쌓는다. `script.js`는 같은 조건 문자열로 `gsap.matchMedia()`를 만들어
     timeline을 생성한다. GSAP가 로드되지 않으면 `js` 클래스를 제거해 일반 문서로 되돌린다.
2. **하나의 pin, 하나의 master timeline**
   - pin 대상은 `.stage` 하나. `end`는 timeline 길이 × 뷰포트 높이. `scrub: 1.2`, 기본 `ease: "none"`,
     `invalidateOnRefresh: true`, `anticipatePin: 1`.
   - timeline 길이 14.8 "화면 높이 단위"(= Hero 유지 1.2 + 전환 4회 × 1.2 + 장소 유지 4회 × 2.2). 마지막 장소(보성)는
     유지 구간이 끝나면 pin이 풀리고 CTA가 일반 스크롤로 올라온다. 장면 일정표와 겹침 비율은
     `contracts/motion-contract.md`가 정본이다.
3. **전환 연출**: 나가는 장면은 scale 상승·opacity 하강(카메라를 지나치는 느낌), 들어오는 장면은 scale
   0.85→1·opacity 상승(앞으로 들어오는 느낌). 두 사진은 전환 길이의 25% 구간(x 0.45~0.75)에서 맞바꿔 페이드한다(opacity 합 항상 1). 사진 배경은 ±3% 시차, 전경(장소명·패널)은
   더 크게 이동한다. 장소명·한 줄 제목은 `overflow: hidden` 줄 마스크 안에서 `yPercent`로 reveal, 패널은 fade + translate.
4. **본문 읽기 패널**: 반투명 어두운 표면(DESIGN `surface-1`) 위에 17~20px / 행간 1.75, 폭 36~44rem. 장소마다 좌우·세로 위치·
   이름 배치·폭을 다르게 한다(`data-layout`). 사진 전체를 어둡게 하지 않고 장소명 주변에만 정적 국소 gradient를 둔다.
5. **내비게이션**: 상단 56px 바(DESIGN `top-nav`)에 네 장소 링크. stage 모드에서는 `script.js`가 timeline 라벨 위치에 맞춰
   빈 앵커 요소를 만들고 `id`를 옮겨 **브라우저 기본 해시 이동**만으로 이동한다(`scrollTo` 호출 없음). 현재 장소는
   `aria-current="location"`과 표면 lift·점으로 표시한다.
6. **안정성**: 이미지·폰트 로딩 완료 후 `ScrollTrigger.refresh()`, 리사이즈·매체 조건 변화는 `matchMedia`가 되돌린 뒤
   재생성(`revert`)한다. `will-change`는 장면의 이미지 레이어에만 적용한다.
7. **사진 파이프라인(구현 초반)**: 후보 검색 → 원문 상세 페이지에서 작가·라이선스 확인 → `assets/images/`에 다운로드 →
   WebP 2종 해상도 변환 → 실제 파일 형식·손상·용량 확인 → `alt` 작성 → `CREDITS.md`·footer 기록.

### 설계 후 재평가 (Constitution Check)

- 새로 추가된 설계 요소(빈 앵커 생성, vendor 폴더, 별도 매체 조건)는 모두 원칙 I(단순성)·VII(하이재킹 금지)에 어긋나지 않는다.
- 내비게이션 이동이 `scrollTo`를 쓰지 않으므로 "강제 스크롤 이동 금지"와 충돌하지 않는다.
- 판정: **통과**. 위반 없음.

## Complexity Tracking

> 헌법 위반은 없다. 아래는 "단순한 기본안"에서 의도적으로 벗어난 항목의 정당화다.

| 항목 | 필요한 이유 | 더 단순한 대안을 택하지 않은 이유 |
|---|---|---|
| `assets/vendor/`에 GSAP 2파일 보관 | 사용자가 GSAP/ScrollTrigger 사용을 지정했고, 정적 호스팅에서 CDN 장애·오프라인에도 동작하며 버전을 고정해야 한다. | CDN 링크는 외부 의존이 늘고, 장애 시 연출이 사라지며 원칙 I(서버 의존 최소화)에 어긋난다. 파일은 수정 없이 원본 그대로 둔다. |
| JS가 만드는 라벨 앵커(스크롤 위치용 빈 요소) | pin된 stage 안에서는 장면이 겹쳐 있어 네이티브 해시 이동이 장면 위치를 알 수 없다. 앵커를 라벨 위치에 두면 `scrollTo` 없이 이동·딥링크가 된다. | 클릭 핸들러에서 `scrollTo`를 호출하면 "강제 스크롤 이동" 금지 취지와 가까워지고 키보드·딥링크 동작을 따로 구현해야 한다. |
| `<head>` 인라인 한 줄 스크립트(`js` 클래스) | 외부 스크립트 로딩 전 첫 페인트에서 레이아웃이 깜빡이는 것을 막는다. | 클래스 없이 JS 후처리만 하면 일반 문서 → stage로 점프하는 깜빡임이 생긴다. |
| 본문 `line-height` 1.65~1.85 (DESIGN 1.3과 차이) | 한국어 장문 가독성과 사용자 요구(17~20px, 1.65~1.85). | DESIGN 1.3을 따르면 가독성 원칙(V)과 충돌한다. 헌법 II가 가독성을 우선한다. |

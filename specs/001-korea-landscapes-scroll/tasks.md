---

description: "Task list for 한국의 결 (Landscapes of Korea) 단일 페이지 사이트"
---

# Tasks: 한국의 결 (Landscapes of Korea) 단일 페이지 사이트

**Input**: Design documents from `/specs/001-korea-landscapes-scroll/`

**Prerequisites**: plan.md, spec.md, content.md(카피 원문 정본), research.md, data-model.md, contracts/(dom-contract, motion-contract, credits-format), quickstart.md

**Tests**: 스펙이 TDD를 요구하지 않았다. 대신 `quickstart.md`의 검증 시나리오(A1~A30, P1~P7)를 각 스토리의 **검증 작업**으로 넣었다.
검증 스크립트·도구·원본 사진은 저장소 밖 작업 폴더 `D:\AI_SERVICE\korea-nature-work\`에만 둔다(저장소에 `package.json`·`node_modules`·`tests/` 금지).

**Organization**: 작업은 사용자 스토리별로 묶었다. US5(사진 확보)는 P1이며 US1의 화면이 실제 사진에 의존하므로 **US1보다 먼저** 수행한다.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 서로 다른 파일이고 미완료 작업에 의존하지 않아 병렬 가능
- **[Story]**: 스펙의 사용자 스토리(US1~US5)
- 모든 경로는 저장소 루트(`D:\AI_SERVICE\korea-nature`) 기준 상대 경로. 작업 폴더는 절대 경로로 표기

## Path Conventions

plan.md의 구조를 따른다: `index.html`, `styles.css`, `script.js`, `DESIGN.md`(수정 금지), `CREDITS.md`, `.nojekyll`, `assets/images/`, `assets/vendor/`.
이 외의 파일을 저장소에 추가하지 않는다(`specs/`와 `.specify/`, `.claude/`는 기존 도구 폴더).

## 스토리 요약

| 스토리 | 우선순위 | 내용 | 단계 |
|---|---|---|---|
| US5 | P1 | 실제 사진 확보와 출처 기록 | Phase 3 |
| US1 | P1 | 풍경을 보고 글을 읽는 여정(콘텐츠·읽기 레이아웃) — **MVP** | Phase 4 |
| US2 | P2 | 연속된 데스크톱 스크롤 연출(pin 1개 + master timeline) | Phase 5 |
| US3 | P2 | 모바일·모션 감소·키보드·JS 없음 대응 | Phase 6 |
| US4 | P3 | 마지막 CTA로 처음으로 돌아가기 | Phase 7 |

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 저장소 밖 작업 환경과 저장소 안의 고정 파일 준비

- [X] T001 저장소 밖 작업 폴더 생성: `D:\AI_SERVICE\korea-nature-work\` 아래에 `originals\`(원본 사진), `tools\`(변환·다운로드 도구), `verify\`(Playwright·axe 검증 스크립트), `notes\`(후보 평가·alt 메모) 폴더를 만든다. 저장소 안에는 만들지 않는다.
- [X] T002 [P] 빈 파일 `.nojekyll`을 저장소 루트에 만든다(내용 0 bytes). `.nojekyll`
- [X] T003 [P] GSAP 3.15.1 로컬 보관: 작업 폴더 `tools\gsap-pack\`에서 `npm pack gsap@3.15.1`로 받아 풀고, `dist/gsap.min.js`와 `dist/ScrollTrigger.min.js`를 **수정 없이** `assets/vendor/gsap.min.js`, `assets/vendor/ScrollTrigger.min.js`로 복사한다. 크기(73,357 / 44,683 bytes)와 파일 머리의 `@license ... https://gsap.com/standard-license` 주석이 그대로인지 확인한다. `assets/vendor/gsap.min.js`, `assets/vendor/ScrollTrigger.min.js`
- [X] T004 [P] 이미지 변환 도구 준비: 작업 폴더 `tools\`에 Python 3.14 venv를 만들고 **휠이 제공되는** Pillow를 설치한다(사용자 환경 제약: C 확장 빌드 불가). 설치 실패 시 npm `sharp`를 `tools\`에서 설치한다. 저장소에는 아무것도 설치하지 않는다. `D:\AI_SERVICE\korea-nature-work\tools\`
- [X] T005 [P] 검증 도구 준비: 작업 폴더 `verify\`에 `npm init -y` 후 `playwright`(Chromium 설치 포함)와 `@axe-core/playwright`를 설치한다. 저장소에는 설치하지 않는다. `D:\AI_SERVICE\korea-nature-work\verify\`
- [X] T006 [P] `DESIGN.md`의 SHA-256 해시를 계산해 `D:\AI_SERVICE\korea-nature-work\notes\design-md.sha256`에 저장한다(FR-025 무변경 검증의 기준값). 이후 어떤 작업도 `DESIGN.md`를 수정하지 않는다.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 모든 스토리가 공유하는 문서 골격, 디자인 토큰, 스크립트 뼈대

**⚠️ CRITICAL**: 이 단계가 끝나기 전에는 어떤 사용자 스토리 작업도 시작하지 않는다

- [X] T007 `styles.css`에 공통 기반을 만든다: DESIGN.md 토큰을 CSS 커스텀 프로퍼티로 선언(`--canvas:#090909; --surface-1:#141414; --surface-2:#1c1c1c; --ink:#fff; --ink-muted:#999; --hairline:#262626; --accent-blue:#0099ff;` 반경 `--radius-xl:20px; --radius-pill:100px;` 간격 5px 기반), 시스템 폰트 스택(`"Inter Variable", Inter, "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", system-ui, sans-serif`, 폰트 파일 없음), box-sizing 리셋, `body` 배경 canvas·글자 ink, `word-break: keep-all`(한글), `.visually-hidden`, `.skip-link`(포커스 시 표시), 전역 포커스 링(`:focus-visible` 2px solid `--accent-blue`, offset 3px), pill 버튼 `.btn`/`.btn--primary`(흰 배경·검정 글자·radius 100px·패딩 10px 15px·최소 높이 44px·눌림 시 `transform: scale(.97)`). `scroll-behavior: smooth`는 쓰지 않는다. 파일: `styles.css`
- [X] T008 `index.html` 골격을 만든다(콘텐츠 제외): `<html lang="ko">`, meta charset·viewport·description, `<title>한국의 결 — LANDSCAPES OF KOREA</title>`, `<link rel="stylesheet" href="./styles.css">`, `<head>`의 인라인 한 줄 `document.documentElement.classList.add('js')`, `<script defer src="./assets/vendor/gsap.min.js">` → `ScrollTrigger.min.js` → `./script.js`, `<body>` 안에 skip link(`#main`), `<header class="site-nav">`와 `<nav aria-label="장소 바로가기">`(링크 4개: `#seoraksan` 설악산, `#jeju` 제주, `#suncheon-bay` 순천만, `#boseong-tea-fields` 보성 녹차밭), `<main id="main">` 안에 `.journey > .stage` 빈 컨테이너와 `#outro` 자리, `<footer class="site-footer">` 빈 자리. 모든 경로는 `./` 상대 경로, `<base>`·절대 경로 금지(`contracts/dom-contract.md` §1, §4). 파일: `index.html`
- [X] T009 `script.js` 뼈대를 만든다: IIFE 안에서 (1) 상수 `STAGE_QUERY = "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)"`(CSS의 미디어 쿼리와 **동일 문자열**), `T=1.2`, `HOLD=2.2`, `HERO_HOLD=1.2`, 라벨 시각 표(`hero:0, seoraksan:2.4, jeju:5.8, suncheon-bay:9.2, boseong-tea-fields:12.6`), `D=14.8`을 선언(`contracts/motion-contract.md` §3), (2) `window.gsap`/`window.ScrollTrigger` 존재 검사 — 없으면 `document.documentElement.classList.remove('js')` 후 종료, (3) `gsap.registerPlugin(ScrollTrigger)` 호출 자리, (4) 이후 스토리가 채울 함수 자리(`buildStage`, `initNavState` 등) 주석. `scroll-snap`, `wheel` 리스너, `scrollTo`, `scrollIntoView`는 코드 어디에도 쓰지 않는다. 파일: `script.js`

**Checkpoint**: 골격 완성. 사진 확보(US5) → 콘텐츠(US1) 순으로 진행

---

## Phase 3: User Story 5 - 실제 사진 확보와 출처 기록 (Priority: P1) 🎯

**Goal**: Hero 1장 + 설악산·제주·순천만·보성 녹차밭 각 1장 이상의 **실제 사진**을 프로젝트 안에 확보하고 출처를 기록한다.
placeholder는 만들지 않는다. 한 장소라도 확보하지 못하면 보고하고 구현 완료로 처리하지 않는다(FR-026~031).

**Independent Test**: `assets/images/`의 10개 WebP와 `CREDITS.md`를 대조(quickstart P1~P6, credits-format §3 규칙 1~4)해 모든 사진이 실제 파일이며 5개 출처 필드가 채워져 있다.

### 선정 규칙 (T010~T014 공통)

- 우선 출처: Wikimedia Commons → Unsplash → Pexels. 검색 결과 썸네일이나 출처 불명 블로그 이미지는 사용 금지. KIKO·Framer 등 디자인 레퍼런스 이미지는 복사 금지.
- **반드시 원본 상세 페이지를 열어** 촬영자와 라이선스를 확인한다. 허용: CC0, PDM, CC BY, CC BY-SA, Unsplash License, Pexels License. 금지: NC, ND, 불명.
- 조건: 가로형, 원본 장변 2400px 이상, 해당 장소가 맞음(캡션·위치 정보·시각적으로 확인), 워터마크·과도한 인물·텍스트 없음, 본문 묘사와 어울림(설악산=암봉·계곡·숲 / 제주=현무암·오름·바다·바람 / 순천만=갈대·물길·저녁빛 / 보성=차밭 곡선·안개 / Hero=네 장소와 별개의 한국 자연 풍경).
- 다운로드는 `https`로 직접 받고 HTTP 상태·`Content-Type`·바이트 수를 확인한다. 원본은 `D:\AI_SERVICE\korea-nature-work\originals\<slug>-original.<ext>`에 둔다(저장소에 넣지 않음). 후보 평가·선택 이유·상세 페이지 URL·작가·라이선스·확인 날짜는 `D:\AI_SERVICE\korea-nature-work\notes\<slug>.md`에 기록한다.
- 도구: 검색은 WebSearch, 상세 페이지 읽기는 web-fetch 에이전트 또는 브라우저, 바이너리 다운로드는 `curl`을 쓴다. 상세 페이지를 반드시 직접 열어 확인한다.
- 모든 HTTP 요청의 User-Agent는 `static-site-asset-check/1.0` 같은 **일반 이름**만 쓴다. 사용자 이름·이메일·프로젝트명·저장소명 등 개인정보는 넣지 않는다. 403/429가 오면 간격을 두고 재시도하고, 계속 막히면 브라우저에서 해당 파일의 원본 다운로드 링크로 받는다.
- 네트워크 승인이 필요하면 요청한 뒤 계속한다. 후보를 찾지 못하면 다음 출처로 넘어가고, 모두 실패하면 해당 장소를 명확히 보고하고 중단한다.

### Implementation for User Story 5

- [X] T010 [P] [US5] Hero용 한국 자연 풍경 사진 1장(slug `hero-korea`)을 검색·선정·다운로드한다. 다른 네 장소와 겹치지 않는 별도 사진. `D:\AI_SERVICE\korea-nature-work\originals\hero-korea-original.*`, `...\notes\hero-korea.md`
- [X] T011 [P] [US5] 설악산 대표 사진(slug `seoraksan`)을 검색·선정·다운로드한다. `D:\AI_SERVICE\korea-nature-work\originals\seoraksan-original.*`, `...\notes\seoraksan.md`
- [X] T012 [P] [US5] 제주 대표 사진(slug `jeju`)을 검색·선정·다운로드한다. `D:\AI_SERVICE\korea-nature-work\originals\jeju-original.*`, `...\notes\jeju.md`
- [X] T013 [P] [US5] 순천만 대표 사진(slug `suncheon-bay`)을 검색·선정·다운로드한다. `D:\AI_SERVICE\korea-nature-work\originals\suncheon-bay-original.*`, `...\notes\suncheon-bay.md`
- [X] T014 [P] [US5] 보성 녹차밭 대표 사진(slug `boseong-tea-fields`)을 검색·선정·다운로드한다. `D:\AI_SERVICE\korea-nature-work\originals\boseong-tea-fields-original.*`, `...\notes\boseong-tea-fields.md`
- [X] T015 [US5] 변환 스크립트를 작성·실행한다(T004의 도구 사용): 각 원본을 장변 2400px와 1280px로 축소해 WebP(품질 78~82, 메타데이터 제거 외 내용 수정 없음)로 저장하고, 변환 결과의 실제 가로·세로 값을 `D:\AI_SERVICE\korea-nature-work\notes\dimensions.json`에 기록한다. 출력: `assets/images/hero-korea-2400.webp`, `hero-korea-1280.webp`, `seoraksan-2400.webp`, `seoraksan-1280.webp`, `jeju-2400.webp`, `jeju-1280.webp`, `suncheon-bay-2400.webp`, `suncheon-bay-1280.webp`, `boseong-tea-fields-2400.webp`, `boseong-tea-fields-1280.webp`. 스크립트 자체는 `D:\AI_SERVICE\korea-nature-work\tools\convert.py`에 둔다.
- [X] T016 [US5] 파일 검증(quickstart P1~P3): 10개 파일 존재, 앞 12바이트가 `RIFF....WEBP`, Pillow/브라우저로 디코딩 가능, 2400w ≤ 400KB, 1280w ≤ 180KB, 합계 약 2.5MB 이하. 초과하면 품질을 낮춰 T015를 다시 실행한다. 결과를 `D:\AI_SERVICE\korea-nature-work\notes\image-check.txt`에 남긴다.
- [X] T017 [US5] 변환된 각 WebP를 Read 도구로 직접 열어 **보이는 내용**을 확인하고(장소가 맞는지, 구도·밝은 영역·글자 배치 여유 영역), 각 사진의 한국어 `alt` 문장(풍경을 구체적으로 설명)과 밝기 분포 메모(밝은 하늘·수평선 위치 등 텍스트 대비에 영향)를 `D:\AI_SERVICE\korea-nature-work\notes\alt-and-composition.md`에 쓴다. 장소가 맞지 않으면 해당 T010~T014로 돌아간다(P6).
- [X] T018 [US5] `CREDITS.md`를 작성한다(`contracts/credits-format.md` 형식): 사진 5개 항목(프로젝트 파일 2개 경로, 촬영자/제공 기관, 원본 상세 페이지 URL, 라이선스와 URL, 확인한 날짜 `YYYY-MM-DD`, 변경 사항, 필요 시 표기 문구) + 소프트웨어 절(GSAP/ScrollTrigger 3.15.1, `./assets/vendor/...`, 표준 "no charge" 라이선스 URL) + 디자인 참고 절(DESIGN.md, Awwwards 레퍼런스에서 코드·이미지·로고를 사용하지 않았음). 각 URL을 실제로 열어 기록과 일치하는지 확인한 날을 기록한다. 파일: `CREDITS.md`
- [X] T019 [US5] `CREDITS.md` 형식 검증 스크립트(`D:\AI_SERVICE\korea-nature-work\verify\check-credits.mjs`)를 작성·실행한다: credits-format §3 규칙 1~4(고아 파일 없음, 경로 실존, 필수 필드 6개, 라이선스 허용 목록). 추가 규칙: `원본 사진 상세 페이지`는 `https://`로 시작하는 **상세 페이지** 주소여야 하며 파일 직링크(`upload.wikimedia.org/...`, `images.unsplash.com/...`, `images.pexels.com/...`)는 불가다. 실패 시 T018을 고친다.

**Checkpoint**: 사진 10개와 `CREDITS.md`가 확보되었다. 어느 장소든 실패했다면 여기서 멈추고 사용자에게 보고한다

---

## Phase 4: User Story 1 - 풍경을 보고 글을 읽으며 네 장소를 여행한다 (Priority: P1) 🎯 MVP

**Goal**: Hero, 장소 4곳, 마지막 구간, footer의 **모든 콘텐츠가 원문 그대로** 일반 세로 문서로 읽힌다. 스크롤 연출 없이도 완성된 MVP다.

**Independent Test**: 처음부터 끝까지 스크롤하며 Hero 1 + 장소 4 + CTA·footer가 순서대로 보이고, 각 장소의 이름·영문 이름·한 줄 제목·본문 2문단·키워드 3개·대표 사진이 모두 읽힌다(quickstart A2, A3, A17~A19).

**콘텐츠 정본**: 모든 문구(Hero 리드문, 장소명·영문명, 한 줄 제목, 본문 8문단(장소 4곳 × 2), 키워드, CTA 제목·문장·버튼)는 `specs/001-korea-landscapes-scroll/content.md`에서 **한 글자도 바꾸지 않고 복사**한다. 요약·의역·줄바꿈 변경 금지.

### Implementation for User Story 1

- [X] T020 [US1] `index.html`의 `.stage` 안에 Hero 섹션을 만든다(`contracts/dom-contract.md` §3): `<section id="hero" class="scene scene--hero" data-label="hero" aria-labelledby="hero-title">`, `<figure class="scene__media">`에 `hero-korea` 이미지(`src="./assets/images/hero-korea-2400.webp"`, `srcset` 1280w/2400w, `sizes="100vw"`, `dimensions.json`의 실제 `width`·`height`, T017의 한국어 `alt`, `fetchpriority="high"`, `decoding="async"`), `.scene__content`에 `<p class="scene__eyebrow" lang="en">LANDSCAPES OF KOREA</p>`, `<h1 class="scene__name scene__name--hero" id="hero-title">`(`.line > .line__inner` 래퍼, 텍스트 "한국의 결"), `<p class="scene__lead">`에 `content.md` `hero.lead`를 그대로 복사한 **3문장 전문**. 파일: `index.html`
- [X] T021 [US1] `index.html`에 설악산 섹션을 추가한다(dom-contract §2 형식): `id="seoraksan"`, `data-layout="seoraksan"`, `data-label="seoraksan"`, 이미지(지연 로딩 `loading="lazy"`), `h2.scene__name`(국문 "설악산" + 영문 `lang="en"` "SEORAKSAN"), 한 줄 제목 "바위 능선 사이로 계절이 지나가는 산", 패널에 본문 `p` 2개(`content.md`의 `seoraksan.body_1`·`body_2` 그대로), `ul.scene__keywords`(aria-label="풍경 키워드")에 "암봉과 계곡 / 사계절 / 깊은 숲" 3개 `li`, 장식 번호 `01`(`aria-hidden`). 파일: `index.html`
- [X] T022 [US1] `index.html`에 제주 섹션을 추가한다: `id="jeju"`, "JEJU", 한 줄 제목 "검은 돌과 바람, 수평선이 만나는 섬", 본문 2문단(`content.md`의 `jeju.body_1`·`body_2` 그대로), 키워드 "현무암 해안 / 오름 / 바람", 번호 `02`. 파일: `index.html`
- [X] T023 [US1] `index.html`에 순천만 섹션을 추가한다: `id="suncheon-bay"`, "SUNCHEON BAY", 한 줄 제목 "갈대와 물길이 그려 놓은 느린 곡선", 본문 2문단(`content.md`의 `suncheon-bay.body_1`·`body_2` 그대로), 키워드 "갈대밭 / 갯벌의 물길 / 저녁빛", 번호 `03`. 파일: `index.html`
- [X] T024 [US1] `index.html`에 보성 녹차밭 섹션을 추가한다: `id="boseong-tea-fields"`, "BOSEONG TEA FIELDS", 한 줄 제목 "산비탈을 따라 초록의 선이 이어지는 곳", 본문 2문단(`content.md`의 `boseong-tea-fields.body_1`·`body_2` 그대로), 키워드 "차밭의 곡선 / 아침 안개 / 초록의 층", 번호 `04`. 파일: `index.html`
- [X] T025 [US1] `index.html`에 마지막 구간과 footer를 채운다: `<section id="outro" class="outro" aria-labelledby="outro-title">`에 `h2`(`content.md` `outro.title`), 안내 문장(`outro.text` 2문장 전문 그대로), 버튼 문구는 `outro.button`, `<a class="btn btn--primary" href="#hero">처음 풍경부터 다시 보기</a>`. footer에 시각적으로 숨긴 `h2` "사진 출처", `ul.credits`(사진 5줄: `<사진 용도> — <촬영자>, <라이선스> · <a href="원본 상세 URL">원본 페이지</a>`, `CREDITS.md`와 일치), `<a href="./CREDITS.md">CREDITS.md</a>` 링크, GSAP/ScrollTrigger 고지(GreenSock Standard License 링크). 파일: `index.html`
- [X] T026 [US1] `styles.css`에 **일반 문서(flow) 레이아웃**을 만든다: `.scene`을 위에서 아래로 쌓고, `.scene__media`는 `width:100%`·`aspect-ratio`(이미지 `width/height` 기준)·`object-fit: cover`, 이미지 아래에 `.scene__content`. 타이포 위계(DESIGN 토큰, 자간 표시 −0.04em 안팎·본문 −0.01em): 장소명 `clamp(3rem, 8vw, 7rem)` weight 500, 영문명·eyebrow는 caption 크기 대문자 넓은 자간 ink-muted, 한 줄 제목 `clamp(1.375rem, 2.2vw, 2rem)`, 본문 `font-size: clamp(1.0625rem, 0.95rem + 0.25vw, 1.25rem)`(17~20px), `line-height: 1.75`, 패널 폭 `min(100%, 42rem)`. 패널은 `background: rgba(20,20,20,.82)`·`border:1px solid var(--hairline)`·radius 20px·패딩 `clamp(20px, 3vw, 40px)`, 키워드는 surface-2 pill 칩(`li`). Hero 리드문은 17~20px 이상·행간 1.65 이상. 파일: `styles.css`
- [X] T027 [US1] `styles.css`에 상단 내비게이션(`.site-nav`: 높이 56px, canvas 배경, 링크 `button` 계열 pill, 기본 ink-muted, `aria-current="location"`은 surface-2 lift + 앞쪽 작은 점 + ink), outro(`.outro`: canvas 배경, 중앙 정렬, 섹션 패딩 96px 기준, 제목 `clamp(2rem, 5vw, 4rem)`), footer(`.site-footer`: ink-muted, 13px 이상, 링크 밑줄, 패딩 64px 32px, `ul.credits` 간격) 스타일을 추가한다. 파일: `styles.css`
- [X] T028 [US1] 검증(quickstart A2, A3, A10, A17~A19, 로컬 서버 `python -m http.server 8080` at `D:\AI_SERVICE`): `D:\AI_SERVICE\korea-nature-work\verify\check-content.mjs`를 작성·실행해 (a) 콘솔 오류·404 0, (b) 모든 `<img>` `naturalWidth>0`과 외부 호스트 요청 0, (c) `content.md`의 모든 필드(리드문·장소명·영문명·한 줄 제목·본문 8문단(장소 4곳 × 2)·키워드·CTA 제목·문장·버튼)를 공백 정규화한 문자열이 대응하는 DOM 요소 텍스트와 **정확히 일치**(불일치 0), (d) 본문 `font-size` 17~20px·`line-height` 1.65~1.85·패널 폭 36~48rem, (e) `axe-core` 심각/중대 위반 0, (f) 밝은 영역 위 텍스트 대비 ≥ 4.5:1을 확인한다. 이 시점에는 stage 연출이 없으므로 1440×900과 390×844 모두 일반 문서로 보인다.

**Checkpoint**: MVP 완성 — 스크롤 연출 없이도 모든 콘텐츠와 실제 사진이 읽힌다. 이 상태로 배포 가능

---

## Phase 5: User Story 2 - 연속된 데스크톱 스크롤 경험 (Priority: P2)

**Goal**: 데스크톱에서 하나의 pinned stage와 하나의 master timeline으로 Hero → 설악산 → 제주 → 순천만 → 보성이 끊김·강제 이동 없이 연속된 tunnel 전환으로 이어진다. 각 장소 본문은 2.2U(≥2U) 동안 읽을 수 있다.

**Independent Test**: 1440×900에서 천천히·빠르게 스크롤하며 장면 전환이 연속적이고 pin이 하나뿐이며, 각 라벨에서 해당 본문이 완전히 보이는지 확인(quickstart A4~A9, A13, A16, A20, 수동 1~5).

### Implementation for User Story 2

- [X] T029 [US2] `styles.css`에 **stage 레이아웃**을 추가한다. 반드시 `html.js` 아래 `@media (min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)` 안에서만(T009의 `STAGE_QUERY`와 동일 조건): `.journey{position:relative}`, `.stage{position:relative;height:100vh;overflow:hidden;background:var(--canvas)}`, `.scene{position:absolute;inset:0}`, `.scene__media`·`.scene__img`는 전체 채움(`object-fit:cover`, `transform-origin:center`), 비활성 장면은 `pointer-events:none`, 상단 56px 내비게이션과 겹치지 않도록 콘텐츠 영역 여백, `will-change: transform, opacity`는 `.scene__img`·`.scene__panel`·`.line__inner`에만, `.line{overflow:hidden}`. 사진 전체를 어둡게 하지 않고 장소명 영역 주변에만 정적 국소 scrim(`.scene__content::before` 등 `linear-gradient` 한 겹)을 둔다. 낮은 화면 대응: 패널에 `max-height`나 `overflow: hidden/auto`를 두지 않는다(본문을 자르거나 패널 안에서 스크롤하게 만들지 않는다). 대신 높이가 낮을 때 패널 패딩을 `clamp(16px, 2.4vh, 40px)`로 줄이고 본문 글자 크기는 17px 아래로 줄이지 않는다. 패널이 56px 내비 아래 가용 높이를 넘으면(A23에서 겹침·잘림으로 판정) 코드로 억지로 맞추지 말고 stage 최소 높이를 640px로 올린다. 파일: `styles.css`
- [X] T030 [US2] `styles.css`에 장소별 **배치 변형**을 추가한다(`data-model.md` 배치 변형 표, stage 쿼리 안): `seoraksan`(패널 오른쪽·세로 가운데·42rem, 장소명 왼쪽 하단 가장 크게·왼쪽 정렬), `jeju`(패널 왼쪽·위쪽 치우침·40rem, 장소명 오른쪽 하단·오른쪽 정렬), `suncheon-bay`(패널 오른쪽·아래쪽·넓은 바깥 여백·38rem, 장소명 왼쪽 상단), `boseong-tea-fields`(패널 왼쪽·가운데 아래·44rem, 장소명 오른쪽 상단·오른쪽 정렬). Hero는 리드문을 국소 패널/scrim 위에 배치. 이웃한 장소는 패널 가로 위치가 서로 다르고 세로·이름 위치·폭 중 둘 이상이 다르다. 파일: `styles.css`
- [X] T031 [US2] `script.js`에 `gsap.matchMedia()`로 `STAGE_QUERY` 조건에서만 실행되는 `buildStage()`를 만든다: 모든 장면/요소 수집, master timeline 생성(`defaults:{ease:"none"}`), 단 하나의 ScrollTrigger(`trigger:".journey"`, `start:"top top"`, `end:() => "+=" + D*window.innerHeight`, `pin:".stage"`, `scrub:1.2`, `anticipatePin:1`, `invalidateOnRefresh:true`). 조건 불충족 시 `matchMedia`가 자동 revert하게 하고 `buildStage`가 만든 모든 것은 revert에서 정리되게 한다. `snap`·`normalizeScroll`·휠 핸들러 사용 금지. 파일: `script.js`
- [X] T032 [US2] `script.js`에 **사진 트랙**을 timeline에 추가한다(`motion-contract.md` §4): 전환 k(시작 1.2, 4.6, 8.0, 11.4)마다 나가는 사진 scale 1.06→1.28·opacity 1→0(x 0~0.75), 들어오는 사진 scale 0.85→1.00(x 0~1.2)·opacity 0→1(x 0.45~1.2), 유지 구간 scale 1.00→1.06(Hero 포함). 초기 상태: 첫 장면만 opacity 1, 나머지는 opacity 0·scale 0.85. 겹침 구간 = 전환 길이의 25%. 마지막(보성)은 퇴장 tween 없음. 시작 scale은 `const ENTER_SCALE = 0.85`로 빼서 후속 조정 가능하게 한다. 파일: `script.js`
- [X] T033 [US2] `script.js`에 **텍스트 트랙**을 추가한다(`motion-contract.md` §4 텍스트 표): 장소명·한 줄 제목은 `.line__inner`의 `yPercent`로 mask reveal(등장 110→0, 퇴장 0→−110), 패널은 opacity + `y`(등장 40→0, 퇴장 0→−30px), 키워드 칩은 패널 뒤 0.06 간격. 등장 구간은 전환 내 x 0.55~1.2에서 모두 완료, 퇴장은 x 0~0.4. Hero 텍스트는 처음부터 완전 표시. 텍스트는 `opacity`·transform만 쓰고 `visibility`·`display`·`aria-hidden`을 쓰지 않는다. 파일: `script.js`
- [X] T034 [US2] `script.js`에 **시차(parallax)** 트랙을 추가한다: 배경 사진 `yPercent` +3→−3(장면 등장 시작~퇴장 끝), 장소명 `y` +40px→−40px, 패널 `y` 0→−18px(유지 구간만). 모두 transform만 사용. 파일: `script.js`
- [X] T035 [US2] `script.js`에 **라벨 앵커**를 구현한다(`dom-contract.md` §5, research §10): stage 진입 시 `.journey` 안에 장면별 `a.journey__anchor`를 만들어 섹션의 `id`를 앵커로 옮기고(`data-scene-id` 보관), `top = 라벨 시각 × innerHeight`px로 배치(ScrollTrigger `refresh`마다 재계산), 앵커는 `aria-hidden="true" tabindex="-1"`. revert 시 `id`를 되돌리고 앵커·인라인 스타일을 제거해 DOM이 JS 실행 전과 같아야 한다. 페이지가 `location.hash`와 함께 열릴 때의 위치는 브라우저 기본 해시 이동에 맡기고 JS로 보정하지 않는다. 앵커 배치 시점 때문에 위치가 어긋나는 문제가 확인되면 코드로 보정하지 말고 `D:\AI_SERVICE\korea-nature-work\notes\final-report.md`의 알려진 한계로 기록한다(`scrollTo`/`scrollIntoView`/`location.hash` 대입 모두 금지). 필요한 CSS 한 줄(`.journey__anchor{position:absolute;left:0;width:1px;height:1px}`)은 `styles.css` stage 쿼리 안에 추가한다. 파일: `script.js`, `styles.css`
- [X] T036 [US2] `script.js`에 **현재 장소 표시(stage 모드)**를 구현한다(`motion-contract.md` §5): ScrollTrigger `onUpdate`의 `t = progress × D`로 활성 장소를 계산(경계 1.8 / 5.2 / 8.6 / 12.0), 해당 내비 링크에 `aria-current="location"`을 설정하고 나머지는 제거, pin 해제 후(`#outro`·footer 구간)에는 모두 제거. 현재 장면 섹션에 `is-active` 클래스를 부여. 파일: `script.js`
- [X] T037 [US2] `script.js`에 **로딩 후 refresh**와 **리사이즈 안정성**을 구현한다: `document.fonts.ready`, 모든 장면 `img.decode()`(실패는 무시), `window load` 이후 각각 `ScrollTrigger.refresh()`를 호출, 리사이즈는 ScrollTrigger 기본 처리 + 함수형 `end`/앵커 재계산, `ScrollTrigger.config({ignoreMobileResize:true})`. `will-change`는 CSS(T029)에서만 지정되어야 한다. 파일: `script.js`
- [X] T038 [US2] 검증(quickstart A4~A9, A13, A16, A20; `D:\AI_SERVICE\korea-nature-work\verify\check-stage.mjs` 작성·실행): `ScrollTrigger.getAll().length===1`, pin 요소 `.stage` 하나, 각 라벨(0, 2.4, 5.8, 9.2, 12.6)×높이로 스크롤 후 1.5초 대기해 해당 패널 opacity ≈1·다른 장면 텍스트 ≈0, 유지 구간 양 끝(예: 2.4U·4.6U) 패널 표시, 전환 구간 50px 간격 샘플에서 두 사진 opacity>0.05 연속 구간이 전환의 20~30%, 인접 샘플 변화량 급변 없음, 1,000px 점프 후 즉시 교체되지 않고 약 1~1.5초에 걸쳐 도착, 창 1440→800→1440 조절 후 정상, 내비 링크 4개의 해시 이동 위치가 라벨과 일치, 소스에 `scroll-snap`·`wheel`·`scrollTo(`·`scrollIntoView(` 0개(A10). 추가 점검: (i) 낮은 화면(A23) — 1366×650, 1280×600에서 stage 모드가 켜지고 패널·장소명이 겹치거나 잘리지 않음, (ii) 연출 중 대비(A24, FR-009) — 각 라벨(2.4·5.8·9.2·12.6U)에서 패널 텍스트를 `color: transparent`로 둔 스크린샷의 패널 영역에서 가장 밝은 픽셀을 패널 배경 알파(0.82)로 합성해 최악 배경을 구하고 흰 텍스트 대비를 계산 — 패널 본문·Hero 리드문 ≥ 4.5:1, 장소명(큰 글자) ≥ 3:1, (iii) 레이아웃 차이(A25, SC-005) — 라벨마다 `.scene__panel`의 가로 위치(중심 x가 뷰포트 중앙보다 왼쪽이면 left, 오른쪽이면 right)·세로 위치(중심 y 비율 1/3 미만 top, 2/3 초과 bottom, 그 외 middle)·폭(rem)과 장소명 `text-align`을 읽어 이웃한 두 장소가 가로 위치가 다르고 나머지 셋 중 둘 이상이 다름, (iv) 역방향 스캔(A29) — 같은 구간을 위→아래, 아래→위로 훑어 되감기가 연속적이고 점프가 없음. 결과를 `D:\AI_SERVICE\korea-nature-work\notes\stage-check.txt`에 남긴다.
- [X] T039 [US2] 실제 사진으로 연출을 **눈으로 조정**한다(quickstart 수동 1~5, 7): 천천히/빠르게 스크롤하며 연속성, tunnel 감각(들어오는 사진의 가장자리가 어색하면 `ENTER_SCALE`을 0.80~0.90 범위에서 조정), 읽기 시간, 장소별 레이아웃 리듬, 밝은 사진 위 가독성(scrim 범위·강도 조정), 성능(Performance 패널 프레임 드롭·GPU 메모리)을 확인하고 필요한 값을 `styles.css`/`script.js`에서 조정한다. 값을 바꾸면 `contracts/motion-contract.md`의 해당 수치도 함께 갱신한다. 또한 1366×650, 1280×600 뷰포트에서 패널·장소명이 겹치거나 잘리지 않는지 확인하고(A23), 맞지 않으면 stage 최소 높이를 640px로 올리는 안과 비교한다(바꾸면 `styles.css` 미디어 쿼리, `script.js`의 `STAGE_QUERY`, plan/research/contracts의 같은 문자열을 모두 함께 고친다). 파일: `script.js`, `styles.css`, `specs/001-korea-landscapes-scroll/contracts/motion-contract.md`

**Checkpoint**: 데스크톱에서 하나의 pin·하나의 master timeline으로 연속 스크롤이 동작하고 US1 콘텐츠가 그대로 읽힌다

---

## Phase 6: User Story 3 - 모바일·모션 감소·키보드·JS 없음 대응 (Priority: P2)

**Goal**: 좁은 화면, 낮은 화면, 모션 감소, JS 없음/실패 환경에서도 모든 콘텐츠를 일반 문서로 읽고, 키보드만으로 조작할 수 있다.

**Independent Test**: 390×844, `prefers-reduced-motion: reduce`, JS 비활성, GSAP 차단 각각에서 모든 본문·키워드·사진이 표시되고 Tab으로 모든 상호작용 요소에 도달한다(quickstart A11, A12, A14, A15, A17).

### Implementation for User Story 3

- [X] T040 [US3] `styles.css`에 **좁은/낮은 화면 레이아웃**을 정리한다: stage 쿼리에 해당하지 않는 모든 조건에서 장면이 사진 → 본문 순서의 세로 흐름, 사진 `aspect-ratio`는 이미지 `width/height` 기준으로 유지하고 너무 높아지지 않게 `max-height: 70svh`, 패널은 가로 여백 20px, 본문 17px 이상·행간 1.75, 표시 타이포는 DESIGN 반응형 규칙대로 축소하되 자간 비율 유지, 내비게이션은 4개 링크가 **한 줄 가로 스크롤 행**(각 링크 최소 높이 44px, 줄바꿈·생략 없음), 모바일에서 어떤 텍스트도 숨기지 않는다. 파일: `styles.css`
- [X] T041 [US3] `script.js`에 **일반 문서 모드의 현재 장소 표시**를 구현한다: `STAGE_QUERY`가 거짓일 때 `IntersectionObserver`(화면 세로 중앙 기준 `rootMargin`)로 가장 가까운 장면을 활성으로 보고 `aria-current="location"`을 갱신, Hero·outro·footer 구간에서는 제거. stage 모드와 동시에 활성화되지 않도록 `matchMedia` 콜백에서 상호 배타로 켜고 끈다. 파일: `script.js`
- [X] T042 [US3] `script.js`에 **단순한 등장 전환**을 구현한다(`STAGE_QUERY`가 거짓이고 `prefers-reduced-motion`이 `reduce`가 아닐 때만): IntersectionObserver로 `.scene__panel`과 이미지에 `is-visible`을 붙이고 CSS의 opacity/translate(16px) 전환(0.5s)으로 보이게 한다. 숨김 초기 상태는 **JS가 클래스(`will-reveal`)를 붙여서만** 만들어 JS가 실패하면 콘텐츠가 항상 보이게 한다. `prefers-reduced-motion: reduce`에서는 이 전환도 만들지 않는다. 파일: `script.js`, `styles.css`
- [X] T043 [US3] `script.js`와 `styles.css`에 **실패·감소 대응**을 마무리한다: GSAP/ScrollTrigger 미로드 또는 `registerPlugin` 예외 시 `html.js` 제거(일반 문서), `@media (prefers-reduced-motion: reduce)`에서 모든 CSS `transition`·`animation`·`scroll-behavior`를 제거, 사용자가 실행 중 모션 설정이나 창 크기를 바꿔도 `matchMedia`가 stage ↔ flow를 안전하게 전환(앵커 제거·`id` 복원·인라인 스타일 제거). 파일: `script.js`, `styles.css`
- [X] T044 [US3] 검증(quickstart A11, A12, A14, A15, A17; `D:\AI_SERVICE\korea-nature-work\verify\check-fallback.mjs` 작성·실행): 390×844에서 `ScrollTrigger.getAll().length===0`·모든 본문 2문단·키워드 표시(숨김 0)·가로 스크롤 없음(내비 행 제외), `reducedMotion:'reduce'` 에뮬레이션에서 일반 문서·콘텐츠 100%, JS 비활성(및 `gsap` 요청 차단)에서도 모든 텍스트·사진 표시, Tab 순서(skip link → 내비 4 → CTA → footer 링크)와 보이는 포커스 링, 내비 Enter 후 `aria-current` 변경, `axe-core` stage·flow 각각 심각/중대 위반 0. 추가 점검: flow 모드 390×844에서도 같은 방식으로 패널·장소명 대비 측정(A24), 이미지 요청을 지연시켜도 본문이 먼저 읽히고 CLS ≤ 0.05(A27), 브라우저 확대 200%에서 flow로 폴백되며 텍스트가 잘리거나 가로 스크롤이 생기지 않음(A28). 결과를 `D:\AI_SERVICE\korea-nature-work\notes\fallback-check.txt`에 남긴다. 실제 폰트 폴백 외관(Windows 맑은 고딕 등)은 수동으로 확인한다.

**Checkpoint**: 모든 환경에서 같은 콘텐츠가 접근 가능하다

---

## Phase 7: User Story 4 - 마지막 CTA로 처음 풍경부터 다시 본다 (Priority: P3)

**Goal**: 네 장소를 지난 뒤 마지막 CTA를 읽고 "처음 풍경부터 다시 보기"로 페이지 처음으로 돌아간다.

**Independent Test**: 끝까지 스크롤한 뒤 버튼을 눌러(마우스·Enter) Hero 위치로 돌아온다. stage 모드·일반 문서 모드 모두에서 동작한다(quickstart A15, A16).

### Implementation for User Story 4

- [X] T045 [US4] `styles.css`에서 `#outro`를 pin 해제 직후 자연스럽게 이어지게 다듬는다: 최소 높이 `min(80svh, 720px)`, canvas 배경, 제목·문장 중앙 정렬과 본문 폭 36~48rem 이내, 버튼은 `.btn--primary`(흰 pill, 최소 높이 44px)로 DESIGN `button-primary`와 일치, 보성 장면이 pin 해제와 함께 위로 올라갈 때 사진과 outro 사이에 빈 틈·겹침이 없도록 확인. 파일: `styles.css`
- [X] T046 [US4] CTA 동작을 확인·보정한다: stage 모드에서 `#hero` 앵커(`top:0`)로 브라우저 기본 이동만으로 맨 위로 돌아가고(`scrollTo` 미사용), 일반 문서 모드에서는 `#hero` 섹션으로 이동하며, Enter 키와 포커스 링이 동작한다. 앵커 이동 후 scrub이 따라오는 동안 장면이 어색하게 깨지면 `script.js`의 앵커/refresh 로직을 조정한다. 파일: `script.js`
- [X] T047 [US4] 검증(quickstart A15, A16): `D:\AI_SERVICE\korea-nature-work\verify\check-cta.mjs`를 작성·실행해 stage·flow 양쪽에서 페이지 끝 → CTA 클릭/Enter → 맨 위 도달, 모션 감소에서 즉시 이동, 내비 링크 4개 이동 위치가 각 장소 시작과 일치하는지 확인한다.

**Checkpoint**: 모든 사용자 스토리가 독립적으로 동작한다

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 전체 일관성, 출처·경로·배포 점검

- [X] T048 [P] 출처 일치 최종 점검(quickstart A21, credits-format §3 규칙 5·6): `CREDITS.md`와 footer `ul.credits`의 줄 수(5)·작가·라이선스·원본 URL 일치, `index.html`에 `http(s)://`로 시작하는 `src`/`srcset`/스타일시트 리소스 참조 0개를 `D:\AI_SERVICE\korea-nature-work\verify\check-credits.mjs`에서 확인한다. 추가로(A26) `CREDITS.md`의 각 `원본 사진 상세 페이지` URL을 HTTP GET으로 받아 응답 200이고 본문에 기록된 촬영자 이름과 라이선스 식별 문자열(예: `CC BY-SA 4.0`, `Unsplash License`)이 모두 들어 있는지 확인한다(일반 이름의 User-Agent, 개인정보 금지). 봇 차단 등으로 자동 확인이 안 되는 사이트는 브라우저로 직접 열어 확인하고 `CREDITS.md`의 해당 항목에 `확인 방법: 브라우저 수동 확인`과 날짜를 적는다.
- [X] T049 [P] 경로·금지 패턴 점검(quickstart A10, 헌법 III): `index.html`·`styles.css`·`script.js`에서 `/assets/`로 시작하는 절대 경로, `<base>`, `scroll-snap`, `addEventListener('wheel'`/`'mousewheel'`, `scrollTo(`, `scrollIntoView(`, `scroll-behavior: smooth`, `location.hash =` 대입, 외부 이미지 URL이 0개인지 `Grep`으로 확인한다.
- [X] T050 [P] `DESIGN.md` 무변경 확인(FR-025): 현재 해시를 `D:\AI_SERVICE\korea-nature-work\notes\design-md.sha256`(T006)과 비교한다.
- [X] T051 저장소 파일 목록이 plan.md 구조와 일치하는지 확인한다: 루트에 `index.html`, `styles.css`, `script.js`, `DESIGN.md`, `CREDITS.md`, `.nojekyll`, `assets/images/`(10개 WebP), `assets/vendor/`(2개 JS)만 새로 추가되었고(`specs/`, `.specify/`, `.claude/` 제외) `package.json`·`node_modules`·`tests/`·원본 사진이 없다.
- [X] T052 하위 경로 배포 시뮬레이션(quickstart §1, §5): `D:\AI_SERVICE`를 루트로 `python -m http.server 8080`을 띄워 `http://localhost:8080/korea-nature/`에서 A1·A2·A15·A16을 다시 실행하고, 저장소 루트 서빙(`http://localhost:8080/`)에서도 같은 결과인지 확인한다.
- [X] T053 성능·안정성 최종 점검(quickstart A20, 수동 7): CLS ≤ 0.05, Hero 제목·리드문이 3초 안에 읽을 수 있는 상태가 되는지(A30, SC-010, 스로틀 없는 환경에서 측정), 스크롤 중 긴 작업·프레임 드롭 여부, 첫 로드 필수 자원(HTML·CSS·JS·GSAP·Hero 이미지) ≤ 약 1MB, 5장 2400w 이미지로 인한 GPU 메모리를 확인하고 문제가 있으면 인접 장면만 `will-change`를 켜는 방식으로 줄인다. 파일: `styles.css`, `script.js`
- [X] T054 전체 `quickstart.md` 시나리오(P1~P7, A1~A30, 수동 1~8)를 처음부터 끝까지 실행해 스펙의 모든 FR·SC가 충족되었는지 확인하고, 결과 요약을 `D:\AI_SERVICE\korea-nature-work\notes\final-report.md`에 쓴다. 통과하지 못한 항목이나 알려진 한계(예: 멀리 점프할 때 중간 장면이 빠르게 재생)는 사용자에게 명확히 보고한다. 모든 사진이 확보·검증되기 전에는 완료로 처리하지 않는다.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 의존성 없음. T002~T006은 T001 이후 병렬 가능
- **Foundational (Phase 2)**: Setup 완료 후. 모든 스토리를 막는다(T007~T009는 서로 다른 파일이지만 T008이 `styles.css` 클래스명을 참조하므로 T007 → T008 → T009 순서 권장)
- **US5 (Phase 3)**: Foundational 후 시작. **US1·US2의 화면 검증 전에 반드시 완료**(사진·dimensions·alt 필요)
- **US1 (Phase 4)**: US5 완료 후(이미지 파일·크기·alt 필요). 콘텐츠 작업 T020~T025는 같은 파일(`index.html`)이라 순차
- **US2 (Phase 5)**: US1 완료 후(마크업·콘텐츠 필요). T029→T030은 같은 `styles.css`라 순차, 이 CSS 작업 줄기와 `script.js` 작업 줄기(T031~)는 서로 다른 파일이라 병렬 가능(`script.js` 작업끼리는 순차)
- **US3 (Phase 6)**: US1 완료 후 시작 가능하나, `script.js` 공유 때문에 US2 작업과 같은 파일에서 충돌하지 않도록 US2의 `script.js` 작업 이후 수행 권장
- **US4 (Phase 7)**: US1 완료 후. stage 모드 동작 확인은 US2 완료 후
- **Polish (Phase 8)**: 원하는 모든 스토리 완료 후

### User Story Dependencies

- **US5 (P1)**: Foundational 후 즉시. 다른 스토리에 독립적이지만 **다른 모든 시각 작업의 선행 조건**
- **US1 (P1)**: US5 필요(사진). 이후 단독으로 MVP로 배포 가능
- **US2 (P2)**: US1의 마크업 위에 올라간다. 제거해도 US1이 그대로 동작(점진적 향상)
- **US3 (P2)**: US1 위에서 동작하며 US2와는 `matchMedia` 조건으로 상호 배타
- **US4 (P3)**: US1의 outro 마크업 위에 동작

### Within Each User Story

- 데이터(사진·텍스트) → 마크업 → 스타일 → 스크립트 → 검증 → 눈으로 조정
- 같은 파일을 수정하는 작업은 순차. 서로 다른 파일은 [P]
- 검증 작업이 실패하면 해당 스토리의 구현 작업으로 돌아가 고친다

### Parallel Opportunities

- Setup: T002, T003, T004, T005, T006 병렬
- US5: 사진 검색·선정 T010~T014는 서로 다른 파일/장소라 병렬(Agent 위임 가능)
- US1: T026·T027은 같은 `styles.css`라 순차(`[P]` 없음). `[P]`는 서로 다른 파일 작업에만 붙인다
- US2: CSS 줄기(T029→T030, 순차)와 JS 줄기(T031→T037, 순차)는 서로 다른 파일이라 두 줄기를 병렬로 진행 가능
- Polish: T048·T049·T050 병렬

---

## Parallel Example: User Story 5 (사진 확보)

```text
# 다섯 장의 사진을 동시에 찾아 내려받는다(각각 별도 notes 파일, 서로 간섭 없음):
Task: "Hero용 한국 자연 풍경 사진 1장 선정·다운로드 — notes\hero-korea.md"
Task: "설악산 대표 사진 선정·다운로드 — notes\seoraksan.md"
Task: "제주 대표 사진 선정·다운로드 — notes\jeju.md"
Task: "순천만 대표 사진 선정·다운로드 — notes\suncheon-bay.md"
Task: "보성 녹차밭 대표 사진 선정·다운로드 — notes\boseong-tea-fields.md"
```

## Parallel Example: User Story 2 (스크롤 연출)

```text
# CSS와 JS는 서로 다른 파일이므로 동시에 진행 가능:
Task: "styles.css 에 stage 레이아웃 추가 (T029)"
Task: "styles.css 에 장소별 배치 변형 추가 (T030)"      # T029 완료 후 같은 파일이므로 순차
Task: "script.js 에 matchMedia + 단일 ScrollTrigger pin (T031)"
```

---

## Implementation Strategy

### MVP First (US5 + US1)

1. Phase 1 Setup → Phase 2 Foundational
2. Phase 3 (US5): 실제 사진 5장 + `CREDITS.md` — 하나라도 실패하면 **여기서 멈추고 보고**
3. Phase 4 (US1): 모든 콘텐츠를 일반 문서로 완성
4. **STOP and VALIDATE**: T028로 콘텐츠·접근성·대비 검증. 이 상태로 GitHub Pages 배포 가능

### Incremental Delivery

1. MVP(US5 + US1) → 검증 → 필요하면 배포
2. + US2(데스크톱 연출) → T038·T039 검증 → 배포
3. + US3(폴백·접근성) → T044 검증 → 배포
4. + US4(CTA 동작) → T047 검증 → 배포
5. Polish(T048~T054)로 전체 점검

### 위험과 완화

- **사진 확보 실패**: 출처를 Wikimedia → Unsplash → Pexels 순으로 넓히고, 끝내 실패하면 해당 장소를 보고하고 완료 처리하지 않는다(placeholder 금지)
- **tunnel 전환의 시각 품질**: 실제 사진으로 T039에서 `ENTER_SCALE`·scrim을 조정하고 계약 수치를 함께 갱신
- **5장 대형 이미지 GPU 메모리**: T053에서 측정 후 인접 장면만 `will-change` 적용으로 완화
- **먼 점프 시 중간 장면 빠른 재생**: 알려진 한계로 기록. 심하면 후속 개선(앵커 이동 직후 보정)

---

## Notes

- [P] = 서로 다른 파일, 의존성 없음
- [Story] 레이블로 작업을 스펙의 사용자 스토리에 연결
- 원본 사진·도구·검증 스크립트는 저장소 밖(`D:\AI_SERVICE\korea-nature-work\`)에만 둔다
- `DESIGN.md`는 어떤 작업에서도 수정하지 않는다
- 각 작업 또는 논리적 묶음이 끝나면 사용자가 요청할 때만 커밋한다(요청 없이 커밋·푸시하지 않음)
- 체크포인트마다 멈춰 해당 스토리를 독립적으로 검증한다

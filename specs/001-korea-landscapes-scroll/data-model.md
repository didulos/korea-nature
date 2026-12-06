# Data Model: 한국의 결

이 사이트에는 데이터베이스나 API가 없다. 아래 엔터티는 `index.html`의 마크업과 `CREDITS.md`로 표현되는 **정적 콘텐츠 모델**이며,
스펙의 Key Entities를 구현 가능한 필드로 구체화한 것이다. 마크업 구조는 [contracts/dom-contract.md](./contracts/dom-contract.md),
애니메이션 일정은 [contracts/motion-contract.md](./contracts/motion-contract.md)가 정본이다.

## Entity: Scene (장면)

페이지의 스크롤 단위. 5개(Hero 1 + 장소 4)가 고정된 순서로 존재한다.

| 필드 | 설명 | 규칙 |
|---|---|---|
| `index` | 0~4 | 0 = Hero, 1~4 = 장소 순서(설악산, 제주, 순천만, 보성) |
| `id` | 앵커 id | `hero`, `seoraksan`, `jeju`, `suncheon-bay`, `boseong-tea-fields` (`contracts/dom-contract.md` 참고) |
| `kind` | `hero` \| `place` | |
| `layout` | 배치 변형 키 | 장소마다 서로 다름(이웃 장소끼리 반드시 다름). Hero는 `hero` |
| `photo` | → Photo | 정확히 1개 대표 사진 |

## Entity: Hero

| 필드 | 값 | 규칙 |
|---|---|---|
| `title` | 한국의 결 | `h1`, 원문 그대로 |
| `eyebrow` | LANDSCAPES OF KOREA | 영문 표기, `lang="en"` |
| `lead` | 사용자 제공 리드문 3문장 | 축약 금지, 하나의 `p` |
| `photo` | hero-korea | Hero 전용 별도 사진 |

## Entity: Place (장소)

| 필드 | 설명 | 규칙 |
|---|---|---|
| `nameKo` | 장소 이름 | 설악산 / 제주 / 순천만 / 보성 녹차밭 |
| `nameEn` | 영문 이름 | SEORAKSAN / JEJU / SUNCHEON BAY / BOSEONG TEA FIELDS, `lang="en"` |
| `navLabel` | 내비게이션 표기 | 설악산 / 제주 / 순천만 / 보성 녹차밭(좁은 화면에서도 줄이지 않고 가로 스크롤 허용) |
| `headline` | 한 줄 제목 | 원문 그대로 |
| `body[0..1]` | 본문 2문단 | 원문 그대로, 서로 다른 길이. 개수는 정확히 2 |
| `keywords[0..2]` | 키워드 3개 | `ul > li`. 스펙 허용 범위는 2~3개이며 제공 원문은 3개 |
| `photo` | → Photo | 1장 |
| `layout` | 배치 변형 | 아래 "배치 변형" 표 |

### 장소 콘텐츠 원본 위치

콘텐츠 텍스트의 정본은 [content.md](./content.md)다(사용자 제공 원문을 그대로 보관). `index.html`에는 그 문자열을 **한 글자도 바꾸지 않고** 그대로 옮긴다(FR-004).
검증 방법: `quickstart.md` A3 — `content.md`의 각 필드를 공백 정규화해 대응하는 DOM 요소 텍스트와 비교한다(불일치 0).

### 배치 변형 (FR-010, SC-005)

| 장소 | 패널 가로 | 패널 세로 | 장소명 위치·정렬 | 패널 폭 | 비고 |
|---|---|---|---|---|---|
| 설악산 | 오른쪽 | 가운데 | 왼쪽 하단, 왼쪽 정렬, 가장 큼 | 42rem | |
| 제주 | 왼쪽 | 위쪽 치우침 | 오른쪽 하단, 오른쪽 정렬 | 40rem | 설악산과 좌우·정렬이 모두 반대 |
| 순천만 | 오른쪽 | 아래쪽 치우침, 넓은 바깥 여백 | 왼쪽 상단, 왼쪽 정렬 | 38rem | 제주와 좌우·세로가 다름 |
| 보성 녹차밭 | 왼쪽 | 가운데 아래 | 오른쪽 상단, 오른쪽 정렬 | 44rem | 순천만과 좌우·세로·폭이 다름 |

이웃한 두 장소는 항상 패널 가로 위치가 다르며, 세로 위치·장소명 위치·폭 중 둘 이상이 다르다.

## Entity: Photo (사진)

| 필드 | 설명 | 규칙 |
|---|---|---|
| `slug` | 파일 기본 이름 | `hero-korea`, `seoraksan`, `jeju`, `suncheon-bay`, `boseong-tea-fields` |
| `files` | 파일 2개 | `assets/images/<slug>-1280.webp`, `assets/images/<slug>-2400.webp` |
| `width`, `height` | 변환 결과의 실제 픽셀 값 | `<img width height>`와 일치, CSS `aspect-ratio` 보조 |
| `alt` | 한국어 대체 텍스트 | 실제로 선택한 사진을 보고 풍경을 구체적으로 설명(예: 지명이 아닌 보이는 요소: 능선, 안개, 물길 등) |
| `credit` | → Credit | 정확히 1개 |

검증 규칙: 모든 `files`가 실제 존재하고 WebP로 디코딩되며, `naturalWidth > 0`이어야 한다. 외부 URL 참조 0개.

## Entity: Credit (출처 기록)

사진 1장당 1개(파일은 2개지만 원본은 같으므로 한 기록으로 두 파일 경로를 모두 기록한다).

| 필드 | 설명 | 규칙 |
|---|---|---|
| `files` | 프로젝트 안 파일 경로(2개) | `./assets/images/...` |
| `author` | 촬영자 또는 제공 기관 | 상세 페이지에 적힌 이름 그대로 |
| `sourceUrl` | 원본 사진 상세 페이지 URL | 사진 파일 URL이 아니라 상세 페이지 |
| `license` | 라이선스 이름과 URL | 허용 목록: CC0, PDM, CC BY, CC BY-SA, Unsplash License, Pexels License(조건 확인 시) |
| `checkedOn` | 확인한 날짜 | `YYYY-MM-DD`, 상세 페이지를 연 날 |
| `modification` | 변경 사항 | "크기 조정 및 WebP 변환" 등 (CC 표기 요구 충족) |

형식은 [contracts/credits-format.md](./contracts/credits-format.md)를 따른다. footer에는 같은 정보 중 `author`, `license`, `sourceUrl`을
사진마다 한 줄로 요약한다(스펙 clarification).

## Entity: FinalCTA (마지막 구간)

| 필드 | 값 |
|---|---|
| `title` | 오래 보고 싶은 풍경은 천천히 남습니다 (`h2`) |
| `text` | 사용자 제공 안내 문장 2문장 |
| `button` | "처음 풍경부터 다시 보기" — `<a href="#hero">` (pill, 흰 배경) |
| `footer` | 사진 출처 요약 5줄 + `CREDITS.md` 링크 + 소프트웨어 고지(GSAP) + 작은 저작권/안내 문구 |

## 관계

```text
Hero ──1:1── Photo ──1:1── Credit
Place ─1:1── Photo ──1:1── Credit      (Place × 4)
Scene = Hero | Place                    (순서 고정: Hero → 설악산 → 제주 → 순천만 → 보성)
FinalCTA ── footer 가 모든 Credit 을 요약 표기
```

## 상태 전이 (표현 상태)

콘텐츠는 불변이며 사용자 입력으로 바뀌는 데이터는 없다. 표현 상태만 존재한다.

| 상태 | 조건 | 결과 |
|---|---|---|
| `flow` | JS 없음, 또는 stage 조건 불충족(좁음·낮음·모션 감소), 또는 GSAP 로드 실패 | 일반 세로 문서. 이미지 다음 본문 |
| `stage` | stage 조건 충족 + GSAP 로드 성공 | pinned stage + master timeline + 라벨 앵커 |

`stage` ↔ `flow`는 매체 조건이 바뀔 때(창 크기 조절, 모션 설정 변경) 자동 전환되며 `stage`에서 만든 요소는 모두 `revert`된다.

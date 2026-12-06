# DOM Contract: index.html 구조

`index.html`, `styles.css`, `script.js`가 공유하는 마크업 계약이다. 구현이 이 계약을 따르면 CSS·JS·검증 스크립트가 서로를 가정 없이 쓸 수 있다.

## 1. 문서 골격

```text
<html lang="ko">                      ← <head> 인라인 한 줄이 'js' 클래스를 추가(없으면 일반 문서)
<head>
  meta charset, viewport, title("한국의 결 — LANDSCAPES OF KOREA"), description
  <link rel="stylesheet" href="./styles.css">
  <script> (인라인 한 줄: document.documentElement.classList.add('js') )
  <script defer src="./assets/vendor/gsap.min.js">
  <script defer src="./assets/vendor/ScrollTrigger.min.js">
  <script defer src="./script.js">
<body>
  <a class="skip-link" href="#main">본문으로 건너뛰기</a>
  <header class="site-nav"> <nav aria-label="장소 바로가기"> <ul> ... 4 links ... </ul> </nav> </header>
  <main id="main">
    <div class="journey">                       ← pin 범위. 앵커(JS 생성)도 이 안에 놓인다
      <div class="stage">                       ← 유일한 pin 대상
        <section id="hero"  class="scene scene--hero" ...>
        <section id="seoraksan" class="scene scene--place" data-layout="seoraksan" ...>
        <section id="jeju" ...>
        <section id="suncheon-bay" ...>
        <section id="boseong-tea-fields" ...>
      </div>
    </div>
    <section id="outro" class="outro" aria-labelledby="outro-title"> CTA </section>
  </main>
  <footer class="site-footer"> ... </footer>
</body>
```

- 모든 경로는 `./`로 시작하는 상대 경로이거나 `#id`다. `<base>`, `/assets/...`, `http(s)://` 이미지·스타일·스크립트 참조는 없다
  (footer의 사진 원문 링크는 `<a href="https://...">` 외부 **링크**이며 리소스 로딩이 아니다).
- `js` 클래스 인라인 스크립트는 파일 맨 앞쪽 `<head>`에 둔다. GSAP/ScrollTrigger 로드 실패 시 `script.js`가 `js` 클래스를 제거한다.
- 스크립트 로드 순서: gsap → ScrollTrigger → script.js (`defer`가 순서를 보장).

## 2. 장면(Scene) 마크업 — 장소

```html
<section id="seoraksan" class="scene scene--place" data-layout="seoraksan" data-label="seoraksan"
         aria-labelledby="seoraksan-title">
  <figure class="scene__media">
    <img class="scene__img" src="./assets/images/seoraksan-2400.webp"
         srcset="./assets/images/seoraksan-1280.webp 1280w, ./assets/images/seoraksan-2400.webp 2400w"
         sizes="100vw" width="W" height="H" alt="(실제 사진 내용을 설명하는 한국어 문장)" loading="lazy" decoding="async">
  </figure>

  <div class="scene__content">
    <div class="scene__titles">                                    ← 번호 + 이름 + 한 줄 제목 묶음(국소 scrim·정렬 단위)
      <p class="scene__index" aria-hidden="true">01</p>            ← 장식 번호
      <h2 class="scene__name" id="seoraksan-title">
        <span class="line"><span class="line__inner">설악산</span></span>
        <span class="line"><span class="line__inner scene__name-en" lang="en">SEORAKSAN</span></span>
      </h2>
      <p class="scene__headline"><span class="line"><span class="line__inner">바위 능선 사이로 계절이 지나가는 산</span></span></p>
    </div>

    <div class="scene__panel">                                     ← 반투명 읽기 패널
      <p>본문 1 …</p>
      <p>본문 2 …</p>
      <ul class="scene__keywords" aria-label="풍경 키워드">
        <li>암봉과 계곡</li><li>사계절</li><li>깊은 숲</li>
      </ul>
    </div>
  </div>
</section>
```

필수 규칙:

| 규칙 | 값 |
|---|---|
| 섹션 `id` | `hero`, `seoraksan`, `jeju`, `suncheon-bay`, `boseong-tea-fields` (이 순서가 DOM·화면·읽기 순서) |
| `data-layout` | 장소별 서로 다른 값(`data-model.md` 배치 변형 표). CSS가 이 속성으로 변형 |
| `data-label` | timeline 라벨 이름. `hero`, `seoraksan`, … 와 동일 |
| 제목 | 장면당 `h2` 1개(Hero는 `h1`). 장소 이름(국문)과 영문을 같은 제목 안에 두되 영문은 `lang="en"` |
| 본문 | 패널 안 `p` 정확히 2개(장소). 키워드 `li` 3개(원문 기준) |
| 이미지 | `width`·`height` 필수, `alt` 비어 있지 않음, `srcset` 2종. Hero만 `fetchpriority="high"`·`loading` 생략(eager), 나머지 `loading="lazy"` |
| 숨김 금지 | 장면·텍스트에 `visibility:hidden`, `display:none`, `aria-hidden`을 적용하지 않는다(장식 번호 제외) |
| 포커스 가능 요소 | 장면 안에는 없다. 포커스 가능한 요소는 skip link, 내비 링크 4개, CTA 버튼, footer 링크뿐 |

## 3. Hero 마크업

```html
<section id="hero" class="scene scene--hero" data-label="hero" aria-labelledby="hero-title">
  <figure class="scene__media"><img class="scene__img" … alt="…" fetchpriority="high"></figure>
  <div class="scene__content">
    <p class="scene__eyebrow" lang="en">LANDSCAPES OF KOREA</p>
    <h1 class="scene__name scene__name--hero" id="hero-title"><span class="line"><span class="line__inner">한국의 결</span></span></h1>
    <p class="scene__lead">산의 능선과 섬의 바람, … 네 장소의 빛과 계절을 만나보세요.</p>
  </div>
</section>
```

Hero 리드문은 `content.md`의 `hero.lead`(사용자 원문 3문장)를 하나의 `p`에 그대로 넣는다. 이 문서 예시 마크업의 `…`는 생략 표기일 뿐이며 실제 문구는 모두 `content.md`를 한 글자도 바꾸지 않고 복사한다. 리드문도 17~20px 이상, 행간 1.65 이상이며 국소 scrim/패널로 대비를 확보한다.

## 4. 내비게이션

```html
<nav aria-label="장소 바로가기">
  <ul>
    <li><a href="#seoraksan">설악산</a></li>
    <li><a href="#jeju">제주</a></li>
    <li><a href="#suncheon-bay">순천만</a></li>
    <li><a href="#boseong-tea-fields">보성 녹차밭</a></li>
  </ul>
</nav>
```

- 높이 56px, 배경 canvas(알파 가능), 사이트 이름 링크("한국의 결" → `#hero`)를 왼쪽에 둘 수 있다(선택).
- 현재 장소 링크에 `aria-current="location"`을 붙이고, CSS는 표면 lift(surface-2) + 앞쪽 작은 점으로 표시한다. 색에만 의존하지 않는다.
- Hero 구간에서는 어떤 링크에도 `aria-current`가 없다.
- stage 모드에서는 링크가 가리키는 `id`가 JS가 만든 앵커(아래 §5)에 있으며, 링크 동작은 브라우저 기본 해시 이동이다.
- 좁은 화면: 4개 링크가 한 줄 가로 스크롤 행. 각 링크 최소 높이 44px.

## 5. JS가 만드는 요소 (stage 모드에서만 존재)

| 요소 | 규칙 |
|---|---|
| 라벨 앵커 `a.journey__anchor` ×5 | `.journey` 직계 자식, `position:absolute; left:0; width:1px; height:1px`, `aria-hidden="true"`·`tabindex="-1"`. `top`은 라벨 시각 × `innerHeight`(px). 섹션에서 옮겨 온 `id`를 가진다 |
| 섹션의 `id` 이동 | stage 진입 시 섹션 `id`를 앵커로 옮기고 `data-scene-id`에 보관. `revert` 시 되돌림 |
| `.journey`의 높이 | ScrollTrigger pin spacer가 만든다. `.journey`는 `position: relative` |
| `.is-active` 표시 클래스 | 현재 장면 섹션에 부여(스타일 훅, 접근성 정보 아님) |

`revert` 후 DOM은 JS 실행 전과 동일해야 한다(`id` 복원, 앵커·인라인 스타일·클래스 제거).

## 6. 마지막 구간과 footer

```html
<section id="outro" class="outro" aria-labelledby="outro-title">
  <h2 id="outro-title">오래 보고 싶은 풍경은 천천히 남습니다</h2>
  <p>네 개의 장면을 지나며 … 또 다른 얼굴로 기다리고 있습니다.</p>
  <a class="btn btn--primary" href="#hero">처음 풍경부터 다시 보기</a>
</section>

<footer class="site-footer">
  <h2 class="visually-hidden">사진 출처</h2>
  <ul class="credits"> <li>(사진명) — (촬영자), (라이선스), <a href="원본 상세 URL">원본 페이지</a></li> ×5 </ul>
  <p>전체 기록: <a href="./CREDITS.md">CREDITS.md</a></p>
  <p>연출: GSAP · ScrollTrigger (<a href="https://gsap.com/standard-license">GreenSock Standard License</a>)</p>
</footer>
```

- CTA는 button 모양의 **링크**다. Enter로 실행되고 페이지 맨 위로 이동한다(stage 모드에서는 `#hero` 앵커 `top: 0`).
- footer 텍스트는 ink-muted(#999 이상 대비)이며 크기 13px 이상, 링크는 밑줄 표시.

## 7. CSS 훅 요약

| 훅 | 설명 |
|---|---|
| `html.js` | JS 사용 가능 표시. stage 레이아웃 CSS는 `.js` + stage 미디어 쿼리 안에서만 적용 |
| `@media (min-width:1024px) and (min-height:600px) and (prefers-reduced-motion:no-preference)` | stage 조건. `script.js`의 문자열과 동일해야 한다 |
| `.scene[data-layout="…"]` | 장소별 패널·이름 배치 변형 |
| `.line` / `.line__inner` | mask reveal용 줄 래퍼(`overflow:hidden` / 이동 대상) |
| `.scene__img`, `.scene__panel` | `will-change: transform, opacity` 대상(stage 모드 한정) |
| CSS 변수 | `--canvas`, `--surface-1`, `--surface-2`, `--ink`, `--ink-muted`, `--hairline`, `--accent-blue`, `--radius-xl`, `--radius-pill`, `--space-*`(5px 기반) |

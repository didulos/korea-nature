<!--
Sync Impact Report
- Version change: (unversioned template) → 1.0.0
- Modified principles: none renamed (all placeholders replaced; initial adoption)
- Added sections: Core Principles I–VII, 기술 제약 및 배포 (Additional Constraints),
  개발 워크플로 및 품질 게이트 (Development Workflow), Governance
- Removed sections: none
- Templates requiring updates: none modified by this command (plan/spec/tasks templates read the
  constitution at runtime)
- Follow-up TODOs: none. CREDITS.md and image files do not exist yet; they are produced during
  implementation (see Principle VI).
-->
# 한국 자연 소개 사이트 Constitution

## Core Principles

### I. 단일 페이지 정적 사이트 (NON-NEGOTIABLE)
이 프로젝트는 한국의 아름다운 자연(설악산, 제주, 순천만, 보성 녹차밭)을 소개하는
**단일 페이지 정적 웹사이트**다.

- 로그인, 서버, 데이터베이스, API 서버를 만들거나 요구하는 기능을 추가해서는 안 된다(MUST NOT).
- 결과물은 HTML, CSS, 바닐라 JavaScript와 정적 에셋만으로 동작해야 한다(MUST).
- 불필요한 프레임워크, 번들러 런타임, 서버 의존성을 추가해서는 안 된다(MUST NOT). 의존성을
  추가하려면 그것 없이는 요구사항을 충족할 수 없다는 사유를 plan에 문서화해야 한다(MUST).

근거: 정적 단일 페이지는 배포·유지보수가 가장 단순하고, 콘텐츠와 경험에 집중할 수 있다.

### II. DESIGN.md가 최우선 시각 기준
프로젝트 루트의 `DESIGN.md`는 UI의 최우선 시각 기준이다.

- 색상, 타이포그래피, 간격, 컴포넌트 형태는 `DESIGN.md`의 토큰과 규칙을 따라야 한다(MUST).
- `DESIGN.md` 원본 파일은 어떤 이유로도 수정해서는 안 된다(MUST NOT). 필요한 변형·확장은
  프로젝트 CSS(예: 커스텀 프로퍼티)에서 표현한다.
- `DESIGN.md`와 접근성(Principle IV)·본문 가독성(Principle V)이 충돌하면 접근성과 가독성을
  우선하고, 그 차이를 plan 또는 코드 주석에 기록해야 한다(MUST).

근거: 시각적 일관성의 단일 출처를 유지하고, 원본 디자인 문서를 훼손하지 않기 위함이다.

### III. 상대 경로와 GitHub Project Pages 호환
모든 페이지 경로와 이미지·CSS·JS 경로는 상대 경로를 사용해야 한다(MUST).

- `/images/...`처럼 루트 기준 절대 경로, 하드코딩된 도메인, `<base>`의 루트 가정을 사용해서는
  안 된다(MUST NOT).
- 사이트는 `https://<user>.github.io/<repo>/` 하위 경로에서도 동일하게 동작해야 한다(MUST).
- 앵커 이동은 `#id` 형태의 페이지 내 링크를 사용한다.

근거: Project Pages는 저장소 이름이 URL 하위 경로가 되므로 루트 절대 경로는 깨진다.

### IV. 시맨틱 HTML, 키보드 접근성, 모션 감소 (NON-NEGOTIABLE)
- 문서는 `header`, `nav`, `main`, `section`, `article`, `footer`, 올바른 제목 계층(h1 하나,
  순차적 h2/h3)과 의미 있는 `alt` 텍스트를 사용해야 한다(MUST).
- 모든 상호작용 요소는 키보드만으로 도달·조작 가능해야 하며, 보이는 포커스 표시와 논리적인
  탭 순서를 가져야 한다(MUST). 건너뛰기 링크(skip link)를 제공해야 한다(SHOULD).
- `prefers-reduced-motion: reduce` 사용자에게는 패럴랙스, 고정(pinned) 장면, 자동 전환 등
  과도한 애니메이션을 비활성화하거나 즉시 전환으로 대체해야 하며, 모든 콘텐츠는 모션 없이
  읽을 수 있어야 한다(MUST).
- 본문 텍스트는 배경 대비 WCAG AA 대비비를 충족해야 한다(MUST).

근거: 시각 연출이 콘텐츠 접근을 막아서는 안 된다.

### V. 사진만 나열하지 않는 콘텐츠 우선
이 사이트는 사진 갤러리가 아니라 읽을 수 있는 소개 콘텐츠다.

- Hero 영역은 실제 리드문(도입 문장)을 제공해야 한다(MUST).
- 각 장소(설악산, 제주, 순천만, 보성 녹차밭)는 실제 본문 문단을 **최소 2개** 제공해야
  한다(MUST). Lorem ipsum 등 임시 문구는 최종 결과에 남겨서는 안 된다(MUST NOT).
- 본문은 사진 위의 작은 캡션으로 축소해서는 안 되며(MUST NOT), 읽기 좋은 글자 크기(데스크톱
  기준 약 16–20px 이상)와 행간(약 1.6 이상), 적절한 줄 길이를 갖는 독립적인 디자인 요소로
  다뤄야 한다(MUST). 본문은 이미지 위에 겹칠 경우에도 충분한 대비를 보장해야 한다(MUST).
- 사진 캡션은 보조 정보로만 사용하고 본문을 대체하지 않는다.

근거: 장소의 매력은 사진과 글이 함께 전달할 때 완성된다.

### VI. 실제 사진, 출처 투명성
- 설악산, 제주, 순천만, 보성 녹차밭의 **실제 사진**을 구현 과정에서 온라인에서 직접 찾아
  프로젝트 저장소 안(예: `images/`)으로 내려받아야 한다(MUST).
- placeholder 이미지, 임의의 단색 박스, 외부 이미지 hotlink(원격 URL 직접 참조)를 최종
  결과에 남겨서는 안 된다(MUST NOT). 이미지는 모두 로컬 상대 경로로 참조한다.
- 재사용 조건(라이선스)을 확인할 수 있는 사진만 사용해야 한다(MUST). 라이선스가 불명확하거나
  재사용 조건을 확인할 수 없으면 사용해서는 안 된다(MUST NOT).
- 사용한 모든 이미지 파일마다 파일명, 출처, 작가, 원문 URL, 라이선스를 `CREDITS.md`에
  기록해야 한다(MUST). 라이선스가 요구하는 표기(attribution)는 `CREDITS.md`와 필요한 경우
  페이지에도 반영한다.
- 이미지는 웹용으로 크기·용량을 최적화하고(SHOULD), `width`/`height` 또는 동등한 방법으로
  레이아웃 이동을 막으며, 첫 화면 밖 이미지는 지연 로딩한다(SHOULD).

근거: 출처 불명 이미지는 저작권 위험이며, 로컬 파일만이 배포 후에도 안정적이다.

### VII. 연속적인 스크롤 경험, 모바일 단순화
- 데스크톱에서는 강한 스크롤 인터랙션(스크롤 연동 전환, 고정 장면, 패럴랙스 등)을 제공해야
  한다(MUST). 단, 장면 사이가 끊기거나 강제로 튀어서는 안 되며(MUST NOT), 연속적인 스크롤
  감각을 유지해야 한다. 스크롤 하이재킹(휠/터치 가로채기, 강제 스냅으로 인한 점프)은 금지한다.
- 모바일(좁은 뷰포트·터치)에서는 읽기 쉬운 일반 세로 흐름과 단순한 전환으로 fallback할 수
  있다(MAY). fallback 상태에서도 모든 콘텐츠와 이미지가 누락 없이 제공되어야 한다(MUST).
- JavaScript가 실행되지 않아도 모든 콘텐츠는 읽을 수 있어야 한다(점진적 향상, SHOULD).
- 스크롤 효과는 `transform`/`opacity` 위주로 구현하고 메인 스레드를 막지 않도록
  `IntersectionObserver`, CSS scroll-driven animation 등을 우선 검토한다(SHOULD).

근거: 몰입감은 유지하되, 읽기와 기기 호환성을 해치지 않기 위함이다.

## 기술 제약 및 배포

- **스택**: 정적 HTML/CSS/바닐라 JS. 빌드 단계가 필요하다면 산출물을 저장소에 커밋해 별도의
  서버·CI 없이도 배포 가능해야 한다.
- **구조**: 저장소 루트(또는 Pages가 지정한 폴더)의 `index.html`이 진입점이며, 에셋은
  상대 경로로 참조한다. 최종 결과는 GitHub Pages에서 추가 설정 없이 바로 배포 가능해야 한다(MUST).
- **금지**: 서버 런타임, DB, 로그인/인증, 자체 API, 서버 사이드 렌더링, 사용자 데이터 수집.
- **외부 리소스**: 이미지는 반드시 로컬. 폰트·스크립트 등 외부 CDN 의존은 최소화하며, 사용 시
  장애 시에도 콘텐츠가 읽히는 fallback을 제공해야 한다(MUST).
- **성능**: 데스크톱·모바일 모두에서 첫 화면이 빠르게 표시되고, 스크롤 시 눈에 띄는 끊김이
  없어야 한다(SHOULD).

## 개발 워크플로 및 품질 게이트

- 모든 spec/plan/tasks는 이 Constitution과의 적합성을 검토해야 한다(MUST).
- 변경을 완료로 표시하기 전에 다음을 확인한다.
  1. `DESIGN.md`가 수정되지 않았다(`git diff`로 확인).
  2. 모든 경로가 상대 경로이며 하위 경로(`/<repo>/`)에서 동작한다.
  3. 키보드만으로 전체 페이지를 탐색할 수 있고 제목 계층·`alt`가 올바르다.
  4. `prefers-reduced-motion: reduce` 환경에서 콘텐츠가 모두 보이고 과도한 모션이 없다.
  5. Hero 리드문과 4개 장소별 본문 2개 이상이 실제 콘텐츠로 존재한다.
  6. placeholder, 단색 박스, 외부 이미지 hotlink가 없다.
  7. 모든 이미지가 `CREDITS.md`에 파일별 출처·작가·원문 URL·라이선스와 함께 기록되어 있다.
  8. 데스크톱 스크롤이 끊김·강제 점프 없이 연속적이며, 모바일은 일반 세로 흐름으로 읽힌다.
- 복잡성(새 의존성, 새 구조)은 정당화되어야 하며, 가장 단순한 해법을 우선한다.

## Governance

이 Constitution은 프로젝트의 다른 모든 관행과 문서에 우선한다. 단, `DESIGN.md`는 Principle II가
정한 범위에서 시각 기준으로 계속 유효하다.

- **개정 절차**: 변경은 `/speckit-constitution`으로 제안·기록하며, 변경 사유와 영향받는
  spec/plan/tasks 목록을 Sync Impact Report에 남긴다. 원칙을 삭제·재정의하면 기존 산출물의
  마이그레이션 계획을 함께 제시해야 한다.
- **버전 정책**: 유의적 버전을 따른다. MAJOR는 하위 호환되지 않는 원칙 제거·재정의, MINOR는
  원칙/섹션 추가 또는 지침의 실질적 확장, PATCH는 문구 명확화·오탈자 수정이다.
- **준수 검토**: 모든 plan, 구현 리뷰, 배포 전에 위 "개발 워크플로 및 품질 게이트"로 준수
  여부를 확인한다. 위반은 수정하거나, 예외 사유를 문서화하고 Constitution 개정을 거쳐야 한다.
- **런타임 지침**: 시각 기준은 `DESIGN.md`, 이미지 출처는 `CREDITS.md`를 참조한다.

**Version**: 1.0.0 | **Ratified**: 2026-12-06 | **Last Amended**: 2026-12-06

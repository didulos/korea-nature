# Credits Format Contract: CREDITS.md 와 footer 표기

사진 출처 기록의 형식 계약이다(헌법 VI, 스펙 FR-006·FR-030, clarification 1). 구현자는 이 형식으로 `CREDITS.md`를 만들고, 검증 스크립트는
이 형식을 파싱해 파일 존재·필드 누락·footer 일치를 점검한다.

## 1. CREDITS.md 구조

```markdown
# Credits

이 문서는 사이트에 사용된 모든 사진과 소프트웨어의 출처를 기록합니다.

## 사진

### hero-korea
- 프로젝트 파일: `./assets/images/hero-korea-2400.webp`, `./assets/images/hero-korea-1280.webp`
- 촬영자/제공 기관: <상세 페이지에 적힌 이름>
- 원본 사진 상세 페이지: <https://commons.wikimedia.org/wiki/File:...>
- 라이선스/사용 조건: <라이선스 이름> (<라이선스 URL>)
- 확인한 날짜: YYYY-MM-DD
- 변경 사항: 크기 조정(장변 2400px/1280px) 및 WebP 변환. 내용 수정 없음.
- 표기 문구: "<사진 제목>" by <작가>, <라이선스> (필요한 경우)

### seoraksan
(같은 형식)

### jeju
### suncheon-bay
### boseong-tea-fields

## 소프트웨어

### GSAP / ScrollTrigger 3.15.1
- 프로젝트 파일: `./assets/vendor/gsap.min.js`, `./assets/vendor/ScrollTrigger.min.js`
- 제공: GreenSock (<https://gsap.com>)
- 라이선스: GreenSock Standard "no charge" License (<https://gsap.com/standard-license>)
- 확인한 날짜: YYYY-MM-DD
- 변경 사항: 없음(npm 패키지 `gsap@3.15.1`의 `dist/` 파일 그대로)

## 디자인 참고

- 시각 기준: 프로젝트의 `DESIGN.md`(수정하지 않음).
- 스크롤 연출 아이디어 참고: Awwwards "Scroll Room — Kiko Deep Beauty"(<https://www.awwwards.com/inspiration/scroll-room-kiko-deep-beauty>).
  코드·이미지·로고·브랜드 요소는 사용하지 않았습니다.
```

### 필드 규칙

| 필드 | 필수 | 규칙 |
|---|---|---|
| 프로젝트 파일 | 예 | 2개 해상도 경로를 모두 적고, 실제 존재해야 함 |
| 촬영자/제공 기관 | 예 | 상세 페이지 표기 그대로. "알 수 없음"은 허용하지 않음(→ 해당 사진 사용 불가) |
| 원본 사진 상세 페이지 | 예 | 파일 직링크가 아닌 상세 페이지 URL. 열람 가능해야 함 |
| 라이선스/사용 조건 | 예 | 허용 목록: CC0, PDM, CC BY(버전), CC BY-SA(버전), Unsplash License, Pexels License. NC·ND·불명은 불가 |
| 확인한 날짜 | 예 | `YYYY-MM-DD`, 상세 페이지를 직접 연 날 |
| 변경 사항 | 예 | 크기 조정·변환 등 |
| 표기 문구 | 라이선스가 요구할 때 | CC BY 계열은 작가·제목·라이선스 표기 |

## 2. footer 표기 형식

footer(`ul.credits`)는 사진마다 한 줄이다. CREDITS.md와 **작가·라이선스·원본 URL이 일치**해야 한다.

```text
<사진 용도> — <촬영자>, <라이선스 이름> · 원본 페이지  (예: "설악산 — Jane Doe, CC BY-SA 4.0 · 원본 페이지")
```

- "원본 페이지"는 상세 페이지로 가는 `<a>`이며 새 탭 열기를 강제하지 않는다.
- 줄 수 = 사진 수(5). 사진을 바꾸면 CREDITS.md와 footer를 함께 갱신한다.
- 라이선스가 요구하면 라이선스 이름은 URL로 연결한다.
- 하단에 `CREDITS.md`로 가는 상대 링크(`./CREDITS.md`)와 GSAP 고지를 둔다.

## 3. 검증 규칙 (quickstart에서 실행)

1. `assets/images/*.webp` 파일마다 CREDITS.md의 "프로젝트 파일" 목록에 있다(고아 파일 없음).
2. CREDITS.md의 모든 경로가 실제 파일로 존재한다.
3. 모든 사진 항목에 필수 필드 6개가 있고 URL 형식이 올바르다.
4. 라이선스 값이 허용 목록에 속한다.
5. footer의 줄 수 = 사진 수이고, 각 줄의 작가 이름과 라이선스가 CREDITS.md와 일치한다.
6. `index.html`에 `http://`·`https://`로 시작하는 `src`/`srcset`/`href`(stylesheet) 리소스 참조가 없다.

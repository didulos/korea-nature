# Motion Contract: master timeline

데스크톱 stage 모드의 모든 움직임은 **하나의 pinned stage**와 **하나의 master timeline**에 들어간다. 이 문서의 수치가 정본이며
`script.js`와 검증 스크립트가 같은 값을 쓴다. 단위는 **U = 뷰포트 높이 1개 분량의 스크롤 거리**다
(`1U = window.innerHeight`px). timeline의 시간 1 = 스크롤 1U.

## 1. 활성 조건

```text
(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)
```

- CSS `@media`와 `script.js`의 `gsap.matchMedia()`가 같은 문자열을 쓴다. 조건 불충족 시 timeline·ScrollTrigger·앵커·인라인 스타일을 모두 `revert`한다.
- GSAP 또는 ScrollTrigger가 로드되지 않았거나 등록에 실패하면 `html.js`를 제거해 일반 문서로 둔다.

## 2. ScrollTrigger 설정

| 옵션 | 값 | 이유 |
|---|---|---|
| 개수 | **1개**(`.stage` pin) | 장소별 pin 금지 |
| `trigger` | `.journey` | |
| `start` | `"top top"` | |
| `end` | `() => "+=" + D * window.innerHeight` (D = 14.8) | 함수형이라 리사이즈 시 재계산 |
| `pin` | `.stage` | `pinSpacing: true`(기본) |
| `scrub` | `1.2` | 1~1.5 범위. 입력을 약 1.2초로 부드럽게 따라옴 |
| `anticipatePin` | `1` | pin 진입 시 흔들림 완화 |
| `invalidateOnRefresh` | `true` | 함수형 값 재계산 |
| timeline `defaults.ease` | `"none"` | scrub 구간에서 갑작스러운 가속·감속 금지 |
| `snap` / `normalizeScroll` / 휠·터치 이벤트 핸들러 / `scrollTo` | **사용 안 함** | 스냅·하이재킹·강제 이동 금지 |
| 갱신 | `document.fonts.ready` 후, 모든 `img.decode()` 후, `load` 후 `ScrollTrigger.refresh()` | 폰트·이미지 로딩 후 위치 재계산 |

pin 구간 이후(`D`를 지난 뒤)에는 pin이 풀려 `#outro`와 footer가 일반 스크롤로 올라온다.

## 3. 장면 일정표 (단위 U)

전환 길이 **T = 1.2**, 장소 읽기 유지 **H = 2.2**(본문 완전 표시 후 전환 시작 전), Hero 유지 **1.2**.

| 구간 | 시작 | 끝 | 내용 |
|---|---|---|---|
| Hero 유지 | 0 | 1.2 | Hero 텍스트 완전 표시, 사진 느리게 확대 |
| 전환 0 (Hero→설악산) | 1.2 | 2.4 | |
| 설악산 유지 | 2.4 | 4.6 | **라벨 `seoraksan` = 2.4** |
| 전환 1 (설악산→제주) | 4.6 | 5.8 | |
| 제주 유지 | 5.8 | 8.0 | **라벨 `jeju` = 5.8** |
| 전환 2 (제주→순천만) | 8.0 | 9.2 | |
| 순천만 유지 | 9.2 | 11.4 | **라벨 `suncheon-bay` = 9.2** |
| 전환 3 (순천만→보성) | 11.4 | 12.6 | |
| 보성 유지 | 12.6 | 14.8 | **라벨 `boseong-tea-fields` = 12.6**, 끝에서 pin 해제 |

- 라벨 `hero` = 0. **D = 14.8U**.
- 읽기 요구 충족: 각 장소의 본문 패널은 유지 구간 시작(= 라벨)에서 완전히 표시되고 **2.2U ≥ 2U** 동안 전환·퇴장이 시작되지 않는다(FR-011, SC-003).
- 속도 점검: 일반 휠 한 칸(약 100px)은 약 0.1U다. 전환 하나(1.2U)를 한 번에 끝내려면 휠 약 12칸 이상이 필요하고, 그마저도 scrub 1.2초 관성으로
  나뉘어 진행되므로 "한 번의 휠 동작으로 장면 통째 교체"가 일어나지 않는다.

## 4. 전환 k (시작 tS, 길이 T = 1.2) 안의 트랙

`t = tS + x` 에서 x는 0~1.2. 모든 tween은 `ease:"none"`, transform/opacity만 사용한다.

### 사진(이미지 레이어)

| 대상 | 속성 | 구간 x | 값 |
|---|---|---|---|
| 나가는 사진 | scale | 0 → 1.2 | 1.06 → 1.28 |
| 나가는 사진 | opacity | 0.45 → 0.75 (T의 37.5~62.5%) | 1 → 0 |
| 들어오는 사진 | scale | 0 → 1.2 | 0.85 → 1.00 (시작값은 0.80~0.90에서 시각 조정) |
| 들어오는 사진 | opacity | 0.45 → 0.75 (T의 37.5~62.5%) | 0 → 1 |

- **겹침 구간**: 두 사진은 **같은 구간** x = 0.45~0.75에서 맞바꿔 페이드한다 = **0.30U = T의 25%**(공칭). 검증 기준인 "두 opacity가 모두 > 0.05"로 재면 약 0.27U = **T의 22.5%**다. 두 방식 모두 요구 20~30% 이내다. 구간 안에서 두 opacity의 합은 항상 1이라 검은 캔버스가 비치지 않는다(T039 시각 조정: 처음 안은 나가는 0~0.78·들어오는 0.43~1.2처럼 길게 겹쳐 중간에 합이 0.45까지 떨어져 화면이 어두워졌다).
- 들어오는 사진은 전환 시작 전(opacity 0)에 이미 scale 0.85 상태로 대기한다. 나가는 사진이 완전히 사라진 뒤에도 들어오는 사진은 x=1.2까지 계속 확대되어 "장면 안으로 들어가는" 연속감을 만든다.
- 유지 구간에서 사진 scale: 1.00 → 1.06(느린 전진감, 선형). 유지 구간과 전환 구간의 scale 값이 끊기지 않게 이어진다.

### 시차 (parallax)

| 레이어 | 이동 | 구간 | 값 |
|---|---|---|---|
| 배경 사진 | `yPercent` | 장면 등장 시작 ~ 퇴장 끝 | +3 → −3 |
| 전경 장소명(`.scene__name`) | `y` | 같은 구간 | +40px → −40px (배경보다 큰 이동량) |
| 전경 패널(`.scene__panel`) | `y` | 유지 구간 | 0 → −18px (가독성을 위해 미세하게만) |

### 텍스트 (장면 안, 전환의 x 기준)

| 요소 | 퇴장(나가는 장면) | 등장(들어오는 장면) |
|---|---|---|
| 장소명(`.scene__name .line__inner`) | x 0 → 0.4, `yPercent` 0 → −110 + opacity 1 → 0 | x 0.55 → 0.90, `yPercent` 110 → 0 (mask reveal) |
| 한 줄 제목 | x 0 → 0.4, 같은 방식 | x 0.70 → 1.05 |
| 읽기 패널 | x 0 → 0.4, opacity 1 → 0, `y` 0 → −30px | x 0.80 → 1.20, opacity 0 → 1, `y` 40px → 0 |
| 키워드 칩 | 패널과 함께 | 패널 등장 후 x 0.95 → 1.20, 칩별 0.06 간격 |

- 퇴장 텍스트는 x=0.4에 모두 사라지고, 등장 텍스트는 x=0.55에 시작한다. 두 텍스트가 동시에 읽히는 구간이 없다(약 0.15U 비는 구간은 사진 전환이 채움).
- 모든 텍스트는 x=1.2(= 유지 구간 시작)에 완전히 표시된다. 등장 → 유지 → 퇴장이 하나의 timeline 위에서 겹쳐 배치된다.
- Hero 텍스트는 t=0에 이미 완전히 표시되어 있으며(등장 tween 없음) t=1.2에서 같은 방식으로 퇴장한다.
- 마지막 장면(보성)은 퇴장 tween이 없다. pin이 풀리며 장면이 일반 스크롤로 올라간다.

## 5. 현재 장소 표시

- `ScrollTrigger`의 `onUpdate`(또는 timeline `progress`)로 현재 시각 `t = progress × D`를 구하고, 활성 장소를 정한다.

| t 범위 | 활성 링크 |
|---|---|
| < 1.8 (Hero 유지 + 전환 0의 절반) | 없음 |
| 1.8 ≤ t < 5.2 | 설악산 |
| 5.2 ≤ t < 8.6 | 제주 |
| 8.6 ≤ t < 12.0 | 순천만 |
| t ≥ 12.0 | 보성 녹차밭 |

  (각 경계는 해당 전환의 중간 지점 = tS + 0.6)

- pin 해제 후 `#outro`/footer 구간에서는 마지막 장소 표시를 해제한다(`aria-current` 제거).
- 일반 문서(flow) 모드에서는 `IntersectionObserver`가 화면 중앙에 가장 가까운 장면을 활성으로 표시한다.

## 6. 성능·안정성 계약

| 항목 | 규칙 |
|---|---|
| 애니메이션 속성 | `transform`(x/y/yPercent/scale)과 `opacity`만. `width/height/top/left/margin/filter/backdrop-filter/clip-path` 애니메이션 금지 |
| `will-change` | stage 모드의 `.scene__img`, `.scene__panel`, `.scene__name .line__inner`에만. `flow` 모드·정적 요소에는 없음 |
| 레이아웃 읽기 | 프레임마다 `getBoundingClientRect` 등 레이아웃 읽기 금지(refresh 시점에만) |
| 리사이즈 | ScrollTrigger 자동 refresh + 함수형 `end`/앵커 위치 재계산. 매체 조건 변화 시 `matchMedia`가 revert 후 재생성 |
| 로딩 | 장면 이미지는 `loading="lazy"`여도 stage에서는 모두 뷰포트 안에 있어 즉시 로드된다. 로드/디코딩 완료 후 `refresh()` |
| 오류 처리 | GSAP 미로드 → `js` 제거(일반 문서). 개별 이미지 로드 실패 시 alt가 보이고 레이아웃은 `width/height`로 유지 |

## 7. 검증 가능한 불변식 (quickstart에서 측정)

1. `ScrollTrigger.getAll().length === 1` (stage 모드).
2. pin 요소는 `.stage` 하나.
3. 각 장소 유지 구간 전체(예: `t ∈ [2.4, 4.6]`)에서 해당 장소 패널 opacity = 1이고 다른 장면 텍스트 opacity ≈ 0.
4. 전환 구간에서 두 사진 opacity가 모두 > 0.05인 연속 구간의 길이 ∈ [0.20T, 0.30T].
5. 스크롤 위치를 일정 간격으로 훑을 때 사진 opacity·scale의 인접 샘플 변화량에 급변(점프)이 없다.
6. 1,000px 단위의 큰 스크롤 점프 직후에도 scrub이 끝나면 `t`에 해당하는 올바른 장면이 표시된다.
7. 코드에 `scroll-snap`, `wheel` 리스너, `scrollTo`/`scrollIntoView` 호출이 없다(`grep`).

/* 한국의 결 — script.js
 * 데스크톱 stage 모드에서만 GSAP master timeline을 만든다. 그 밖의 환경(JS 없음, 좁은/낮은 화면,
 * 모션 감소, GSAP 로드 실패)은 일반 세로 문서로 남는다.
 * 하지 않는 것: 스냅 스크롤, 휠/터치 입력 가로채기, 스크립트로 스크롤 위치 강제 이동, 해시 대입.
 * 수치의 정본: specs/001-korea-landscapes-scroll/contracts/motion-contract.md
 */
(function () {
  'use strict';

  var root = document.documentElement;

  // ---- 상수 --------------------------------------------------------------------------------
  // CSS(styles.css)의 stage 미디어 쿼리와 반드시 같은 문자열이어야 한다.
  var STAGE_QUERY =
    '(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)';

  var T = 1.2; // 전환 길이 (단위 U = 뷰포트 높이 1개 분량의 스크롤)
  var HOLD = 2.2; // 장소 읽기 유지 구간(본문 완전 표시 후 전환 시작 전)
  var HERO_HOLD = 1.2; // Hero 유지 구간
  var SCENE_IDS = ['hero', 'seoraksan', 'jeju', 'suncheon-bay', 'boseong-tea-fields'];
  var TOTAL = HERO_HOLD + 4 * T + 4 * HOLD; // 14.8
  var ENTER_SCALE = 0.85; // 들어오는 사진의 시작 scale (0.80~0.90에서 시각 조정)
  var SCRUB = 1.2;
  var XFADE_AT = 0.45; // 교차 페이드 시작(전환 내 x)
  var XFADE_LEN = 0.3; // 교차 페이드 길이 = 전환 T의 25%

  // 전환 k(0..3)의 시작 시각
  function tStart(k) {
    return HERO_HOLD + k * (T + HOLD);
  }
  // 장면 i(0..4)의 라벨 = 텍스트가 완전히 나타나 유지 구간이 시작되는 시각
  function labelOf(i) {
    return i === 0 ? 0 : tStart(i - 1) + T;
  }

  // ---- GSAP 확인 ---------------------------------------------------------------------------
  // 못 불러오거나 플러그인 등록에 실패하면 'js' 클래스를 제거해 일반 문서로 남긴다(stage CSS도 꺼진다).
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
    } catch (err) {
      hasGsap = false;
    }
  }
  if (!hasGsap) root.classList.remove('js');

  // ---- 유틸 ---------------------------------------------------------------------------------
  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  var navLinks = $$('.site-nav a');

  function setCurrentNav(index) {
    // index: 0..3 → 장소 링크, -1 → 없음
    navLinks.forEach(function (a, n) {
      if (n === index) {
        if (a.getAttribute('aria-current') !== 'location') a.setAttribute('aria-current', 'location');
      } else if (a.hasAttribute('aria-current')) {
        a.removeAttribute('aria-current');
      }
    });
  }

  // ---- stage 모드: 하나의 pin + 하나의 master timeline ---------------------------------------
  function buildStage() {
    var journey = $('.journey');
    var stage = $('.stage');
    var scenes = SCENE_IDS.map(function (id) {
      return $('section[data-label="' + id + '"]');
    });
    if (!journey || !stage || scenes.some(function (s) { return !s; })) {
      throw new Error('stage markup missing');
    }

    var parts = scenes.map(function (scene) {
      return {
        el: scene,
        media: $('.scene__media', scene),
        img: $('.scene__img', scene),
        titles: $('.scene__titles', scene),
        index: $('.scene__index', scene),
        nameLines: $$('.scene__name .line__inner', scene),
        headline: $('.scene__headline .line__inner', scene),
        panel: $('.scene__panel', scene),
        chips: $$('.scene__keywords li', scene),
        eyebrow: $('.scene__eyebrow', scene),
        lead: $('.scene__lead', scene)
      };
    });

    // ---- 초기 상태 -----------------------------------------------------------------------
    parts.forEach(function (p, i) {
      if (i === 0) return;
      gsap.set(p.media, { opacity: 0 });
      gsap.set(p.img, { scale: ENTER_SCALE });
      gsap.set(p.titles, { y: 40, opacity: 0 });
      gsap.set(p.index, { yPercent: 110, opacity: 0 });
      gsap.set(p.nameLines, { yPercent: 110 });
      gsap.set(p.headline, { yPercent: 110 });
      gsap.set(p.panel, { opacity: 0, y: 40 });
      gsap.set(p.chips, { opacity: 0, y: 12 });
    });
    gsap.set(parts[0].media, { opacity: 1 });
    gsap.set(parts[0].img, { scale: 1 });

    // ---- master timeline ---------------------------------------------------------------
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: journey,
        start: 'top top',
        end: function () {
          return '+=' + Math.round(TOTAL * window.innerHeight);
        },
        pin: stage,
        scrub: SCRUB,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: updateNav
      }
    });

    function seg(target, from, to, at, dur) {
      var f = Object.assign({}, from);
      var v = Object.assign({}, to, { duration: dur, immediateRender: false });
      tl.fromTo(target, f, v, at);
    }

    parts.forEach(function (p, i) {
      var enterAt = i === 0 ? null : tStart(i - 1); // 이 장면이 들어오는 전환의 시작
      var exitAt = i <= 3 ? tStart(i) : null; // 이 장면이 나가는 전환의 시작
      var holdStart = i === 0 ? 0 : enterAt + T;
      var holdLen = i === 0 ? HERO_HOLD : HOLD;
      var lifeStart = i === 0 ? 0 : enterAt;
      var lifeEnd = exitAt === null ? TOTAL : exitAt + T;

      // 사진 scale: 들어옴 → 느린 전진(유지) → 지나침
      if (i > 0) seg(p.img, { scale: ENTER_SCALE }, { scale: 1 }, enterAt, T);
      seg(p.img, { scale: 1 }, { scale: 1.06 }, holdStart, holdLen);
      if (exitAt !== null) seg(p.img, { scale: 1.06 }, { scale: 1.28 }, exitAt, T);

      // 사진 opacity: 두 사진이 같은 짧은 구간(전환의 x 0.45~0.75 = 25%)에서 맞바꿔 페이드한다.
      // opacity 합이 항상 1이라 검은 캔버스가 비쳐 어두워지는 구간이 없다.
      if (i > 0) seg(p.media, { opacity: 0 }, { opacity: 1 }, enterAt + XFADE_AT, XFADE_LEN);
      if (exitAt !== null) seg(p.media, { opacity: 1 }, { opacity: 0 }, exitAt + XFADE_AT, XFADE_LEN);

      // 배경 시차: 장면 수명 동안 +3% → -3% (이미지에 4% 여유를 둔다)
      seg(p.img, { yPercent: 3 }, { yPercent: -3 }, lifeStart, lifeEnd - lifeStart);

      // 전경 시차: 장소명 묶음 y +40 → -40px
      if (p.titles) seg(p.titles, { y: 40 }, { y: -40 }, lifeStart, lifeEnd - lifeStart);

      // ---- 텍스트 등장 (전환 x 0.55~1.2) ----
      if (i > 0) {
        // 제목 묶음(와 그 국소 scrim)은 장면과 함께 나타나고 사라진다
        seg(p.titles, { opacity: 0 }, { opacity: 1 }, enterAt + 0.55, 0.2);
        seg(p.index, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1 }, enterAt + 0.55, 0.3);
        seg(p.nameLines, { yPercent: 110 }, { yPercent: 0, stagger: 0.06 }, enterAt + 0.55, 0.35);
        seg(p.headline, { yPercent: 110 }, { yPercent: 0 }, enterAt + 0.7, 0.35);
        seg(p.panel, { opacity: 0, y: 40 }, { opacity: 1, y: 0 }, enterAt + 0.8, 0.4);
        p.chips.forEach(function (chip, c) {
          seg(chip, { opacity: 0, y: 12 }, { opacity: 1, y: 0 }, enterAt + 0.95 + c * 0.06, 0.13);
        });
        // 유지 구간: 패널을 아주 조금만 떠오르게 한다 (가독성 우선)
        seg(p.panel, { y: 0 }, { y: -18 }, holdStart, holdLen);
      }

      // ---- 텍스트 퇴장 (전환 x 0~0.4) ----
      if (exitAt !== null) {
        if (i === 0) {
          seg(p.eyebrow, { opacity: 1 }, { opacity: 0 }, exitAt, 0.4);
          seg(p.nameLines, { yPercent: 0 }, { yPercent: -110 }, exitAt, 0.4);
          seg(p.lead, { opacity: 1, y: 0 }, { opacity: 0, y: -30 }, exitAt, 0.4);
        } else {
          seg(p.titles, { opacity: 1 }, { opacity: 0 }, exitAt, 0.4);
          seg(p.index, { yPercent: 0, opacity: 1 }, { yPercent: -110, opacity: 0 }, exitAt, 0.4);
          seg(p.nameLines, { yPercent: 0 }, { yPercent: -110 }, exitAt, 0.4);
          seg(p.headline, { yPercent: 0 }, { yPercent: -110 }, exitAt, 0.4);
          seg(p.panel, { opacity: 1, y: -18 }, { opacity: 0, y: -30 }, exitAt, 0.4);
        }
      }
    });

    // timeline 길이를 정확히 TOTAL로 고정
    tl.set({}, {}, TOTAL);
    if (Math.abs(tl.duration() - TOTAL) > 0.001) {
      console.warn('timeline duration', tl.duration(), '!= TOTAL', TOTAL);
    }

    var st = tl.scrollTrigger;

    // ---- 라벨 앵커: scrollTo 없이 브라우저 기본 해시 이동으로 장면 위치에 도달 ------------------
    var anchors = scenes.map(function (scene, i) {
      var id = scene.getAttribute('id');
      var a = document.createElement('a');
      a.className = 'journey__anchor';
      a.setAttribute('aria-hidden', 'true');
      a.setAttribute('tabindex', '-1');
      scene.removeAttribute('id');
      scene.setAttribute('data-scene-id', id);
      a.id = id;
      journey.appendChild(a);
      return { a: a, i: i };
    });

    function placeAnchors() {
      var vh = window.innerHeight;
      anchors.forEach(function (o) {
        o.a.style.top = Math.round(labelOf(o.i) * vh) + 'px';
      });
    }
    placeAnchors();
    ScrollTrigger.addEventListener('refresh', placeAnchors);

    // ---- 현재 장소 표시 ----------------------------------------------------------------------
    var lastIdx = -2;
    var activeScene = -1;
    function updateNav(self) {
      var s = self || st;
      var pastEnd = window.pageYOffset > s.end + 0.5 * window.innerHeight;
      var t = s.progress * TOTAL;
      var idx = -1; // 장소 인덱스 0..3, -1 = 없음
      if (!pastEnd) {
        for (var k = 0; k <= 3; k++) {
          if (t >= tStart(k) + 0.6) idx = k;
        }
      }
      if (idx !== lastIdx) {
        lastIdx = idx;
        setCurrentNav(idx);
      }
      var sceneIdx = idx + 1; // 활성 장면 (0 = hero)
      if (pastEnd) sceneIdx = -1;
      if (sceneIdx !== activeScene) {
        activeScene = sceneIdx;
        parts.forEach(function (p, i) {
          p.el.classList.toggle('is-active', i === sceneIdx);
        });
      }
    }
    updateNav(st);
    // pin 구간 밖(outro·footer)에서는 ScrollTrigger의 onUpdate가 더 오지 않으므로, 읽기만 하는 passive scroll 리스너로 맞춘다
    // (입력을 가로채거나 스크롤 위치를 바꾸지 않는다)
    var onScroll = function () {
      updateNav(st);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // ---- 로딩 후 refresh ---------------------------------------------------------------------
    var alive = true;
    function refreshLater() {
      if (alive) ScrollTrigger.refresh();
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshLater);
    Promise.all(
      $$('.scene__img').map(function (img) {
        return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      })
    ).then(refreshLater);
    if (document.readyState !== 'complete') window.addEventListener('load', refreshLater, { once: true });

    // ---- 정리 (조건이 깨질 때 matchMedia가 호출) ----------------------------------------------
    return function cleanup() {
      alive = false;
      window.removeEventListener('scroll', onScroll);
      ScrollTrigger.removeEventListener('refresh', placeAnchors);
      anchors.forEach(function (o) {
        if (o.a.parentNode) o.a.parentNode.removeChild(o.a);
      });
      scenes.forEach(function (scene) {
        var id = scene.getAttribute('data-scene-id');
        if (id) {
          scene.setAttribute('id', id);
          scene.removeAttribute('data-scene-id');
        }
        scene.classList.remove('is-active');
      });
      setCurrentNav(-1);
    };
  }

  // ---- 일반 문서(flow) 모드: 현재 장소 표시 + 단순한 등장 전환 ------------------------------------
  // stage 모드와 동시에 켜지지 않는다(아래 syncFlow가 상호 배타로 켜고 끈다).
  function setupFlow(withReveal) {
    var cleanups = [];
    var scenes = $$('.stage > .scene');
    var tracked = scenes.concat($$('#outro'), $$('.site-footer'));

    if ('IntersectionObserver' in window) {
      // 현재 장소 표시: 화면 세로 중앙선과 겹치는 장소 장면
      var hits = new Map();
      var navIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            hits.set(e.target, e.isIntersecting);
          });
          var idx = -1;
          scenes.forEach(function (s, i) {
            if (i > 0 && hits.get(s)) idx = i - 1; // hero(0)는 장소가 아니다
          });
          setCurrentNav(idx);
        },
        { rootMargin: '-50% 0px -50% 0px', threshold: 0 }
      );
      tracked.forEach(function (el) {
        navIO.observe(el);
      });
      cleanups.push(function () {
        navIO.disconnect();
        setCurrentNav(-1);
      });

      // 단순한 등장 전환: 숨김 초기 상태는 JS가 will-reveal 클래스를 붙일 때만 생긴다
      if (withReveal) {
        var targets = $$('.scene__media, .scene__panel, .scene__lead');
        var revealIO = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (e) {
              if (e.isIntersecting) {
                e.target.classList.add('is-visible');
                revealIO.unobserve(e.target);
              }
            });
          },
          { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
        );
        targets.forEach(function (el) {
          el.classList.add('will-reveal');
          revealIO.observe(el);
        });
        cleanups.push(function () {
          revealIO.disconnect();
          targets.forEach(function (el) {
            el.classList.remove('will-reveal', 'is-visible');
          });
        });
      }
    }

    return function () {
      cleanups.forEach(function (fn) {
        fn();
      });
    };
  }

  // ---- 매체 조건에 따라 stage ↔ flow 전환 -------------------------------------------------------
  var stageBuilt = false;
  var flowCleanup = null;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  function syncFlow() {
    if (flowCleanup) {
      flowCleanup();
      flowCleanup = null;
    }
    if (!stageBuilt) flowCleanup = setupFlow(!reduceMQ.matches);
  }
  function listen(mq, fn) {
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn); // 구형 Safari
  }

  if (hasGsap) {
    var mm = gsap.matchMedia();
    mm.add(STAGE_QUERY, function () {
      var cleanup;
      try {
        cleanup = buildStage();
      } catch (err) {
        console.error('stage build failed; falling back to normal flow', err);
        root.classList.remove('js');
        return undefined;
      }
      stageBuilt = true;
      syncFlow(); // stage가 켜졌으니 flow 기능을 끈다
      return function () {
        cleanup();
        stageBuilt = false;
        syncFlow(); // stage가 정리됐으니 flow 기능을 켠다
      };
    });
  }
  listen(reduceMQ, syncFlow); // 실행 중 모션 설정이 바뀌어도 등장 전환을 맞춘다
  syncFlow();
})();

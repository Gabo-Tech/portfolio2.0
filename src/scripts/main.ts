import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const reducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function dismissLoader(): Promise<void> {
  return new Promise((resolve) => {
    const loader = document.getElementById("loader");
    if (!loader) return resolve();
    const minDelay = reducedMotion ? 250 : 900;
    setTimeout(() => {
      loader.classList.add("is-out");
      setTimeout(() => {
        loader.remove();
        resolve();
      }, 900);
    }, minDelay);
  });
}

async function runHeroSequence(): Promise<void> {
  const heroEl = document.getElementById("hero-intro");
  const target = document.getElementById("hero-text");
  if (!heroEl || !target) return;

  let phrases: string[] = [
    "HI, I'M GABRIEL",
    "FULL-STACK JS / TS DEVELOPER",
    "STARTUPS · HEALTHTECH · CYBERSECURITY ",
    "HERE IS MY STORY",
  ];
  const phrasesAttr = target.getAttribute("data-phrases");
  if (phrasesAttr) {
    try {
      const parsed = JSON.parse(phrasesAttr);
      if (Array.isArray(parsed) && parsed.every((p) => typeof p === "string")) {
        phrases = parsed;
      }
    } catch {
    }
  }

  target.innerHTML = '<span id="hero-text-content"></span><span class="caret">▍</span>';
  const content = target.querySelector<HTMLElement>("#hero-text-content")!;

  const typeSpeed = reducedMotion ? 0 : 42;
  const eraseSpeed = reducedMotion ? 0 : 20;
  const holdMs = reducedMotion ? 500 : 1200;
  const finalHoldMs = reducedMotion ? 250 : 450;

  const portraitRevealMs = reducedMotion ? 1200 : 2400;
  const portraitRebluffMs = reducedMotion ? 400 : 900;

  for (let i = 0; i < phrases.length; i++) {
    const phrase = phrases[i];
    const isLast = i === phrases.length - 1;

    for (let c = 0; c < phrase.length; c++) {
      content.textContent = phrase.slice(0, c + 1);
      await sleep(typeSpeed + Math.random() * 30);
    }

    await sleep(isLast ? finalHoldMs : holdMs);

    if (i < phrases.length - 1) {
      for (let c = phrase.length; c >= 0; c--) {
        content.textContent = phrase.slice(0, c);
        await sleep(eraseSpeed);
      }
      await sleep(220);

      if (i === 1) {
        heroEl.classList.add("portrait-reveal");
        await sleep(portraitRevealMs);
        heroEl.classList.remove("portrait-reveal");
        await sleep(portraitRebluffMs);
      }
    }
  }

  const hint = document.getElementById("scroll-hint");
  if (hint) {
    gsap.fromTo(
      hint,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }
    );
  }
}

function sceneVisualOpacity(visual: HTMLElement): number {
  return visual.classList.contains("cover") ? 0.34 : 0.4;
}

function fillSceneLines(scene: HTMLElement): void {
  scene.querySelectorAll<HTMLElement>(".scene-body .line").forEach((line) => {
    line.textContent = line.dataset.text ?? "";
    line.classList.remove("typed");
    line.classList.add("done");
  });
}

let autoScrollRunId = 0;
let autoScrollWantsOn = true;
let programmaticScrollDepth = 0;
let autoScrollSmootherRef: ScrollSmoother | null = null;
let revealScrollTween: gsap.core.Tween | null = null;
let revealScrollProxy: { y: number } | null = null;
/** True while GSAP is driving inner `.scene` scroll on small viewports (ignore wheel/scroll stop). */
let revealScrollAnimating = false;
/** Briefly ignore window scroll for “user took over” detection after programmatic scroll settles. */
let scrollStopAutoIgnoreUntil = 0;
let lastStableScrollY = -1;

/** Scenes 05–06 and 09–10: inner vertical scroll on small viewports only. */
const MOBILE_SCROLLABLE_SCENE_IDS = new Set([
  "futuria",
  "beyondbmi",
  "shipping",
  "principles",
]);

function sceneIsMobileScrollable(scene: HTMLElement): boolean {
  const id = scene.dataset.sceneId;
  return Boolean(id && MOBILE_SCROLLABLE_SCENE_IDS.has(id));
}

function markAutoScrollInteractionBaseline(): void {
  scrollStopAutoIgnoreUntil = performance.now() + 240;
  lastStableScrollY = getMainScrollY(autoScrollSmootherRef);
}

/** User wheeling inside a tall scene should scroll the scene, not kill main auto-scroll. */
function sceneConsumesWheel(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof Element)) return false;
  const scene = target.closest<HTMLElement>(".scene");
  if (!scene || !sceneIsMobileScrollable(scene)) return false;
  if (scene.scrollHeight <= scene.clientHeight + 20) return false;
  const bottom = scene.scrollHeight - scene.clientHeight - 2;
  if (deltaY > 0 && scene.scrollTop < bottom) return true;
  if (deltaY < 0 && scene.scrollTop > 1) return true;
  return false;
}

type AutoScrollContext = {
  master: gsap.core.Timeline;
  smoother: ScrollSmoother | null;
  scenes: HTMLElement[];
  snapProgressTargets: number[];
};

let autoScrollContextRef: AutoScrollContext | null = null;

let forwardScrollPeakY = 0;

function getMainScrollY(smoother: ScrollSmoother | null): number {
  if (smoother) return smoother.scrollTop();
  return window.scrollY || document.documentElement.scrollTop;
}

function setMainScrollY(smoother: ScrollSmoother | null, y: number): void {
  const clamped = Math.max(0, y);
  if (smoother) smoother.scrollTop(clamped);
  else window.scrollTo(0, clamped);
}

function syncForwardScrollPeakFromCurrent(smoother: ScrollSmoother | null): void {
  forwardScrollPeakY = getMainScrollY(smoother);
}

let storyScrollBackHintLastFlash = 0;
let storyScrollBackHintHideTimer: ReturnType<typeof setTimeout> | null = null;
let storyScrollBackHintTween: gsap.core.Tween | null = null;

function flashStoryScrollBackHint(): void {
  const el = document.getElementById("story-scroll-back-hint");
  if (!el) return;

  const now = performance.now();
  if (now - storyScrollBackHintLastFlash < 400) return;
  storyScrollBackHintLastFlash = now;

  if (storyScrollBackHintHideTimer) {
    clearTimeout(storyScrollBackHintHideTimer);
    storyScrollBackHintHideTimer = null;
  }
  storyScrollBackHintTween?.kill();
  storyScrollBackHintTween = null;

  el.removeAttribute("hidden");
  el.classList.add("is-visible");

  const hideAfterMs = reducedMotion ? 2600 : 3800;

  if (reducedMotion) {
    gsap.set(el, { opacity: 1, y: 0, xPercent: -50 });
  } else {
    storyScrollBackHintTween = gsap.fromTo(
      el,
      { opacity: 0, y: 8, xPercent: -50 },
      { opacity: 1, y: 0, xPercent: -50, duration: 0.35, ease: "power2.out", overwrite: "auto" }
    );
  }

  const finishHide = (): void => {
    storyScrollBackHintHideTimer = null;
    storyScrollBackHintTween?.kill();
    storyScrollBackHintTween = null;
    const hide = (): void => {
      el.setAttribute("hidden", "");
      el.classList.remove("is-visible");
      gsap.set(el, { clearProps: "opacity,transform" });
    };
    if (reducedMotion) {
      hide();
      return;
    }
    storyScrollBackHintTween = gsap.to(el, {
      opacity: 0,
      y: 6,
      xPercent: -50,
      duration: 0.35,
      ease: "power2.in",
      onComplete: hide,
    });
  };

  storyScrollBackHintHideTimer = window.setTimeout(finishHide, hideAfterMs);
}

function wireForwardOnlyUserScroll(getSmoother: () => ScrollSmoother | null): void {
  const epsilon = 3;
  const wheelListenOpts = { passive: false, capture: true } as const;

  /** Finger moved downward on screen: main scroll/view moves up (“go back”). */
  const TOUCH_SCROLL_UP_EPS = 3;

  let touchLastClientY: number | null = null;

  /** Wheel deltaY < 0 or finger dy > EPS: upward/back gesture — let inner `.scene` consume first if needed. */
  const sceneConsumesBackwardScrollGesture = (
    target: EventTarget | null,
    upwardGesture: boolean
  ): boolean => {
    if (!upwardGesture) return false;
    if (!(target instanceof Element)) return false;
    const scene = target.closest<HTMLElement>(".scene");
    if (
      !scene ||
      !sceneIsMobileScrollable(scene) ||
      scene.scrollHeight <= scene.clientHeight + 20
    )
      return false;
    return scene.scrollTop > 1;
  };

  const clampIfUserScrolledBackward = (): void => {
    if (programmaticScrollDepth > 0) return;
    const s = getSmoother();
    const y = getMainScrollY(s);
    if (y < forwardScrollPeakY - epsilon) {
      setMainScrollY(s, forwardScrollPeakY);
      ScrollTrigger.update();
      flashStoryScrollBackHint();
      return;
    }
    forwardScrollPeakY = Math.max(forwardScrollPeakY, y);
  };

  const blockWheelUp = (e: WheelEvent): void => {
    if (programmaticScrollDepth > 0) return;
    if (e.deltaY >= 0) return;
    if (sceneConsumesBackwardScrollGesture(e.target, true)) return;

    const y = getMainScrollY(getSmoother());
    if (y <= forwardScrollPeakY + epsilon) {
      flashStoryScrollBackHint();
      e.preventDefault();
    }
  };

  const blockKeyboardScrollUp = (e: KeyboardEvent): void => {
    if (programmaticScrollDepth > 0) return;
    const key = e.key;

    const isShiftSpace =
      (key === " " || key === "Spacebar") &&
      !e.repeat &&
      e.shiftKey &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey;

    const isCaretScrollUp =
      key === "ArrowUp" ||
      key === "PageUp" ||
      key === "Home";

    if (!isShiftSpace && !isCaretScrollUp) return;

    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    if (
      target.closest("#auto-scroll-ui") ||
      target.closest("#hire-me-ui") ||
      target.closest("#timeline-nav")
    ) {
      return;
    }

    if (
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable
    ) {
      return;
    }
    if (target.closest("input, textarea, select, [contenteditable='true']")) {
      return;
    }

    const sceneScrollable =
      (() => {
        const scene = target.closest<HTMLElement>(".scene");
        return Boolean(
          scene &&
            sceneIsMobileScrollable(scene) &&
            scene.scrollHeight > scene.clientHeight + 20 &&
            scene.scrollTop > 1
        );
      })();

    if (sceneScrollable && !isShiftSpace && (key === "ArrowUp" || key === "PageUp"))
      return;

    const y = getMainScrollY(getSmoother());

    if (key === "Home") {
      if (forwardScrollPeakY <= epsilon) return;
      e.preventDefault();
      flashStoryScrollBackHint();
      return;
    }

    if (isShiftSpace) {
      if (forwardScrollPeakY <= epsilon && y <= epsilon) return;
      if (y <= forwardScrollPeakY + epsilon) {
        e.preventDefault();
        flashStoryScrollBackHint();
      }
      return;
    }

    if (y <= forwardScrollPeakY + epsilon) {
      e.preventDefault();
      flashStoryScrollBackHint();
    }
  };

  const onTouchStart = (e: TouchEvent): void => {
    touchLastClientY =
      e.touches.length === 1 ? e.touches[0]!.clientY : null;
  };

  const onTouchMove = (e: TouchEvent): void => {
    if (programmaticScrollDepth > 0) return;
    if (touchLastClientY === null || e.touches.length !== 1) return;

    const clientY = e.touches[0]!.clientY;
    const dy = clientY - touchLastClientY;
    touchLastClientY = clientY;

    if (dy <= TOUCH_SCROLL_UP_EPS) return;

    const upwardGesture = true;
    if (sceneConsumesBackwardScrollGesture(e.target, upwardGesture)) return;

    const y = getMainScrollY(getSmoother());
    if (y <= forwardScrollPeakY + epsilon) {
      flashStoryScrollBackHint();
      e.preventDefault();
    }
  };

  const clearTouchGesture = (): void => {
    touchLastClientY = null;
  };

  /* ScrollSmoother fixes #smooth-wrapper as position:fixed; overflow:hidden — the PAGE scroll happens on window (body height expands). Listening on #smooth-wrapper never fires, so forwardScrollPeakY never advanced and upward wheel/touch guards never armed. */
  window.addEventListener("scroll", clampIfUserScrolledBackward, {
    passive: true,
  });

  window.addEventListener("wheel", blockWheelUp, wheelListenOpts);
  window.addEventListener("keydown", blockKeyboardScrollUp, {
    passive: false,
    capture: true,
  });
  window.addEventListener("touchstart", onTouchStart, {
    passive: true,
    capture: true,
  });
  window.addEventListener("touchmove", onTouchMove, {
    passive: false,
    capture: true,
  });
  window.addEventListener("touchend", clearTouchGesture, {
    passive: true,
    capture: true,
  });
  window.addEventListener("touchcancel", clearTouchGesture, {
    passive: true,
    capture: true,
  });
}

function progressToScrollY(st: ScrollTrigger, progress: number): number {
  const p = gsap.utils.clamp(0, 1, progress);
  return st.start + p * (st.end - st.start);
}

function animateScrollTo(
  smoother: ScrollSmoother | null,
  y: number,
  duration: number,
  gracePeriodMs = 0
): Promise<void> {
  return new Promise((resolve) => {
    programmaticScrollDepth++;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      const release = () => {
        programmaticScrollDepth = Math.max(0, programmaticScrollDepth - 1);
        syncForwardScrollPeakFromCurrent(smoother);
        markAutoScrollInteractionBaseline();
        resolve();
      };
      if (gracePeriodMs > 0) {
        window.setTimeout(release, gracePeriodMs);
      } else {
        release();
      }
    };
    if (smoother) {
      gsap.to(smoother, {
        scrollTop: y,
        duration,
        ease: "power3.inOut",
        overwrite: "auto",
        onComplete: finish,
        onInterrupt: finish,
      });
    } else {
      const proxy = { y: window.scrollY };
      gsap.to(proxy, {
        y,
        duration,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => {
          window.scrollTo(0, proxy.y);
        },
        onComplete: finish,
        onInterrupt: finish,
      });
    }
  });
}

function wordCountScene(scene: HTMLElement): number {
  let words = 0;
  scene.querySelectorAll<HTMLElement>(".scene-body .line").forEach((line) => {
    const t = line.dataset.text ?? "";
    words += t.trim() ? t.trim().split(/\s+/).length : 0;
  });
  return words;
}

function readDwellAfterTypingMs(
  scene: HTMLElement,
  isFinal: boolean,
  sceneIndex = 0
): number {
  const words = wordCountScene(scene);
  const base = reducedMotion ? 1900 : 4800;
  const perWord = reducedMotion ? 200 : 1000;
  const cap = isFinal ? 24000 : 18400;
  const late = sceneIndex >= 3;
  const bonus = late ? (reducedMotion ? 1500 : 7600) : 0;
  const capBoost = late && !isFinal ? (reducedMotion ? 3800 : 12400) : 0;
  return Math.min(cap + capBoost, base + words * perWord + bonus);
}

async function revealScrollScene(
  scene: HTMLElement,
  runId: number
): Promise<void> {
  if (!autoScrollWantsOn || runId !== autoScrollRunId) return;

  if (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1024px)").matches
  ) {
    return;
  }

  if (!sceneIsMobileScrollable(scene)) return;

  const maxScroll = Math.max(0, scene.scrollHeight - scene.clientHeight);
  if (maxScroll <= 24) return;

  revealScrollAnimating = true;
  try {
    if (reducedMotion) {
      scene.scrollTop = maxScroll;
      await sleep(1800);
      return;
    }

    scene.scrollTop = 0;
    const duration = gsap.utils.clamp(5, 12, maxScroll / 80);
    revealScrollProxy = { y: 0 };

    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        revealScrollTween = null;
        revealScrollProxy = null;
        resolve();
      };

      revealScrollTween = gsap.to(revealScrollProxy!, {
        y: maxScroll,
        duration,
        ease: "power1.inOut",
        overwrite: "auto",
        onUpdate: () => {
          if (!revealScrollProxy) return;
          scene.scrollTop = revealScrollProxy.y;
        },
        onComplete: finish,
        onInterrupt: finish,
      });
    });

    if (!autoScrollWantsOn || runId !== autoScrollRunId) return;
    await sleep(5000);
  } finally {
    revealScrollAnimating = false;
  }
}

function nextSnapIndexAfter(
  progress: number,
  targets: number[]
): number {
  for (let i = 1; i < targets.length; i++) {
    if (targets[i] > progress + 0.02) return i;
  }
  return targets.length;
}

function syncAutoScrollButton(playing: boolean): void {
  const btn = document.getElementById(
    "auto-scroll-toggle"
  ) as HTMLButtonElement | null;
  if (!btn) return;
  btn.setAttribute("aria-pressed", playing ? "true" : "false");
  const pauseLabel = btn.dataset.labelPause || "Pause auto-scroll";
  const resumeLabel = btn.dataset.labelResume || "Resume auto-scroll";
  btn.textContent = playing ? pauseLabel : resumeLabel;
}

function killProgrammaticScrollTweens(): void {
  if (autoScrollSmootherRef) gsap.killTweensOf(autoScrollSmootherRef);
  if (revealScrollTween) revealScrollTween.kill();
  if (revealScrollProxy) gsap.killTweensOf(revealScrollProxy);
  revealScrollTween = null;
  revealScrollProxy = null;
  programmaticScrollDepth = 0;
  syncForwardScrollPeakFromCurrent(autoScrollSmootherRef);
}

function stopAutoScrollFromUser(): void {
  const wasAuto = autoScrollWantsOn;
  const wasProgrammatic = programmaticScrollDepth > 0;
  if (!wasAuto && !wasProgrammatic) return;

  killProgrammaticScrollTweens();
  autoScrollWantsOn = false;
  autoScrollRunId++;
  syncAutoScrollButton(false);
}

async function runAutoScrollSequence(
  ctx: AutoScrollContext,
  startFromIdx: number,
  runId: number
): Promise<void> {
  if (!autoScrollWantsOn) return;

  const st = ctx.master.scrollTrigger;
  if (!st) return;

  const scrollDur = reducedMotion ? 0.65 : 3.1;

  const enterTopMs = reducedMotion ? 300 : 650;
  await sleep(enterTopMs);
  if (runId !== autoScrollRunId || !autoScrollWantsOn) return;

  for (let idx = startFromIdx; idx < ctx.snapProgressTargets.length; idx++) {
    if (runId !== autoScrollRunId || !autoScrollWantsOn) return;

    const progress = ctx.snapProgressTargets[idx];
    const y = progressToScrollY(st, progress);

    await animateScrollTo(ctx.smoother, y, scrollDur);
    ScrollTrigger.update();

    if (runId !== autoScrollRunId || !autoScrollWantsOn) return;

    const sceneIndex = idx - 1;
    if (sceneIndex >= 0 && sceneIndex < ctx.scenes.length) {
      const scene = ctx.scenes[sceneIndex]!;
      const final = sceneIndex === ctx.scenes.length - 1;
      await sleep(readDwellAfterTypingMs(scene, final, sceneIndex));
      if (runId !== autoScrollRunId || !autoScrollWantsOn) return;
      await revealScrollScene(scene, runId);
    }

    if (runId !== autoScrollRunId || !autoScrollWantsOn) return;
  }
}

function wireAutoScrollUi(ctx: AutoScrollContext): void {
  autoScrollContextRef = ctx;
  autoScrollSmootherRef = ctx.smoother;
  syncAutoScrollButton(autoScrollWantsOn);

  const hireBtn = document.getElementById("hire-me-trigger");
  hireBtn?.addEventListener("click", () => {
    killProgrammaticScrollTweens();
    autoScrollWantsOn = false;
    autoScrollRunId++;
    syncAutoScrollButton(false);

    const st = ctx.master.scrollTrigger;
    if (!st) return;

    const targets = ctx.snapProgressTargets;
    const progressLast =
      targets.length > 0 ? targets[targets.length - 1] ?? 1 : 1;

    ScrollTrigger.refresh();
    const y = progressToScrollY(st, gsap.utils.clamp(0, 1, progressLast));
    const dur = reducedMotion ? 0.7 : 1.25;

    void (async () => {
      await animateScrollTo(ctx.smoother, y, dur);
      ScrollTrigger.update();
    })();
  });

  const btn = document.getElementById("auto-scroll-toggle");
  btn?.addEventListener("click", () => {
    if (autoScrollWantsOn) {
      stopAutoScrollFromUser();
      return;
    }

    killProgrammaticScrollTweens();
    programmaticScrollDepth = 0;
    autoScrollWantsOn = true;
    autoScrollRunId++;
    const runId = autoScrollRunId;
    syncAutoScrollButton(true);

    const stNow = ctx.master.scrollTrigger;
    const prog = stNow?.progress ?? 0;
    const startIdx = nextSnapIndexAfter(prog, ctx.snapProgressTargets);

    if (startIdx >= ctx.snapProgressTargets.length) {
      syncAutoScrollButton(false);
      autoScrollWantsOn = false;
      return;
    }

    markAutoScrollInteractionBaseline();
    void runAutoScrollSequence(ctx, startIdx, runId);
  });
}

/** After hero/loader: clicks, wheel, and main scroll stop auto (not mousedown/keydown on every key). */
function wireAutoScrollUserIntentStop(): void {
  const fromAutoChrome = (t: EventTarget | null) => {
    const el = t as HTMLElement | null;
    return Boolean(
      el?.closest?.("#hero-intro") ||
        el?.closest?.("#auto-scroll-ui") ||
        el?.closest?.("#site-header-controls") ||
        el?.closest?.("#hire-me-ui") ||
        el?.closest?.("#timeline-nav") ||
        el?.closest?.("#loader")
    );
  };

  window.addEventListener(
    "click",
    (e) => {
      if (!autoScrollWantsOn) return;
      if (fromAutoChrome(e.target)) return;
      stopAutoScrollFromUser();
    },
    true
  );

  window.addEventListener(
    "wheel",
    (e) => {
      if (!autoScrollWantsOn) return;
      if (programmaticScrollDepth > 0 || revealScrollAnimating) return;
      if (fromAutoChrome(e.target)) return;
      if (sceneConsumesWheel(e.target, e.deltaY)) return;
      const ady = Math.abs(e.deltaY);
      const adx = Math.abs(e.deltaX);
      if (ady < 10 && adx < 10) return;
      stopAutoScrollFromUser();
    },
    { passive: true, capture: true }
  );

  window.addEventListener("scroll", () => {
    if (performance.now() < scrollStopAutoIgnoreUntil) return;
    if (!autoScrollWantsOn || programmaticScrollDepth > 0 || revealScrollAnimating) {
      lastStableScrollY = getMainScrollY(autoScrollSmootherRef);
      return;
    }
    const y = getMainScrollY(autoScrollSmootherRef);
    if (lastStableScrollY < 0) {
      lastStableScrollY = y;
      return;
    }
    if (Math.abs(y - lastStableScrollY) > 12) {
      stopAutoScrollFromUser();
      return;
    }
    lastStableScrollY = y;
  }, { passive: true });
}

function startInitialAutoScroll(): void {
  if (!autoScrollContextRef || !autoScrollWantsOn) return;
  autoScrollRunId++;
  const runId = autoScrollRunId;
  syncAutoScrollButton(true);
  void runAutoScrollSequence(autoScrollContextRef, 1, runId);
}

function holdForSceneIndex(i: number): number {
  return i < 3 ? 0.72 : 1.48;
}

function stepForSceneIndex(i: number, enter: number, exit: number): number {
  return enter + holdForSceneIndex(i) + exit;
}

function t0ForSceneIndex(i: number, enter: number, exit: number): number {
  let t = 0;
  for (let j = 0; j < i; j++) t += stepForSceneIndex(j, enter, exit);
  return t;
}

function closestSceneIndex(progress: number, targets: number[]): number {
  let closest = 0;
  let closestDistance = Number.POSITIVE_INFINITY;

  targets.forEach((target, index) => {
    const distance = Math.abs(target - progress);
    if (distance < closestDistance) {
      closest = index;
      closestDistance = distance;
    }
  });

  return closest;
}

function setupStory(): void {
  const driver = document.getElementById("scroll-driver");
  const stage = document.getElementById("story-stage");
  if (!driver || !stage) return;

  let smoother: ScrollSmoother | null = null;
  wireForwardOnlyUserScroll(() => smoother);

  if (!reducedMotion) {
    smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.65,
      effects: false,
      smoothTouch: 0.22,
      normalizeScroll: true,
    });
  }
  autoScrollSmootherRef = smoother;

  const scenes = Array.from(
    stage.querySelectorAll<HTMLElement>(".scene")
  );
  const N = scenes.length;
  if (!N) return;

  scenes.forEach((s) => {
    gsap.set(s, { autoAlpha: 0, scale: 0.4, filter: "blur(16px)", zIndex: 0 });
    fillSceneLines(s);
  });

  const ENTER = 1.05;
  const EXIT = 1.9;

  const lastHold = holdForSceneIndex(N - 1);
  const totalDur = t0ForSceneIndex(N - 1, ENTER, EXIT) + ENTER + lastHold;
  const masterTotal = totalDur + lastHold * 0.45;

  const sectionSnapProgress = Array.from({ length: N }, (_, i) => {
    if (i === N - 1) return 1;
    const t0i = t0ForSceneIndex(i, ENTER, EXIT);
    const hi = holdForSceneIndex(i);
    return (t0i + ENTER + hi / 2) / masterTotal;
  });
  const snapProgressTargets = [0, ...sectionSnapProgress].filter(
    (v, idx, arr) => idx === 0 || Math.abs(v - arr[idx - 1]) > 0.008
  );

  const nav = document.getElementById("timeline-nav");
  const navFill = document.getElementById("timeline-fill");
  const navButtons = nav
    ? Array.from(
        nav.querySelectorAll<HTMLButtonElement>("[data-timeline-target]")
      )
    : [];

  if (navFill) {
    gsap.set(navFill, { scaleY: 0, transformOrigin: "top center" });
  }

  let activeNavIdx = -1;
  const syncNavActive = (sceneIdx: number) => {
    if (!navButtons.length) return;
    if (sceneIdx === activeNavIdx) return;
    activeNavIdx = sceneIdx;
    navButtons.forEach((b, i) => {
      if (i === sceneIdx) {
        b.classList.add("is-active");
        b.setAttribute("aria-current", "step");
      } else {
        b.classList.remove("is-active");
        b.removeAttribute("aria-current");
      }
    });
  };

  const heroEl = document.getElementById("hero-intro");
  const hint = document.getElementById("scroll-hint");
  const firstSceneProgress = sectionSnapProgress[0] ?? 0.04;
  const heroFadeEnd = Math.max(
    0.004,
    firstSceneProgress * (reducedMotion ? 0.35 : 0.45)
  );
  if (heroEl) {
    gsap.killTweensOf(heroEl);
    gsap.set(heroEl, { autoAlpha: 1 });
  }

  let activeLayerIdx = -1;
  const syncSceneLayers = (activeIdx: number) => {
    if (activeIdx === activeLayerIdx) return;
    activeLayerIdx = activeIdx;

    scenes.forEach((scene, index) => {
      const distance = Math.abs(index - activeIdx);
      gsap.set(scene, {
        zIndex: index === activeIdx ? N + 2 : Math.max(0, N - distance),
      });
    });
  };

  const master = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#scroll-driver",
      start: "top top",
      end: "bottom bottom",
      scrub: reducedMotion ? true : 0.35,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const sceneIdx = closestSceneIndex(
          self.progress,
          sectionSnapProgress
        );
        syncSceneLayers(sceneIdx);
        syncNavActive(sceneIdx);

        if (!heroEl) return;
        const p = self.progress;
        const alpha = p <= 0 ? 1 : p >= heroFadeEnd ? 0 : 1 - p / heroFadeEnd;
        gsap.set(heroEl, { autoAlpha: alpha });
        if (hint) {
          hint.style.opacity = alpha <= 0 ? "0" : String(alpha);
        }
      },
      snap: {
        snapTo: snapProgressTargets,
        duration: reducedMotion
          ? { min: 0.08, max: 0.22 }
          : { min: 0.42, max: 1.05 },
        delay: reducedMotion ? 0.05 : 0.22,
        ease: "power3.inOut",
        inertia: false,
      },
    },
  });

  scenes.forEach((scene, i) => {
    const t0 = t0ForSceneIndex(i, ENTER, EXIT);
    const HOLD = holdForSceneIndex(i);
    const isLast = i === N - 1;

    master.fromTo(
      scene,
      { autoAlpha: 0, scale: 0.4, filter: "blur(18px)" },
      {
        autoAlpha: 1,
        scale: 1,
        filter: "blur(0px)",
        duration: ENTER,
        ease: "power3.out",
      },
      t0
    );

    const visual = scene.querySelector<HTMLElement>(".scene-bg");
    if (visual) {
      master.fromTo(
        visual,
        {
          scale: 0.98,
          opacity: 0.18,
          transformOrigin: "50% 100%",
        },
        {
          scale: 1.02,
          opacity: sceneVisualOpacity(visual),
          duration: ENTER + HOLD,
          ease: "power1.inOut",
          transformOrigin: "50% 100%",
        },
        t0
      );
    }

    const revealStart = t0 + ENTER * 0.55;
    const revealSpan = ENTER * 0.45 + HOLD * 0.35;

    const panel = scene.querySelector<HTMLElement>(".scene-body-panel");
    if (panel) {
      master.fromTo(
        panel,
        {
          opacity: 0,
          y: 18,
          scale: 0.995,
          filter: "blur(12px)",
          clipPath: "inset(0% 0% 12% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          clipPath: "inset(0% 0% 0% 0%)",
          duration: revealSpan,
          ease: "power3.out",
        },
        revealStart
      );
    }

    const chipRows = scene.querySelectorAll<HTMLElement>(".chip-row");
    if (chipRows.length) {
      master.fromTo(
        chipRows,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: revealSpan * 0.7,
          ease: "power2.out",
        },
        revealStart + revealSpan * 0.3
      );
    }

    const extras = scene.querySelector<HTMLElement>(".extras");
    if (extras) {
      master.fromTo(
        extras,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: revealSpan * 0.7,
          ease: "power2.out",
        },
        revealStart + revealSpan * 0.35
      );
    }

    const principles = scene.querySelectorAll<HTMLElement>("[data-principle]");
    if (principles.length) {
      master.fromTo(
        principles,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: revealSpan * 0.6,
          stagger: revealSpan * 0.05,
          ease: "power2.out",
        },
        revealStart + revealSpan * 0.3
      );
    }

    const finalCta = scene.querySelector<HTMLElement>("#final-cta");
    if (finalCta) {
      master.fromTo(
        finalCta,
        { opacity: 0, y: 20, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: revealSpan * 0.7,
          ease: "back.out(1.6)",
        },
        revealStart + revealSpan * 0.4
      );
    }

    if (!isLast) {
      master.to(
        scene,
        {
          autoAlpha: 0,
          scale: 6.5,
          filter: "blur(22px)",
          duration: EXIT,
          ease: "power3.inOut",
        },
        t0 + ENTER + HOLD
      );
    }
  });

  master.to({}, { duration: lastHold * 0.45 }, totalDur);

  const progressBar = document.getElementById("nav-progress");
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "#scroll-driver",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
  }

  if (navFill) {
    gsap.to(navFill, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "#scroll-driver",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.timelineTarget);
      if (Number.isNaN(idx) || idx < 0 || idx >= N) return;
      const targetProgress = sectionSnapProgress[idx];
      if (targetProgress == null) return;

      killProgrammaticScrollTweens();
      autoScrollWantsOn = false;
      autoScrollRunId++;
      syncAutoScrollButton(false);

      const st = master.scrollTrigger;
      if (!st) return;
      const y = progressToScrollY(
        st,
        gsap.utils.clamp(0, 1, targetProgress)
      );
      const dur = reducedMotion ? 0.5 : 1.0;
      const grace = reducedMotion ? 200 : 650;
      void (async () => {
        await animateScrollTo(smoother, y, dur, grace);
        ScrollTrigger.update();
        const stNow = master.scrollTrigger;
        if (stNow) master.progress(stNow.progress, false);
        syncSceneLayers(idx);
        syncNavActive(idx);
      })();
    });
  });

  wireAutoScrollUi({
    master,
    smoother,
    scenes,
    snapProgressTargets,
  });

  ScrollTrigger.refresh();
  syncForwardScrollPeakFromCurrent(smoother);
  const mastStInit = master.scrollTrigger;
  if (mastStInit) {
    const p0 = mastStInit.progress;
    const idx0 = closestSceneIndex(p0, sectionSnapProgress);
    syncSceneLayers(idx0);
    syncNavActive(idx0);
  }

  window.addEventListener("resize", () => ScrollTrigger.refresh(), {
    passive: true,
  });
}

async function boot(): Promise<void> {
  await new Promise<void>((r) => requestAnimationFrame(() => r()));

  setupStory();
  await dismissLoader();
  await runHeroSequence();
  wireAutoScrollUserIntentStop();
  markAutoScrollInteractionBaseline();
  startInitialAutoScroll();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    boot();
  });
} else {
  boot();
}

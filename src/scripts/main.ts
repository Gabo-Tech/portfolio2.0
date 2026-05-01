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

async function copyTextToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function wireCopyEmailButtons(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-copy-email]");
  buttons.forEach((button) => {
    button.addEventListener("click", async () => {
      const email = button.dataset.copyEmail;
      if (!email) return;

      const status = document.querySelector<HTMLElement>("[data-copy-email-status]");
      const defaultAria =
        button.dataset.copyDefaultAria ||
        button.getAttribute("aria-label") ||
        "Copy email address";
      const successLabel = button.dataset.copySuccessLabel || "Email copied";
      const failureLabel = button.dataset.copyFailureLabel || "Copy failed";

      try {
        await copyTextToClipboard(email);
        button.classList.add("copied");
        button.setAttribute("aria-label", successLabel);
        if (status) status.textContent = successLabel;

        window.setTimeout(() => {
          button.classList.remove("copied");
          button.setAttribute("aria-label", defaultAria);
          if (status) status.textContent = "";
        }, 1800);
      } catch {
        if (status) status.textContent = failureLabel;
      }
    });
  });
}

let autoScrollRunId = 0;
let autoScrollWantsOn = true;
let programmaticScrollDepth = 0;
let autoScrollSmootherRef: ScrollSmoother | null = null;
let revealScrollTween: gsap.core.Tween | null = null;
let revealScrollProxy: { y: number } | null = null;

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

function wireForwardOnlyUserScroll(smoother: ScrollSmoother | null): void {
  const epsilon = 3;

  const clampIfUserScrolledBackward = (): void => {
    if (programmaticScrollDepth > 0) return;
    const y = getMainScrollY(smoother);
    if (y < forwardScrollPeakY - epsilon) {
      setMainScrollY(smoother, forwardScrollPeakY);
      ScrollTrigger.update();
      return;
    }
    forwardScrollPeakY = Math.max(forwardScrollPeakY, y);
  };

  const blockWheelUp = (e: WheelEvent): void => {
    if (programmaticScrollDepth > 0) return;
    if (e.deltaY >= 0) return;
    const el = e.target;
    if (el instanceof Element) {
      const scene = el.closest<HTMLElement>(".scene");
      if (scene && scene.scrollHeight > scene.clientHeight + 20) {
        const max = scene.scrollHeight - scene.clientHeight;
        if (e.deltaY < 0 && scene.scrollTop > 1) return;
        if (e.deltaY > 0 && scene.scrollTop < max - 1) return;
      }
    }
    const y = getMainScrollY(smoother);
    if (y <= forwardScrollPeakY + epsilon) {
      e.preventDefault();
    }
  };

  if (smoother) {
    const wrapper = document.querySelector<HTMLElement>("#smooth-wrapper");
    wrapper?.addEventListener("scroll", clampIfUserScrolledBackward, {
      passive: true,
    });
    wrapper?.addEventListener("wheel", blockWheelUp, { passive: false });
  } else {
    window.addEventListener("scroll", clampIfUserScrolledBackward, {
      passive: true,
    });
    window.addEventListener("wheel", blockWheelUp, { passive: false });
  }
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

  const maxScroll = Math.max(0, scene.scrollHeight - scene.clientHeight);
  if (maxScroll <= 24) return;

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

  syncAutoScrollButton(false);
  autoScrollWantsOn = false;
}

function wireAutoScrollUi(ctx: AutoScrollContext): void {
  autoScrollContextRef = ctx;
  autoScrollSmootherRef = ctx.smoother;
  syncAutoScrollButton(autoScrollWantsOn);

  const fromUi = (t: EventTarget | null) => {
    const el = t as HTMLElement | null;
    return Boolean(
      el?.closest?.("#auto-scroll-ui") ||
        el?.closest?.("#hire-me-ui") ||
        el?.closest?.("#timeline-nav")
    );
  };

  const isModifierKey = (key: string): boolean =>
    key === "Shift" ||
    key === "Control" ||
    key === "Alt" ||
    key === "Meta" ||
    key === "AltGraph" ||
    key === "CapsLock" ||
    key === "NumLock" ||
    key === "ScrollLock";

  window.addEventListener("mousedown", (e) => {
    if (fromUi(e.target)) return;
    stopAutoScrollFromUser();
  });
  window.addEventListener("keydown", (e) => {
    if (fromUi(e.target)) return;
    if (isModifierKey(e.key)) return;
    stopAutoScrollFromUser();
  });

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

    void runAutoScrollSequence(ctx, startIdx, runId);
  });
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

    const inlineCopyButtons = scene.querySelectorAll<HTMLElement>(
      "[data-inline-copy-email]"
    );
    if (inlineCopyButtons.length) {
      master.fromTo(
        inlineCopyButtons,
        { opacity: 0, y: 8, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: revealSpan * 0.6,
          ease: "back.out(1.8)",
        },
        revealStart + revealSpan * 0.45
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

  wireForwardOnlyUserScroll(smoother);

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

  wireCopyEmailButtons();
  setupStory();
  await dismissLoader();
  await runHeroSequence();
  startInitialAutoScroll();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    boot();
  });
} else {
  boot();
}

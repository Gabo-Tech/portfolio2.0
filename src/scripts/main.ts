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

  target.innerHTML = '<span id="hero-text-content"></span><span class="caret">▍</span>';
  const content = target.querySelector<HTMLElement>("#hero-text-content")!;

  const phrases = [
    "HI, I'M GABRIEL",
    "FULL-STACK ENGINEER",
    "OPEN TO HIRE - ZURICH OR REMOTE",
    "HERE IS MY STORY",
  ];

  const typeSpeed = reducedMotion ? 0 : 42;
  const eraseSpeed = reducedMotion ? 0 : 20;
  const holdMs = reducedMotion ? 500 : 1200;

  const portraitRevealMs = reducedMotion ? 1200 : 2400;
  const portraitRebluffMs = reducedMotion ? 400 : 900;

  for (let i = 0; i < phrases.length; i++) {
    const phrase = phrases[i];

    for (let c = 0; c < phrase.length; c++) {
      content.textContent = phrase.slice(0, c + 1);
      await sleep(typeSpeed + Math.random() * 30);
    }

    await sleep(holdMs);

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

const sceneTypingGen = new WeakMap<HTMLElement, number>();
const sceneTypingPending = new Map<HTMLElement, Promise<void>>();

async function playSceneTyping(scene: HTMLElement): Promise<void> {
  let finishTyping!: () => void;
  const pending = new Promise<void>((r) => {
    finishTyping = r;
  });
  sceneTypingPending.set(scene, pending);

  try {
    const lines = scene.querySelectorAll<HTMLElement>(".scene-body .line");
    if (!lines.length) return;

    const gen = (sceneTypingGen.get(scene) ?? 0) + 1;
    sceneTypingGen.set(scene, gen);

    const sceneIdx = Number(scene.dataset.sceneIndex ?? "0");
    const titleHoldMs =
      sceneIdx >= 3
        ? reducedMotion
          ? 500
          : 1900
        : reducedMotion
          ? 450
          : 1550;
    await sleep(titleHoldMs);
    if (sceneTypingGen.get(scene) !== gen) return;

    const charDelay = reducedMotion ? 0 : 9;
    const lineGap =
      sceneIdx >= 3
        ? reducedMotion
          ? 0
          : 210
        : reducedMotion
          ? 0
          : 165;

    for (const line of Array.from(lines)) {
      if (sceneTypingGen.get(scene) !== gen) return;

      const text = line.dataset.text ?? "";
      line.classList.remove("done");
      line.classList.add("typed");
      line.textContent = "";

      if (reducedMotion) {
        line.textContent = text;
      } else {
        for (let c = 0; c < text.length; c++) {
          if (sceneTypingGen.get(scene) !== gen) return;
          line.textContent = text.slice(0, c + 1);
          const ch = text.charAt(c);
          const variance = ch === " " ? 0 : Math.random() * 7;
          await sleep(charDelay + variance);
        }
      }

      line.classList.remove("typed");
      line.classList.add("done");
      if (sceneTypingGen.get(scene) === gen) {
        await sleep(lineGap);
      }
    }

    if (sceneTypingGen.get(scene) !== gen) return;
    revealSceneExtras(scene);
  } finally {
    finishTyping();
    sceneTypingPending.delete(scene);
  }
}

function freezeSceneTyping(scene: HTMLElement): void {
  sceneTypingGen.set(scene, (sceneTypingGen.get(scene) ?? 0) + 1);
  const lines = scene.querySelectorAll<HTMLElement>(".scene-body .line");
  lines.forEach((line) => {
    line.textContent = line.dataset.text ?? "";
    line.classList.remove("typed");
    line.classList.add("done");
  });
  revealSceneExtras(scene, true);
}

function resetSceneTyping(scene: HTMLElement): void {
  sceneTypingGen.set(scene, (sceneTypingGen.get(scene) ?? 0) + 1);
  const lines = scene.querySelectorAll<HTMLElement>(".scene-body .line");
  lines.forEach((line) => {
    line.textContent = "";
    line.classList.remove("typed", "done");
  });
  resetSceneExtras(scene);
}

function revealSceneExtras(scene: HTMLElement, instant = false): void {
  const chipRow = scene.querySelector<HTMLElement>(".chip-row");
  if (chipRow) {
    gsap.to(chipRow, {
      opacity: 1,
      y: 0,
      duration: instant ? 0 : 0.28,
      ease: "power2.out",
    });
  }

  const extras = scene.querySelector<HTMLElement>(".extras");
  if (extras) {
    gsap.to(extras, {
      opacity: 1,
      y: 0,
      duration: instant ? 0 : 0.32,
      ease: "power2.out",
    });
  }

  const principles = scene.querySelectorAll<HTMLElement>("[data-principle]");
  if (principles.length) {
    gsap.to(principles, {
      opacity: 1,
      y: 0,
      duration: instant ? 0 : 0.32,
      stagger: instant ? 0 : 0.06,
      ease: "power2.out",
    });
  }

  const finalCta = scene.querySelector<HTMLElement>("#final-cta");
  if (finalCta) {
    gsap.to(finalCta, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: instant ? 0 : 0.5,
      ease: "back.out(1.6)",
    });
  }
}

function resetSceneExtras(scene: HTMLElement): void {
  const chipRow = scene.querySelector<HTMLElement>(".chip-row");
  if (chipRow) gsap.set(chipRow, { opacity: 0, y: 10 });
  const extras = scene.querySelector<HTMLElement>(".extras");
  if (extras) gsap.set(extras, { opacity: 0, y: 20 });
  const principles = scene.querySelectorAll<HTMLElement>("[data-principle]");
  if (principles.length) gsap.set(principles, { opacity: 0, y: 20 });
  const finalCta = scene.querySelector<HTMLElement>("#final-cta");
  if (finalCta) gsap.set(finalCta, { opacity: 0, y: 20, scale: 0.9 });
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

function progressToScrollY(st: ScrollTrigger, progress: number): number {
  const p = gsap.utils.clamp(0, 1, progress);
  return st.start + p * (st.end - st.start);
}

function animateScrollTo(
  smoother: ScrollSmoother | null,
  y: number,
  duration: number
): Promise<void> {
  return new Promise((resolve) => {
    programmaticScrollDepth++;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      programmaticScrollDepth = Math.max(0, programmaticScrollDepth - 1);
      resolve();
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

async function waitForSceneTyping(
  scene: HTMLElement,
  timeoutMs: number
): Promise<void> {
  const t0 = performance.now();
  while (performance.now() - t0 < timeoutMs) {
    const p = sceneTypingPending.get(scene);
    if (p) {
      await p;
      return;
    }
    await sleep(20);
  }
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
  const base = reducedMotion ? 800 : 1900;
  const perWord = reducedMotion ? 100 : 285;
  const cap = isFinal ? 10000 : 7800;
  const late = sceneIndex >= 3;
  const bonus = late ? (reducedMotion ? 650 : 3100) : 0;
  const capBoost = late && !isFinal ? (reducedMotion ? 1600 : 5200) : 0;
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
  btn.textContent = playing ? "Pause auto-scroll" : "Resume auto-scroll";
}

function killProgrammaticScrollTweens(): void {
  if (autoScrollSmootherRef) gsap.killTweensOf(autoScrollSmootherRef);
  if (revealScrollTween) revealScrollTween.kill();
  if (revealScrollProxy) gsap.killTweensOf(revealScrollProxy);
  revealScrollTween = null;
  revealScrollProxy = null;
  programmaticScrollDepth = 0;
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

  const enterTopMs = reducedMotion ? 550 : 1750;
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
      await waitForSceneTyping(
        scene,
        reducedMotion
          ? 5500
          : sceneIndex >= 3
            ? 23500
            : 15000
      );
      if (runId !== autoScrollRunId || !autoScrollWantsOn) return;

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
      el?.closest?.("#auto-scroll-ui") || el?.closest?.("#hire-me-ui")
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
      const finalScene = ctx.scenes[ctx.scenes.length - 1];
      if (finalScene) void playSceneTyping(finalScene);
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
  return i < 3 ? 0.58 : 1.24;
}

function stepForSceneIndex(i: number, enter: number, exit: number): number {
  return enter + holdForSceneIndex(i) + exit;
}

function t0ForSceneIndex(i: number, enter: number, exit: number): number {
  let t = 0;
  for (let j = 0; j < i; j++) t += stepForSceneIndex(j, enter, exit);
  return t;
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

  const scenes = Array.from(
    stage.querySelectorAll<HTMLElement>(".scene")
  );
  const N = scenes.length;
  if (!N) return;

  scenes.forEach((s) => {
    gsap.set(s, { autoAlpha: 0, scale: 0.4, filter: "blur(16px)" });
    resetSceneExtras(s);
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

  const master = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#scroll-driver",
      start: "top top",
      end: "bottom bottom",
      scrub: 2.5,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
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

    const bg = scene.querySelector<HTMLElement>(".scene-bg");
    if (bg) {
      master.fromTo(
        bg,
        { scale: 0.95, opacity: 0.4 },
        {
          scale: 1.18,
          opacity: 0.9,
          duration: ENTER + HOLD,
          ease: "power1.inOut",
        },
        t0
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

  scenes.forEach((scene, i) => {
    const t0 = t0ForSceneIndex(i, ENTER, EXIT);
    const HOLD = holdForSceneIndex(i);
    const typingStart = t0 + ENTER * 0.3;
    const typingEnd = t0 + ENTER + HOLD * 0.99;

    ScrollTrigger.create({
      trigger: "#scroll-driver",
      start: () => {
        const mast = master.scrollTrigger!;
        const span = mast.end - mast.start;
        return mast.start + (typingStart / masterTotal) * span;
      },
      end: () => {
        const mast = master.scrollTrigger!;
        const span = mast.end - mast.start;
        return mast.start + (typingEnd / masterTotal) * span;
      },
      onEnter: () => playSceneTyping(scene),
      onEnterBack: () => playSceneTyping(scene),
      onLeave: () => freezeSceneTyping(scene),
      onLeaveBack: () => resetSceneTyping(scene),
    });
  });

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

  wireAutoScrollUi({
    master,
    smoother,
    scenes,
    snapProgressTargets,
  });

  ScrollTrigger.refresh();
  window.addEventListener("resize", () => ScrollTrigger.refresh(), {
    passive: true,
  });
}

async function boot(): Promise<void> {
  await new Promise<void>((r) => requestAnimationFrame(() => r()));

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

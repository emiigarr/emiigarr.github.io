type VizMount = { svg?: SVGSVGElement | null; div?: HTMLElement | null; legend?: HTMLElement | null };

let allowHashWrite = true;

function isMobile() {
  return window.innerWidth <= 900;
}

function getSections() {
  const textSections = Array.from(document.querySelectorAll<HTMLElement>(".scroll-section"));
  return textSections
    .map((el, index) => {
      const id = el.id;
      const vizId = el.dataset.vizId || "";
      return { textId: id, vizId, navIndex: index };
    })
    .filter((s) => s.textId && s.vizId);
}

function updateNavDots(activeIndex: number) {
  document.querySelectorAll<HTMLElement>(".nav-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === activeIndex);
  });
}

function updateHash(sectionId: string) {
  if (!allowHashWrite) return;
  const newHash = "#" + sectionId;
  if (window.location.hash !== newHash) history.replaceState(null, "", newHash);
}

function syncMobileTab(vizId: string) {
  document.querySelectorAll<HTMLElement>(".mob-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.viz === vizId);
  });
  const activeTab = document.querySelector<HTMLElement>(`.mob-tab[data-viz="${vizId}"]`);
  if (activeTab) activeTab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
}

function getPanelMount(panelEl: HTMLElement): VizMount {
  const svg = panelEl.querySelector<SVGSVGElement>("[data-viz-mount='svg']");
  const div = panelEl.querySelector<HTMLElement>("[data-viz-mount='div']");
  const legend = panelEl.querySelector<HTMLElement>("[data-viz-legend]");
  return { svg, div, legend };
}

function getPanelProps(panelEl: HTMLElement): any {
  const scriptEl = panelEl.querySelector<HTMLScriptElement>("script[data-viz-props]");
  const raw = scriptEl?.textContent;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const vizInitialized: Record<string, boolean> = {};

async function initViz(panelEl: HTMLElement) {
  const vizKey = panelEl.dataset.vizKey || "";
  const mount = getPanelMount(panelEl);
  const props = getPanelProps(panelEl);

  const loaders: Record<string, () => Promise<any>> = {
    bubbles: () => import("./viz/bubbles"),
    sem: () => import("./viz/sem"),
    matrix: () => import("./viz/matrix"),
    bars: () => import("./viz/bars"),
    timeline: () => import("./viz/timeline"),
    gauge: () => import("./viz/gauge"),
    lollipop: () => import("./viz/lollipop"),
    pictogram: () => import("./viz/pictogram"),
    radar: () => import("./viz/radar"),
    donut: () => import("./viz/donut"),
    dumbbell: () => import("./viz/dumbbell"),
    geomercator: () => import("./viz/geomercator"),
    uncertaintybar: () => import("./viz/uncertaintybar"),
    combo: () => import("./viz/combo"),
    facets: () => import("./viz/facets"),
    boxplot: () => import("./viz/boxplot"),
  };

  const load = loaders[vizKey];
  if (!load) return;

  const mod = await load();
  const render = mod.default;
  if (vizKey === "bubbles" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "sem" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "matrix" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "bars" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "timeline" && mount.svg) return render({ mountEl: mount.svg, legendEl: mount.legend, props });
  if (vizKey === "gauge" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "lollipop" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "pictogram" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "radar" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "donut" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "dumbbell" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "geomercator" && mount.svg) return render({ mountEl: mount.svg, props });
  if (vizKey === "uncertaintybar" && mount.svg) return render({ mountEl: mount.svg, legendEl: mount.legend, props });
  if (vizKey === "combo" && mount.svg) return render({ mountEl: mount.svg, legendEl: mount.legend, props });
  if (vizKey === "facets" && mount.svg) return render({ mountEl: mount.svg, legendEl: mount.legend, props });
  if (vizKey === "boxplot" && mount.svg) return render({ mountEl: mount.svg, props });
}

function switchViz(nextVizId: string) {
  const current = document.querySelector<HTMLElement>(".viz-panel.active");
  const next = document.getElementById(nextVizId) as HTMLElement | null;
  if (!next) return;

  const needsInit = !vizInitialized[nextVizId];
  if (current?.id === nextVizId && !needsInit) return;

  if (current && current.id !== nextVizId) {
    current.classList.remove("active");
    current.classList.add("exiting");
    setTimeout(() => current.classList.remove("exiting"), 900);
  }

  next.classList.add("active");

  if (needsInit) {
    vizInitialized[nextVizId] = true;
    void initViz(next);
  }
}

function initCounters() {
  const counters = document.querySelectorAll<HTMLElement>(".stat-num");
  if (!("IntersectionObserver" in window)) return;

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target as HTMLElement);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.5 },
  );
  counters.forEach((c) => counterObserver.observe(c));

  function animateCounter(el: HTMLElement) {
    const target = +(el as any).dataset.target;
    const duration = 1800;
    const start = performance.now();
    function update(now: number) {
      const t = Math.min((now - start) / duration, 1);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      el.textContent = Math.floor(ease * target).toLocaleString();
      if (t < 1) requestAnimationFrame(update);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(update);
  }
}

function initMobileViz(sections: Array<{ textId: string; vizId: string; navIndex: number }>) {
  document.querySelectorAll<HTMLElement>(".mob-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const vizId = tab.dataset.viz || "";
      const section = sections.find((s) => s.vizId === vizId);
      if (!section) return;
      const sectionEl = document.getElementById(section.textId);
      if (sectionEl) {
        sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", "#" + section.textId);
      }
      syncMobileTab(vizId);
      switchViz(vizId);
    });
  });

  const vizColumn = document.getElementById("viz-column");
  const toggleBtn = document.getElementById("viz-toggle");
  if (toggleBtn && vizColumn) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isCollapsing = !vizColumn.classList.contains("viz-collapsed");
      vizColumn.classList.toggle("viz-collapsed");
      const container = document.getElementById("viz-panels-container");
      if (!container) return;
      if (isCollapsing) {
        (container as HTMLElement).style.height = "0";
        (container as HTMLElement).style.minHeight = "0";
        return;
      }

      const key = (document.getElementById("viz-sticky") as HTMLElement | null)?.dataset.storageKey || "scrolly-viz-h";
      try {
        const saved = parseInt(localStorage.getItem(key) || "", 10);
        if (!isNaN(saved)) {
          (container as HTMLElement).style.height = saved + "px";
          (container as HTMLElement).style.minHeight = saved + "px";
        } else {
          (container as HTMLElement).style.height = "";
          (container as HTMLElement).style.minHeight = "";
        }
      } catch (_) {
        (container as HTMLElement).style.height = "";
        (container as HTMLElement).style.minHeight = "";
      }
    });
  }
}

function initVizResize() {
  const handle = document.getElementById("viz-resize-handle");
  const container = document.getElementById("viz-panels-container") as HTMLElement | null;
  if (!handle || !container) return;
  const handleEl = handle as HTMLElement;
  const containerEl = container as HTMLElement;

  if (!isMobile()) {
    containerEl.style.height = "";
    containerEl.style.minHeight = "";
    containerEl.style.transition = "";
    return;
  }

  const VIZ_MIN_H = 300;
  const VIZ_MAX_RATIO = 0.7;
  const key = (document.getElementById("viz-sticky") as HTMLElement | null)?.dataset.storageKey || "scrolly-viz-h";

  let dragging = false;
  let startY = 0;
  let startH = 0;

  function clamp(h: number) {
    return Math.min(Math.round(window.innerHeight * VIZ_MAX_RATIO), Math.max(VIZ_MIN_H, h));
  }

  function applyHeight(h: number, animate: boolean) {
    containerEl.style.transition = animate ? "" : "none";
    containerEl.style.height = h + "px";
    containerEl.style.minHeight = h + "px";
  }

  try {
    const saved = parseInt(localStorage.getItem(key) || "", 10);
    if (!isNaN(saved)) applyHeight(clamp(saved), false);
  } catch (_) { }

  handle.addEventListener("pointerdown", (e) => {
    dragging = true;
    startY = (e as PointerEvent).clientY;
    startH = containerEl.offsetHeight;
    handleEl.setPointerCapture((e as PointerEvent).pointerId);
    handleEl.classList.add("is-dragging");
    applyHeight(startH, false);
    e.preventDefault();
  });

  handle.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    applyHeight(clamp(startH + (e as PointerEvent).clientY - startY), false);
  });

  function onDragEnd() {
    if (!dragging) return;
    dragging = false;
    handleEl.classList.remove("is-dragging");
    containerEl.style.transition = "";
    try {
      localStorage.setItem(key, String(containerEl.offsetHeight));
    } catch (_) { }
  }

  handle.addEventListener("pointerup", onDragEnd);
  handle.addEventListener("pointercancel", onDragEnd);
}

function initScrollTracking(sections: Array<{ textId: string; vizId: string; navIndex: number }>) {
  const progress = document.getElementById("progress-bar");
  const nav = document.getElementById("main-nav");

  function getStickyOffset() {
    const viz = document.getElementById("viz-column")?.offsetHeight || 300;
    return viz;
  }

  let lastActiveSectionId: string | null = null;

  function updateActiveSectionMobile() {
    const stickyH = getStickyOffset();
    const readingTop = window.scrollY + stickyH;
    const readingBottom = window.scrollY + window.innerHeight;
    const activeLine = readingTop + (readingBottom - readingTop) * 0.3;

    let active = window.scrollY >= stickyH * 0.25 ? sections[0] : null;

    for (const s of sections) {
      const el = document.getElementById(s.textId);
      if (!el) continue;
      const absTop = el.getBoundingClientRect().top + window.scrollY;
      if (absTop <= activeLine) active = s;
      else break;
    }

    if (!active || active.textId === lastActiveSectionId) return;
    lastActiveSectionId = active.textId;

    sections.forEach((s) => {
      const el = document.getElementById(s.textId);
      if (el) el.classList.toggle("is-active", s.textId === active.textId);
    });

    switchViz(active.vizId);
    syncMobileTab(active.vizId);
    updateNavDots(active.navIndex);
    updateHash(active.textId);
  }

  // Desktop: which section is showing is decided from scroll position with a
  // dead zone, so a small nudge near a boundary doesn't flip the chart back and
  // forth. A section takes over once its top rises above 40% of the screen, and
  // only hands back once you scroll up until its top is below 65% again.
  const ENTER = 0.4;
  const LEAVE = 0.65;
  let currentIdx = -1;
  const sectionEls = sections.map((s) => document.getElementById(s.textId));
  function updateActiveSectionDesktop() {
    const vh = window.innerHeight;
    const tops = sectionEls.map((el) => (el ? el.getBoundingClientRect().top : Infinity));
    let idx = currentIdx;
    if (idx < 0) {
      idx = 0;
      tops.forEach((t, k) => {
        if (t <= vh * 0.5) idx = k;
      });
    }
    while (idx + 1 < sections.length && tops[idx + 1] <= vh * ENTER) idx++;
    while (idx > 0 && tops[idx] > vh * LEAVE) idx--;
    if (idx === currentIdx) return;
    currentIdx = idx;
    const active = sections[idx];
    sectionEls.forEach((el, k) => el?.classList.toggle("is-active", k === idx));
    switchViz(active.vizId);
    updateNavDots(active.navIndex);
    updateHash(active.textId);
  }
  let pendingFrame = 0;
  const scheduleDesktopUpdate = () => {
    if (isMobile() || pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      updateActiveSectionDesktop();
    });
  };
  window.addEventListener("scroll", scheduleDesktopUpdate, { passive: true });
  window.addEventListener("resize", scheduleDesktopUpdate);

  window.addEventListener(
    "scroll",
    () => {
      const scrolled = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = (scrolled / total) * 100 + "%";
      nav?.classList.toggle("scrolled", scrolled > 80);
      if (isMobile()) updateActiveSectionMobile();
    },
    { passive: true },
  );

  if (!isMobile()) lastActiveSectionId = sections[0]?.textId || null;
  if (!isMobile()) updateActiveSectionDesktop();

  if (isMobile()) updateActiveSectionMobile();
}

export default function initScrolly() {
  const initialHash = window.location.hash;
  allowHashWrite = false;

  if (typeof history !== "undefined" && "scrollRestoration" in history) {
    if (window.innerWidth <= 900) history.scrollRestoration = "manual";
  }

  const sections = getSections();
  if (!sections.length) return;

  initCounters();
  initMobileViz(sections);
  initVizResize();
  initScrollTracking(sections);

  if (isMobile() && !initialHash) {
    window.scrollTo({ top: 0, behavior: "auto" });
    setTimeout(() => window.scrollTo({ top: 0, behavior: "auto" }), 0);
    syncMobileTab(sections[0].vizId);
  }

  if (isMobile() && initialHash) {
    window.scrollTo({ top: 0, behavior: "auto" });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const targetId = initialHash.slice(1);
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;
        const vizCol = document.getElementById("viz-column");
        const stickyH = vizCol ? vizCol.offsetHeight : 0;
        const absTop = targetEl.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.max(0, absTop - stickyH), behavior: "auto" });

        const matched = sections.find((s) => s.textId === targetId);
        if (matched) {
          switchViz(matched.vizId);
          syncMobileTab(matched.vizId);
          updateNavDots(matched.navIndex);
        }
      });
    });
  }

  requestAnimationFrame(() => {
    allowHashWrite = true;
  });
}

import Lenis from "lenis";
import { useEffect } from "react";

const REVEAL = [
  ".section-tag", ".kit-stage", ".kit-legend", ".archive-lead", ".archive-filters", ".archive-list > li",
  ".sense-copy", ".sense-frame", ".birdnet-main", ".birdnet-card", ".notes h2", ".note",
  ".qr-row figure", ".contact-mail",
].join(",");

let activeLenis: Lenis | null = null;

/** Unified programmatic scroll that respects Lenis when active and falls back cleanly. */
export function scrollToTarget(target: number | HTMLElement, opts?: { duration?: number; immediate?: boolean }) {
  if (activeLenis) {
    activeLenis.scrollTo(target, {
      duration: opts?.immediate ? 0 : (opts?.duration ?? 0.85),
      immediate: opts?.immediate,
    });
    return;
  }
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top, behavior: opts?.immediate ? "auto" : "smooth" });
}

/** Run a change that resizes content above `el`, then scroll so `el` stays where the reader saw it. */
export function keepInPlace(el: HTMLElement | null, change: () => void) {
  const before = el?.getBoundingClientRect().top;
  change();
  if (!el || before === undefined) return;
  requestAnimationFrame(() => {
    const shift = el.getBoundingClientRect().top - before;
    if (Math.abs(shift) > 2) scrollToTarget(window.scrollY + shift, { immediate: true });
  });
}

/** Bring `el` into view below the fixed nav if it is mostly off screen. */
export function revealIfHidden(el: HTMLElement | null, gap = 84) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top >= gap - 8 && r.bottom <= window.innerHeight) return;
  if (r.top >= gap && r.top < window.innerHeight * 0.5) return;
  scrollToTarget(window.scrollY + r.top - gap, { duration: 0.7 });
}

/** Inertial smooth scrolling, scroll-linked parallax and staggered reveals for the whole page. */
export default function useSmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (reduced || touch) return undefined;

    const lenis = new Lenis({ duration: 1.25, easing: (x) => 1 - (1 - x) ** 4, smoothWheel: true, wheelMultiplier: 0.9 });
    activeLenis = lenis;
    let raf = 0;
    const par: HTMLElement[] = [];
    const tick = (time: number) => {
      lenis.raf(time);
      const vh = window.innerHeight;
      for (const el of par) {
        const rect = el.parentElement!.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) continue;
        const amount = Number(el.dataset.par) || 0.1;
        el.style.transform = `translate3d(0, ${((vh / 2 - (rect.top + rect.height / 2)) * amount).toFixed(1)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const syncLock = () => {
      if (document.body.classList.contains("is-locked")) {
        lenis.stop();
        window.scrollTo(0, 0);
      } else {
        lenis.start();
      }
    };
    syncLock();
    const lock = new MutationObserver(syncLock);
    lock.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      if (!link) return;
      const id = decodeURIComponent(link.getAttribute("href")!.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target && id) return;
      event.preventDefault();
      lenis.scrollTo(target ?? 0, { duration: 1.6, offset: 0 });
      history.replaceState(null, "", id ? `#${id}` : location.pathname);
    };
    document.addEventListener("click", onClick);

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>(REVEAL).forEach((el, index) => {
        if (seen.has(el)) return;
        seen.add(el);
        el.classList.add("rv");
        el.style.setProperty("--rd", `${(index % 4) * 70}ms`);
        io.observe(el);
      });
      document.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => { if (!par.includes(el)) par.push(el); });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById("root")!, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
      if (activeLenis === lenis) activeLenis = null;
      lenis.destroy();
      lock.disconnect(); mo.disconnect(); io.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, []);
}

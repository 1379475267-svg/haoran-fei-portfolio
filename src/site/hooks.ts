import { useEffect, useRef, useState, type RefObject } from "react";
import { useV3Language } from "../v3/V3Language";
import { copy } from "./copy";

export function useCopy() {
  const { language, setLanguage } = useV3Language();
  return { lang: language, setLang: setLanguage, t: copy[language] };
}

export function useReduced() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Sets data-in="true" once the element enters the viewport; returns the flag too. */
export function useReveal<T extends HTMLElement>(amount = 0.2): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    // A tall element on a short screen (phone in landscape) may never reach `amount` of itself,
    // so also count it as seen once it fills a good part of the viewport.
    const steps = Array.from({ length: 21 }, (_, i) => i / 20);
    const observer = new IntersectionObserver(([entry]) => {
      const enough = entry.intersectionRatio >= amount || entry.intersectionRect.height >= window.innerHeight * 0.45;
      if (entry.isIntersecting && enough) { setSeen(true); observer.disconnect(); }
    }, { threshold: [...new Set([amount, ...steps])].sort() });
    observer.observe(el);
    return () => observer.disconnect();
  }, [amount, seen]);
  return [ref, seen];
}

/** True while the element intersects the viewport (with margin). */
export function useVisible<T extends HTMLElement>(ref: RefObject<T>, margin = "120px") {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.05),
      { rootMargin: margin, threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, margin]);
  return visible;
}

/** Scroll progress 0..1 of a tall element passing through the viewport, written to a ref + CSS var. */
export function useScrollProgress<T extends HTMLElement>(ref: RefObject<T>, cssVar = "--p", media?: string) {
  const progress = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const query = media ? window.matchMedia(media) : undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (query && !query.matches) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const value = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      progress.current = value;
      el.style.setProperty(cssVar, value.toFixed(4));
    };
    const schedule = () => {
      if (!frame && (query?.matches ?? true)) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, cssVar, media]);
  return progress;
}

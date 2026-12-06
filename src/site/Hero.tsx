import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import HeroCloud from "./HeroCloud";
import { useCopy, useReduced } from "./hooks";
import { useMusic } from "./music";
import OpeningInk, { INK_MS } from "./OpeningInk";
import { DoodleDrone, SketchArrowDown, SketchCircle, SketchUnderline } from "./Sketch";

function shouldOpen() {
  if (typeof window === "undefined") return false;
  // Decided by an inline <head> script (Astro Base layout) before the server-rendered page
  // can be scrolled; checking scrollY at hydration would skip the gate after an early swipe.
  const early = (window as { __fhrOpening?: unknown }).__fhrOpening;
  if (typeof early === "boolean") return early;
  if (new URLSearchParams(window.location.search).get("intro") === "1") return true;
  let fromSite = false;
  try { fromSite = !!document.referrer && new URL(document.referrer).origin === window.location.origin; } catch { /* bad referrer */ }
  if (window.location.hash && window.location.hash !== "#home" && fromSite) return false;
  if (window.scrollY > 0) return false;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return nav?.type !== "back_forward";
}

// useLayoutEffect warns during server rendering; it only matters in the browser.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useOpening() {
  // Server-rendered HTML always shows the gate; the browser drops it before first paint
  // when the visit is a deep link, a restored scroll position or back/forward navigation.
  const [open, setOpen] = useState(true);
  useBrowserLayoutEffect(() => { if (!shouldOpen()) setOpen(false); }, []);
  return { open, close: useCallback(() => setOpen(false), []) };
}

export default function Hero({ opening, onEnter }: { opening: boolean; onEnter: () => void }) {
  const { t, lang } = useCopy();
  const reduced = useReduced();
  const music = useMusic();
  const [loaded, setLoaded] = useState(1);
  const [ready, setReady] = useState(false);
  const [written, setWritten] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const hintRef = useRef<HTMLSpanElement>(null);
  const dissolveRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const fontReady = useCallback(() => setLoaded((value) => Math.max(value, 2)), []);
  const cloudReady = useCallback(() => setLoaded(3), []);
  const [mountedAt] = useState(() => performance.now());
  const markWritten = useCallback(() => setWritten(true), []);

  function enter() {
    music.start();
    setLeaving(true);
    window.setTimeout(() => setLeaving(false), 1400);
    const hint = hintRef.current;
    const canvas = dissolveRef.current;
    const context = canvas?.getContext("2d");
    if (!reduced && hint && canvas && context) {
      const { width, height } = canvas.getBoundingClientRect();
      const style = getComputedStyle(hint);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.scale(ratio, ratio);
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      context.fontStretch = "extra-expanded";
      context.letterSpacing = style.letterSpacing;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(hint.textContent ?? "", width / 2, height / 2);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      const points: { x: number; y: number; offset: number }[] = [];
      for (let y = 0; y < height; y += 3) {
        for (let x = 0; x < width; x += 3) {
          const pixel = Math.floor(y * ratio) * canvas.width + Math.floor(x * ratio);
          if (pixels[pixel * 4 + 3] > 115) points.push({ x, y, offset: Math.sin(x * 1.37 + y * 2.41) });
        }
      }
      const start = performance.now();
      const scatter = (now: number) => {
        const progress = Math.min(1, (now - start) / 620);
        context.clearRect(0, 0, width, height);
        context.fillStyle = "#e3cfaa";
        for (const { x, y, offset } of points) {
          context.globalAlpha = Math.pow(1 - progress, 1.5 + offset);
          context.fillRect(x + offset * progress * 30, y - progress * (35 + offset * 26), 1.7, 1.7);
        }
        if (progress < 1) frameRef.current = requestAnimationFrame(scatter);
      };
      scatter(start);
    }
    onEnter();
  }

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  // The name is written first; the underline under it is the loading bar.
  useEffect(() => {
    if (!opening) return undefined;
    // Normally the last stroke's animationend marks it written; this is only a fallback.
    const timeout = window.setTimeout(() => setWritten(true), reduced ? 0 : Math.max(0, INK_MS + 1200 - (performance.now() - mountedAt)));
    return () => window.clearTimeout(timeout);
  }, [opening, mountedAt, reduced]);

  useEffect(() => {
    if (!opening || !written || loaded < 3) return undefined;
    const timeout = window.setTimeout(() => setReady(true), reduced ? 0 : 520);
    return () => window.clearTimeout(timeout);
  }, [opening, written, loaded, reduced]);

  return (
    <section className="hero" id="home" aria-labelledby="hero-title" data-assembled={!opening || undefined}>
      <HeroCloud assembled={!opening} energy={music.energy} reduced={reduced}
        onFontReady={fontReady} onReady={cloudReady} />
      <canvas className="opening-dissolve" ref={dissolveRef} aria-hidden="true" />
      <h1 id="hero-title" className="sr-only">{lang === "zh" ? "费浩然 Haoran Fei" : "Haoran Fei"}</h1>

      <div className="hero-hud" aria-hidden={opening || undefined} data-sketch={!opening ? "on" : ""}>
        <span className="mono hero-role">{t.hero.role}<SketchUnderline className="hero-role-line" delay={600} /><DoodleDrone className="hero-role-drone" delay={1100} /></span>
        <a className="mono hero-scroll" href="#payload" tabIndex={opening ? -1 : undefined}><SketchArrowDown className="scroll-arrow" delay={1500} />{t.hero.scroll}</a>
      </div>

      {opening && (
        <div className="opening" data-ready={ready || undefined}>
          {ready ? (
            <button className="opening-entry" type="button" aria-label={t.opening.enter} onClick={enter}>
              <span className="opening-entry-mark">
                <span ref={hintRef} className="opening-entry-hint" lang="en" aria-hidden="true">Press to enter</span>
                <SketchCircle className="opening-entry-ring" delay={120} />
              </span>
            </button>
          ) : (
            <progress className="sr-only" max={3} value={loaded} aria-label={t.opening.loading} />
          )}
        </div>
      )}
      {(opening || leaving) && <OpeningInk progress={written ? loaded / 3 : 0} leaving={!opening} onWritten={markWritten} />}
    </section>
  );
}

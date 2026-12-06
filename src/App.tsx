import { useEffect, useRef } from "react";
import { V3LanguageProvider, useV3Language } from "./v3/V3Language";
import Archive from "./site/Archive";
import BirdNet from "./site/BirdNet";
import Contact from "./site/Contact";
import FieldKit from "./site/FieldKit";
import Hero, { useOpening } from "./site/Hero";
import Nav from "./site/Nav";
import Notes from "./site/Notes";
import Payload from "./site/Payload";
import Sense from "./site/Sense";
import { MusicProvider } from "./site/music";
import { copy } from "./site/copy";
import useSmoothScroll, { scrollToTarget } from "./site/smooth";

function Site({ caseStudies }: { caseStudies: boolean }) {
  const { language } = useV3Language();
  const { open, close } = useOpening();
  const t = copy[language];
  useSmoothScroll();

  useEffect(() => {
    if (!open) return undefined;
    const prev = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.body.classList.add("is-locked");
    return () => {
      window.history.scrollRestoration = prev;
      document.body.classList.remove("is-locked");
    };
  }, [open]);

  // Opened from outside with a #section (typed, scanned, shared): after the gate, go to that section.
  const viaGate = useRef(false);
  const enter = () => {
    viaGate.current = true;
    close();
    const held = (window as { __fhrHash?: string }).__fhrHash;
    const id = decodeURIComponent(held ?? window.location.hash.slice(1));
    const target = id && id !== "home" ? document.getElementById(id) : null;
    if (!target) return;
    if (held) history.replaceState(history.state, "", `#${held}`);
    window.setTimeout(() => scrollToTarget(target, { duration: 1.6 }), 700);
  };

  // No gate (a #section link from this site): land on that section straight away.
  useEffect(() => {
    if (open || viaGate.current) return undefined;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id && id !== "home" ? document.getElementById(id) : null;
    if (!target) return undefined;
    const frame = requestAnimationFrame(() => scrollToTarget(target, { immediate: true }));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <div className="site" lang={language === "zh" ? "zh-CN" : "en"} data-opening={open || undefined}>
      <a className="skip" href="#main">{t.skip}</a>
      <Nav hidden={open} />
      <main id="main" tabIndex={-1}>
        <Hero opening={open} onEnter={enter} />
        <Payload />
        <FieldKit />
        <Sense caseHref={caseStudies ? `${language === "en" ? "/en" : ""}/work/nonconvex-alpha/` : undefined} />
        <Notes />
        <Archive />
        <BirdNet />
      </main>
      <Contact />
    </div>
  );
}

/** `caseStudies` is set by the statically generated build, where /work/* pages exist. */
export default function App({ lang = "zh", caseStudies = false }: { lang?: "zh" | "en"; caseStudies?: boolean }) {
  return (
    <V3LanguageProvider initial={lang}>
      <MusicProvider>
        <Site caseStudies={caseStudies} />
      </MusicProvider>
    </V3LanguageProvider>
  );
}

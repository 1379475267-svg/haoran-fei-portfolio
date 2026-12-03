import { useEffect } from "react";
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
import useSmoothScroll from "./site/smooth";

function Site() {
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

  return (
    <div className="site" lang={language === "zh" ? "zh-CN" : "en"} data-opening={open || undefined}>
      <a className="skip" href="#main">{t.skip}</a>
      <Nav hidden={open} />
      <main id="main" tabIndex={-1}>
        <Hero opening={open} onEnter={close} />
        <Payload />
        <FieldKit />
        <Sense />
        <Notes />
        <Archive />
        <BirdNet />
      </main>
      <Contact />
    </div>
  );
}

export default function App() {
  return (
    <V3LanguageProvider>
      <MusicProvider>
        <Site />
      </MusicProvider>
    </V3LanguageProvider>
  );
}

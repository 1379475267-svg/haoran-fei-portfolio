import { useEffect, useState } from "react";
import { sections } from "./copy";
import { useCopy } from "./hooks";
import { useMusic } from "./music";
import { SketchCircle, SketchUnderline } from "./Sketch";
import { InkBook, InkClose, InkMail, InkMenu, InkSound } from "./InkIcon";

export default function Nav({ hidden }: { hidden: boolean }) {
  const { t, lang, setLang } = useCopy();
  const music = useMusic();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("home");

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setCurrent(entry.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.body.classList.add("is-locked");
    return () => { window.removeEventListener("keydown", onKey); document.body.classList.remove("is-locked"); };
  }, [open]);

  const active = sections.find((s) => s.id === current) ?? sections[0];
  const label = music.playing ? t.music.on : t.music.off;

  return (
    <>
      <header className="nav" data-hidden={hidden || undefined}>
        <a className="nav-mark mono" href="#home" aria-label="Haoran Fei">FHR<i aria-hidden="true" /></a>
        <span className="nav-where mono" aria-hidden="true"><b>{active.code}</b> <span className="nav-where-label">{active[lang === "zh" ? "zh" : "en"]}<SketchUnderline key={active.id} className="nav-where-line" delay={150} /></span></span>
        <div className="nav-actions">
          <button type="button" className="icon-btn" onClick={music.toggle} aria-pressed={music.playing} aria-label={label} title={label}
            data-on={music.playing || undefined}>
            <InkSound on={music.playing} />
          </button>
          <button type="button" className="nav-menu mono" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
            {open ? t.nav.close : t.nav.menu}<span className="nav-menu-glyph" aria-hidden="true">{open ? <InkClose /> : <InkMenu />}</span>
          </button>
        </div>
      </header>

      <aside className="hang-tabs" data-hidden={hidden || open || undefined} aria-label={lang === "zh" ? "快捷书签" : "Quick bookmarks"}>
        <a className="hang-tab hang-tab--notes" href="#notes" aria-current={current === "notes" ? "true" : undefined}
          title={lang === "zh" ? "打开随笔" : "Open notes"}
          onClick={() => window.dispatchEvent(new Event("fhr:open-notes"))}>
          <span className="hang-cord" aria-hidden="true" />
          <span className="hang-tag"><InkBook /><span className="mono">{lang === "zh" ? "随笔" : "Notes"}</span></span>
        </a>
        <a className="hang-tab hang-tab--contact" href="#contact" aria-current={current === "contact" ? "true" : undefined}
          title={lang === "zh" ? "联系方式" : "Contact"}>
          <span className="hang-cord" aria-hidden="true" />
          <span className="hang-tag"><InkMail /><span className="mono">{lang === "zh" ? "联系" : "Contact"}</span></span>
        </a>
      </aside>

      <nav id="site-menu" className="menu" data-open={open || undefined} aria-label="Sections" hidden={!open}>
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={() => setOpen(false)} aria-current={current === s.id ? "true" : undefined}>
                <span className="mono">{s.code}{current === s.id && open && <SketchCircle className="menu-ring" delay={250} />}</span><strong>{s.en}</strong><em>{s.zh}</em>
              </a>
            </li>
          ))}
        </ol>
        <button type="button" className="menu-lang mono" onClick={() => setLang(lang === "zh" ? "en" : "zh")} aria-label={t.nav.langLabel}>
          {lang === "zh" ? "中 / EN" : "EN / 中"}
        </button>
      </nav>
    </>
  );
}

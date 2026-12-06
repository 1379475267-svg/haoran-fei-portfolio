import { InkArrowUpRight, InkMinus, InkPlus } from "./InkIcon";
import { useMemo, useState } from "react";
import { projectCategories, projects, type Project } from "../data/profile";
import { categoryLabel, getProjectLanguage } from "../v3/V3Language";
import { useCopy, useReveal } from "./hooks";
import SectionTag from "./SectionTag";
import { keepInPlace } from "./smooth";
import { DoodleClip, SketchCircle, SketchUnderline } from "./Sketch";

const rel = (url?: string) => (!url ? "" : url.startsWith("/") ? `.${url}` : url);

const HIDDEN_IDS = new Set(["smart-fishing-alert"]);

const text = {
  zh: { kicker: "项目档案 / 全部作品", title: "ARCHIVE", all: "全部", live: "在线体验", code: "源码", download: "下载", featured: "收录", private: "源码未公开", count: "个项目", open: "展开", close: "收起" },
  en: { kicker: "Project archive / everything", title: "ARCHIVE", all: "All", live: "Live", code: "Source", download: "Download", featured: "收录", private: "Source private", count: "projects", open: "Open", close: "Close" },
} as const;

function primaryLink(p: Project) {
  return rel(p.downloadPage || p.chinaDemo || p.demo);
}

export default function Archive() {
  const { lang } = useCopy();
  const l = text[lang];
  const [ref, seen] = useReveal<HTMLElement>(0.1);
  const [filter, setFilter] = useState<string>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const visibleProjects = useMemo(
    () => projects.filter((p) => !HIDDEN_IDS.has(p.id)),
    [],
  );
  const categories = useMemo(
    () => projectCategories.filter((c) => c === "All" || visibleProjects.some((p) => p.category === c)),
    [visibleProjects],
  );
  const list = useMemo(
    () => visibleProjects.filter((p) => filter === "All" || p.category === filter),
    [visibleProjects, filter],
  );
  const preview = list.find((p) => p.id === (hover ?? open) && (p.coverPoster || p.coverImage))
    ?? list.find((p) => p.coverPoster || p.coverImage);
  const previewSrc = rel(preview?.coverPoster || preview?.coverImage);

  return (
    <section className="archive" id="archive" ref={ref} data-in={seen || undefined} data-sketch={seen ? "on" : ""} aria-labelledby="archive-title">
      <header className="archive-head">
        <SectionTag n="05">{l.kicker}</SectionTag>
        <h2 id="archive-title" className="archive-title" data-par="0.05">{l.title}<DoodleClip className="archive-clip" delay={300} /></h2>
        <p className="archive-lead mono"><span className="archive-count">{list.length}<SketchCircle key={`${filter}-${list.length}`} className="archive-count-ring" /></span> {l.count}</p>
      </header>

      <div className="archive-filters mono" role="group" aria-label="Filter">
        {categories.map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => { setFilter(c); setOpen(null); }}>
            {c === "All" ? l.all : categoryLabel[c]?.[lang] ?? c}
          </button>
        ))}
      </div>

      <div className="archive-body">
        <ol className="archive-list">
          {list.map((p, index) => {
            const isOpen = open === p.id;
            const copy = getProjectLanguage(p, lang);
            const main = primaryLink(p);
            const cover = rel(p.coverPoster || p.coverImage);
            return (
              <li key={p.id} data-open={isOpen || undefined} style={{ ["--i" as string]: index }}
                onPointerEnter={() => setHover(p.id)} onPointerLeave={() => setHover(null)}>
                <button type="button" className="row" aria-expanded={isOpen} aria-controls={`arch-${p.id}`}
                  onClick={(event) => { const row = event.currentTarget; keepInPlace(row, () => setOpen(isOpen ? null : p.id)); }}
                  onFocus={() => setHover(p.id)} onBlur={() => setHover(null)}>
                  <span className="mono num">{String(index + 1).padStart(2, "0")}</span>
                  <strong>{p.title}{isOpen && <SketchUnderline className="archive-underline" />}</strong>
                  <span className="mono cat">{categoryLabel[p.category]?.[lang] ?? p.category}</span>
                  <span className="mono plus" aria-hidden="true">{isOpen ? <InkMinus /> : <InkPlus />}</span>
                </button>
                <div className="detail" id={`arch-${p.id}`} hidden={!isOpen}>
                  {isOpen && cover && (
                    <span className="detail-shot"><span className="pv-tape tl" aria-hidden="true" />
                      <img className="detail-img" src={cover} alt="" loading="lazy" decoding="async" /></span>
                  )}
                  <p>{copy.longDescription}</p>
                  <ul className="stack mono">{p.tech.map((x) => <li key={x}>{x}</li>)}</ul>
                  {p.status && <p className="mono state">{p.status}</p>}
                  <div className="links mono">
                    {main && <a href={main} target="_blank" rel="noopener noreferrer">{p.downloadPage ? l.download : l.live}<InkArrowUpRight /></a>}
                    {p.github ? <a href={p.github} target="_blank" rel="noopener noreferrer">{l.code}<InkArrowUpRight /></a> : <span className="muted">{l.private}</span>}
                    {p.recognition && <a href={p.recognition.url} target="_blank" rel="noopener noreferrer">{l.featured} {p.recognition.name}<InkArrowUpRight /></a>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <aside className="archive-preview" aria-hidden="true" data-show={previewSrc ? true : undefined}>
          <span className="pv-tape tl" /><span className="pv-tape br" />
          {previewSrc && <img key={previewSrc} src={previewSrc} alt="" loading="lazy" decoding="async" />}
          {preview && <span className="mono tag">{preview.title}</span>}
        </aside>
      </div>
    </section>
  );
}

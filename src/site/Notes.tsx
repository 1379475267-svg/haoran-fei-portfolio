import { useEffect, useState } from "react";
import { thoughts } from "../v3/thoughts";
import { emphasizeThought } from "../v3/emphasizeThought";
import { useCopy, useReveal } from "./hooks";
import { InkMinus, InkPlus } from "./InkIcon";
import { keepInPlace, revealIfHidden } from "./smooth";
import { DoodlePencil, SketchArrow, SketchUnderline } from "./Sketch";
import SectionTag from "./SectionTag";

export default function Notes() {
  const { t, lang } = useCopy();
  const [open, setOpen] = useState<string | null>(null);
  const [ref, seen] = useReveal<HTMLElement>(0.15);
  const entries = [...thoughts].sort((a, b) => b.date.localeCompare(a.date));

  useEffect(() => {
    const onOpenNotes = () => {
      if (entries[0]) setOpen(entries[0].id);
    };
    window.addEventListener("fhr:open-notes", onOpenNotes);
    return () => window.removeEventListener("fhr:open-notes", onOpenNotes);
  }, [entries]);

  return (
    <section className="notes" id="notes" ref={ref} data-sketch={seen ? "on" : ""} aria-labelledby="notes-title">
      <div className="notes-inner">
        <SectionTag n="04">{t.notes.kicker}</SectionTag>
        <h2 id="notes-title" className="notes-title">
          {t.notes.title}<span>.</span>
          <SketchUnderline className="notes-underline" delay={150} />
          <DoodlePencil className="notes-pencil" delay={700} />
        </h2>
        {entries.map((entry) => {
          const tr = entry.translations[lang];
          const isOpen = open === entry.id;
          return (
            <article className="note" key={entry.id} data-open={isOpen || undefined}>
              <span className="note-tape" aria-hidden="true" />
              <time className="mono" dateTime={entry.date}>{entry.displayDate?.[lang] ?? entry.date}</time>
              <h3>{tr.title}</h3>
              <p className="note-desc">{tr.description}</p>
              <button type="button" className="note-toggle mono" aria-expanded={isOpen} aria-controls={`note-${entry.id}`}
                onClick={(event) => { const btn = event.currentTarget; keepInPlace(btn, () => setOpen(isOpen ? null : entry.id)); }}>
                {isOpen ? t.notes.close : t.notes.open}<span className="note-glyph" aria-hidden="true">{isOpen ? <InkMinus /> : <InkPlus />}</span>
                {!isOpen && <SketchArrow className="note-arrow" delay={900} />}
              </button>
              <div className="note-body" id={`note-${entry.id}`} hidden={!isOpen}>
                {tr.paragraphs.map((paragraph, i, all) => (
                  <p key={i} className={i === all.length - 1 ? "closing" : undefined}>
                    {emphasizeThought(paragraph, lang)}
                  </p>
                ))}
                {/* Long notes: close from the end and land back at the note's start. */}
                <button type="button" className="note-end mono" aria-controls={`note-${entry.id}`}
                  onClick={(event) => {
                    const note = event.currentTarget.closest("article") as HTMLElement | null;
                    setOpen(null);
                    requestAnimationFrame(() => revealIfHidden(note));
                  }}>
                  {t.notes.close}<SketchArrow className="note-end-arrow" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

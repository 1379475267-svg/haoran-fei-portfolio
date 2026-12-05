import type { ReactNode } from "react";
import { useReveal } from "./hooks";
import { SketchCircle } from "./Sketch";

/** "01 / kicker" section label; the number gets a hand-drawn circle when the label scrolls into view. */
export default function SectionTag({ n, children, className = "" }: { n: string; children: ReactNode; className?: string }) {
  const [ref, seen] = useReveal<HTMLDivElement>(0.6);
  return (
    <div className={`section-tag mono ${className}`} ref={ref} data-sketch={seen ? "on" : ""}>
      <b className="tag-num">{n}<SketchCircle className="tag-ring" delay={120} /></b> / {children}
    </div>
  );
}

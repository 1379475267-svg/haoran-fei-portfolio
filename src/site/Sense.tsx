import { InkArrowRight, InkArrowUpRight } from "./InkIcon";
import { useEffect, useRef, useState } from "react";
import { links } from "./copy";
import { useCopy, useReduced, useReveal, useVisible } from "./hooks";
import SectionTag from "./SectionTag";
import { DoodleWaves, SketchUnderline } from "./Sketch";

const STACK = ["Livox Mid-360", "Faster-LIO", "Diff-Planner", "PX4", "Jetson Orin NX", "ROS 1"];

export default function Sense({ caseHref }: { caseHref?: string }) {
  const { t } = useCopy();
  const reduced = useReduced();
  const [view, setView] = useState<"field" | "perception">("field");
  const [ref, seen] = useReveal<HTMLElement>(0.15);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const visible = useVisible(frameRef, "0px");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (visible && view === "field" && !reduced) void video.play().catch(() => undefined);
    else video.pause();
  }, [visible, view, reduced]);

  return (
    <section className="sense" id="sense" ref={ref} data-in={seen || undefined} data-sketch={seen ? "on" : ""} aria-labelledby="sense-title">
      <SectionTag n="03">{t.sense.kicker}</SectionTag>


      <div className="sense-word" aria-hidden="true" data-par="0.12">SENSE</div>

      <div className="sense-grid">
        <div className="sense-frame" ref={frameRef} data-view={view}>
          <video ref={videoRef} muted loop playsInline preload="none" poster="./projects/nightflight-corridor.webp"
            aria-label={t.sense.field} hidden={view !== "field"}>
            <source src="./projects/nightflight-corridor.webm" type="video/webm" />
            <source src="./projects/nightflight-corridor.mp4" type="video/mp4" />
          </video>
          <img src="./projects/nightflight-perception.webp" alt={t.sense.perception} hidden={view !== "perception"}
            loading="lazy" decoding="async" />

          <span className="dither" aria-hidden="true" />
          <span className="frame-label mono">{view === "field" ? "RGB / 10FPS" : "LIDAR / DEPTH"}</span>
          <div className="sense-tabs mono" role="tablist" aria-label={t.sense.title}>
            {(["field", "perception"] as const).map((key) => (
              <button key={key} type="button" role="tab" aria-selected={view === key} onClick={() => setView(key)}>
                <span className="sense-tab-label">{key === "field" ? t.sense.field : t.sense.perception}
                  {view === key && <SketchUnderline key={view} className="sense-tab-line" />}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="sense-copy">
          <p className="status mono"><i aria-hidden="true" />{t.sense.status}</p>
          <h2 id="sense-title" className="sense-title">{t.sense.title}<DoodleWaves className="sense-waves" delay={500} /></h2>
          <p>{t.sense.body}</p>
          <ul className="stack mono">
            {STACK.map((item) => <li key={item}>{item}</li>)}
          </ul>
          {caseHref ? (
            <a className="pill-link mono" href={caseHref}>
              {t.sense.caseLink}<InkArrowRight />
            </a>
          ) : (
            <a className="pill-link mono" href={links.nonconvex} target="_blank" rel="noopener noreferrer">
              {t.sense.link}<InkArrowUpRight />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

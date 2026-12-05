import { useEffect, useRef } from "react";
import { useCopy, useReduced, useReveal, useScrollProgress, useVisible } from "./hooks";
import { DoodleDrone, SketchCheck, SketchCircle } from "./Sketch";
import SectionTag from "./SectionTag";

export default function Payload() {
  const { t } = useCopy();
  const reduced = useReduced();
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const visible = useVisible(videoRef, "0px");
  useScrollProgress(ref);
  const [logRef, logSeen] = useReveal<HTMLOListElement>(0.6);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (visible && !reduced) void video.play().catch(() => undefined);
    else video.pause();
  }, [visible, reduced]);

  return (
    <section className="payload" id="payload" ref={ref} aria-labelledby="payload-title">
      <div className="payload-sticky">
        <div className="payload-media">
          <video ref={videoRef} muted loop playsInline preload="none" poster="./pc/heavy-lift-poster.jpg"
            aria-label={t.payload.lead}>
            <source src="./pc/heavy-lift.webm" type="video/webm" />
            <source src="./pc/heavy-lift.mp4" type="video/mp4" />
          </video>
          <span className="payload-scanline" aria-hidden="true" />
          <span className="bracket tl" aria-hidden="true" /><span className="bracket tr" aria-hidden="true" />
          <span className="bracket bl" aria-hidden="true" /><span className="bracket br" aria-hidden="true" />
        </div>

        <SectionTag n="01">{t.payload.kicker}</SectionTag>
        <h2 id="payload-title" className="payload-title" aria-label={t.payload.title}>
          {t.payload.title.split("").map((char, index) => (
            <span key={index} style={{ ["--i" as string]: index }}>{char}</span>
          ))}
        </h2>

        <div className="payload-copy">
          <p className="status mono"><i aria-hidden="true" />{t.payload.status}</p>
          <p className="payload-lead">{t.payload.lead}<DoodleDrone className="payload-drone" delay={200} /></p>
          <p className="payload-body">{t.payload.body}</p>
          <dl className="specs mono">
            {t.payload.specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <ol className="build-log mono" ref={logRef} data-sketch={logSeen ? "on" : ""} aria-label={t.payload.log.label}>
            {t.payload.log.stages.map((stage, index) => {
              const date = "date" in stage ? (stage.date as string) : undefined;
              return (
                <li key={stage.name} data-state={stage.state} style={{ ["--i" as string]: index }}>
                  <span className="build-log-bar" aria-hidden="true"><i /></span>
                  <span className="build-log-name">
                    <b>{String(index + 1).padStart(2, "0")}{stage.state === "next" && <SketchCircle className="build-log-ring" delay={300 + index * 180} />}</b>
                    {stage.name}
                    {stage.state === "done" && <SketchCheck className="build-log-check" delay={200 + index * 180} />}
                  </span>
                  {date && <time>{date}</time>}
                  <span className="sr-only">{t.payload.log.states[stage.state]}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef } from "react";
import { useCopy, useReduced, useScrollProgress, useVisible } from "./hooks";

export default function Payload() {
  const { t } = useCopy();
  const reduced = useReduced();
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const visible = useVisible(videoRef, "0px");
  useScrollProgress(ref);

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

        <div className="section-tag mono"><b>01</b> / {t.payload.kicker}</div>
        <h2 id="payload-title" className="payload-title" aria-label={t.payload.title}>
          {t.payload.title.split("").map((char, index) => (
            <span key={index} style={{ ["--i" as string]: index }}>{char}</span>
          ))}
        </h2>

        <div className="payload-copy">
          <p className="status mono"><i aria-hidden="true" />{t.payload.status}</p>
          <p className="payload-lead">{t.payload.lead}</p>
          <p className="payload-body">{t.payload.body}</p>
          <dl className="specs mono">
            {t.payload.specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

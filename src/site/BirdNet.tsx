import { InkArrowUpRight, InkMerge } from "./InkIcon";
import { links } from "./copy";
import { useCopy, useReveal } from "./hooks";
import SectionTag from "./SectionTag";
import { DoodleBird, DoodleSpark, SketchCircle } from "./Sketch";

export default function BirdNet() {
  const { t, lang } = useCopy();
  const [ref, seen] = useReveal<HTMLElement>(0.2);
  const b = t.birdnet;
  return (
    <section className="birdnet" id="open-source" ref={ref} data-in={seen || undefined} data-sketch={seen ? "on" : ""} aria-labelledby="birdnet-title">
      <SectionTag n="06">{b.kicker}</SectionTag>
      <div className="birdnet-grid">
        <div className="birdnet-main">
          <img className="birdnet-logo" src="./brand/birdnet/logo-official-200.png" width={96} height={96}
            alt={lang === "zh" ? "BirdNET 官方标识：树枝上的蓝色几何鸟" : "Official BirdNET logo: a blue geometric bird on a branch"}
            loading="lazy" decoding="async" />
          <h2 id="birdnet-title" className="birdnet-title" data-par="0.05">{b.title}<DoodleBird className="birdnet-bird" delay={500} /></h2>
          <p className="birdnet-body">{b.body}</p>
          <p className="birdnet-links mono">
            <a href={links.birdnetSite} target="_blank" rel="noopener noreferrer">{b.website}<InkArrowUpRight /></a>
            <span>{b.attribution} <a href="./brand/birdnet/NOTICE.txt" target="_blank" rel="noopener noreferrer">{b.credits}</a></span>
          </p>
        </div>

        <article className="birdnet-card" aria-label="BirdNET-Analyzer PR #1005">
          <span className="pv-tape card-tape" aria-hidden="true" />
          <header className="mono"><span>BirdNET-Analyzer</span><span className="merged"><InkMerge />{b.merged}</span></header>
          <div className="birdnet-number" aria-label={`14 ${b.count}`}><div className="bn-clip"><span>14</span></div><SketchCircle className="birdnet-ring" delay={1100} /></div>
          <p className="mono">{b.count}</p>
          <div className="spectro" aria-hidden="true">
            {Array.from({ length: 48 }, (_, i) => (
              <i key={i} style={{ ["--h" as string]: `${(20 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.31)) * 80).toFixed(2)}%`, ["--d" as string]: `${i * 40}ms` }} />
            ))}
          </div>
          <dl className="mono">
            <div><dt>{b.date}</dt><dd><time dateTime="2026-10-12">2026.10.12</time></dd></div>
            <div><dt>PR</dt><dd>#1005</dd></div>
            <div className="bn-release"><dt>{b.released}</dt><dd><time dateTime="2026-12-02">2026.12.02</time><DoodleSpark className="bn-release-spark" delay={1500} /></dd></div>
          </dl>
          <a className="pill-link mono" href={links.birdnetPr} target="_blank" rel="noopener noreferrer">
            {b.link}<InkArrowUpRight />
          </a>
          <a className="pill-link mono" href={links.birdnetRelease} target="_blank" rel="noopener noreferrer">
            {b.release}<InkArrowUpRight />
          </a>
        </article>
      </div>
    </section>
  );
}

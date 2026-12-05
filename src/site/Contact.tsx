import { ArrowUpRight, Github } from "lucide-react";
import { links } from "./copy";
import { useCopy, useReduced, useReveal } from "./hooks";
import { DoodleSpark } from "./Sketch";
import QrCloud from "./QrCloud";

export default function Contact() {
  const { t, lang } = useCopy();
  const reduced = useReduced();
  const c = t.contact;
  const [titleRef, titleSeen] = useReveal<HTMLHeadingElement>(0.4);
  return (
    <footer className="contact" id="contact" aria-labelledby="contact-title">
      <div className="section-tag mono"><b>07</b> / {c.kicker}</div>
      <h2 id="contact-title" className="contact-title" ref={titleRef} data-sketch={titleSeen ? "on" : ""} aria-label={c.title.join("")} data-par="0.06">
        <span>{c.title[0]}</span><span>{c.title[1]}</span>
        <DoodleSpark className="contact-spark" delay={400} />
        <DoodleSpark className="contact-spark small" delay={750} />
      </h2>
      <div className="qr-row">
        {[
          { label: c.wechat, name: links.wechat, src: links.wechatQr, alt: lang === "zh" ? "微信二维码" : "WeChat QR code" },
          { label: c.whatsapp, name: links.whatsapp, src: links.whatsappQr, alt: lang === "zh" ? "WhatsApp 二维码" : "WhatsApp QR code" },
        ].map((item) => (
          <figure key={item.label}>
            <QrCloud src={item.src} alt={`${item.alt}：${item.name}`} reduced={reduced} />
            <figcaption className="mono"><b>{item.label}</b> · {item.name}<br />{c.scan}</figcaption>
          </figure>
        ))}
      </div>
      <div className="contact-mail">
        <a href={`mailto:${links.email}`}><small className="mono">{c.mail}</small><strong>{links.email}</strong><ArrowUpRight aria-hidden="true" /></a>
        <a href={`mailto:${links.email2}`}><strong>{links.email2}</strong><ArrowUpRight aria-hidden="true" /></a>
        <p className="mono">{c.qq} · {links.qq}</p>
      </div>
      <div className="contact-line mono">
        <span>© 2026 Haoran Fei</span>
        <span className="contact-links">
          <a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github aria-hidden="true" />{c.more}</a>
          <a href={links.bilibili} target="_blank" rel="noreferrer">Bilibili</a>
        </span>
      </div>
    </footer>
  );
}

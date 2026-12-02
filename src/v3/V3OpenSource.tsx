import { ArrowUpRight, GitMerge, Github } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useV3Language } from "./V3Language";

export const BIRDNET_CONTRIBUTION_URL = "https://github.com/birdnet-team/BirdNET-Analyzer/pull/1005";

const copy = {
  zh: {
    title: "开源贡献。",
    category: "我的贡献 · 简体中文本地化",
    projectDescription: "BirdNET-Analyzer 是用于分析自然录音和识别鸟类声音的开源工具。",
    website: "BirdNET 官网",
    attribution: "标识来源：BirdNET 官方网站及项目仓库。",
    credits: "标识来源与署名",
    merged: "已合并 · main",
    description: "对照英文与界面语境，修订声谱图、人工复核、精确率和随机失活率等简体中文术语。",
    count: "处界面文案修订",
    date: "合并至官方主分支",
    link: "查看已合并 PR",
    linkLabel: "查看 BirdNET-Analyzer 已合并的 PR #1005（在新标签页打开）",
  },
  en: {
    title: "Open source.",
    category: "My contribution · Simplified Chinese localization",
    projectDescription: "BirdNET-Analyzer is an open-source tool for analyzing nature recordings and identifying bird sounds.",
    website: "BirdNET website",
    attribution: "Logo source: official BirdNET website and repository.",
    credits: "Logo source & attribution",
    merged: "Merged · main",
    description: "Revised Simplified Chinese terminology for spectrograms, manual review, precision, and dropout against the English source and interface context.",
    count: "interface strings revised",
    date: "merged into upstream main",
    link: "View merged PR",
    linkLabel: "View merged BirdNET-Analyzer PR #1005 (opens in a new tab)",
  },
} as const;

export default function V3OpenSource() {
  const { language } = useV3Language();
  const text = copy[language];
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section className="nf-open-source" id="open-source" aria-labelledby="open-source-title">
      <div className="nf-open-source-inner">
        <header className="nf-open-source-heading">
          <p className="nf-open-source-eyebrow">OPEN SOURCE / 01</p>
          <h2 id="open-source-title">{text.title}</h2>
          <div className="nf-birdnet-profile">
            <div className="nf-birdnet-identity">
              <img src="./brand/birdnet/logo-official-200.png" alt={language === "zh" ? "BirdNET 官方标识：树枝上的蓝色几何鸟" : "Official BirdNET logo: a blue geometric bird on a branch"}
                width="200" height="200" loading="lazy" decoding="async" />
              <div><h3>BirdNET</h3></div>
            </div>
            <p>{text.projectDescription}</p>
            <div className="nf-birdnet-source-links">
              <a href="https://birdnet.cornell.edu/" target="_blank" rel="noopener noreferrer">{text.website}<ArrowUpRight aria-hidden="true" /></a>
            </div>
            <p className="nf-birdnet-attribution">{text.attribution} <a href="./brand/birdnet/NOTICE.txt" target="_blank" rel="noopener noreferrer">{text.credits}<ArrowUpRight aria-hidden="true" /></a></p>
          </div>
        </header>

        <motion.article
          className="nf-contribution"
          aria-labelledby="birdnet-contribution-title"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="nf-contribution-topline">
            <span className="nf-contribution-category"><Github aria-hidden="true" />{text.category}</span>
            <span className="nf-contribution-status"><GitMerge aria-hidden="true" />{text.merged}</span>
          </div>
          <h3 id="birdnet-contribution-title">BirdNET-Analyzer</h3>
          <p className="nf-contribution-description">{text.description}</p>

          <dl className="nf-contribution-facts">
            <div><dt>{text.count}</dt><dd className="nf-contribution-count">14</dd></div>
            <div><dt>{text.date}</dt><dd><time dateTime="2026-10-12">2026.10.12</time></dd></div>
          </dl>

          <a className="nf-contribution-link" href={BIRDNET_CONTRIBUTION_URL}
            target="_blank" rel="noopener noreferrer" aria-label={text.linkLabel}>
            <span>{text.link}</span><span className="nf-contribution-pr">#1005</span><ArrowUpRight aria-hidden="true" />
          </a>
        </motion.article>
      </div>
    </section>
  );
}

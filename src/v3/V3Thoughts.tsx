import { emphasizeThought } from "./emphasizeThought";
import { useV3Language } from "./V3Language";
import { thoughts } from "./thoughts";
import "./thoughts.css";

export default function V3Thoughts() {
  const { language } = useV3Language();
  const zh = language === "zh";
  const entries = [...thoughts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="thoughts" id="thoughts" aria-labelledby="thoughts-title">
      <div className="thoughts-inner">
        <div className="thoughts-heading">
          <p className="thoughts-kicker">05 / NOTES &amp; THOUGHTS</p>
          <h2 id="thoughts-title">{zh ? "思考与随笔" : "Notes & thoughts"}<span>.</span></h2>
          <p className="thoughts-intro">{zh ? "记录一些想法，以及它们慢慢成形的过程。" : "A place for ideas and the process of making sense of them."}</p>
        </div>
        <div className="thoughts-list" aria-label={zh ? "文章列表" : "Articles"}>
          {entries.length === 0 ? (
            <div className="thoughts-empty"><span>✳</span><p>{zh ? "这里还没有文章。" : "No notes here yet."}<br /><small>{zh ? "下一次想到什么，就从这里开始记录。" : "A new thought will find its way here."}</small></p></div>
          ) : entries.map((entry, index) => (
            <details className="thought-entry" key={entry.id}>
              <summary><span className="thought-number">{String(index + 1).padStart(2, "0")}</span><span className="thought-summary"><time dateTime={entry.date}>{entry.displayDate?.[language] ?? entry.date}</time><strong>{entry.translations[language].title}</strong><span>{entry.translations[language].description}</span></span><span className="thought-plus" aria-hidden="true">+</span></summary>
              <div className="thought-body">{entry.translations[language].paragraphs.map((paragraph, i, all) => <p className={i === all.length - 1 ? "thought-closing" : undefined} key={i}>{emphasizeThought(paragraph, language)}</p>)}</div>
            </details>
          ))}
        </div>
        <p className="thoughts-foot">{zh ? "持续记录，慢慢更新。" : "A work in progress, always."}</p>
      </div>
    </section>
  );
}

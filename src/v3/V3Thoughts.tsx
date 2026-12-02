import { useV3Language } from "./V3Language";
import { thoughts } from "./thoughts";
import "./thoughts.css";

const highlights = {
  zh: ["胆量不妨适当地走在能力前面，再让能力一步步追上自己的胆量。", "经历产生经验，反思产生认知，实践检验认知。", "往后的岁月，理应由许多年截然不同的人生组成，而非某一年人生的无数次重复。", "过去值得思考，未来更值得投入。", "什么样的证据出现以后，我会承认自己的观点是错误的？", "你可以拥有坚定的世界观，但永远不要让自己的世界观成为认识世界的障碍。", "逆共识决策应当具有更高的举证门槛。", "做人们想要的东西，但永远不要自以为知道人们想要什么。", "尊重共识，但保留独立判断；鼓励异议，但不盲从建议。", "探索未知的胆魄与承认无知的谦逊，理应始终并存——对未来保持野心，对未知保持敬畏；坚定地相信，谦逊地求证，勇敢地修正。", "尊重他人的智慧，也承担起独立判断的责任；在必要的时候坚持己见，在发现错误的时候坦然转身。", "拥有改变世界的勇气，也拥有被世界改变的胸襟。"],
  en: ["Perhaps courage can venture a little ahead of ability, and ability can gradually catch up.", "Encounters give us experience, reflection builds understanding, and practice tests that understanding.", "The years ahead should consist of many different lives, not countless repetitions of a single year.", "The past is worth thinking about; the future deserves even more of our effort.", "what evidence would make me admit that I am wrong?", "You can hold a firm worldview, but never let it become an obstacle to understanding the world.", "A decision against consensus should face a higher burden of proof.", "Make something people want, but never assume you already know what they want.", "Respect consensus, but retain independent judgment; encourage dissent, but do not follow advice blindly.", "The courage to explore the unknown should always coexist with the humility to acknowledge what we do not know: remain ambitious about the future and respectful of the unknown; believe firmly, investigate humbly and correct course bravely.", "Respect the wisdom of others while accepting responsibility for independent judgment; stand your ground when necessary and change direction openly when you discover a mistake.", "May I have both the courage to change the world and the openness to be changed by it."],
};

function emphasize(text: string, language: "zh" | "en") {
  const phrases = highlights[language].filter((phrase) => text.includes(phrase));
  if (!phrases.length) return text;
  const pattern = new RegExp(`(${phrases.map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(pattern).map((part, index) => phrases.includes(part)
    ? <span className="thought-highlight" key={index}>{part}</span> : part);
}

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
              <div className="thought-body">{entry.translations[language].paragraphs.map((paragraph, i, all) => <p className={i === all.length - 1 ? "thought-closing" : undefined} key={i}>{emphasize(paragraph, language)}</p>)}</div>
            </details>
          ))}
        </div>
        <p className="thoughts-foot">{zh ? "持续记录，慢慢更新。" : "A work in progress, always."}</p>
      </div>
    </section>
  );
}

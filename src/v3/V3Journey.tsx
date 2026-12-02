import { ArrowUpRight, Github } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import V3ChapterStrike from "./V3ChapterStrike";
import V3RevealTitle from "./V3RevealTitle";
import { BIRDNET_CONTRIBUTION_URL } from "./V3OpenSource";
import { useV3Language, type V3Language } from "./V3Language";

type MilestoneTone = "complete" | "active";

interface JourneyLink {
  label: string;
  href: string;
  kind?: "github" | "external";
}

interface JourneyMilestone {
  id: string;
  time: string;
  title: string;
  work: string;
  outcome?: string;
  status: string;
  tone: MilestoneTone;
  current?: boolean;
  next?: string;
  links?: JourneyLink[];
}

interface JourneyLanguageCopy {
  eyebrow: string;
  originLabel: string;
  currentLabel: string;
  workLabel: string;
  outcomeLabel: string;
  nextLabel: string;
  routeLabel: string;
  newTabLabel: string;
  milestones: JourneyMilestone[];
}

const journeyCopy: Record<V3Language, JourneyLanguageCopy> = {
  zh: {
    eyebrow: "2019—2026",
    originLabel: "起点",
    currentLabel: "当前",
    workLabel: "实践",
    outcomeLabel: "结果",
    nextLabel: "下一步",
    routeLabel: "成长轨迹时间线",
    newTabLabel: "在新标签页打开",
    milestones: [
      {
        id: "first-code",
        time: "2019",
        title: "开始编程",
        work: "初中开始学习编程。",
        status: "已完成",
        tone: "complete",
      },
      {
        id: "embedded-shift",
        time: "2025.10",
        title: "学习嵌入式开发",
        work:
          "学习单片机、传感器接入、程序烧录与硬件调试。",
        status: "进行中",
        tone: "active",
      },
      {
        id: "saturn-launch",
        time: "2026.04",
        title: "发布 Particle Saturn",
        work:
          "制作支持手势控制的粒子土星。",
        outcome:
          "首次完成项目的独立开发与公开部署。",
        status: "已完成 / 持续迭代",
        tone: "complete",
        links: [
          {
            label: "GitHub",
            href: "https://github.com/1379475267-svg/interactive-particle-saturn",
            kind: "github",
          },
          {
            label: "在线体验",
            href: "https://1379475267-svg.github.io/interactive-particle-saturn/",
            kind: "external",
          },
        ],
      },
      {
        id: "music-technology",
        time: "2026.05—2026.06",
        title: "开发音乐工具",
        work:
          "开发 Fret & Key 乐理工具和 ChordPilot 和弦分析工具。",
        outcome:
          "支持交互式乐理学习与同步和弦时间轴。",
        status: "进行中 / 持续迭代",
        tone: "active",
        links: [
          {
            label: "Fret & Key / GitHub",
            href: "https://github.com/1379475267-svg/fretboard-caged-lab",
            kind: "github",
          },
          {
            label: "Fret & Key / 在线体验",
            href: "https://1379475267-svg.github.io/fretboard-caged-lab/",
            kind: "external",
          },
          {
            label: "ChordPilot / GitHub",
            href: "https://github.com/1379475267-svg/ChordPilot",
            kind: "github",
          },
          {
            label: "ChordPilot / 在线体验",
            href: "https://fhrzz.me/projects/chordpilot/",
            kind: "external",
          },
        ],
      },
      {
        id: "string-blade-recognition",
        time: "2026.07",
        title: "String Blade 获收录",
        work: "独立开发并发布吉他和弦战斗游戏。",
        outcome:
          "获 DEAD.ARMY 收录。",
        status: "已完成 / 持续维护",
        tone: "complete",
        links: [
          {
            label: "GitHub",
            href: "https://github.com/1379475267-svg/String-Blade",
            kind: "github",
          },
          {
            label: "DEAD.ARMY 收录页",
            href: "https://dead.army/games/string-blade-c8627c",
            kind: "external",
          },
        ],
      },
      {
        id: "rail-drone-studio",
        time: "2026.07.10—至今",
        title: "无人机与机器人协同原型",
        work:
          "开发航点编排、接触线复核与机器人—无人机协同原型。",
        outcome:
          "浏览器端验证，尚未接入真实飞控、机器人或执行机构。",
        status: "进行中",
        tone: "active",
        current: true,
        next:
          "接入实机感知、通信、飞控与机械执行。",
        links: [
          {
            label: "GitHub",
            href: "https://github.com/1379475267-svg/rail-drone-mission-studio",
            kind: "github",
          },
          {
            label: "GitHub Pages",
            href: "https://1379475267-svg.github.io/rail-drone-mission-studio/",
            kind: "external",
          },
          {
            label: "个人网站体验",
            href: "https://fhrzz.me/projects/rail-drone-mission-studio/",
            kind: "external",
          },
        ],
      },
      {
        id: "birdnet-contribution",
        time: "2026.10.12",
        title: "贡献 BirdNET 中文翻译",
        work: "修订 BirdNET-Analyzer 的 14 处简体中文文案。",
        outcome: "PR #1005 已合并至官方主分支。",
        status: "已合并",
        tone: "complete",
        links: [{ label: "查看已合并 PR #1005", href: BIRDNET_CONTRIBUTION_URL, kind: "github" }],
      },
    ],
  },
  en: {
    eyebrow: "2019—2026",
    originLabel: "Origin",
    currentLabel: "Current",
    workLabel: "Practice",
    outcomeLabel: "Outcome",
    nextLabel: "Next",
    routeLabel: "Personal growth timeline",
    newTabLabel: "Open in a new tab",
    milestones: [
      {
        id: "first-code",
        time: "2019",
        title: "Started programming",
        work: "Began learning to code in middle school.",
        status: "Completed",
        tone: "complete",
      },
      {
        id: "embedded-shift",
        time: "2025.10",
        title: "Started embedded development",
        work:
          "Learned microcontrollers, sensor integration, firmware flashing, and hardware debugging.",
        status: "In progress",
        tone: "active",
      },
      {
        id: "saturn-launch",
        time: "2026.04",
        title: "Published Particle Saturn",
        work:
          "Built a particle-based Saturn with gesture controls.",
        outcome:
          "My first independently developed and publicly deployed project.",
        status: "Completed / iterating",
        tone: "complete",
        links: [
          {
            label: "GitHub",
            href: "https://github.com/1379475267-svg/interactive-particle-saturn",
            kind: "github",
          },
          {
            label: "Live project",
            href: "https://1379475267-svg.github.io/interactive-particle-saturn/",
            kind: "external",
          },
        ],
      },
      {
        id: "music-technology",
        time: "2026.05—2026.06",
        title: "Built music tools",
        work:
          "Built Fret & Key Theory Lab and the ChordPilot audio-analysis tool.",
        outcome:
          "Interactive music theory and playback-synchronized chord timelines.",
        status: "In progress / iterating",
        tone: "active",
        links: [
          {
            label: "Fret & Key / GitHub",
            href: "https://github.com/1379475267-svg/fretboard-caged-lab",
            kind: "github",
          },
          {
            label: "Fret & Key / Live",
            href: "https://1379475267-svg.github.io/fretboard-caged-lab/",
            kind: "external",
          },
          {
            label: "ChordPilot / GitHub",
            href: "https://github.com/1379475267-svg/ChordPilot",
            kind: "github",
          },
          {
            label: "ChordPilot / Live",
            href: "https://fhrzz.me/projects/chordpilot/",
            kind: "external",
          },
        ],
      },
      {
        id: "string-blade-recognition",
        time: "2026.07",
        title: "String Blade featured",
        work: "Independently built and released a guitar-chord combat game.",
        outcome:
          "Featured by DEAD.ARMY.",
        status: "Completed / maintained",
        tone: "complete",
        links: [
          {
            label: "GitHub",
            href: "https://github.com/1379475267-svg/String-Blade",
            kind: "github",
          },
          {
            label: "DEAD.ARMY listing",
            href: "https://dead.army/games/string-blade-c8627c",
            kind: "external",
          },
        ],
      },
      {
        id: "rail-drone-studio",
        time: "2026.07.10—NOW",
        title: "Drone–robot collaboration prototype",
        work:
          "Built waypoint planning, contact-line review, and drone–robot coordination workspaces.",
        outcome:
          "Browser-based validation; not yet connected to real flight control, robots, or actuators.",
        status: "In progress",
        tone: "active",
        current: true,
        next:
          "Integrate real sensors, communication, flight control, and actuators.",
        links: [
          {
            label: "GitHub",
            href: "https://github.com/1379475267-svg/rail-drone-mission-studio",
            kind: "github",
          },
          {
            label: "GitHub Pages",
            href: "https://1379475267-svg.github.io/rail-drone-mission-studio/",
            kind: "external",
          },
          {
            label: "Mainland mirror",
            href: "https://fhrzz.me/projects/rail-drone-mission-studio/",
            kind: "external",
          },
        ],
      },
      {
        id: "birdnet-contribution",
        time: "2026.10.12",
        title: "BirdNET Chinese translations",
        work: "Revised 14 Simplified Chinese strings in BirdNET-Analyzer.",
        outcome: "PR #1005 merged into upstream main.",
        status: "Merged",
        tone: "complete",
        links: [{ label: "View merged PR #1005", href: BIRDNET_CONTRIBUTION_URL, kind: "github" }],
      },
    ],
  },
};

const milestoneDateTime: Record<string, string> = {
  "first-code": "2019",
  "embedded-shift": "2025-10",
  "saturn-launch": "2026-04",
  "music-technology": "2026-05",
  "string-blade-recognition": "2026-07",
  "rail-drone-studio": "2026-07-10",
  "birdnet-contribution": "2026-10-12",
};

const journeyEntryVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.56, ease: [0.16, 1, 0.3, 1] },
  },
};

const journeyItemVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const journeyNodeVariants: Variants = {
  hidden: { opacity: 0.35, scale: 0.72 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
  },
};

const journeyPulseVariants: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: [0, 0.72, 0],
    scale: [0.5, 1.7, 2.45],
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

const journeyHeadingVariants: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.04, staggerChildren: 0.09 } },
};

const journeyHeadingItemVariants: Variants = {
  hidden: { opacity: 0, y: 14, clipPath: "inset(0 0 100% 0)" },
  visible: {
    opacity: 1,
    y: 0,
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: 0.54, ease: [0.16, 1, 0.3, 1] },
  },
};

const journeyRangeVariants: Variants = {
  hidden: { opacity: 0, scaleX: 0.88 },
  visible: {
    opacity: 1,
    scaleX: 1,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

const visibleMilestoneIds = new Set([
  "first-code",
  "embedded-shift",
  "music-technology",
  "rail-drone-studio",
  "birdnet-contribution",
]);

export default function V3Journey() {
  const { language } = useV3Language();
  const copy = journeyCopy[language];
  const milestones = copy.milestones.filter((milestone) => visibleMilestoneIds.has(milestone.id));
  const routeRef = useRef<HTMLDivElement>(null);
  const [readingId, setReadingId] = useState("first-code");
  const reduceMotion = Boolean(useReducedMotion());
  const [compactRoute, setCompactRoute] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 40rem)").matches
      : false,
  );
  const { scrollYProgress } = useScroll({
    target: routeRef,
    offset: ["start 72%", "end 62%"],
  });
  const routeProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const staticRoute = reduceMotion || compactRoute;

  useEffect(() => {
    const items = routeRef.current?.querySelectorAll<HTMLElement>("[data-milestone]");
    if (!items) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (visible.length) {
        const target = visible[0].target as HTMLElement;
        setReadingId(target.dataset.milestone ?? "first-code");
      }
    }, { rootMargin: "-18% 0px -52% 0px", threshold: 0 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [language]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 40rem)");
    const update = () => setCompactRoute(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <section className="v3-journey" id="journey" aria-labelledby="journey-title">
      <V3ChapterStrike tone="dark" />
      <div className="v3-journey-inner">
        <motion.header
          className="v3-journey-heading"
          initial={reduceMotion ? false : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={{ once: true, amount: 0.24 }}
          variants={journeyHeadingVariants}
        >
          <motion.p className="v3-section-label" variants={journeyHeadingItemVariants}>
            04 / {copy.eyebrow}
          </motion.p>
          <motion.h2 id="journey-title" variants={journeyHeadingItemVariants}>
            <V3RevealTitle key={language} text={language === "zh" ? "经历" : "Timeline"} />
          </motion.h2>
          <motion.div className="v3-journey-range" aria-hidden="true" variants={journeyRangeVariants}>
            <span>
              <small>{copy.originLabel}</small>
              <strong>2019</strong>
            </span>
            <i />
            <span>
              <small>{copy.currentLabel}</small>
              <strong>NOW</strong>
            </span>
          </motion.div>
        </motion.header>

        <div className="v3-journey-route" ref={routeRef}>
          <div className="v3-journey-track" aria-hidden="true">
            <span />
            <motion.i
              style={{
                scaleY: staticRoute ? 1 : routeProgress,
                transformOrigin: "top",
              }}
            />
          </div>
          <ol aria-label={copy.routeLabel}>
            {milestones.map((milestone, index) => (
              <motion.li
                className={milestone.current ? "is-current" : undefined}
                data-tone={milestone.tone}
                data-milestone={milestone.id}
                data-reading={readingId === milestone.id || undefined}
                key={milestone.id}
                aria-current={milestone.current ? "step" : undefined}
                initial={reduceMotion ? false : "hidden"}
                whileInView={reduceMotion ? undefined : "visible"}
                viewport={{ once: true, amount: compactRoute ? 0.14 : 0.24 }}
                variants={journeyItemVariants}
              >
                <motion.span
                  className="v3-journey-node"
                  aria-hidden="true"
                  variants={journeyNodeVariants}
                >
                  <i />
                  <motion.span
                    className="v3-journey-node-pulse"
                    variants={journeyPulseVariants}
                  />
                </motion.span>

                <motion.article variants={journeyEntryVariants}>
                  <div className="v3-journey-meta">
                    <time dateTime={milestoneDateTime[milestone.id]}>{milestone.time}</time>
                    <span className="v3-journey-status">{milestone.status}</span>
                  </div>
                  <div className="v3-journey-entry">
                    <span className="v3-journey-entry-index" aria-hidden="true">
                      /{String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{milestone.title}</h3>
                    <dl className="v3-journey-copy">
                      <div>
                        <dt>{copy.workLabel}</dt>
                        <dd>{milestone.work}</dd>
                      </div>
                      {milestone.outcome ? (
                        <div>
                          <dt>{copy.outcomeLabel}</dt>
                          <dd>{milestone.outcome}</dd>
                        </div>
                      ) : null}
                    </dl>

                    {milestone.next ? (
                      <p className="v3-journey-next">
                        <span>{copy.nextLabel}</span>
                        {milestone.next}
                      </p>
                    ) : null}

                    {milestone.links?.length ? (
                      <div className="v3-journey-links">
                        {milestone.links.map((link) => {
                          const Icon = link.kind === "github" ? Github : ArrowUpRight;

                          return (
                            <a
                              href={link.href}
                              key={`${link.href}-${link.label}`}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${link.label} · ${copy.newTabLabel}`}
                            >
                              <Icon aria-hidden="true" />
                              <span>{link.label}</span>
                            </a>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                </motion.article>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

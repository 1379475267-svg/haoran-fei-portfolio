import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Bot, Code2, Cpu, Music2, Sparkles } from "lucide-react";
import { useV3Language, type V3Language } from "./V3Language";

interface Capability {
  area: string;
  description: string;
  tools: string;
}

const capabilityIcons = [Bot, Cpu, Code2, Sparkles, Music2];

const capabilityFacts: Record<V3Language, Capability[]> = {
  zh: [
    {
      area: "自主飞行",
      description:
        "激光雷达定位、路径规划与飞行控制，分阶段验证。",
      tools: "ROS 1 / PX4 / Faster-LIO / Diff-Planner",
    },
    {
      area: "嵌入式系统",
      description:
        "传感器接入、控制逻辑与硬件调试。",
      tools: "C / STM32 / Sensors",
    },
    {
      area: "Web 工程",
      description:
        "Web 应用与交互可视化。",
      tools: "React / Vue / TypeScript / Three.js",
    },
    {
      area: "AI 协作开发",
      description:
        "AI 辅助原型、重构和文档，配合验证与版本管理。",
      tools: "Python / Git / Codex",
    },
    {
      area: "音乐技术",
      description:
        "和弦分析、音乐可视化与实时输入。",
      tools: "Web Audio / Web MIDI / librosa",
    },
  ],
  en: [
    {
      area: "Autonomous flight",
      description:
        "LiDAR localization, path planning, and flight control with staged validation.",
      tools: "ROS 1 / PX4 / Faster-LIO / Diff-Planner",
    },
    {
      area: "Embedded systems",
      description:
        "Sensor integration, control logic, and hardware debugging.",
      tools: "C / STM32 / Sensors",
    },
    {
      area: "Web engineering",
      description:
        "Web applications and interactive visualization.",
      tools: "React / Vue / TypeScript / Three.js",
    },
    {
      area: "AI-assisted development",
      description:
        "AI-assisted prototypes, refactoring, and documentation with verification and version control.",
      tools: "Python / Git / Codex",
    },
    {
      area: "Music technology",
      description:
        "Chord analysis, music visualization, and live input.",
      tools: "Web Audio / Web MIDI / librosa",
    },
  ],
};

const listVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.06,
      staggerChildren: 0.07,
    },
  },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.46,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const markerVariants: Variants = {
  hidden: { opacity: 0, scale: 0.72, clipPath: "inset(0 0 100% 0)" },
  visible: {
    opacity: 1,
    scale: 1,
    clipPath: "inset(0 0 0% 0)",
    transition: { delay: 0.1, duration: 0.42, ease: [0.16, 1, 0.3, 1] },
  },
};

const iconVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 4,
    scale: 0.88,
    clipPath: "inset(0 100% 0 0)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    clipPath: "inset(0 0 0 0)",
    transition: { delay: 0.17, duration: 0.42, ease: [0.16, 1, 0.3, 1] },
  },
};

const capabilityRouteVariants: Variants = {
  hidden: { opacity: 0, scaleY: 0 },
  visible: {
    opacity: 1,
    scaleY: 1,
    transition: { duration: 0.68, ease: [0.16, 1, 0.3, 1] },
  },
};

const capabilityHeadingVariants: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.04, staggerChildren: 0.08 } },
};

const capabilityHeadingItemVariants: Variants = {
  hidden: { opacity: 0, y: 12, clipPath: "inset(0 0 100% 0)" },
  visible: {
    opacity: 1,
    y: 0,
    clipPath: "inset(0 0 0% 0)",
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function V3Capabilities() {
  const { language, t } = useV3Language();
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <section className="v3-capabilities" id="capabilities" aria-labelledby="capabilities-title">
      <div className="v3-capabilities-inner">
        <motion.div
          className="v3-capabilities-heading"
          initial={reduceMotion ? false : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={{ once: true, amount: 0.42 }}
          variants={capabilityHeadingVariants}
        >
          <motion.p className="v3-section-label" variants={capabilityHeadingItemVariants}>
            {t.capabilities.eyebrow}
          </motion.p>
          <motion.h2 id="capabilities-title" variants={capabilityHeadingItemVariants}>
            {t.capabilities.title}
          </motion.h2>
        </motion.div>

        <motion.div
          className="v3-capability-list"
          role="list"
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.22 }}
          variants={listVariants}
        >
          <motion.i
            className="v3-capability-route"
            aria-hidden="true"
            variants={capabilityRouteVariants}
          />
          {capabilityFacts[language].map((capability, index) => {
            const Icon = capabilityIcons[index];

            return (
              <motion.article
                className="v3-capability-row"
                role="listitem"
                key={capability.area}
                variants={rowVariants}
                initial={reduceMotion ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, amount: 0.45 }}
                data-capability-index={index + 1}
              >
                <motion.div className="v3-capability-marker" aria-hidden="true" variants={markerVariants}>
                  <span>/{String(index + 1).padStart(2, "0")}</span>
                  <motion.span
                    className="v3-capability-icon-frame"
                    variants={iconVariants}
                    style={{ display: "inline-flex" }}
                  >
                    <Icon className="v3-capability-mark-icon" strokeWidth={1.6} />
                  </motion.span>
                </motion.div>
                <div className="v3-capability-copy">
                  <h3>{capability.area}</h3>
                  <p>{capability.description}</p>
                </div>
                <small>{capability.tools}</small>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

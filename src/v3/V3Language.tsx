import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

export type V3Language = "zh" | "en";

const copy = {
  zh: {
    skip: "跳到主要内容",
    nav: {
      about: "关于我",
      capabilities: "能力",
      projects: "项目",
      journey: "成长轨迹",
      contact: "联系我",
    },
    switchLanguage: "切换到英文",
    hero: {
      kicker: "电子信息 / 开发者",
      location: "2026",
      greeting: "你好，我是",
      body: "一名正在构建自主飞行系统、嵌入式工具与创意技术项目的学生开发者。",
      viewProject: "查看无人机项目",
      explore: "浏览项目档案",
      exploreAria: "继续浏览项目档案",
      live: "进行中的项目",
      mediaAlt: "自主无人机在林荫走廊中飞行，画面包含定位与建图视图",
      mediaAria: "自主无人机导航测试画面",
    },
    reel: { eyebrow: "项目影像 / 精选系统", title: "项目进行时。", open: "在 GitHub 查看" },
    about: {
      eyebrow: "个人简介 / 当前方向",
      title: "关于我",
      lead: "关注自主无人机、嵌入式系统与音乐工具。",
      priority: "目前在学生团队中推进激光雷达自主飞行系统。",
      bridgeLabel: "从当前方向到能力框架",
      bridge: "为了把这些方向做成真实可运行的系统，我把学习和开发沉淀为感知、嵌入式、软件与交互之间可复用的工程能力。",
    },
    signalInterlude: {
      eyebrow: "当前方向 / 飞行系统如何运作",
      title: "从环境到稳定动作",
      statement: "把激光雷达自主飞行系统拆开看：感知、规划与执行并不独立，而是持续闭合的工程循环。",
      phases: [
        { word: "SENSE", caption: "读取环境", detail: "定位 / 建图 / 状态估计" },
        { word: "PLAN", caption: "选择路径", detail: "约束 / 轨迹 / 安全边界" },
        { word: "FLY", caption: "执行飞行", detail: "控制 / 硬件 / 反馈校正" },
      ],
    },
    capabilities: { eyebrow: "能力框架 / 工程实践", title: "我能做什么" },
    projects: {
      eyebrow: "精选项目 / 工程档案",
      title: "项目档案",
      intro: "项目功能、技术与当前状态。",
      active: "团队研发中",
      personal: "个人项目",
      open: "在 GitHub 查看",
      openAria: "在 GitHub 查看项目",
      detailLabels: ["方向", "构建", "技术"],
    },
    footer: {
      question: "联系我",
      title: "联系我",
      scan: "扫码添加",
      qrAlt: "微信二维码",
      qrCaption: "微信 / WeChat",
      whatsapp: "WhatsApp",
      whatsappQrAlt: "WhatsApp 联系二维码",
      whatsappQrCaption: "WhatsApp / Congee",
      version: "个人网站 / 第 03 版",
    },
    music: {
      play: "播放背景音乐",
      pause: "暂停背景音乐",
      retry: "重试背景音乐",
      error: "背景音乐加载失败",
    },
  },
  en: {
    skip: "Skip to main content",
    nav: {
      about: "About",
      capabilities: "Capabilities",
      projects: "Projects",
      journey: "Flight log",
      contact: "Contact",
    },
    switchLanguage: "Switch to Chinese",
    hero: {
      kicker: "Electronic information / developer",
      location: "2026",
      greeting: "Hi, I’m",
      body: "A student developer building autonomous flight systems, embedded tools, and creative technology.",
      viewProject: "View drone project",
      explore: "Explore the archive",
      exploreAria: "Continue to project reel",
      live: "Live project",
      mediaAlt: "Autonomous drone navigating through a tree-lined corridor with mapping views",
      mediaAria: "Autonomous drone navigation test footage",
    },
    reel: { eyebrow: "Project reel / selected systems", title: "Work in motion.", open: "Open on GitHub" },
    about: {
      eyebrow: "Profile / current direction",
      title: "About me",
      lead: "Working on autonomous drones, embedded systems and music tools.",
      priority: "I'm currently developing a LiDAR flight system with a student team.",
      bridgeLabel: "From current focus to working capabilities",
      bridge: "To turn these directions into real, working systems, I build reusable engineering capability across sensing, embedded hardware, software, and interaction.",
    },
    signalInterlude: {
      eyebrow: "Current focus / how the flight system operates",
      title: "From environment to controlled motion",
      statement: "The LiDAR flight system becomes clearer as a loop: sensing, planning, and execution continuously inform one another.",
      phases: [
        { word: "SENSE", caption: "Read the environment", detail: "Localize / map / estimate state" },
        { word: "PLAN", caption: "Choose a path", detail: "Constraints / trajectory / safety" },
        { word: "FLY", caption: "Execute flight", detail: "Control / hardware / feedback" },
      ],
    },
    capabilities: { eyebrow: "Capability map / engineering practice", title: "What I can build" },
    projects: {
      eyebrow: "Selected projects / Engineering archive",
      title: "Project",
      intro: "Features, technology and current status.",
      active: "Active team R&D",
      personal: "Personal project",
      open: "Open on GitHub",
      openAria: "Open project on GitHub",
      detailLabels: ["Focus", "Build", "Stack"],
    },
    footer: {
      question: "Contact",
      title: "Contact",
      scan: "Scan to add",
      qrAlt: "WeChat QR code",
      qrCaption: "WeChat / 微信",
      whatsapp: "WhatsApp",
      whatsappQrAlt: "WhatsApp contact QR code",
      whatsappQrCaption: "WhatsApp / Congee",
      version: "Portfolio / version 03",
    },
    music: {
      play: "Play background music",
      pause: "Pause background music",
      retry: "Retry background music",
      error: "Background music failed to load",
    },
  },
} as const;

const chineseProjectCopy: Record<string, { longDescription: string; coverLabel: string }> = {
  "xiaochaopu": {
    longDescription: "为校园里的小抄铺做的下单网站：顾客粘贴文字或上传原文件，选字迹和纸张，价格边填边算；下单后有实时更新的进度页和订单小票，店主在后台接单、更新状态。整套界面是手绘风格。",
    coverLabel: "网站 / 校园小店",
  },
  "deadtime": {
    "longDescription": "读取英雄联盟玩家状态，在死亡后切换到已有窗口、复活时返回游戏；主动切换窗口会取消自动返回。",
    "coverLabel": "WINDOWS 桌面工具 / v0.1 测试版"
  },
  "docpilot": {
    "longDescription": "Windows 本地文档整理工具，支持 DOCX、文本型 PDF、PPTX、TXT。预览并确认文件名和目录修改，路径仍可用时可撤销上一次整理。",
    "coverLabel": "WINDOWS 桌面工具 / v0.1"
  },
  "nonconvex-alpha": {
    longDescription:
      "学生团队研发的激光雷达自主飞行系统，包含定位建图、轨迹规划与控制。",
    coverLabel: "飞行系统 / 项目",
  },
  "rail-drone-mission-studio": {
    longDescription:
      "无人机任务编排、接触线复核和车—机协同的浏览器原型。",
    coverLabel: "接触网协同 / 项目",
  },
  chordpilot: {
    longDescription:
      "将 MP3/WAV 转为和弦时间线，支持播放同步及 TXT/JSON 导出。",
    coverLabel: "音乐 / 项目",
  },
  "python-data-analysis-quiz": {
    longDescription:
      "面向 Python 数据分析期末复习的静态刷题网页，包含判断、单选、填空、代码补全与简单编程题，并提供客观题自动判分和错题回看。",
    coverLabel: "数据 / 项目",
  },
  gamememory: {
    longDescription:
      "个人游戏档案：搜索游戏、导入 Steam 库、评分、短评和公开记忆墙。",
    coverLabel: "游戏 / 项目",
  },
  "string-blade": {
    longDescription:
      "用吉他和弦控制战斗与节奏，包含 Duel 和 Progression 两种玩法。",
    coverLabel: "已被 DEAD.ARMY 收录",
  },
  "fretboard-caged-lab": {
    longDescription:
      "中英双语乐理工具，联动吉他 CAGED 指型、钢琴键盘、音程与五线谱。",
    coverLabel: "音乐 / 项目",
  },
  "interactive-particle-saturn": {
    longDescription:
      "用摄像头手势或拖拽控制土星粒子的轨道、尺度与扰动。",
    coverLabel: "土星 / 项目",
  },
  "community-issue-resolution-platform": {
    longDescription:
      "社区问题上报与处置原型，涵盖定位、分派、反馈和评价。公开页面使用演示数据，源码暂未公开。",
    coverLabel: "基层治理 / 原型项目",
  },
  "smart-fishing-alert": {
    longDescription:
      "一个基于 STM32 的钓鱼咬钩检测原型，将传感器输入、信号判断与硬件反馈组合成可实际验证的提醒系统。",
    coverLabel: "嵌入式 / 项目",
  },
};

export const categoryLabel: Record<string, { zh: string; en: string }> = {
  Robotics: { zh: "机器人", en: "Robotics" },
  Web: { zh: "Web", en: "Web" },
  Embedded: { zh: "嵌入式", en: "Embedded" },
  AI: { zh: "人工智能", en: "AI" },
  Data: { zh: "数据", en: "Data" },
  Music: { zh: "音乐", en: "Music" },
  Tool: { zh: "工具", en: "Tool" },
  Visualization: { zh: "可视化", en: "Visualization" },
};

export const highlightLabel: Record<string, string> = {
  Compute: "算力",
  Sensing: "感知",
  Control: "控制",
  Frontend: "前端",
  Backend: "后端",
  Storage: "数据存储",
  Runtime: "运行保障",
  Mapping: "地图能力",
};
export function getProjectLanguage(project: {
  id: string;
  longDescription: string;
  coverLabel?: string;
}, language: V3Language) {
  if (language === "zh" && chineseProjectCopy[project.id]) return chineseProjectCopy[project.id];
  return { longDescription: project.longDescription, coverLabel: project.coverLabel };
}

interface LanguageContextValue {
  language: V3Language;
  setLanguage: (language: V3Language) => void;
  t: (typeof copy)[V3Language];
}

interface V3ViewTransition {
  finished: Promise<void>;
}

type V3ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => V3ViewTransition;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function V3LanguageProvider({ children, initial = "zh" }: { children: ReactNode; initial?: V3Language }) {
  const [language, setLanguageState] = useState<V3Language>(initial);
  const setLanguage = useCallback((nextLanguage: V3Language) => {
    if (nextLanguage === language) return;

    const updateLanguage = () => {
      setLanguageState(nextLanguage);
      // On the statically generated site each language has its own URL (/ and /en/); keep it in sync.
      if (document.documentElement.dataset.langRoutes !== undefined) {
        const { pathname, search, hash } = window.location;
        const bare = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
        const next = nextLanguage === "en" ? `/en${bare === "/" ? "/" : bare}` : bare;
        window.history.replaceState(window.history.state, "", next + search + hash);
      }
    };
    const transitionDocument = document as V3ViewTransitionDocument;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!transitionDocument.startViewTransition || reduceMotion) {
      updateLanguage();
      return;
    }

    const transition = transitionDocument.startViewTransition(() => {
      flushSync(updateLanguage);
    });
    void transition.finished.catch(() => undefined);
  }, [language]);
  const value = useMemo(
    () => ({ language, setLanguage, t: copy[language] }),
    [language, setLanguage],
  );

  useEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.title = language === "zh"
      ? "费浩然｜自主系统与创意技术"
      : "Haoran Fei — Autonomous Systems & Creative Technology";
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) {
      description.content = language === "zh"
        ? "费浩然的个人网站：记录自主无人机、嵌入式系统、音乐技术与交互项目。"
        : "Haoran Fei's portfolio of autonomous robotics, embedded systems, music technology, and interactive projects.";
    }
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useV3Language() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useV3Language must be used inside V3LanguageProvider");
  return value;
}

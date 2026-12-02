import firstZh from "./first-thought-zh.txt?raw";
import firstEn from "./first-thought-en.txt?raw";

export type Thought = {
  id: string;
  date: string;
  displayDate?: Record<"zh" | "en", string>;
  translations: Record<"zh" | "en", { title: string; description: string; paragraphs: string[] }>;
};

export const thoughts: Thought[] = [{
  id: "courage-and-openness",
  date: "2026-11-18",
  displayDate: { zh: "2026年11月18日，凌晨", en: "November 18, 2026 · Early morning" },
  translations: {
    zh: {
      title: "拥有改变世界的勇气，也拥有被世界改变的胸襟",
      description: "关于认知、反思、决策，以及走向更广阔的世界。",
      paragraphs: firstZh.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(1),
    },
    en: {
      title: "The Courage to Change the World, the Openness to Be Changed by It",
      description: "On understanding, reflection, decisions, and engaging with a wider world.",
      paragraphs: firstEn.split(/\r?\n\s*\r?\n/).map((paragraph) => paragraph.trim()).filter(Boolean),
    },
  },
}];

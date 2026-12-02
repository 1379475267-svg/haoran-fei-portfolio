import { motion, useReducedMotion } from "framer-motion";
import { useV3Language } from "./V3Language";
import V3RevealTitle from "./V3RevealTitle";

export default function V3About() {
  const { t, language } = useV3Language();
  const reduced = Boolean(useReducedMotion());
  return (
    <section className="v3-about journal-about nightflight-about" id="about" aria-labelledby="about-title">
      <div className="journal-section-heading">
        <p className="journal-eyebrow">02 / {language === "zh" ? "个人简介" : "PROFILE"}</p>
        <h2 id="about-title"><V3RevealTitle key={language} text={language === "zh" ? "关于我" : "About"} /></h2>
      </div>
      <motion.div className="journal-about-body" initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8 }}>
        <p>{t.about.lead}</p><p>{t.about.priority}</p>
      </motion.div>
    </section>
  );
}

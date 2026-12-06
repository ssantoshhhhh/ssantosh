import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion, useTransform } from 'motion/react';
import { FiCode, FiMonitor, FiServer, FiDatabase, FiTerminal, FiTool, FiCloud } from 'react-icons/fi';
import {
  SiReact, SiNextdotjs, SiTailwindcss, SiJavascript, SiHtml5, SiMui, SiElectron,
  SiNodedotjs, SiExpress, SiMongodb, SiMysql, SiPhp, SiNestjs,
  SiC, SiPython,
  SiGit, SiDocker, SiPostman, SiPrisma, SiN8N,
  SiVercel, SiNetlify, SiRender, SiGithubpages,
} from 'react-icons/si';
import ZoomReveal from './ZoomReveal';
import { mapRange } from '../lib/mapRange';

// [name, Icon, brand colour]
const CATEGORIES = [
  { title: 'Frontend', Icon: FiMonitor, span: 2, note: 'Interfaces that feel fast and look sharp.', skills: [
    ['React', SiReact, '#61dafb'], ['Next.js', SiNextdotjs, 'var(--ink)'], ['JavaScript', SiJavascript, '#e5b800'],
    ['Tailwind CSS', SiTailwindcss, '#06b6d4'], ['HTML & CSS', SiHtml5, '#e34f26'],
    ['Material UI', SiMui, '#007fff'], ['Electron', SiElectron, '#47848f'],
  ] },
  { title: 'Backend', Icon: FiServer, span: 1, note: 'APIs and services.', skills: [
    ['Node.js', SiNodedotjs, '#339933'], ['Express', SiExpress, 'var(--ink)'], ['NestJS', SiNestjs, '#e0234e'],
    ['REST APIs', FiCode, '#0071e3'], ['PHP', SiPhp, '#777bb4'],
  ] },
  { title: 'Data', Icon: FiDatabase, span: 1, note: 'Storing and finding things.', skills: [
    ['MongoDB', SiMongodb, '#47a248'], ['MySQL', SiMysql, '#4479a1'], ['Prisma', SiPrisma, 'var(--ink)'],
    ['Pinecone', FiDatabase, '#0071e3'],
  ] },
  { title: 'Languages', Icon: FiTerminal, span: 1, note: 'What I think in.', skills: [
    ['JavaScript', SiJavascript, '#e5b800'], ['Python', SiPython, '#3776ab'], ['C', SiC, '#5c6bc0'],
  ] },
  { title: 'Tools & AI', Icon: FiTool, span: 2, note: 'Shipping, testing, automating, and adding AI.', skills: [
    ['Git & GitHub', SiGit, '#f05032'], ['Docker', SiDocker, '#2496ed'], ['Postman', SiPostman, '#ff6c37'],
    ['n8n', SiN8N, '#ea4b71'], ['RAG', FiCode, '#8e44ec'],
  ] },
  { title: 'Deployment', Icon: FiCloud, span: 1, note: 'Getting it live.', skills: [
    ['Vercel', SiVercel, 'var(--ink)'], ['Netlify', SiNetlify, '#00ad9f'], ['Render', SiRender, '#2bb594'],
    ['GitHub Pages', SiGithubpages, 'var(--ink)'],
  ] },
];

const EASE = [0.16, 1, 0.3, 1];

/** A skill tile whose entrance is scrubbed by scroll progress. */
function Tile({ cat, index, progress }) {
  const start = 0.7 + index * 0.03;
  const opacity = useTransform(() => mapRange(progress.get(), start, start + 0.14, 0, 1));
  const y = useTransform(() => mapRange(progress.get(), start, start + 0.16, 48, 0));
  const scale = useTransform(() => mapRange(progress.get(), start, start + 0.16, 0.94, 1));

  return (
    <motion.article
      className={`bento-tile span-${cat.span}`}
      style={{ opacity, y, scale }}
    >
      <header className="bento-head">
        <span className="bento-icon"><cat.Icon /></span>
        <div>
          <h3 className="bento-title">{cat.title}</h3>
          <p className="bento-note">{cat.note}</p>
        </div>
      </header>
      <ul className="bento-skills">
        {cat.skills.map(([name, Icon, color]) => (
          <li key={name} className="bento-skill" style={{ '--brand': color }}>
            <Icon aria-hidden="true" />
            {name}
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

/** Phone layout: a segmented switcher, since six tiles won't fit on one pinned screen. */
function Switcher() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const cat = CATEGORIES[active];

  return (
    <div className="skills-mobile">
      <div className="segmented" role="tablist" aria-label="Skill categories">
        {CATEGORIES.map((c, i) => (
          <button
            key={c.title}
            role="tab"
            aria-selected={active === i}
            className={`seg-btn${active === i ? ' active' : ''}`}
            onClick={() => setActive(i)}
          >
            {active === i && (
              <motion.span layoutId="seg-pill" className="seg-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span style={{ position: 'relative' }}>{c.title}</span>
          </button>
        ))}
      </div>
      <div className="skill-stage" role="tabpanel" aria-label={cat.title}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={cat.title}
            className="bento-skills center-skills"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {cat.skills.map(([name, Icon, color]) => (
              <li key={name} className="bento-skill" style={{ '--brand': color }}>
                <Icon aria-hidden="true" />
                {name}
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Skills() {
  return (
    <ZoomReveal id="skills" word="Skills" overlay="#f5f5f7" fill="#000" darkTo={1}>
      {progress => (
        <div className="skills-inner">
          <p className="skills-eyebrow">Skills</p>
          <h2 className="skills-heading">Tools I build with.</h2>
          <div className="bento">
            {CATEGORIES.map((c, i) => <Tile key={c.title} cat={c} index={i} progress={progress} />)}
          </div>
          <Switcher />
        </div>
      )}
    </ZoomReveal>
  );
}

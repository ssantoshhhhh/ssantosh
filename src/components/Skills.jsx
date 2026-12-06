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
  { title: 'Frontend', accent: '#38bdf8', Icon: FiMonitor, span: 2, note: 'Interfaces that feel fast and look sharp.', skills: [
    ['React', SiReact, '#61dafb'], ['Next.js', SiNextdotjs, 'var(--ink)'], ['JavaScript', SiJavascript, '#e5b800'],
    ['Tailwind CSS', SiTailwindcss, '#06b6d4'], ['HTML & CSS', SiHtml5, '#e34f26'],
    ['Material UI', SiMui, '#007fff'], ['Electron', SiElectron, '#47848f'],
  ] },
  { title: 'Backend', accent: '#34d399', Icon: FiServer, span: 1, note: 'APIs and services.', skills: [
    ['Node.js', SiNodedotjs, '#339933'], ['Express', SiExpress, 'var(--ink)'], ['NestJS', SiNestjs, '#e0234e'],
    ['REST APIs', FiCode, '#0071e3'], ['PHP', SiPhp, '#777bb4'],
  ] },
  { title: 'Data', accent: '#fbbf24', Icon: FiDatabase, span: 1, note: 'Storing and finding things.', skills: [
    ['MongoDB', SiMongodb, '#47a248'], ['MySQL', SiMysql, '#4479a1'], ['Prisma', SiPrisma, 'var(--ink)'],
    ['Pinecone', FiDatabase, '#0071e3'],
  ] },
  { title: 'Languages', accent: '#f472b6', Icon: FiTerminal, span: 1, note: 'What I think in.', skills: [
    ['JavaScript', SiJavascript, '#e5b800'], ['Python', SiPython, '#3776ab'], ['C', SiC, '#5c6bc0'],
  ] },
  { title: 'Tools & AI', accent: '#a78bfa', Icon: FiTool, span: 2, note: 'Shipping, testing, automating, and adding AI.', skills: [
    ['Git & GitHub', SiGit, '#f05032'], ['Docker', SiDocker, '#2496ed'], ['Postman', SiPostman, '#ff6c37'],
    ['n8n', SiN8N, '#ea4b71'], ['RAG', FiCode, '#8e44ec'],
  ] },
  { title: 'Deployment', accent: '#60a5fa', Icon: FiCloud, span: 1, note: 'Getting it live.', skills: [
    ['Vercel', SiVercel, 'var(--ink)'], ['Netlify', SiNetlify, '#00ad9f'], ['Render', SiRender, '#2bb594'],
    ['GitHub Pages', SiGithubpages, 'var(--ink)'],
  ] },
];

const EASE = [0.16, 1, 0.3, 1];
const TOTAL = CATEGORIES.reduce((n, c) => n + c.skills.length, 0);

/** One tool chip; pops in a beat after its tile, scrubbed by the same scroll progress. */
function Chip({ name, Icon, color, progress, start }) {
  const opacity = useTransform(() => (progress ? mapRange(progress.get(), start, start + 0.05, 0, 1) : 1));
  const y = useTransform(() => (progress ? mapRange(progress.get(), start, start + 0.06, 10, 0) : 0));
  return (
    <motion.li className="sk-chip" style={{ '--brand': color, opacity, y }}>
      <Icon aria-hidden="true" />
      {name}
    </motion.li>
  );
}

/** Card body shared by the desktop bento and the phone switcher. */
function TileBody({ cat, progress, start = 0 }) {
  return (
    <>
      <cat.Icon className="sk-ghost" aria-hidden="true" />
      <header className="sk-head">
        <span className="sk-icon"><cat.Icon /></span>
        <span className="sk-count" aria-label={`${cat.skills.length} tools`}>
          {String(cat.skills.length).padStart(2, '0')}
        </span>
      </header>
      <h3 className="sk-title">{cat.title}</h3>
      <p className="sk-note">{cat.note}</p>
      <ul className="sk-chips">
        {cat.skills.map(([name, Icon, color], j) => (
          <Chip key={name} name={name} Icon={Icon} color={color} progress={progress} start={start + 0.04 + j * 0.008} />
        ))}
      </ul>
    </>
  );
}

/** A bento tile whose entrance is scrubbed by scroll progress. */
function Tile({ cat, index, progress }) {
  // Staggered so the last tile (and its chips) has fully landed before the stage releases.
  const start = 0.7 + index * 0.025;
  const opacity = useTransform(() => mapRange(progress.get(), start, start + 0.12, 0, 1));
  const y = useTransform(() => mapRange(progress.get(), start, start + 0.14, 48, 0));
  const scale = useTransform(() => mapRange(progress.get(), start, start + 0.14, 0.94, 1));

  return (
    <motion.article className={`sk-tile span-${cat.span}`} style={{ '--accent': cat.accent, opacity, y, scale }}>
      <TileBody cat={cat} progress={progress} start={start} />
    </motion.article>
  );
}

/**
 * Cursor spotlight across the whole grid: every tile gets the pointer position in its own
 * coordinates, so the glow (and the lit border) flows from one tile into the next.
 */
function useSpotlight() {
  const onPointerMove = e => {
    for (const tile of e.currentTarget.children) {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
      tile.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
  };
  return { onPointerMove };
}

/** Phone layout: a segmented switcher above one card, since six tiles won't fit one screen. */
function Switcher() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const cat = CATEGORIES[active];

  return (
    <div className="skills-mobile">
      <div className="sk-seg" role="tablist" aria-label="Skill categories">
        {CATEGORIES.map((c, i) => (
          <button
            key={c.title}
            role="tab"
            aria-selected={active === i}
            className={`sk-seg-btn${active === i ? ' active' : ''}`}
            onClick={e => {
              setActive(i);
              e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
            }}
          >
            {active === i && (
              <motion.span layoutId="sk-seg-pill" className="sk-seg-pill" style={{ '--accent': c.accent }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span style={{ position: 'relative' }}>{c.title}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={cat.title}
          className="sk-tile sk-tile-solo"
          role="tabpanel"
          aria-label={cat.title}
          style={{ '--accent': cat.accent }}
          initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <TileBody cat={cat} />
        </motion.article>
      </AnimatePresence>
    </div>
  );
}

function SkillsContent({ progress }) {
  const spotlight = useSpotlight();
  return (
    <div className="skills-inner">
      <p className="skills-eyebrow">Skills</p>
      <h2 className="skills-heading">Tools I <span className="gradient-text">build with.</span></h2>
      <p className="skills-sub">{TOTAL} tools across {CATEGORIES.length} areas, picked up by shipping real projects.</p>
      <div className="sk-bento" {...spotlight}>
        {CATEGORIES.map((c, i) => <Tile key={c.title} cat={c} index={i} progress={progress} />)}
      </div>
      <Switcher />
    </div>
  );
}

export default function Skills() {
  return (
    <ZoomReveal id="skills" word="Skills" overlay="#f5f5f7" fill="#000" darkTo={1}>
      {progress => <SkillsContent progress={progress} />}
    </ZoomReveal>
  );
}

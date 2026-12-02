import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { FiCode } from 'react-icons/fi';
import {
  SiReact, SiNextdotjs, SiTailwindcss, SiJavascript, SiHtml5, SiMui, SiElectron,
  SiNodedotjs, SiExpress, SiMongodb, SiMysql, SiPhp, SiNestjs,
  SiC, SiPython,
  SiGit, SiDocker, SiPostman, SiPrisma, SiN8N,
  SiVercel, SiNetlify, SiRender, SiGithubpages,
} from 'react-icons/si';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

// [name, Icon, brand colour shown on hover]
const CATEGORIES = [
  { title: 'Frontend', skills: [
    ['React', SiReact, '#149eca'], ['Next.js', SiNextdotjs, '#000'], ['JavaScript', SiJavascript, '#d4b106'],
    ['Tailwind CSS', SiTailwindcss, '#06b6d4'], ['HTML & CSS', SiHtml5, '#e34f26'],
    ['Material UI', SiMui, '#007fff'], ['Electron', SiElectron, '#47848f'],
  ] },
  { title: 'Backend', skills: [
    ['Node.js', SiNodedotjs, '#339933'], ['Express', SiExpress, '#000'], ['NestJS', SiNestjs, '#e0234e'],
    ['REST APIs', FiCode, '#0066cc'], ['PHP', SiPhp, '#777bb4'],
  ] },
  { title: 'Data', skills: [
    ['MongoDB', SiMongodb, '#47a248'], ['MySQL', SiMysql, '#4479a1'], ['Prisma', SiPrisma, '#2d3748'],
    ['Pinecone', FiCode, '#0066cc'],
  ] },
  { title: 'Languages', skills: [
    ['JavaScript', SiJavascript, '#d4b106'], ['Python', SiPython, '#3776ab'], ['C', SiC, '#5c6bc0'],
  ] },
  { title: 'Tools & AI', skills: [
    ['Git & GitHub', SiGit, '#f05032'], ['Docker', SiDocker, '#2496ed'], ['Postman', SiPostman, '#ff6c37'],
    ['n8n', SiN8N, '#ea4b71'], ['RAG', FiCode, '#0066cc'],
  ] },
  { title: 'Deployment', skills: [
    ['Vercel', SiVercel, '#000'], ['Netlify', SiNetlify, '#00ad9f'], ['Render', SiRender, '#46e3b7'],
    ['GitHub Pages', SiGithubpages, '#222'],
  ] },
];

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.18 } },
};
const item = {
  hidden: { opacity: 0, y: 18, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 26 } },
};

export default function Skills() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const cat = CATEGORIES[active];

  return (
    <section id="skills" className="section">
      <div className="container center">
        <SectionHeader align="center" title="Skills" sub="The languages, frameworks and tools I use most." />

        <Reveal delay={0.1}>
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
                  <motion.span
                    layoutId="seg-pill"
                    className="seg-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span style={{ position: 'relative' }}>{c.title}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="skill-stage" role="tabpanel" aria-label={cat.title}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={cat.title}
              className="skill-cloud"
              variants={reduce ? undefined : list}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              {cat.skills.map(([name, Icon, color]) => (
                <motion.li
                  key={name}
                  className="skill-chip"
                  style={{ '--brand': color }}
                  variants={reduce ? undefined : item}
                  whileHover={reduce ? undefined : { y: -6, scale: 1.04 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                >
                  <Icon size={22} aria-hidden="true" />
                  {name}
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

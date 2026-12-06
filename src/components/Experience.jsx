import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'motion/react';
import SectionHeader from './SectionHeader';

const ITEMS = [
  {
    when: 'Jan 2026 – Present',
    kind: 'Internship',
    title: 'Software Development Engineer Intern',
    org: 'bluconn',
    desc: 'Contributing to product development and software engineering across the stack.',
  },
  {
    when: 'Oct 2024 – Apr 2025',
    kind: 'Internship',
    title: 'Full Stack Web Developer Intern',
    org: "Bhimavaram Online's Lunch Box",
    desc: 'Built and maintained the web platform: menu management, ordering, and customer-facing features in PHP and MySQL.',
  },
  {
    when: 'Aug 2026',
    kind: 'Hackathon',
    title: 'Vedic Vision Hackathon',
    org: '15-day bootcamp and 24-hour hackathon',
    desc: 'Built a fully functional fitness-tracking app with React, Node.js and MongoDB.',
  },
  {
    when: 'Apr 2024',
    kind: 'Hackathon',
    title: 'MERN Stack Hackathon',
    org: '5-day bootcamp and 24-hour hackathon',
    desc: 'Shipped a full-stack application as a team under a 24-hour deadline.',
  },
  {
    when: 'Apr 2024',
    kind: 'Certification',
    title: 'Web Development Certification',
    org: 'AICTE IDEALs',
    desc: 'Short-term course covering web fundamentals and modern tooling.',
  },
];

const EASE = [0.16, 1, 0.3, 1];

/** One entry; reports itself as active while it sits in the middle band of the screen. */
function Item({ it, index, active, onActive, reduce }) {
  const ref = useRef(null);
  const inBand = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => { if (inBand) onActive(index); }, [inBand, index, onActive]);
  const on = reduce || active;

  return (
    <motion.article
      ref={ref}
      className="exp-item"
      initial={false}
      animate={{ opacity: on ? 1 : 0.3 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <div className="exp-meta">{it.kind} · {it.when}</div>
      <h3 className="exp-title">{it.title}</h3>
      <div className="exp-org">{it.org}</div>
      <p className="exp-desc">{it.desc}</p>
    </motion.article>
  );
}

export default function Experience() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const cur = ITEMS[active];

  return (
    <section id="experience" className="section">
      <div className="container">
        <div className="exp-split">
          {/* Pinned column: section header plus a panel that crossfades to the entry in focus. */}
          <aside className="exp-sticky">
            <SectionHeader eyebrow="Experience" title="Learning by building." />
            <div className="exp-sticky-panel" aria-hidden="true">
              <div className="exp-counter">
                <span>{String(active + 1).padStart(2, '0')}</span> / {String(ITEMS.length).padStart(2, '0')}
              </div>
              <div className="exp-panel">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    initial={reduce ? false : { opacity: 0, y: 28, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={reduce ? undefined : { opacity: 0, y: -28, filter: 'blur(8px)' }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <div className="exp-panel-kind">{cur.kind}</div>
                    <div className="exp-panel-org">{cur.org}</div>
                    <div className="exp-panel-when">{cur.when}</div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="exp-steps">
                {ITEMS.map((_, i) => (
                  <span key={i} className="exp-step">
                    <motion.span
                      className="exp-step-fill"
                      initial={false}
                      animate={{ scaleX: i <= active ? 1 : 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                  </span>
                ))}
              </div>
            </div>
          </aside>

          <div className="exp-list">
            {ITEMS.map((it, i) => (
              <Item key={it.title} it={it} index={i} active={active === i} onActive={setActive} reduce={reduce} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

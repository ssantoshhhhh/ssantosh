import { useRef } from 'react';
import { motion, useInView, useScroll, useSpring, useReducedMotion } from 'motion/react';
import SectionHeader from './SectionHeader';

const ITEMS = [
  {
    when: 'Jan 2026 – Present',
    title: 'Software Development Engineer Intern',
    org: 'bluconn',
    desc: 'Contributing to product development and software engineering across the stack.',
  },
  {
    when: 'Oct 2024 – Apr 2025',
    title: 'Full Stack Web Developer Intern',
    org: "Bhimavaram Online's Lunch Box",
    desc: 'Built and maintained the web platform: menu management, ordering, and customer-facing features in PHP and MySQL.',
  },
  {
    when: 'Aug 2026',
    title: 'Vedic Vision Hackathon',
    org: '15-day bootcamp and 24-hour hackathon',
    desc: 'Built a fully functional fitness-tracking app with React, Node.js and MongoDB.',
  },
  {
    when: 'Apr 2024',
    title: 'MERN Stack Hackathon',
    org: '5-day bootcamp and 24-hour hackathon',
    desc: 'Shipped a full-stack application as a team under a 24-hour deadline.',
  },
  {
    when: 'Apr 2024',
    title: 'Web Development Certification',
    org: 'AICTE IDEALs',
    desc: 'Short-term course covering web fundamentals and modern tooling.',
  },
];

/** A row comes into full focus while it sits in the middle of the screen. */
function Row({ it, reduce }) {
  const ref = useRef(null);
  const focused = useInView(ref, { margin: '-38% 0px -42% 0px' });
  const on = reduce || focused;

  return (
    <motion.article
      ref={ref}
      className="row tl-row"
      initial={false}
      animate={{ opacity: on ? 1 : 0.32 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.span
        className="tl-dot"
        aria-hidden="true"
        initial={false}
        animate={{ scale: on ? 1 : 0.6, backgroundColor: on ? '#1d1d1f' : '#d2d2d7' }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
      <div className="row-when">{it.when}</div>
      <div>
        <h3 className="row-title">{it.title}</h3>
        <div className="row-org">{it.org}</div>
        <p className="row-desc">{it.desc}</p>
      </div>
    </motion.article>
  );
}

export default function Experience() {
  const listRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 0.6', 'end 0.6'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionHeader title="Experience" sub="Internships, hackathons and courses that shaped how I build." />
        <div className="timeline" ref={listRef}>
          <span className="tl-track" aria-hidden="true" />
          <motion.span className="tl-fill" aria-hidden="true" style={{ scaleY: reduce ? 1 : fill }} />
          {ITEMS.map(it => <Row key={it.title} it={it} reduce={reduce} />)}
        </div>
      </div>
    </section>
  );
}

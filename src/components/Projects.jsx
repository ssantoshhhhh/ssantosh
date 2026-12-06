import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  motion, useMotionValue, useReducedMotion, useScroll, useTransform,
} from 'motion/react';
import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import Reveal from './Reveal';

const FEATURED = [
  {
    title: 'JAITRA 2026',
    kicker: 'Sports Carnival · 2026',
    desc: 'The official event platform for a state-wide engineering sports festival, with live scoreboards, a coordinator directory and real-time visitor tracking.',
    stack: 'React · Node.js · MongoDB · Socket.io',
    live: 'https://jaithra2026.in/',
    glow: '#2f7bff',
  },
  {
    title: 'Task AI',
    kicker: 'Productivity · 2026',
    desc: 'A productivity app built around AI planning, focus sessions and a RAG-powered chat that answers questions about your own tasks.',
    stack: 'React · Node.js · MongoDB · Pinecone',
    live: 'https://taskai-chi.vercel.app/',
    glow: '#a855f7',
  },
  {
    title: 'CSD & CSIT Website',
    kicker: 'Department website · 2026',
    desc: 'The official website for my college’s CSD and CSIT departments, with responsive layouts and complete academic information.',
    stack: 'React · Tailwind CSS · Node.js',
    live: 'http://csd-csit.page.gd/',
    glow: '#22c55e',
  },
  {
    title: 'CSS Loaders',
    kicker: 'Open source · 2025',
    desc: 'A collection of customisable loading animations written in pure CSS that anyone can copy into their own project.',
    stack: 'HTML · CSS · JavaScript',
    live: 'https://css-loaders-liard.vercel.app/',
    github: 'https://github.com/ssantoshhhhh/css-loaders',
    glow: '#f97316',
  },
];

const OTHER = [
  { title: 'Campus Marketplace', year: 'In progress', stack: 'MERN', github: 'https://github.com/ssantoshhhhh/cc-pvt' },
  { title: 'Flick Chat', year: 'In progress', stack: 'React · Socket.io', github: 'https://github.com/ssantoshhhhh/flick-chat' },
  { title: 'Desktop Clock', year: '2025', stack: 'Electron', github: 'https://github.com/ssantoshhhhh/desktop-clock' },
  { title: 'Tic Tac Toe (Python)', year: '2025', stack: 'Python', github: 'https://github.com/ssantoshhhhh/python_tictactoe' },
  { title: 'Incredible India', year: '2025', stack: 'PHP · JavaScript', github: 'https://github.com/ssantoshhhhh/fsd-final' },
  { title: 'Tic Tac Toe', year: '2024', stack: 'JavaScript', live: 'https://tictactoe-r7sw.onrender.com/', github: 'https://github.com/ssantoshhhhh/tictactoe' },
  { title: 'To-Do List', year: '2024', stack: 'MERN', live: 'https://project-x-4cj1.onrender.com/', github: 'https://github.com/ssantoshhhhh/todorepo' },
];

const ext = { target: '_blank', rel: 'noopener noreferrer' };
const clamp01 = n => Math.min(1, Math.max(0, n));
/** Overshoots a little and settles, for the bouncy GSAP-style "back.out" feel. */
const backOut = t => { const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };

const STICKER_COLORS = ['#0ae448', '#fec5fb', '#ff8709', '#9d95ff', '#00bae2'];
// Where the stack stickers float around each title (desktop), how they tilt, and how much
// faster than the track they travel (parallax depth, px across the screen).
const STICKER_SPOTS = [
  { top: '20%', left: '60%', rot: -7, depth: 160 },
  { top: '33%', left: '79%', rot: 8, depth: 260 },
  { top: '62%', left: '70%', rot: -4, depth: 110 },
  { top: '73%', left: '86%', rot: 6, depth: 300 },
];

/**
 * Shared by everything on the horizontal track: the track offset, the viewport width and a
 * layout version that bumps on resize so pieces re-measure where they sit on the track.
 */
const StageCtx = createContext(null);

/**
 * Where an element is on screen as the track moves: 0 when its centre is at the right edge,
 * 0.5 in the middle, 1 at the left edge. Everything animates off this, like GSAP's
 * containerAnimation, so the motion is tied to the horizontal position, not to time.
 */
function useStageProgress(ref) {
  const { x, vw, version, trackRef } = useContext(StageCtx);
  const left = useMotionValue(0);
  const width = useMotionValue(0);
  // Declared before the measuring effect so it is already subscribed when the numbers land.
  const t = useTransform(() => 1 - (left.get() + width.get() / 2 + x.get()) / (vw.get() || 1));
  useLayoutEffect(() => {
    const el = ref.current;
    const track = trackRef.current;
    if (!el || !track) return;
    let l = 0;
    for (let n = el; n && n !== track; n = n.offsetParent) l += n.offsetLeft;
    left.set(l);
    width.set(el.offsetWidth);
  }, [ref, trackRef, left, width, version]);
  return t;
}

/** One letter: drops in with a bounce as its word reaches the screen, flicks up as it leaves. */
function Char({ ch, i, t, still }) {
  const inK = useTransform(() => (still ? 1 : clamp01((t.get() - 0.04 - i * 0.018) / 0.2)));
  const outK = useTransform(() => (still ? 0 : clamp01((t.get() - 0.84 - i * 0.008) / 0.16)));
  const y = useTransform(() => `${(1 - backOut(inK.get())) * 110 - outK.get() * 70}%`);
  const rotate = useTransform(() => (1 - inK.get()) * (i % 2 ? 24 : -18) + outK.get() * (i % 2 ? -12 : 14));
  const opacity = useTransform(() => Math.min(1, inK.get() * 2.5) * (1 - outK.get()));
  return <motion.span className="hs-char" style={{ y, rotate, opacity }}>{ch}</motion.span>;
}

/** Giant headline split into letters that animate with the track. */
function Kinetic({ as: Tag = 'h3', text, className }) {
  const ref = useRef(null);
  const t = useStageProgress(ref);
  const still = useReducedMotion();
  let n = 0;
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} className="hs-word" aria-hidden="true">
          {Array.from(word).map((ch, j) => <Char key={j} ch={ch} i={n++} t={t} still={still} />)}
        </span>
      ))}
    </Tag>
  );
}

/** Tilted label that pops in (scale + spin) and drifts at its own speed for depth. */
function Sticker({ children, color, rot = 0, depth = 0, delay = 0, style, className = '' }) {
  const ref = useRef(null);
  const t = useStageProgress(ref);
  const still = useReducedMotion();
  const k = useTransform(() => (still ? 1 : clamp01((t.get() - 0.06 - delay) / 0.16)));
  const scale = useTransform(() => backOut(k.get()));
  const rotate = useTransform(() => rot + (1 - k.get()) * -35);
  const x = useTransform(() => (still ? 0 : (0.5 - t.get()) * depth));
  return (
    <motion.span ref={ref} className={`hs-sticker ${className}`} style={{ ...style, '--sticker': color, scale, rotate, x }}>
      {children}
    </motion.span>
  );
}

/** Soft gradient blob that spins and floats as it crosses the screen. */
function Blob({ color }) {
  const ref = useRef(null);
  const t = useStageProgress(ref);
  const still = useReducedMotion();
  const rotate = useTransform(() => (still ? 0 : t.get() * 280));
  const y = useTransform(() => (still ? 0 : (0.5 - t.get()) * 160));
  const x = useTransform(() => (still ? 0 : (0.5 - t.get()) * 220));
  return <motion.div ref={ref} className="hs-blob" style={{ '--c': color, rotate, x, y }} aria-hidden="true" />;
}

function ProjectPanel({ p, index, onFocusPanel }) {
  const ref = useRef(null);
  const stack = p.stack.split(' · ');
  return (
    <article ref={ref} className="hs-panel hs-project" onFocus={() => onFocusPanel(ref.current)}>
      <Blob color={p.glow} />
      <div className="hs-meta">
        <span className="hs-num">{String(index + 1).padStart(2, '0')}</span>
        <Sticker color={`color-mix(in srgb, ${p.glow} 38%, #fff)`} rot={-3} delay={0.02}>{p.kicker}</Sticker>
      </div>
      <Kinetic text={p.title} className="hs-title" />
      <div className="hs-body">
        <p className="hs-desc">{p.desc}</p>
        <div className="hs-links">
          {p.live && <a className="hs-btn" href={p.live} {...ext}>Visit site <FiArrowUpRight /></a>}
          {p.github && <a className="hs-btn" href={p.github} {...ext}>Source code <FiGithub /></a>}
        </div>
      </div>
      <div className="hs-tags" aria-label="Built with">
        {stack.map((s, i) => {
          const spot = STICKER_SPOTS[i % STICKER_SPOTS.length];
          return (
            <Sticker
              key={s}
              color={STICKER_COLORS[(i + index) % STICKER_COLORS.length]}
              rot={spot.rot}
              depth={spot.depth}
              delay={0.04 + i * 0.03}
              style={{ top: spot.top, left: spot.left }}
            >
              {s}
            </Sticker>
          );
        })}
      </div>
    </article>
  );
}

/**
 * GSAP-homepage-style horizontal scroll: the section pins and a long strip of giant kinetic
 * type, stickers and shapes travels sideways as you scroll down.
 */
function HorizontalShowcase() {
  const pinRef = useRef(null);
  const stickyRef = useRef(null);
  const trackRef = useRef(null);
  const vw = useMotionValue(1);
  const dist = useMotionValue(0);
  const [pinExtra, setPinExtra] = useState(null); // px of extra scroll the strip needs
  const [version, setVersion] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      const w = stickyRef.current.clientWidth;
      const d = Math.max(0, trackRef.current.scrollWidth - w);
      vw.set(w);
      dist.set(d);
      setPinExtra(d);
      setVersion(v => v + 1);
    };
    const ro = new ResizeObserver(measure); // also fires once straight away
    ro.observe(trackRef.current);
    ro.observe(stickyRef.current);
    return () => ro.disconnect();
  }, [vw, dist]);

  const { scrollYProgress } = useScroll({ target: pinRef, offset: ['start start', 'end end'] });
  const x = useTransform(() => -scrollYProgress.get() * dist.get());
  const bar = useTransform(() => scrollYProgress.get());

  // Keyboard users tabbing to a link on an off-screen project: scroll it into the middle.
  const focusPanel = el => {
    const pin = pinRef.current;
    let l = 0;
    for (let n = el; n && n !== trackRef.current; n = n.offsetParent) l += n.offsetLeft;
    const target = Math.min(dist.get(), Math.max(0, l - (vw.get() - el.offsetWidth) / 2));
    const span = pin.offsetHeight - window.innerHeight;
    const top = pin.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (dist.get() ? (target / dist.get()) * span : 0) });
  };

  const ctx = useMemo(() => ({ x, vw, version, trackRef }), [x, vw, version]);

  return (
    <StageCtx.Provider value={ctx}>
      <div ref={pinRef} className="hs-pin" style={{ height: pinExtra == null ? '400svh' : `calc(100svh + ${pinExtra}px)` }}>
        <div ref={stickyRef} className="hs-sticky">
          <motion.div ref={trackRef} className="hs-track" style={{ x }}>
            <div className="hs-panel hs-intro">
              <p className="eyebrow-label">Projects</p>
              <Kinetic as="h2" text="Things I've made" className="hs-big" />
              <p className="hs-hint">Keep scrolling <span aria-hidden="true">→</span></p>
            </div>

            {FEATURED.map((p, i) => (
              <ProjectPanel key={p.title} p={p} index={i} onFocusPanel={focusPanel} />
            ))}

            <div className="hs-panel hs-outro">
              <Kinetic as="p" text="And a few more ↓" className="hs-outro-text" />
            </div>
          </motion.div>

          <div className="hs-progress" aria-hidden="true"><motion.span style={{ scaleX: bar }} /></div>
        </div>
      </div>
    </StageCtx.Provider>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="section section-alt projects-section">
      <HorizontalShowcase />

      <div className="container">
        <Reveal><h3 className="label" style={{ marginTop: 64 }}>Other projects</h3></Reveal>
        <ul className="archive">
          {OTHER.map(p => (
            <Reveal as="li" key={p.title} className="archive-row">
              <span className="archive-year">{p.year}</span>
              <span className="archive-title">{p.title}</span>
              <span className="archive-stack">{p.stack}</span>
              <span className="archive-links">
                {p.live && <a href={p.live} {...ext} aria-label={`${p.title} live site`}><FiArrowUpRight /></a>}
                {p.github && <a href={p.github} {...ext} aria-label={`${p.title} source code`}><FiGithub /></a>}
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

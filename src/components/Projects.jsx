import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { FiArrowUpRight, FiGithub, FiPlay, FiPause } from 'react-icons/fi';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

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

const SLIDE_MS = 6000;
const ext = { target: '_blank', rel: 'noopener noreferrer' };

/**
 * Apple "Get the highlights" style gallery: swipeable cards, dot navigation where the
 * active dot stretches into a progress bar, autoplay while in view, play/pause control.
 */
function Highlights() {
  const reduce = useReducedMotion();
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const inView = useInView(wrapRef, { amount: 0.5 });
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [hovered, setHovered] = useState(false);

  const goTo = useCallback(i => {
    const track = trackRef.current;
    const card = track?.children[i];
    if (!card) return;
    track.scrollTo({ left: card.offsetLeft - track.firstElementChild.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
  }, [reduce]);

  // Keep the active dot in sync with manual swiping / trackpad scrolling.
  useEffect(() => {
    const track = trackRef.current;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const base = track.firstElementChild.offsetLeft;
        let best = 0;
        let bestDist = Infinity;
        [...track.children].forEach((c, i) => {
          const d = Math.abs(c.offsetLeft - base - track.scrollLeft);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        setActive(best);
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => { track.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const running = playing && inView && !hovered;
  const next = () => goTo((active + 1) % FEATURED.length);

  return (
    <div ref={wrapRef} className="hl" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div ref={trackRef} className="hl-track" aria-roledescription="carousel">
        {FEATURED.map((p, i) => (
          <article
            key={p.title}
            className={`hl-card${i === active ? ' is-active' : ''}`}
            style={{ '--glow': p.glow }}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${FEATURED.length}: ${p.title}`}
          >
            <div className="hl-content">
              <p className="hl-kicker">{p.kicker}</p>
              <h3 className="hl-title">{p.title}</h3>
              <p className="hl-desc">{p.desc}</p>
              <p className="hl-stack">{p.stack}</p>
              <div className="hl-links">
                {p.live && <a className="link" href={p.live} {...ext}>Visit site <FiArrowUpRight /></a>}
                {p.github && <a className="link" href={p.github} {...ext}>Source code <FiArrowUpRight /></a>}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="hl-controls">
        <div className="hl-dots" role="tablist" aria-label="Choose project">
          {FEATURED.map((p, i) => (
            <button
              key={p.title}
              role="tab"
              aria-selected={i === active}
              aria-label={p.title}
              className={`hl-dot${i === active ? ' is-active' : ''}`}
              onClick={() => goTo(i)}
            >
              {i === active && (
                <span
                  key={`${active}`}
                  className="hl-dot-fill"
                  style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: running ? 'running' : 'paused' }}
                  onAnimationEnd={next}
                />
              )}
            </button>
          ))}
        </div>
        <button
          className="hl-play"
          onClick={() => setPlaying(p => !p)}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <FiPause /> : <FiPlay />}
        </button>
      </div>
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="section section-alt">
      <div className="container">
        <SectionHeader eyebrow="Projects" title="Things I've made." />
      </div>

      <Reveal delay={0.1}>
        <Highlights />
      </Reveal>

      <div className="container">
        <Reveal><h3 className="label" style={{ marginTop: 96 }}>Other projects</h3></Reveal>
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

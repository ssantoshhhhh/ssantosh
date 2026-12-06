import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { FiChevronRight } from 'react-icons/fi';
// WebP copy of photo-Photoroom.png (same cut-out, ~98 KB instead of 1.2 MB).
import portrait from '../assets/photo-cutout.webp';
import { RESUME_URL, SOCIALS, scrollToId } from '../site';
import { mapRange } from '../lib/mapRange';

const NAME = 'SANTOSH';

// Entrance is pure CSS (.rise) so the hero is visible even before JS animations run.
const enter = (delay) => ({ className: 'rise', style: { animationDelay: `${delay}s` } });

/** The giant name, letter by letter so it can rise in with a stagger. */
function BigName({ className }) {
  return (
    <span className={className}>
      {Array.from(NAME).map((ch, i) => (
        <span key={i} className="hero-big-char" style={{ animationDelay: `${0.1 + i * 0.06}s` }}>{ch}</span>
      ))}
    </span>
  );
}

/**
 * Depth hero: a giant name sits *behind* the cut-out portrait, and an outlined copy of the
 * same name sits in front of it, so the letters read as passing behind the head. The three
 * layers move at different rates on scroll and pointer movement, which sells the depth.
 */
export default function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  // Pointer position across the hero, -1 … 1 on each axis, smoothed.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 20, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 90, damping: 20, mass: 0.6 });
  const onPointerMove = e => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onPointerLeave = () => { px.set(0); py.set(0); };

  // Far layer (name): drifts against the pointer and sinks slowly on scroll.
  const nameX = useTransform(() => sx.get() * -18);
  const nameY = useTransform(() => sy.get() * -10 + mapRange(scrollYProgress.get(), 0, 1, 0, 220));
  const nameScale = useTransform(() => mapRange(scrollYProgress.get(), 0, 1, 1, 0.92));
  const nameOpacity = useTransform(() => mapRange(scrollYProgress.get(), 0.2, 0.8, 1, 0));
  // Near layer (portrait): follows the pointer and keeps up with the page.
  const photoX = useTransform(() => sx.get() * 14);
  const photoY = useTransform(() => sy.get() * 6 + mapRange(scrollYProgress.get(), 0, 1, 0, 70));
  const photoScale = useTransform(() => mapRange(scrollYProgress.get(), 0, 1, 1, 1.06));
  // Closest layer (copy): lifts away fastest.
  const textY = useTransform(() => mapRange(scrollYProgress.get(), 0, 1, 0, -120));
  const textOpacity = useTransform(() => mapRange(scrollYProgress.get(), 0, 0.5, 1, 0));
  const cueOpacity = useTransform(() => mapRange(scrollYProgress.get(), 0, 0.1, 1, 0));

  const nameStyle = reduce ? undefined : { x: nameX, y: nameY, scale: nameScale, opacity: nameOpacity };

  return (
    <section id="home" ref={ref} className="hero" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <motion.div className="hero-name-layer hero-name-back" style={nameStyle} aria-hidden="true">
        <BigName className="hero-big" />
      </motion.div>

      <div className="hero-person-wrap">
        {/* Motion on the wrapper; the CSS entrance on the img would otherwise override it. */}
        <motion.div className="hero-person-motion" style={reduce ? undefined : { x: photoX, y: photoY, scale: photoScale }}>
          <img
            className="hero-person rise-photo"
            src={portrait}
            alt="Portrait of Santosh Seelaboina"
            draggable="false"
            fetchPriority="high"
          />
        </motion.div>
      </div>

      {/* Same name, outlined, in front of the portrait: only visible where it crosses him. */}
      <motion.div className="hero-name-layer hero-name-front" style={nameStyle} aria-hidden="true">
        <BigName className="hero-big hero-big-outline" />
      </motion.div>

      <motion.div className="container hero-copy" style={reduce ? undefined : { y: textY, opacity: textOpacity }}>
        <div className="hero-copy-main">
          <div {...enter(0.5)}>
            <h1 className="hero-title">Hi, I'm Santosh.</h1>
          </div>
          <div {...enter(0.6)}>
            <p className="hero-intro">
              A developer from Andhra Pradesh, currently an SDE intern at bluconn while studying
              Computer Science at SRKR Engineering College.
            </p>
          </div>
        </div>
        <div className="hero-links-wrap" {...enter(0.72)}>
        <div className="hero-links">
          {SOCIALS.slice(0, 2).map(s => (
            <a key={s.label} className="link" href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label} <FiChevronRight />
            </a>
          ))}
          <a className="link" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            Résumé <FiChevronRight />
          </a>
        </div>
        </div>
      </motion.div>

      <motion.button
        className="scroll-cue"
        style={{ opacity: cueOpacity }}
        onClick={() => scrollToId('about')}
        aria-label="Scroll to About"
      >
        <span className="scroll-mouse"><span className="scroll-wheel" /></span>
      </motion.button>
    </section>
  );
}

import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { FiChevronRight } from 'react-icons/fi';
import portrait from '../assets/photo.jpg';
import { RESUME_URL, SOCIALS, scrollToId } from '../site';
import { mapRange } from '../lib/mapRange';

// Entrance is pure CSS (.rise) so the hero is visible even before JS animations run.
const enter = (delay) => ({ className: 'rise', style: { animationDelay: `${delay}s` } });

export default function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  // Scroll parallax: the text lifts away and fades while the portrait drifts slower and zooms in slightly.
  const textY       = useTransform(() => mapRange(scrollYProgress.get(), 0, 1, 0, -120));
  const textOpacity = useTransform(() => mapRange(scrollYProgress.get(), 0, 0.55, 1, 0));
  const photoY      = useTransform(() => mapRange(scrollYProgress.get(), 0, 1, 0, 140));
  const photoScale  = useTransform(() => mapRange(scrollYProgress.get(), 0, 1, 1, 1.08));
  const photoFade   = useTransform(() => mapRange(scrollYProgress.get(), 0.3, 0.9, 1, 0.35));
  const cueOpacity  = useTransform(() => mapRange(scrollYProgress.get(), 0, 0.1, 1, 0));

  return (
    <section id="home" ref={ref} className="hero">
      <motion.div
        className="hero-photo-wrap"
        style={reduce ? undefined : { y: photoY, scale: photoScale, opacity: photoFade }}
      >
        <img className="hero-photo rise-photo" src={portrait} alt="Portrait of Santosh Seelaboina" />
      </motion.div>

      <div className="container hero-inner">
        <motion.div className="hero-text" style={reduce ? undefined : { y: textY, opacity: textOpacity }}>
          <div {...enter(0.15)}>
            <p className="hero-kicker">Welcome</p>
          </div>
          <div {...enter(0.25)}>
            <h1 className="hero-name">Hi, I'm<br />Santosh.</h1>
          </div>
          <div {...enter(0.4)}>
            <p className="hero-intro">
              I'm a developer from Andhra Pradesh, currently working as an SDE intern at bluconn
              while studying Computer Science at SRKR Engineering College.
            </p>
          </div>
          <div {...enter(0.55)}>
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
      </div>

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

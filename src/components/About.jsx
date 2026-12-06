import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import Reveal from './Reveal';
import { mapRange } from '../lib/mapRange';

const TEXT =
  "I love building things for the web. What started with small HTML pages has grown into full-stack " +
  'applications that real people use: a live platform for a state-wide sports festival, my department’s ' +
  'official website, and an AI-powered productivity app. I enjoy the whole journey, from designing a clean ' +
  'interface to wiring up the APIs and databases behind it.';

// Each letter fades over a window that overlaps its neighbours, so the reveal
// reads as a soft gradient sweeping through the text rather than a hard step.
const FADE_WINDOW = 0.06;

const WORDS = TEXT.split(' ');
const TOTAL_LETTERS = WORDS.reduce((n, w) => n + w.length, 0);

function Letter({ children, progress, index }) {
  const start = (index / TOTAL_LETTERS) * (1 - FADE_WINDOW);
  const opacity = useTransform(() => mapRange(progress.get(), start, start + FADE_WINDOW, 0.16, 1));
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

export default function About() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });

  let letterIndex = 0;

  return (
    <section id="about" className="statement">
      <div className="container">
        <Reveal><p className="label">About me</p></Reveal>
        <p ref={ref} className="statement-text">
          <span className="sr-only">{TEXT}</span>
          {WORDS.map((w, i) =>
            reduce
              ? <span key={i} aria-hidden="true">{w}</span>
              : (
                // Keep letters grouped per word so lines never break mid-word.
                <span key={i} aria-hidden="true" className="statement-word">
                  {Array.from(w).map((ch, j) => (
                    <Letter key={j} progress={scrollYProgress} index={letterIndex++}>
                      {ch}
                    </Letter>
                  ))}
                </span>
              )
          )}
        </p>
      </div>
    </section>
  );
}

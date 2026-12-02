import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import Reveal from './Reveal';
import { mapRange } from '../lib/mapRange';

const TEXT =
  "I love building things for the web. What started with small HTML pages has grown into full-stack " +
  'applications that real people use: a live platform for a state-wide sports festival, my department’s ' +
  'official website, and an AI-powered productivity app. I enjoy the whole journey, from designing a clean ' +
  'interface to wiring up the APIs and databases behind it.';

function Word({ children, progress, range }) {
  const opacity = useTransform(() => mapRange(progress.get(), range[0], range[1], 0.16, 1));
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

export default function About() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = TEXT.split(' ');

  return (
    <section id="about" className="statement">
      <div className="container">
        <Reveal><p className="label">About me</p></Reveal>
        <p ref={ref} className="statement-text">
          <span className="sr-only">{TEXT}</span>
          {words.map((w, i) =>
            reduce
              ? <span key={i} aria-hidden="true">{w}</span>
              : (
                <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                  <span aria-hidden="true">{w}</span>
                </Word>
              )
          )}
        </p>
      </div>
    </section>
  );
}

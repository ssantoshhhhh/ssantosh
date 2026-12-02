import { motion, useReducedMotion } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1];

/**
 * Apple-style headline reveal: each word rises from behind a clip line, staggered.
 */
export default function RevealText({ text, as = 'h2', className, delay = 0, style }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.h2;
  const words = text.split(' ');

  const parent = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: delay } },
  };
  const child = {
    hidden: reduce ? { opacity: 1 } : { y: '110%', opacity: 0 },
    show: { y: '0%', opacity: 1, transition: { duration: 1.1, ease: EASE } },
  };

  return (
    <Tag
      className={className}
      style={style}
      variants={parent}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
    >
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="rt-word">
            <motion.span className="rt-inner" variants={child}>{w}</motion.span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

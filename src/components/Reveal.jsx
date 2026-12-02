import { motion, useReducedMotion } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1];

/**
 * Apple-style entrance: content rises and fades in once as it scrolls into view.
 * variant: 'up' (default) | 'scale'
 */
export default function Reveal({ children, delay = 0, variant = 'up', className, style, as = 'div' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.div;

  const hidden = reduce
    ? { opacity: 1 }
    : variant === 'scale'
      ? { opacity: 0, scale: 0.94, y: 40 }
      : { opacity: 0, y: 48 };

  return (
    <Tag
      className={className}
      style={style}
      initial={hidden}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.1, ease: EASE, delay }}
    >
      {children}
    </Tag>
  );
}

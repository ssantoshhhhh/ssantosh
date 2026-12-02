import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useReducedMotion } from 'motion/react';
import { mapRange } from '../lib/mapRange';

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, 'Segoe UI', Roboto, sans-serif";
const WEIGHT = 800;

/**
 * Draws the word on a hidden canvas and finds the point deepest inside a stroke
 * (preferring letters near the centre). Zooming into that point makes the inside
 * of a letter fill the screen. Returns the point and the scale needed to cover it.
 */
function findZoomTarget(word, w, h, fs, baseline) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = `${WEIGHT} ${fs}px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(word, w / 2, baseline);
  const data = ctx.getImageData(0, 0, w, h).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 127;

  // Radius of the solid disc of ink around a point, checked along 16 rays, so stroke
  // crossings (like a "t") and curved gaps (like an "e") don't fool it.
  const RAYS = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);
  const radius = (x, y, limit) => {
    let r = limit;
    for (const [dx, dy] of RAYS) {
      let n = 1;
      while (n < r && on(Math.round(x + dx * n), Math.round(y + dy * n))) n++;
      r = Math.min(r, n);
    }
    return r;
  };

  const step = Math.max(1, Math.round(fs / 90));
  const top = Math.max(0, Math.floor(baseline - fs));
  const bottom = Math.min(h - 1, Math.ceil(baseline + fs * 0.25));
  let best = { x: w / 2, y: baseline - fs * 0.3, r: 1, score: -Infinity };

  for (let y = top; y <= bottom; y += step) {
    for (let x = 0; x < w; x += step) {
      if (!on(x, y)) continue;
      const r = radius(x, y, fs);
      // Thick strokes win, but strongly prefer ones near the middle so the camera barely travels sideways.
      const score = r - (Math.hypot(x - w / 2, (y - h / 2) * 0.5) / w) * fs * 0.6;
      if (score > best.score) best = { x, y, r: Math.max(r, 1), score };
    }
  }

  // The target is glided to the centre while zooming, so it must cover the screen from there.
  const reach = Math.hypot(w / 2, h / 2);
  return { ox: best.x, oy: best.y, scale: (reach / best.r) * 1.6 };
}

/** Largest font size at which the word fills ~82% of the width without getting too tall. */
function fitFontSize(word, w, h) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${WEIGHT} 100px ${FONT_STACK}`;
  const width100 = ctx.measureText(word).width || 100;
  return Math.round(Math.min((w * 0.82 * 100) / width100, h * 0.34, 320));
}

/**
 * Apple-style "fly through the letters" reveal.
 * The word is cut out of a solid overlay (coloured like the section above), so `fill`
 * shows through the letters. Scrolling pins the stage and zooms into a letter until
 * it fills the screen; the fill dissolves and `children` fade up on the light stage.
 * `children` may be a function receiving the scroll progress (0–1), for scroll-scrubbed reveals.
 */
export default function ZoomReveal({ id, word, overlay = '#f5f5f7', fill = '#1d1d1f', children }) {
  const reduce = useReducedMotion();
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const wordRef = useRef(null);
  const [box, setBox] = useState(null); // { w, h, fs, baseline }
  const ox = useMotionValue(0);
  const oy = useMotionValue(0);
  const maxScale = useMotionValue(60);
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const full = useMotionValue(1); // progress stand-in when motion is reduced

  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    const measure = () => {
      const el = stageRef.current;
      if (!el || cancelled) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const fs = fitFontSize(word, w, h);
      const baseline = Math.round(h / 2 + fs * 0.35);
      const t = findZoomTarget(word, w, h, fs, baseline);
      ox.set(t.ox);
      oy.set(t.oy);
      cx.set(w / 2);
      cy.set(h / 2);
      maxScale.set(t.scale);
      setBox({ w, h, fs, baseline });
    };
    (document.fonts?.ready ?? Promise.resolve()).then(measure);
    window.addEventListener('resize', measure);
    return () => { cancelled = true; window.removeEventListener('resize', measure); };
  }, [reduce, word, ox, oy, cx, cy, maxScale]);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  // 0 – 0.12: hold so the word can be read. 0.12 – 0.64: fly into the letter, accelerating.
  const zoomT = useTransform(() => Math.min(1, Math.max(0, (scrollYProgress.get() - 0.12) / 0.52)));
  const maskTransform = useTransform(() => {
    const t = zoomT.get();
    const x = ox.get();
    const y = oy.get();
    // Scale accelerates (like flying in) while the target letter glides smoothly to the centre,
    // so the camera moves straight into the letter instead of drifting sideways.
    const scale = 1 + (maxScale.get() - 1) * t ** 3;
    const c = Math.min(1, t / 0.55);
    const glide = c * c * (3 - 2 * c); // smoothstep
    const px = x + (cx.get() - x) * glide;
    const py = y + (cy.get() - y) * glide;
    return `translate(${px} ${py}) scale(${scale}) translate(${-x} ${-y})`;
  });
  // Apply everything that must stay in lockstep with the zoom directly to the DOM:
  // the SVG transform attribute (Motion would treat `transform` as CSS), the overlay fade-out
  // (then removed entirely so nothing lingers), and the accent gradient dissolving to the stage.
  const overlayRef = useRef(null);
  const gradientRef = useRef(null);
  useEffect(() => {
    const clamp = n => Math.min(1, Math.max(0, n));
    const sync = () => {
      const p = scrollYProgress.get();
      wordRef.current?.setAttribute('transform', maskTransform.get());
      const o = clamp((0.64 - p) / 0.08);
      if (overlayRef.current) {
        overlayRef.current.style.opacity = String(o);
        overlayRef.current.style.visibility = o <= 0 ? 'hidden' : 'visible';
      }
      if (gradientRef.current) gradientRef.current.style.opacity = String(clamp((0.72 - p) / 0.08));
    };
    sync();
    const a = maskTransform.on('change', sync);
    const b = scrollYProgress.on('change', sync);
    return () => { a(); b(); };
  }, [maskTransform, scrollYProgress, box]);

  // Computed in JS (function form) rather than handed to the browser's native scroll timeline,
  // so they stay exactly in step with the zoom on every browser.
  const contentOpacity = useTransform(() => mapRange(scrollYProgress.get(), 0.7, 0.84, 0, 1));
  const contentY       = useTransform(() => mapRange(scrollYProgress.get(), 0.7, 0.9, 60, 0));
  const contentScale   = useTransform(() => mapRange(scrollYProgress.get(), 0.7, 0.9, 0.94, 1));

  if (reduce) {
    return (
      <section id={id} className="zoom-section section">
        <div className="container center">
          {typeof children === 'function' ? children(full) : children}
        </div>
      </section>
    );
  }

  const maskId = `zoom-mask-${id}`;

  return (
    <section id={id} className="zoom-section">
      <div ref={trackRef} className="zoom-track" data-zoom-track data-dark-from="0.4" data-dark-to="0.68">
        <div ref={stageRef} className="zoom-stage">
          {/* What shows through the letters (the site's ink colour); it dissolves into the stage. */}
          <div ref={gradientRef} className="zoom-gradient" style={{ background: fill }} aria-hidden="true" />
          <motion.div
            className="container center zoom-details"
            style={{ opacity: contentOpacity, y: contentY, scale: contentScale }}
          >
            {typeof children === 'function' ? children(scrollYProgress) : children}
          </motion.div>

          {box ? (
            <svg
              ref={overlayRef}
              className="zoom-mask"
              width={box.w}
              height={box.h}
              viewBox={`0 0 ${box.w} ${box.h}`}
              aria-hidden="true"
            >
              <defs>
                <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={box.w} height={box.h}>
                  <rect width={box.w} height={box.h} fill="#fff" />
                  <g ref={wordRef}>
                    <text
                      x={box.w / 2}
                      y={box.baseline}
                      textAnchor="middle"
                      fontSize={box.fs}
                      fontWeight={WEIGHT}
                      fontFamily={FONT_STACK}
                      fill="#000"
                    >
                      {word}
                    </text>
                  </g>
                </mask>
              </defs>
              <rect width={box.w} height={box.h} fill={overlay} mask={`url(#${maskId})`} />
            </svg>
          ) : (
            <div ref={overlayRef} className="zoom-mask" style={{ background: overlay }} aria-hidden="true" />
          )}
          <h2 className="sr-only">{word}</h2>
        </div>
      </div>
    </section>
  );
}

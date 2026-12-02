import { useEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence, useScroll, useTransform, useMotionValue, useReducedMotion,
} from 'motion/react';
import { FiChevronRight, FiCopy, FiCheck } from 'react-icons/fi';
import Reveal from './Reveal';
import { EMAIL, SOCIALS } from '../site';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/contact';
const EMPTY = { name: '', email: '', subject: '', message: '' };

const WORD = 'Get in touch';
const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, 'Segoe UI', Roboto, sans-serif";
const OVERLAY = '#f5f5f7'; // same as the Education section above, so the cut-out word looks printed on the page

/**
 * Draws the word on a hidden canvas and finds the point deepest inside a stroke
 * (preferring letters near the centre). Zooming into that point makes the inside
 * of the letter fill the screen. Returns the point and the scale needed to cover
 * the whole viewport.
 */
function findZoomTarget(w, h, fs, baseline) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = `800 ${fs}px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(WORD, w / 2, baseline);
  const data = ctx.getImageData(0, 0, w, h).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 127;
  // Distance from (x, y) to the edge of the ink along a given direction.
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
      // Radius of the solid disc of ink around the point, checked along 16 rays, so
      // stroke crossings (the "t") and curved gaps (the "e") don't fool it.
      const r = radius(x, y, fs);
      const score = r - (Math.abs(x - w / 2) / w) * fs * 0.06;
      if (score > best.score) best = { x, y, r: Math.max(r, 1), score };
    }
  }

  const reach = Math.hypot(Math.max(best.x, w - best.x), Math.max(best.y, h - best.y));
  return { ox: best.x, oy: best.y, scale: (reach / best.r) * 1.6 };
}

function ContactDetails({ copied, onCopy }) {
  return (
    <>
      <p className="contact-sub">
        Whether it's an opportunity, a project or just a hello, my inbox is always open.
      </p>
      <div className="email-row">
        <a className="contact-big" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <button className="copy-btn" onClick={onCopy} aria-label="Copy email address">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? 'done' : 'copy'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {copied ? <><FiCheck /> Copied</> : <><FiCopy /> Copy</>}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <div className="link-row" style={{ fontSize: 17 }}>
        <a className="link" href="tel:+918639081207">+91 86390 81207</a>
        {SOCIALS.slice(0, 2).map(s => (
          <a key={s.label} className="link" href={s.href} target="_blank" rel="noopener noreferrer">
            {s.label} <FiChevronRight />
          </a>
        ))}
      </div>
    </>
  );
}

export default function Contact() {
  const [form, setForm]     = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errMsg, setErrMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const reduce = useReducedMotion();
  const zoomRef = useRef(null);
  const stageRef = useRef(null);
  const [box, setBox] = useState(null); // { w, h, fs, baseline }
  const ox = useMotionValue(0);
  const oy = useMotionValue(0);
  const maxScale = useMotionValue(60);

  // Measure the stage and work out where to zoom.
  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    const measure = () => {
      const el = stageRef.current;
      if (!el || cancelled) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const fs = Math.round(Math.min(w * 0.15, h * 0.26, 220));
      const baseline = Math.round(h / 2 + fs * 0.35);
      const t = findZoomTarget(w, h, fs, baseline);
      ox.set(t.ox);
      oy.set(t.oy);
      maxScale.set(t.scale);
      setBox({ w, h, fs, baseline });
    };
    (document.fonts?.ready ?? Promise.resolve()).then(measure);
    window.addEventListener('resize', measure);
    return () => { cancelled = true; window.removeEventListener('resize', measure); };
  }, [reduce, ox, oy, maxScale]);

  const { scrollYProgress } = useScroll({ target: zoomRef, offset: ['start start', 'end end'] });

  // 0 – 0.12: hold so the word can be read. 0.12 – 0.64: fly into the letter, accelerating.
  const zoom = useTransform(() => {
    const t = Math.min(1, Math.max(0, (scrollYProgress.get() - 0.12) / 0.52));
    return 1 + (maxScale.get() - 1) * t ** 3;
  });
  const maskTransform = useTransform(() => {
    const x = ox.get();
    const y = oy.get();
    return `translate(${x} ${y}) scale(${zoom.get()}) translate(${-x} ${-y})`;
  });
  // Write the SVG transform attribute directly (Motion would treat `transform` as a CSS transform).
  const wordRef = useRef(null);
  useEffect(() => {
    const apply = v => wordRef.current?.setAttribute('transform', v);
    apply(maskTransform.get());
    return maskTransform.on('change', apply);
  }, [maskTransform, box]);
  const overlayOpacity = useTransform(scrollYProgress, [0.56, 0.64], [1, 0]);
  const detailsOpacity = useTransform(scrollYProgress, [0.62, 0.86], [0, 1]);
  const detailsY       = useTransform(scrollYProgress, [0.62, 0.92], [60, 0]);
  const detailsScale   = useTransform(scrollYProgress, [0.62, 0.92], [0.94, 1]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async e => {
    e.preventDefault();
    setStatus('sending');
    setErrMsg('');
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus('sent');
        setForm(EMPTY);
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        throw new Error(data.error || 'Something went wrong.');
      }
    } catch (err) {
      setStatus('error');
      setErrMsg(err.message || 'Failed to send message. Please try again.');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  const formEl = (
    <form className="form" onSubmit={onSubmit}>
      <div className="form-row">
        <input name="name" aria-label="Name" placeholder="Name" autoComplete="name" required value={form.name} onChange={onChange} />
        <input name="email" type="email" aria-label="Email" placeholder="Email" autoComplete="email" required value={form.email} onChange={onChange} />
      </div>
      <input name="subject" aria-label="Subject" placeholder="Subject" required value={form.subject} onChange={onChange} />
      <textarea name="message" aria-label="Message" placeholder="Message" required value={form.message} onChange={onChange} />

      <div aria-live="polite">
        {status === 'error' && <p className="form-status error">{errMsg}</p>}
        {status === 'sent' && <p className="form-status ok">Thanks, your message has been sent.</p>}
      </div>

      <div className="center">
        <motion.button type="submit" className="btn" disabled={status === 'sending'} whileTap={{ scale: 0.97 }}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </motion.button>
      </div>
    </form>
  );

  // Reduced motion: a plain dark section, no zoom.
  if (reduce) {
    return (
      <section id="contact" className="contact-dark section" data-dark>
        <div className="container center">
          <h2 className="headline" style={{ color: '#fff', marginBottom: 20 }}>Get in touch</h2>
          <ContactDetails copied={copied} onCopy={copyEmail} />
          <div style={{ marginTop: 72 }}>{formEl}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="contact-dark">
      {/* Pinned stage: the word is cut out of a light overlay; scrolling flies through a letter. */}
      <div ref={zoomRef} className="zoom-track" data-zoom-track>
        <div ref={stageRef} className="zoom-stage">
          <motion.div
            className="container center zoom-details"
            style={{ opacity: detailsOpacity, y: detailsY, scale: detailsScale }}
          >
            <ContactDetails copied={copied} onCopy={copyEmail} />
          </motion.div>

          {box ? (
            <motion.svg
              className="zoom-mask"
              width={box.w}
              height={box.h}
              viewBox={`0 0 ${box.w} ${box.h}`}
              style={{ opacity: overlayOpacity }}
              aria-hidden="true"
            >
              <defs>
                <mask id="contact-word-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={box.w} height={box.h}>
                  <rect width={box.w} height={box.h} fill="#fff" />
                  <g ref={wordRef}>
                    <text
                      x={box.w / 2}
                      y={box.baseline}
                      textAnchor="middle"
                      fontSize={box.fs}
                      fontWeight="800"
                      fontFamily={FONT_STACK}
                      fill="#000"
                    >
                      {WORD}
                    </text>
                  </g>
                </mask>
              </defs>
              <rect width={box.w} height={box.h} fill={OVERLAY} mask="url(#contact-word-mask)" />
            </motion.svg>
          ) : (
            <div className="zoom-mask" style={{ background: OVERLAY }} aria-hidden="true" />
          )}
          <h2 className="sr-only">Get in touch</h2>
        </div>
      </div>

      {/* After the zoom the page continues on the same dark background. */}
      <div className="contact-body" data-dark>
        <div className="container center">
          <Reveal>{formEl}</Reveal>
        </div>
      </div>
    </section>
  );
}

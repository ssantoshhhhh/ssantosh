import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { FiMenu, FiX } from 'react-icons/fi';
import { NAV, RESUME_URL, scrollToId } from '../site';

/**
 * Displacement map for the glass rim: neutral (no shift) in the middle, and inside a bezel
 * along the rounded edge each pixel samples from further in, so the backdrop bends at the
 * edges the way it does through iOS "liquid glass". R = x shift, G = y shift.
 */
function rimMap(w, h, bezel) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const r = h / 2; // pill: corner radius is half the height
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Signed distance to the pill's edge, plus the outward normal.
      const cx = Math.min(Math.max(x + 0.5, r), w - r);
      const cy = r;
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const len = Math.hypot(dx, dy) || 1;
      const inset = r - len; // distance in from the edge
      let sx = 0;
      let sy = 0;
      if (inset < bezel) {
        const k = (1 - Math.max(0, inset) / bezel) ** 2; // strongest right at the rim
        sx = (-dx / len) * k;
        sy = (-dy / len) * k;
      }
      const i = (y * w + x) * 4;
      img.data[i] = 128 + sx * 127;
      img.data[i + 1] = 128 + sy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/** Real refraction needs SVG filters in backdrop-filter, which only Chromium renders. */
const canRefract = typeof navigator !== 'undefined' && 'userAgentData' in navigator;

function useLiquidGlass(ref) {
  const [glass, setGlass] = useState(null); // { w, h, map }
  useEffect(() => {
    const el = ref.current;
    if (!canRefract || !el) return;
    let raf = 0;
    const ro = new ResizeObserver(([e]) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const w = Math.round(e.borderBoxSize?.[0]?.inlineSize ?? el.offsetWidth);
        const h = Math.round(e.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight);
        if (w && h) setGlass({ w, h, map: rimMap(w, h, Math.min(22, h / 2)) });
      });
    });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [ref]);
  return glass;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [onDark, setOnDark] = useState(true);
  const barRef = useRef(null);
  const glass = useLiquidGlass(barRef);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 8);
      // Light-on-dark nav while a dark area sits under it.
      const probe = 24;
      const under = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; };
      // Inside a fly-through zoom the screen is filled with the dark letter for part of the track.
      const zoomDark = [...document.querySelectorAll('[data-zoom-track]')].some(track => {
        const r = track.getBoundingClientRect();
        if (!(r.top <= probe && r.bottom >= probe)) return false;
        const p = -r.top / Math.max(1, r.height - window.innerHeight);
        return p >= Number(track.dataset.darkFrom ?? 2) && p <= Number(track.dataset.darkTo ?? -1);
      });
      setOnDark(
        under(document.getElementById('home')) ||
        [...document.querySelectorAll('[data-dark]')].some(under) ||
        zoomDark
      );
      let current = 'home';
      for (const n of NAV) {
        const el = document.getElementById(n.id);
        if (el && window.scrollY >= el.offsetTop - 200) current = n.id;
      }
      setActiveId(current);
    };
    // Cheap enough to run on every scroll event; React skips renders when values don't change.
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 760) setMenuOpen(false); };
    const onKey = e => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const go = id => { setMenuOpen(false); scrollToId(id); };

  return (
    <nav className={`nav${scrolled || menuOpen ? ' scrolled' : ''}${onDark && !menuOpen ? ' on-dark' : ''}`} aria-label="Primary">
      {glass && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <filter
            id="nav-glass"
            x="0" y="0" width={glass.w} height={glass.h}
            filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="soft" />
            <feImage href={glass.map} x="0" y="0" width={glass.w} height={glass.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="soft" in2="map" scale="38" xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feColorMatrix in="bent" type="saturate" values="1.7" />
          </filter>
        </svg>
      )}

      <div ref={barRef} className={`nav-bar${glass ? ' refract' : ''}`}>
        <div className="nav-inner">
          <button className="nav-brand" onClick={() => go('home')}>Santosh Seelaboina</button>

          <ul className="nav-links">
            {NAV.map(n => {
              const active = activeId === n.id;
              return (
                <li key={n.id}>
                  <button
                    className={`nav-link${active ? ' active' : ''}`}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => go(n.id)}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                    <span style={{ position: 'relative' }}>{n.label}</span>
                  </button>
                </li>
              );
            })}
            <li>
              <a className="nav-link" href={RESUME_URL} target="_blank" rel="noopener noreferrer">Résumé</a>
            </li>
          </ul>

          <button
            className="nav-toggle"
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        <motion.div className="nav-progress" style={{ scaleX: progress }} aria-hidden="true" />
      </div>

      {menuOpen && (
        <motion.div
          id="mobile-menu"
          className="nav-mobile"
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        >
          {NAV.map((n, i) => (
            <motion.button
              key={n.id}
              onClick={() => go(n.id)}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.03 * i }}
            >
              {n.label}
            </motion.button>
          ))}
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">Résumé</a>
        </motion.div>
      )}
    </nav>
  );
}

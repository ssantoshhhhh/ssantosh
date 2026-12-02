import { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { FiMenu, FiX } from 'react-icons/fi';
import { NAV, RESUME_URL, scrollToId } from '../site';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [onDark, setOnDark] = useState(true);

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
      <div className="container nav-inner">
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

      {menuOpen && (
        <motion.div
          id="mobile-menu"
          className="nav-mobile"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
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

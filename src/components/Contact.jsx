import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiChevronRight, FiCopy, FiCheck } from 'react-icons/fi';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import Letter from './Letter';
import { EMAIL, SOCIALS } from '../site';


function ContactDetails({ copied, onCopy }) {
  return (
    <>
      <p className="subhead section-sub" style={{ margin: '18px auto 0' }}>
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
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="section contact-section">
      <div className="container center">
        <SectionHeader align="center" eyebrow="Contact" title="Get in touch." />
        <Reveal delay={0.1}>
          <ContactDetails copied={copied} onCopy={copyEmail} />
        </Reveal>
        <Letter />
      </div>
    </section>
  );
}

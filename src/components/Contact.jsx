import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiChevronRight, FiCopy, FiCheck } from 'react-icons/fi';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import { EMAIL, SOCIALS } from '../site';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/contact';
const EMPTY = { name: '', email: '', subject: '', message: '' };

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
  const [form, setForm]     = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errMsg, setErrMsg] = useState('');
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

  return (
    <section id="contact" className="section">
      <div className="container center">
        <SectionHeader align="center" eyebrow="Contact" title="Get in touch." />
        <Reveal delay={0.1}>
          <ContactDetails copied={copied} onCopy={copyEmail} />
        </Reveal>
        <Reveal delay={0.15}>
          <div style={{ marginTop: 72 }}>{formEl}</div>
        </Reveal>
      </div>
    </section>
  );
}

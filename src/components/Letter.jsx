import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import emailjs from '@emailjs/browser';

const EMAILJS = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};
const EMPTY = { name: '', email: '', subject: '', message: '' };
const EASE = [0.16, 1, 0.3, 1];

const today = () =>
  new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * The contact form, written as a letter on ruled paper:
 * To / Subject / Dear Santosh / body / Yours sincerely / signature / reply address.
 * Sending folds the letter away and shows a short note.
 */
export default function Letter() {
  const reduce = useReducedMotion();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errMsg, setErrMsg] = useState('');

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async e => {
    e.preventDefault();
    setStatus('sending');
    setErrMsg('');
    try {
      if (!EMAILJS.serviceId || !EMAILJS.templateId || !EMAILJS.publicKey) {
        throw new Error('The letterbox isn\'t set up yet. Please email me directly for now.');
      }
      // Template variables available in the EmailJS template:
      // {{from_name}} {{reply_to}} {{subject}} {{message}} {{to_name}} {{sent_on}}
      await emailjs.send(
        EMAILJS.serviceId,
        EMAILJS.templateId,
        {
          from_name: form.name,
          reply_to: form.email,
          from_email: form.email,
          subject: form.subject,
          message: form.message,
          to_name: 'Santosh',
          sent_on: today(),
        },
        { publicKey: EMAILJS.publicKey },
      );
      setStatus('sent');
      setForm(EMPTY);
    } catch (err) {
      setStatus('error');
      setErrMsg(err?.text || err?.message || 'The letter could not be sent. Please try again.');
    }
  };

  return (
    <div className="letter-wrap">
      <AnimatePresence mode="wait" initial={false}>
        {status !== 'sent' ? (
          <motion.form
            key="letter"
            className="letter"
            onSubmit={onSubmit}
            initial={reduce ? false : { opacity: 0, y: 40, rotate: 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: -0.6 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -60, rotate: -6, scaleY: 0.4, transition: { duration: 0.7, ease: EASE } }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <div className="letter-top">
              <div className="letter-to">
                <span className="letter-print">To,</span>
                <span className="letter-print">Santosh Seelaboina,</span>
                <span className="letter-print">Bhimavaram, Andhra Pradesh.</span>
              </div>
              <div className="letter-date letter-print">{today()}</div>
            </div>

            <label className="letter-line">
              <span className="letter-print">Subject:</span>
              <input
                name="subject" required value={form.subject} onChange={onChange}
                className="ink" placeholder="what this is about" aria-label="Subject"
              />
            </label>

            <p className="letter-print letter-salutation">Dear Santosh,</p>

            <textarea
              name="message" required value={form.message} onChange={onChange}
              className="ink letter-body" placeholder="Write your message here…" aria-label="Message" rows={7}
            />

            <div className="letter-sign">
              <span className="letter-print">Yours sincerely,</span>
              <input
                name="name" required value={form.name} onChange={onChange} autoComplete="name"
                className="ink signature" placeholder="Your name" aria-label="Your name"
              />
              <label className="letter-line small">
                <span className="letter-print">Reply to:</span>
                <input
                  name="email" type="email" required value={form.email} onChange={onChange} autoComplete="email"
                  className="ink" placeholder="you@example.com" aria-label="Your email"
                />
              </label>
            </div>

            <div aria-live="polite">
              {status === 'error' && <p className="letter-error">{errMsg}</p>}
            </div>

            <div className="letter-actions">
              <motion.button
                type="submit"
                className="seal"
                disabled={status === 'sending'}
                whileHover={reduce ? undefined : { rotate: -8, scale: 1.05 }}
                whileTap={reduce ? undefined : { scale: 0.92 }}
                aria-label="Seal and send letter"
              >
                <span className="seal-mark">SS</span>
              </motion.button>
              <span className="seal-label">{status === 'sending' ? 'Sending…' : 'Seal & send'}</span>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="sent"
            className="letter letter-sent"
            initial={reduce ? false : { opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0.4 }}
            transition={{ duration: 0.8, ease: EASE, delay: reduce ? 0 : 0.15 }}
          >
            <p className="signature" style={{ fontSize: 40 }}>Thank you!</p>
            <p className="letter-print" style={{ marginTop: 10 }}>
              Your letter is on its way. I&apos;ll write back soon.
            </p>
            <button className="link" style={{ background: 'none', border: 0, cursor: 'pointer', marginTop: 20, fontSize: 16 }}
              onClick={() => setStatus('idle')}>
              Write another letter
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

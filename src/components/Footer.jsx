import { SOCIALS, RESUME_URL } from '../site';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>Designed and built by Santosh Seelaboina · {new Date().getFullYear()}</span>
        <nav className="footer-links" aria-label="Footer">
          {SOCIALS.map(s => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
          ))}
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">Résumé</a>
        </nav>
      </div>
    </footer>
  );
}

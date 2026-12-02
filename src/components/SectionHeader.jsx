import Reveal from './Reveal';
import RevealText from './RevealText';

export default function SectionHeader({ eyebrow, title, sub, align = 'left' }) {
  return (
    <div className={`section-header ${align === 'center' ? 'center' : ''}`}>
      {eyebrow && (
        <Reveal>
          <p className="eyebrow-label">{eyebrow}</p>
        </Reveal>
      )}
      <RevealText text={title} className="headline" delay={0.05} />
      {sub && (
        <Reveal delay={0.25}>
          <p className="subhead section-sub">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}

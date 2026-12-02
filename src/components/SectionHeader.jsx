import Reveal from './Reveal';

export default function SectionHeader({ title, sub, align = 'left' }) {
  return (
    <div className={`section-header ${align === 'center' ? 'center' : ''}`}>
      <Reveal>
        <h2 className="headline">{title}</h2>
      </Reveal>
      {sub && (
        <Reveal delay={0.1}>
          <p className="subhead section-sub">{sub}</p>
        </Reveal>
      )}
    </div>
  );
}

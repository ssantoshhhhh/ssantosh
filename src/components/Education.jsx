import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const EDU = [
  {
    when: '2023 – 2027',
    title: 'B.Tech, Computer Science and Information Technology',
    org: 'SRKR Engineering College, Bhimavaram',
    desc: 'Data Structures, DBMS, Java, C, MySQL.',
    stat: 'Now',
    statLabel: 'In progress',
  },
  {
    when: '2021 – 2023',
    title: 'Intermediate (MPC)',
    org: 'Aditya Junior College, Narasapur',
    stat: '84.9%',
    statLabel: 'Score',
  },
  {
    when: '2020 – 2021',
    title: 'Secondary School Certificate',
    org: 'Pratibha E.M High School',
    stat: '9.7',
    statLabel: 'CGPA out of 10',
  },
];

export default function Education() {
  return (
    <section id="education" className="section section-alt">
      <div className="container">
        <SectionHeader eyebrow="Education" title="Where I studied." />
        <div className="edu-tiles">
          {EDU.map((e, i) => (
            <Reveal key={e.title} variant="scale" delay={i * 0.12} className="edu-tile">
              <div className="edu-tile-when">{e.when}</div>
              <h3 className="edu-tile-title">{e.title}</h3>
              <div className="edu-tile-org">{e.org}</div>
              {e.desc && <p className="edu-tile-desc">{e.desc}</p>}
              <div className="edu-tile-stat">
                <span className="gradient-text">{e.stat}</span>
                <small>{e.statLabel}</small>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

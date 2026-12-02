import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const EDU = [
  {
    when: '2023 – 2027',
    title: 'B.Tech, Computer Science and Information Technology',
    org: 'SRKR Engineering College, Bhimavaram',
    desc: 'Data Structures, DBMS, Java, C, MySQL.',
    aside: 'In progress',
  },
  {
    when: '2021 – 2023',
    title: 'Intermediate (MPC)',
    org: 'Aditya Junior College, Narasapur',
    aside: '84.9%',
  },
  {
    when: '2020 – 2021',
    title: 'Secondary School Certificate',
    org: 'Pratibha E.M High School',
    aside: '9.7 CGPA',
  },
];

export default function Education() {
  return (
    <section id="education" className="section section-alt">
      <div className="container">
        <SectionHeader title="Education" />
        <div className="rows">
          {EDU.map(e => (
            <Reveal key={e.title} className="row">
              <div className="row-when">{e.when}</div>
              <div>
                <h3 className="row-title">{e.title}</h3>
                <div className="row-org">{e.org}</div>
                {e.desc && <p className="row-desc">{e.desc}</p>}
                <div className="row-aside">{e.aside}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

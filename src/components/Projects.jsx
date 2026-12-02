import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';

const FEATURED = [
  {
    title: 'JAITRA 2026 – Sports Carnival',
    year: '2026',
    desc: 'The official event platform for a state-wide engineering sports festival. I built the live scoreboards, the coordinator directory and real-time visitor tracking.',
    stack: ['React', 'Node.js', 'MongoDB', 'Socket.io'],
    live: 'https://jaithra2026.in/',
  },
  {
    title: 'Task AI',
    year: '2026',
    desc: 'A productivity app I designed around AI planning, focus sessions and a RAG-powered chat that answers questions about your own tasks.',
    stack: ['React', 'Node.js', 'MongoDB', 'Pinecone', 'RAG'],
    live: 'https://taskai-chi.vercel.app/',
  },
  {
    title: 'CSD & CSIT Department Website',
    year: '2026',
    desc: 'The official website for my college’s CSD and CSIT departments, with responsive layouts and complete academic information.',
    stack: ['React', 'Tailwind CSS', 'Node.js'],
    live: 'http://csd-csit.page.gd/',
  },
  {
    title: 'CSS Loaders',
    year: '2025',
    desc: 'A collection of customisable loading animations written in pure CSS that anyone can copy into their own project.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    live: 'https://css-loaders-liard.vercel.app/',
    github: 'https://github.com/ssantoshhhhh/css-loaders',
  },
];

const OTHER = [
  { title: 'Campus Marketplace', year: 'In progress', stack: 'MERN', github: 'https://github.com/ssantoshhhhh/cc-pvt' },
  { title: 'Flick Chat', year: 'In progress', stack: 'React · Socket.io', github: 'https://github.com/ssantoshhhhh/flick-chat' },
  { title: 'Desktop Clock', year: '2025', stack: 'Electron', github: 'https://github.com/ssantoshhhhh/desktop-clock' },
  { title: 'Tic Tac Toe (Python)', year: '2025', stack: 'Python', github: 'https://github.com/ssantoshhhhh/python_tictactoe' },
  { title: 'Incredible India', year: '2025', stack: 'PHP · JavaScript', github: 'https://github.com/ssantoshhhhh/fsd-final' },
  { title: 'Tic Tac Toe', year: '2024', stack: 'JavaScript', live: 'https://tictactoe-r7sw.onrender.com/', github: 'https://github.com/ssantoshhhhh/tictactoe' },
  { title: 'To-Do List', year: '2024', stack: 'MERN', live: 'https://project-x-4cj1.onrender.com/', github: 'https://github.com/ssantoshhhhh/todorepo' },
];

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export default function Projects() {
  return (
    <section id="projects" className="section section-alt">
      <div className="container">
        <SectionHeader title="Projects" sub="A few things I've built, from live platforms to experiments." />

        <div className="project-list">
          {FEATURED.map(p => (
            <Reveal key={p.title} variant="scale" as="article" className="project">
              <div className="project-head">
                <h3 className="project-title">{p.title}</h3>
                <span className="project-year">{p.year}</span>
              </div>
              <p className="project-desc">{p.desc}</p>
              <ul className="project-stack">
                {p.stack.map(s => <li key={s}>{s}</li>)}
              </ul>
              <div className="project-links">
                {p.live && <a className="link" href={p.live} {...ext}>Visit site <FiArrowUpRight /></a>}
                {p.github && <a className="link" href={p.github} {...ext}>Source code <FiArrowUpRight /></a>}
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal><h3 className="label" style={{ marginTop: 96 }}>Other projects</h3></Reveal>
        <ul className="archive">
          {OTHER.map(p => (
            <Reveal as="li" key={p.title} className="archive-row">
              <span className="archive-year">{p.year}</span>
              <span className="archive-title">{p.title}</span>
              <span className="archive-stack">{p.stack}</span>
              <span className="archive-links">
                {p.live && <a href={p.live} {...ext} aria-label={`${p.title} live site`}><FiArrowUpRight /></a>}
                {p.github && <a href={p.github} {...ext} aria-label={`${p.title} source code`}><FiGithub /></a>}
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

import './index.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        {/* From Skills down the page is dark. data-dark switches the nav to light-on-dark;
            Skills handles that itself because it opens on a light overlay. */}
        <div className="theme-dark">
          <Skills />
        </div>
        <div className="theme-dark" data-dark>
          <Education />
          <Contact />
        </div>
      </main>
      <div className="theme-dark" data-dark>
        <Footer />
      </div>
    </>
  );
}

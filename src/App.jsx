import { Box } from '@chakra-ui/react';
import Navbar from './components/Navbar';
import HeroChat from './components/HeroChat';
import About from './components/About';
import Values from './components/Values';
import Experience from './components/Experience';
import Projects from './components/Projects';
import TechStack from './components/TechStack';
import Contact from './components/Contact';

function App() {
  const handleScrollDown = () => {
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Box>
      <Navbar />
      <HeroChat onScrollDown={handleScrollDown} />
      <About />
      <Values />
      <Experience />
      <Projects />
      <TechStack />
      <Contact />
    </Box>
  );
}

export default App;

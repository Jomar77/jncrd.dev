import { Box } from '@chakra-ui/react';
import Navbar from '@/components/layout/Navbar';
import HeroChat from '@/components/HeroChat';
import About from '@/components/sections/About';
import Values from '@/components/sections/Values';
import Experience from '@/components/sections/Experience';
import Projects from '@/components/sections/Projects';
import TechStack from '@/components/sections/TechStack';
import Contact from '@/components/sections/Contact';

export default function Home() {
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

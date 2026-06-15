import { Box } from '@chakra-ui/react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { getNewZealandSeason } from './utils/season';
import Navbar from './components/Navbar';
import HeroChat from './components/HeroChat';
import About from './components/About';
import Values from './components/Values';
import Experience from './components/Experience';
import Projects from './components/Projects';
import TechStack from './components/TechStack';
import Contact from './components/Contact';
import Compliance from './Compliance';
import OTPCompliance from './OTPCompliance';


function Home() {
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

function App() {
  useEffect(() => {
    const season = getNewZealandSeason();
    // Remove all season classes from both html and body
    const classes = ['theme-winter', 'theme-spring', 'theme-summer', 'theme-autumn'];
    classes.forEach(c => {
      document.documentElement.classList.remove(c);
      document.body.classList.remove(c);
    });
    // Add the active season class
    document.documentElement.classList.add(`theme-${season}`);
    document.body.classList.add(`theme-${season}`);
    console.log(`[Season Theme] Activated New Zealand season theme: ${season}`);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/otp-compliance" element={<OTPCompliance />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

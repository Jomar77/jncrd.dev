import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { getNewZealandSeason } from '@/utils/season';
import { useAwayTabTitle } from '@/hooks/useAwayTabTitle';
import Home from '@/pages/Home';
import Compliance from '@/pages/Compliance';
import OTPCompliance from '@/pages/OTPCompliance';
import MobileView from '@/pages/MobileView';
import { ConsentBanner } from '@/components/ConsentBanner';

function App() {
  useAwayTabTitle();

  useEffect(() => {
    const season = getNewZealandSeason();
    const classes = ['theme-winter', 'theme-spring', 'theme-summer', 'theme-autumn'];
    classes.forEach((c) => {
      document.documentElement.classList.remove(c);
      document.body.classList.remove(c);
    });
    document.documentElement.classList.add(`theme-${season}`);
    document.body.classList.add(`theme-${season}`);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/otp-compliance" element={<OTPCompliance />} />
        <Route path="/mobile-view" element={<MobileView />} />
      </Routes>
      <ConsentBanner />
    </BrowserRouter>
  );
}

export default App;

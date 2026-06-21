import { useState, useEffect } from 'react';

export function useConsent() {
  const [hasConsented, setHasConsented] = useState<boolean>(() => {
    // Return true if consent was given, otherwise false. 
    // We treat null (no choice made) as false for strict GDPR compliance.
    return localStorage.getItem('gdpr_consent') === 'true';
  });

  const acceptConsent = () => {
    localStorage.setItem('gdpr_consent', 'true');
    setHasConsented(true);
  };

  const declineConsent = () => {
    localStorage.setItem('gdpr_consent', 'false');
    setHasConsented(false);
  };

  return { hasConsented, acceptConsent, declineConsent };
}

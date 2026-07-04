import { useSyncExternalStore } from 'react';

type ConsentChoice = 'true' | 'false' | null;

const listeners = new Set<() => void>();

function getSnapshot(): ConsentChoice {
  return localStorage.getItem('gdpr_consent') as ConsentChoice;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function setConsent(value: 'true' | 'false') {
  localStorage.setItem('gdpr_consent', value);
  listeners.forEach((listener) => listener());
}

export function useConsent() {
  // useSyncExternalStore keeps every component reading localStorage's consent
  // choice in sync with each other, since it isn't held in a shared React tree.
  const consent = useSyncExternalStore(subscribe, getSnapshot);

  const acceptConsent = () => setConsent('true');
  const declineConsent = () => setConsent('false');

  return {
    hasConsented: consent === 'true',
    hasMadeChoice: consent !== null,
    acceptConsent,
    declineConsent,
  };
}

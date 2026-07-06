import { useEffect } from 'react';

const DEFAULT_AWAY_TITLE = '👋 Come back — Jomar has more to show you!';

/**
 * Swaps the document title while the tab is hidden and restores the
 * original title when the visitor returns.
 */
export function useAwayTabTitle(awayTitle: string = DEFAULT_AWAY_TITLE) {
  useEffect(() => {
    const originalTitle = document.title;

    const handleVisibilityChange = () => {
      document.title = document.visibilityState === 'hidden' ? awayTitle : originalTitle;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.title = originalTitle;
    };
  }, [awayTitle]);
}

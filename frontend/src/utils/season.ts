export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export const SEASONAL_MARK_ACCENTS: Record<Season, string> = {
  spring: '#93a98f',
  summer: '#c2a15c',
  autumn: '#b5825f',
  winter: '#9db4bd',
};

// Public-domain spring excerpts shown in the hero.
export const SPRING_QUOTES = [
  { text: 'Nothing is so beautiful as Spring.', author: 'Gerard Manley Hopkins' },
  { text: 'If Winter comes, can Spring be far behind?', author: 'Percy Bysshe Shelley' },
  { text: "The year's at the spring, and day's at the morn.", author: 'Robert Browning' },
  { text: "In the Spring a young man's fancy lightly turns to thoughts of love.", author: 'Alfred, Lord Tennyson' },
  { text: 'Whan that Aprill with his shoures soote the droghte of March hath perced to the roote.', author: 'Geoffrey Chaucer' },
];

/**
 * Detect the current season in New Zealand based on Pacific/Auckland timezone.
 * Returns 'winter' | 'spring' | 'summer' | 'autumn'.
 *
 * Supports URL override, e.g., ?season=winter for testing.
 */
export function getNewZealandSeason(): Season {
  // Check URL override first
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const override = params.get('season')?.toLowerCase();
    if (override === 'winter' || override === 'spring' || override === 'summer' || override === 'autumn') {
      return override as 'winter' | 'spring' | 'summer' | 'autumn';
    }
  }

  try {
    // Format current date to month number (1-12) under Pacific/Auckland timezone
    const formatter = new Intl.DateTimeFormat("en-US", {
      month: "numeric",
      timeZone: "Pacific/Auckland"
    });
    const month = parseInt(formatter.format(new Date()), 10);
    
    // NZ Seasons:
    // June - August: Winter
    // September - November: Spring
    // December - February: Summer
    // March - May: Autumn
    if (month >= 6 && month <= 8) {
      return 'winter';
    } else if (month >= 9 && month <= 11) {
      return 'spring';
    } else if (month === 12 || month === 1 || month === 2) {
      return 'summer';
    } else {
      return 'autumn';
    }
  } catch {
    // Fallback to local system time if timeZone isn't supported
    const month = new Date().getMonth() + 1;
    if (month >= 6 && month <= 8) return 'winter';
    if (month >= 9 && month <= 11) return 'spring';
    if (month === 12 || month === 1 || month === 2) return 'summer';
    return 'autumn';
  }
}

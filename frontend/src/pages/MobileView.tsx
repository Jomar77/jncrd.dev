import { useSearchParams } from 'react-router-dom';
import IOSDevice from '@/components/IOSDevice';

const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

/**
 * The real site rendered at phone width inside an iPhone frame.
 * An optional ?season= override is forwarded to the embedded site,
 * which already honours it via getNewZealandSeason().
 */
export default function MobileView() {
  const [searchParams] = useSearchParams();
  const season = searchParams.get('season');
  const src = season && SEASONS.includes(season) ? `/?season=${season}` : '/';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0e100f',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        boxSizing: 'border-box',
      }}
    >
      <IOSDevice dark width={430} height={880}>
        <iframe
          src={src}
          title="jncrd.dev mobile"
          style={{ width: '100%', height: '100%', border: 'none', display: 'block', background: '#0d0d0d' }}
        />
      </IOSDevice>
    </div>
  );
}

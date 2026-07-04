import { Navbar } from 'jncrd-dev';

// Fixed-position nav: rendered inside a tall relative container so the card
// shows the bar with the page surface beneath it, as on the live site.
export const FixedTop = () => (
  <div style={{ position: 'relative', height: 240, background: 'var(--surface-dark)' }}>
    <Navbar />
  </div>
);

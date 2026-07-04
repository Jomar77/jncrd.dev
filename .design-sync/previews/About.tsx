import { About, MotionGlobalConfig } from 'jncrd-dev';

// Entrance animations jump to their end state — the capture harness freezes
// the clock, so tweens would otherwise hold the section at opacity 0.
MotionGlobalConfig.skipAnimations = true;

export const Section = () => <About />;

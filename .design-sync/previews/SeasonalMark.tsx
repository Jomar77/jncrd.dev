import { SeasonalMark, MotionGlobalConfig } from 'jncrd-dev';

MotionGlobalConfig.skipAnimations = true;

export const Winter = () => <SeasonalMark season="winter" />;
export const Spring = () => <SeasonalMark season="spring" />;
export const Summer = () => <SeasonalMark season="summer" />;
export const Autumn = () => <SeasonalMark season="autumn" />;
export const LargeCustomAccent = () => <SeasonalMark season="summer" size={160} accent="#a78bfa" />;

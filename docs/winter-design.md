---
name: 'Vivid Stark: Winter Edition'
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1b1b1b'
  surface-container: '#1f1f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353535'
  on-surface: '#e2e2e2'
  on-surface-variant: '#c7c4d8'
  inverse-surface: '#e2e2e2'
  inverse-on-surface: '#303030'
  outline: '#918fa1'
  outline-variant: '#464555'
  surface-tint: '#c3c0ff'
  primary: '#c3c0ff'
  on-primary: '#1d00a5'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#4d44e3'
  secondary: '#89ceff'
  on-secondary: '#00344d'
  secondary-container: '#00a2e6'
  on-secondary-container: '#00344e'
  tertiary: '#ffb695'
  on-tertiary: '#571f00'
  tertiary-container: '#a44100'
  on-tertiary-container: '#ffd2be'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#c9e6ff'
  secondary-fixed-dim: '#89ceff'
  on-secondary-fixed: '#001e2f'
  on-secondary-fixed-variant: '#004c6e'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb695'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#7b2f00'
  background: '#131313'
  on-background: '#e2e2e2'
  surface-variant: '#353535'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 72px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Geist
    fontSize: 40px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.4'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
    letterSpacing: 0.1em
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 64px
---

## Brand & Style

The design system is a cold, technical evolution of a high-contrast aesthetic. It targets a sophisticated, tech-forward audience that values precision and a focused, immersive environment. The personality is "Glacial Professionalism"—unapologetically sharp, quiet, and powerful.

The style is a hybrid of **Minimalism** and **Technical Brutalism**. It utilizes a deep black foundation to eliminate visual noise, punctuated by razor-sharp typography and high-energy indigo accents. The emotional response is one of clarity and "cold" focus, mimicking the atmosphere of a high-performance terminal or a winter night in a modern metropolis.

## Colors

This design system utilizes a restricted, high-impact palette to maintain its "Winter" technical vibe.

- **Primary (Deep Indigo):** Used for critical actions, active states, and primary branding. It provides the "glow" against the dark background.
- **Secondary (Frost Blue):** Used for informational accents, secondary data points, and hover states. It provides a colder, lighter contrast to the Indigo.
- **Surface (Deep Black):** The canvas is pure `#000000` or a slightly lifted `#0A0A0A` to ensure maximum contrast with white text.
- **Typography:** Stark White (`#FFFFFF`) is mandatory for all primary headers to maintain the "Vivid Stark" lineage. Secondary text uses a muted slate to reduce eye strain without sacrificing legibility.

## Typography

Typography in the design system is engineered for technical precision. 

- **Headlines & Body:** Use **Geist** for its clean, geometric, and developer-friendly aesthetic. Large display sizes should use tight tracking to emphasize the "stark" nature of the design.
- **Labels & UI Metadata:** Use **JetBrains Mono** for small labels, buttons, and data points. The monospaced nature reinforces the technical, "winter lab" feel.
- **Hierarchy:** Maintain a strict hierarchy. White text is reserved for headers and primary content; labels should use the indigo or frost blue colors when interactive, or secondary slate when static.

## Layout & Spacing

The design system employs a **Fluid Grid** with a mathematical 4px baseline. 

- **Desktop:** 12-column grid with 24px gutters. Content should feel spacious with generous outer margins (64px) to emphasize the "void" of the black background.
- **Mobile:** 4-column grid with 16px margins.
- **Philosophy:** Spacing is used to group technical components tightly while separating major sections with significant white (black) space. This creates "islands of information" in a dark environment.

## Elevation & Depth

To maintain the stark, high-contrast vibe, this design system rejects traditional soft shadows.

- **Tonal Layers:** Depth is created through surface lifting. The base is `#000000`, cards/containers are `#0A0A0A`, and hovering elements are `#141414`.
- **Frost Borders:** Use 1px solid borders for all containers. The default border color is a very low-opacity white (`rgba(255, 255, 255, 0.1)`). 
- **Active Glow:** Interactive elements do not rise; instead, they "ignite." Use a subtle, high-blur outer glow in Deep Indigo (`#4F46E5`) to indicate focus or active states, mimicking light reflecting off ice.

## Shapes

The design system utilizes **Sharp** edges (`0px` radius) for all primary UI elements. 

This reinforces the cold, technical, and aggressive nature of the "Winter" aesthetic. There are no rounded corners on buttons, inputs, or cards. The only exception is for circular elements like avatars or status indicators, which must be perfect circles to contrast against the otherwise rectangular world.

## Components

- **Buttons:** Primary buttons are solid Deep Indigo with White text (Geist Bold). Secondary buttons are Ghost style: Stark White 1px border with no fill. On hover, the ghost button gains a Deep Indigo background.
- **Inputs:** Simple bottom-border only or 1px full border. Background should be slightly lighter than the page surface. Use JetBrains Mono for placeholder text.
- **Chips:** Rectangular with a 1px Frost Blue border. Use for technical tags or categories.
- **Cards:** No background fill (transparent) with a 1px `#1A1A1A` border. This makes the content feel like it's floating in the dark.
- **Lists:** Separated by 1px horizontal lines (`rgba(255,255,255,0.05)`). Use the Indigo color for bullet points or icons to lead the eye.
- **Data Visualization:** Use Frost Blue and Deep Indigo for all charts. Avoid warm colors (reds/oranges) unless indicating a critical system error.
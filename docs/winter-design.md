---
name: 'Vivid Stark: Winter Edition'
colors:
  surface: '#111415'
  surface-dim: '#111415'
  surface-bright: '#37393b'
  surface-container-lowest: '#0c0f10'
  surface-container-low: '#191c1d'
  surface-container: '#1d2021'
  surface-container-high: '#282a2c'
  surface-container-highest: '#333536'
  on-surface: '#e1e2e4'
  on-surface-variant: '#c1c8c8'
  inverse-surface: '#e1e2e4'
  inverse-on-surface: '#2e3132'
  outline: '#8c9293'
  outline-variant: '#424849'
  surface-tint: '#b1cbcf'
  primary: '#ffffff'
  on-primary: '#1c3437'
  primary-container: '#cde7eb'
  on-primary-container: '#50696c'
  inverse-primary: '#4a6366'
  secondary: '#b1cbd2'
  on-secondary: '#1b343a'
  secondary-container: '#324b51'
  on-secondary-container: '#9fbac1'
  tertiary: '#ffffff'
  on-tertiary: '#343117'
  tertiary-container: '#ebe3bd'
  on-tertiary-container: '#6a6547'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#cde7eb'
  primary-fixed-dim: '#b1cbcf'
  on-primary-fixed: '#051f22'
  on-primary-fixed-variant: '#324b4e'
  secondary-fixed: '#cce7ef'
  secondary-fixed-dim: '#b1cbd2'
  on-secondary-fixed: '#041f24'
  on-secondary-fixed-variant: '#324b51'
  tertiary-fixed: '#ebe3bd'
  tertiary-fixed-dim: '#cec7a3'
  on-tertiary-fixed: '#1f1c05'
  on-tertiary-fixed-variant: '#4b472b'
  background: '#111415'
  on-background: '#e1e2e4'
  surface-variant: '#333536'
typography:
  headline-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.05em
spacing:
  unit: 4px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 16px
  container-max: 1440px
---

## Brand & Style
The design system embodies a "Vivid Stark" aesthetic—a technical, architectural approach tailored for high-performance interfaces. It targets professionals who demand precision, clarity, and a sense of "cold" efficiency. 

The style is a fusion of **Minimalism** and **Modern Corporate**, stripped of organic warmth. It utilizes deep ebony foundations contrasted with razor-sharp, crystalline accents. The emotional response is one of calm authority and absolute focus, evoking the atmosphere of a high-altitude winter night. Expect heavy whitespace used as a structural tool, perfectly balanced geometric shapes, and a complete absence of soft gradients or "friendly" roundedness.

## Colors
This edition revolves around a "Deep Black" and "Arctic Blue" palette. 

- **Primary (Ice White):** #E0FBFF. Used for high-priority interactive states, primary buttons, and critical status indicators. It is sharp, cold, and carries a subtle blue tint to avoid the "paper white" look.
- **Secondary (Arctic Blue):** #8FA9B0. A desaturated, metallic blue used for secondary actions, supporting text, and structural accents.
- **Neutral (Deep Black):** #050708. The absolute foundation. Backgrounds are pure and ink-like to provide maximum contrast for the technical elements.
- **Borders & Dividers:** Use #1A1D1F for a "carved" look that is barely visible but provides architectural structure.

## Typography
Typography is treated as a technical instrument. 
- **Headlines:** Set in **Geist** to emphasize its clinical, developer-centric precision. Use tight letter spacing for large headers to maintain a compact, architectural feel.
- **Body:** **Hanken Grotesk** provides high readability while maintaining a contemporary, sharp edge.
- **Technical/Labels:** **JetBrains Mono** is used for all metadata, labels, and small UI details to reinforce the system's "engineered" narrative. All labels should be uppercase with slight tracking to enhance clarity against the dark background.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy with generous margins to create an "isolated" look for content.
- **Rhythm:** A 4px baseline grid ensures all elements align to a technical scale.
- **Grid:** A 12-column system on desktop with 24px gutters. Elements should span columns aggressively—avoid centered, narrow content.
- **Adaptation:** On mobile, margins shrink to 16px, and the grid collapses to a single column. Vertical spacing should increase slightly on mobile to prevent accidental "fat-finger" taps while maintaining the stark aesthetic.

## Elevation & Depth
Depth is conveyed through **Tonal Layers** and **Low-Contrast Outlines**, never through traditional shadows.
- **Stacking:** Surface levels are defined by slight increases in lightness (e.g., Background #050708, Card Surface #0C0E0F).
- **Glows:** Primary active elements (like a selected toggle or button) utilize a sharp, 1px "Ice White" border and an extremely subtle `accent_glow_hex` to simulate a cold LED emission.
- **Glassmorphism:** Reserved only for persistent navigation bars. Use a high-blur (20px) background filter with a 10% opacity white tint to suggest a sheet of frosted ice.

## Shapes
This design system uses **Sharp (0)** corners exclusively. Every button, input field, card, and modal is a perfect rectangle. This reinforces the architectural and technical "Winter" aesthetic, removing any perceived softness or approachability in favor of rigid structure.

## Components
- **Buttons:** Primary buttons are solid `primary_color_hex` (Ice White) with `neutral_color_hex` text. Secondary buttons have a 1px border of `secondary_color_hex` with no fill.
- **Chips:** Rectangular with `label-sm` typography. Used for tagging technical metadata. Backgrounds should be `border_subtle_hex`.
- **Input Fields:** 1px border of `secondary_color_hex`. On focus, the border changes to `primary_color_hex` with a faint interior glow.
- **Lists:** Separated by 1px horizontal lines (`border_subtle_hex`). Hover states trigger a subtle shift in background lightness to #0C0E0F.
- **Checkboxes/Radio:** Sharp squares only. When active, they are filled with the Ice White primary color.
- **Cards:** No shadows. Defined by a 1px `border_subtle_hex` or a slightly lighter background fill than the base canvas.
- **Data Visualizations:** Use the Arctic Blue scale. Lines should be thin (1px) and razor-sharp.
# jncrd.dev — build conventions

## Setup (required)
Every screen must be wrapped in `ChakraProvider` with the exported `appTheme`, on a dark page surface — components are dark-mode-only and read all colors/fonts/radii from this theme. Without it they render in Chakra's default light look.

```tsx
import { ChakraProvider, appTheme, Navbar, Projects, Box } from 'jncrd-dev';

<ChakraProvider theme={appTheme}>
  <Box bg="surface.dark" minH="100vh">
    <Navbar />
    <Projects />
  </Box>
</ChakraProvider>
```

Sections (`About`, `Projects`, `Experience`, `TechStack`, `Values`, `Contact`) animate in on scroll via framer-motion. In any static render context, set `MotionGlobalConfig.skipAnimations = true` (exported from this bundle) first, or content stays at opacity 0. `Navbar` is `position: fixed` — place it inside a `position: relative` container when it must stay inside a frame.

`SeasonalMark` renders a small animated WebGL emblem for a season: `<SeasonalMark season="winter" />` (`season` is required: `"winter" | "spring" | "summer" | "autumn"`; optional `size` in px, default 96, and `accent` hex color). Pick the current season with the exported `getNewZealandSeason()`; per-season default accents live in the exported `SEASONAL_MARK_ACCENTS` map.

## Styling idiom: Chakra style props with theme tokens (no utility-class system)
Do not invent CSS classes. Style layout glue with the exported Chakra primitives (`Box`, `Flex`, `HStack`, `VStack`, `Stack`, `SimpleGrid`, `Container`, `Heading`, `Text`, `Link`, `Badge`, `Tag`, `Divider`, `Button`, `IconButton`, `Input`, `Textarea`, `Collapse`) and these theme token strings:

- Colors: `brand.50`–`brand.900` (500 is the core purple), `accent.cyan`, `accent.pink`, `accent.green`, `accent.orange`, `surface.dark` (page bg), `surface.card`, `surface.cardHover`, `surface.border`, `surface.borderLight`. Text on dark uses `whiteAlpha.900` / `whiteAlpha.700`.
- Radii: `sm` `md` `lg` `xl` `2xl` `full` (e.g. `borderRadius="lg"`).
- Fonts: `fontFamily="heading" | "body" | "mono"`.

Example of the house style for a card: `<Box bg="surface.card" border="1px solid" borderColor="surface.border" borderRadius="xl" p={6} _hover={{ bg: 'surface.cardHover' }}>`.

A small set of global CSS classes exists in `styles.css` for effects Chakra props can't express — use them verbatim, don't coin new ones: `gradient-text` (brand gradient headline text), `glass-panel`, `glow-purple`, `glow-cyan`, `chat-bubble` + `user`/`ai`, `marquee-track`, `typing-cursor`. Raw CSS custom properties (`--gradient-start`/`--gradient-end`, `--glow-primary`, `--chat-user-bg`, …) are defined in `styles.css`; the seasonal classes `theme-winter` / `theme-spring` / `theme-summer` / `theme-autumn` on a root element swap the whole palette — the default (no class) is the purple/cyan scheme.

## Where the truth lives
Read `styles.css` (all tokens, utility classes, seasonal palettes) before styling. Each component's API is its `components/<group>/<Name>/<Name>.d.ts`; usage notes are in the sibling `<Name>.prompt.md`. Section components take no props — they render the portfolio's real content and are meant to be composed whole.

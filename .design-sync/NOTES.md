# design-sync notes — jncrd.dev

Repo-specific gotchas for future syncs. First sync: 2026-07-04, project
`48d2998a-bdc9-4582-a3ff-156400f38fc1` ("jncrd.dev").

- This is a Vite **app**, not a component library: no dist build, no `.d.ts`
  tree. The bundle entry is the hand-maintained `frontend/src/dsEntry.ts`
  (side-effect-free export surface; `main.tsx` must NEVER be bundled — it
  calls `createRoot` at import time). Always build with
  `--entry ./frontend/src/dsEntry.ts`. A new component needs BOTH a
  `dsEntry.ts` export and a `componentSrcMap` entry in config.json.
- Synth-entry from src/ is unusable here for the same `main.tsx` reason —
  keep the explicit entry.
- Sections animate in with framer-motion (`useInView` + opacity-0 initial).
  package-capture freezes the browser clock, so tweens never progress and
  captures come out blank. Every authored preview sets
  `MotionGlobalConfig.skipAnimations = true` (re-exported through dsEntry so
  it's the same framer instance the components use). Keep this line in any
  new preview of an animated component.
- `Navbar` is `position: fixed` → escapes the card. Handled with
  `cfg.overrides.Navbar = {cardMode: "single", viewport: "1200x260"}` plus a
  relative-positioned container in its authored preview.
- Fonts are remote Google Fonts (`@import` in src/index.css) → `[FONT_REMOTE]`
  is expected, not a problem.
- Chakra is CSS-in-JS; `_ds_bundle.css` is the copied `src/index.css`
  (tokens + utility classes). Component visuals come from the JS bundle at
  runtime.
- ChatBubble renders near-empty without props (role/content) — unauthored by
  user choice ("core only" scope), fine as-is.
- Windows: an EPERM `rm` on ds-bundle/ during build means a shell's cwd is
  parked inside ds-bundle — `cd` out and retry.

## Known render warns
- (none recorded — 12/12 render cleanly; ConsentBanner + SuggestedPrompts
  show the floor card by scope choice, not failure)

## Re-sync history
- 2026-07-05 (evening): added `SeasonalMark` (13th component, group `general`) —
  new dsEntry export + componentSrcMap entry + authored preview (4 seasons +
  size/accent variant). It's a Three.js WebGL canvas and captures FINE in
  headless chromium (SwiftShader; first frame renders despite the frozen
  clock) — no override needed. `three` is now bundled (bundle ~2.1 MB, up from
  the pre-three size). Also exported `getNewZealandSeason` +
  `SEASONAL_MARK_ACCENTS` and added a SeasonalMark paragraph to
  conventions.md (all names re-validated against the build). 12 components
  carried verified-by-upload; render check 13/13; deletePaths empty.
  The EPERM-rm-on-ds-bundle gotcha fired again (shell parked in ds-bundle
  during a validation grep) — cd out fixed it, as documented above.
- 2026-07-05: remote project was missing `_ds_sync.json` and `_preview/*.js`
  (the 2026-07-04 first sync's upload never reached its final steps). No
  anchor → this re-sync treated it as full first-sync scope, reviewed
  `list_files` for orphans (found none — `deletePaths: []`), and did a full
  build+validate+capture+upload. All 7 authored previews carried forward
  `good` (0 cleared) since `frontend/src` hadn't changed since the last
  commit. Project now has a complete `_ds_sync.json` anchor.

## Re-sync risks
- `dsEntry.ts` and `componentSrcMap` are parallel lists maintained by hand —
  a component added to the app but not to both will silently not sync.
- Authored previews render the sections' REAL content (resume text, project
  cards). When site copy changes, previews change with it — that's correct,
  but grades were issued against today's content; a content overhaul warrants
  re-eyeballing the sheets.
- The seasonal theme classes (`theme-winter` etc.) swap the whole palette at
  runtime; previews render the DEFAULT (purple/cyan) palette only. If the
  default palette in `src/index.css` `:root` changes, re-verify previews.
- `conventions.md` enumerates utility classes and theme tokens — re-validate
  those names against the fresh build on every re-sync (base skill rule);
  they live in `src/index.css` / `src/theme.ts`.
- Chakra primitives (Box, Flex, Heading, …) are re-exported via dsEntry for
  the design agent; they are bundle exports without component cards — the
  component count staying at 12 is expected.

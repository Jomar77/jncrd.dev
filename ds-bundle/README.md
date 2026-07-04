# JncrdDev (jncrd-dev@0.0.0)

This design system is the published jncrd-dev React library, bundled as a single
browser global. All 12 components are the real upstream code.

## Where things are

- `_ds_bundle.js` — the whole-DS bundle at the project root; loads every component to `window.JncrdDev`. First line is a `/* @ds-bundle: … */` metadata header.
- `styles.css` — the single stylesheet entry: it `@import`s the tokens, fonts, and component styles (`_ds_bundle.css`). Link this one file.
- `components/<group>/<Name>/<Name>.prompt.md` (example JSX + variants), `<Name>.d.ts` (types), `<Name>.html` (variant grid).
- `tokens/*.css` — CSS custom properties, names verbatim from upstream.
- `fonts/` — `@font-face` files + `fonts.css` (when the package ships fonts).

For a specific component, `read_file("components/<group>/<Name>/<Name>.prompt.md")`.

## Loading

Add these two lines to your page once (React must be on the page first):

```html
<link rel="stylesheet" href="styles.css">
<script src="_ds_bundle.js"></script>
```

Components are then available at `window.JncrdDev.*`. Mount into a dedicated child node (e.g. `<div id="ds-root">`), not the host page's own React root, so the two trees don't collide:

```jsx
const { About } = window.JncrdDev;
ReactDOM.createRoot(document.getElementById('ds-root')).render(<About />);
```

Wrap the tree in the provider — most components read theme/i18n from context:

```jsx
<ChakraProvider theme={appTheme}>{children}</ChakraProvider>
```

## Tokens

42 CSS custom properties from jncrd-dev. Names are
preserved verbatim from upstream. They are declared inside `_ds_bundle.css` (this DS ships one compiled stylesheet rather than separate token files).

- **color** (5): `--surface-dark`, `--surface-card`, `--surface-card-hover`, …
- **typography** (3): `--font-heading`, `--font-body`, `--font-mono`
- **radius** (6): `--border-radius-sm`, `--border-radius-md`, `--border-radius-lg`, …
- **shadow** (1): `--input-focus-shadow`
- **other** (27): `--brand-50`, `--brand-100`, `--brand-200`, …

## Components

### sections
- `About`
- `Contact`
- `Experience`
- `Projects`
- `TechStack`
- `Values`

### chat
- `AuthGate`
- `ChatBubble`
- `SuggestedPrompts`

### general
- `ConsentBanner`
- `HeroChat`

### layout
- `Navbar`

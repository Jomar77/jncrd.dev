# Home and static pages

A visitor lands on the one-page portfolio: navbar, hero `Hi, I'm Jomar.` with suggested prompts and the chat box, then About, Experience, Projects, Stack and Contact sections. A consent banner gates the chat. Footer/consent links lead to the privacy policy and OTP policy pages, and `/mobile-view` shows the site inside an iPhone frame.

## Sub-features

- `home-hero` renders the hero heading, subtitle and suggested prompt buttons.
- `home-sections` renders the About, Experience, Projects, Stack and Contact sections reachable from the navbar.
- `home-consent` shows the consent banner until `Accept and continue`.
- `home-policies` renders `/compliance` (privacy policy) and `/otp-compliance`.
- `home-mobile` renders `/mobile-view` with the site in an iframe titled `jncrd.dev mobile`.

## How to get to it (user POV)

- Open `/`; click navbar links `About`, `Experience`, `Projects`, `Stack`, `Contact`.
- Click `privacy policy` in the consent banner, or `compliance policy` under the OTP form.
- Open `/mobile-view` (optionally `?season=summer`).

## Driving it with verify.sh

Preconditions:

- Stack launched and `verify.sh doctor` OK. The API need not be ready.

- **Hero and consent, both widths.** Run `verify.sh drive-home`. Heading `Hi, I'm Jomar.` and button `Accept and continue` are visible at 390 px and 1280 px; `home-390.png`, `home-1280.png`, `home.aria.txt` show them.
- **Sections.** In `home.aria.txt`, the navigation lists `About`, `Experience`, `Projects`, `Stack`, `Contact`, and heading `Software engineer. Systems builder.` (About) is present.
- **Policy pages.** The same run opens `/compliance` and `/otp-compliance`; `result.json` records each page's first heading and the screenshots show the policy text.
- **Mobile frame.** The same run opens `/mobile-view`; test id `ios-device` is visible and the iframe's `h1` reads `Hi, I'm Jomar.` (`mobile-view.png`).

## Gotchas

- The 3D seasonal mark uses WebGL; headless Chromium renders it, but a page error there must not hide the hero (the repo's `chat.spec.js` covers the no-WebGL case).
- The theme follows the NZ season of the run date; `?season=` overrides it, so screenshots differ by month.
- Vite in the Playwright image warns that Node 22.11 is below 22.12; it still serves. Production is a Vercel build, so a build-only problem needs `cd frontend && npm run build` too.

# jncrd.dev — Frontend Design Document

> **Last updated:** 2026-06-15
> **Purpose:** Canonical reference for every design decision, token, component contract, animation pattern, and architectural convention in the frontend. Read this before making UI or styling changes.

---

## Table of Contents

- [1. Architecture Overview](#1-architecture-overview)
- [2. Technology Stack](#2-technology-stack)
- [3. Design System](#3-design-system)
  - [3.1 Color Palette](#31-color-palette)
  - [3.2 Typography](#32-typography)
  - [3.3 Spacing & Layout](#33-spacing--layout)
  - [3.4 Surface & Card System](#34-surface--card-system)
  - [3.5 CSS Utility Classes](#35-css-utility-classes)
  - [3.6 Scrollbar Styling](#36-scrollbar-styling)
- [4. Component Architecture](#4-component-architecture)
  - [4.1 Component Tree](#41-component-tree)
  - [4.2 Component Contracts](#42-component-contracts)
  - [4.3 Section Pattern](#43-section-pattern)
- [5. Animation System](#5-animation-system)
  - [5.1 Framer Motion Conventions](#51-framer-motion-conventions)
  - [5.2 CSS Keyframe Animations](#52-css-keyframe-animations)
- [6. AI Chatbot (HeroChat)](#6-ai-chatbot-herochat)
  - [6.1 Authentication Flow](#61-authentication-flow)
  - [6.2 Chat Flow](#62-chat-flow)
  - [6.3 API Contract](#63-api-contract)
  - [6.4 Fallback Mechanism](#64-fallback-mechanism)
- [7. Routing](#7-routing)
- [8. SEO & Meta](#8-seo--meta)
- [9. Build & Tooling](#9-build--tooling)
- [10. Deployment](#10-deployment)
- [11. Testing](#11-testing)
- [12. Known Gaps & Recommendations](#12-known-gaps--recommendations)

---

## 1. Architecture Overview

The frontend is a **single-page portfolio application** built with React 19, Vite 8, and Chakra UI v2. It presents Jomar's professional portfolio through vertically-stacked, scroll-triggered sections, with an AI-powered chatbot as the hero feature.

```
┌────────────────────────────────────────────────────────┐
│                    index.html                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │              main.tsx (Entry)                     │  │
│  │  StrictMode → ColorModeScript → ChakraProvider   │  │
│  │  ┌────────────────────────────────────────────┐  │  │
│  │  │              App.tsx (Router)               │  │  │
│  │  │  ┌──────────────────────────────────────┐  │  │  │
│  │  │  │ Route "/"     → Home (all sections)  │  │  │  │
│  │  │  │ Route "/compliance" → Compliance     │  │  │  │
│  │  │  └──────────────────────────────────────┘  │  │  │
│  │  └────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**
- **No global state management** — all state is component-local (no Redux, Zustand, or Context)
- **Section-based composition** — each component is a full-viewport section
- **Dark-mode only** — forced via Chakra config, no light-mode support
- **Dual styling** — Chakra UI tokens for component styling + raw CSS utility classes for effects

---

## 2. Technology Stack

| Category        | Technology                    | Version    |
|-----------------|-------------------------------|------------|
| **Runtime**     | React                         | `^19.2.6`  |
| **Bundler**     | Vite                          | `^8.0.12`  |
| **Language**    | TypeScript (strict mode)      | `^6.0.3`   |
| **UI Library**  | Chakra UI                     | `^2.10.4`  |
| **Styling**     | Emotion (CSS-in-JS)           | `^11.14.0` |
| **Animation**   | Framer Motion                 | `^11.15.0` |
| **Routing**     | React Router DOM              | `^7.17.0`  |
| **Icons**       | React Icons                   | `^5.6.0`   |
| **E2E Testing** | Playwright                    | `^1.60.0`  |
| **Linting**     | ESLint + typescript-eslint    | `^10.3.0`  |
| **Deployment**  | Docker (Node 18 → Nginx)     | Multi-stage|

---

## 3. Design System

### 3.1 Color Palette

The design uses a **purple-dominant dark theme** with cyan, pink, green, and orange accent colors.

#### Brand Colors (Purple Scale)

| Token        | Hex       | Usage                                      |
|--------------|-----------|-------------------------------------------|
| `brand.50`   | `#e8e0ff` | Lightest tint                             |
| `brand.100`  | `#c4b5fd` |                                           |
| `brand.200`  | `#a78bfa` |                                           |
| `brand.300`  | `#8b5cf6` | Bold text in chat, link hover, nav hover  |
| `brand.400`  | `#7c3aed` | **Primary purple** — CTA, logo accent, glows |
| `brand.500`  | `#6d28d9` |                                           |
| `brand.600`  | `#5b21b6` | User chat bubble bg, scrollbar thumb      |
| `brand.700`  | `#4c1d95` |                                           |
| `brand.800`  | `#3b0764` |                                           |
| `brand.900`  | `#2e1065` | Darkest brand                             |

#### Accent Colors

| Token          | Hex       | Section Usage                  |
|----------------|-----------|--------------------------------|
| `accent.cyan`  | `#22d3ee` | TechStack section, AI chat, gradients |
| `accent.pink`  | `#f472b6` | Projects section               |
| `accent.green` | `#34d399` | TechStack section              |
| `accent.orange`| `#fb923c` | Available for future use       |

#### Surface Colors

| Token               | Hex       | Usage                        |
|---------------------|-----------|------------------------------|
| `surface.dark`      | `#0d0d0d` | Body background              |
| `surface.card`      | `#1a1a1a` | Card backgrounds             |
| `surface.cardHover` | `#212121` | Card hover state             |
| `surface.border`    | `#2a2a2a` | Card borders, dividers       |
| `surface.borderLight`| `#333333`| Lighter borders              |

#### Raw Color Usage in CSS

| Context                  | Value                                       |
|--------------------------|---------------------------------------------|
| Selection bg             | `rgba(124, 58, 237, 0.4)` — brand.400 @ 40%|
| Gradient text            | `linear-gradient(135deg, #7c3aed, #22d3ee)` |
| Purple glow              | `rgba(124, 58, 237, 0.3)` / `0.1`          |
| Cyan glow                | `rgba(34, 211, 238, 0.3)` / `0.1`          |
| Glass panel bg           | `rgba(255, 255, 255, 0.03)`                |
| Glass panel border       | `rgba(255, 255, 255, 0.05)`                |
| Input bg                 | `rgba(0, 0, 0, 0.2)`                       |
| Input border             | `rgba(124, 58, 237, 0.3)`                  |
| Input focus border       | `#7c3aed`                                   |
| User chat bubble bg      | `rgba(124, 58, 237, 0.2)`                  |
| User chat bubble border  | `rgba(124, 58, 237, 0.3)`                  |
| AI chat bubble bg        | `rgba(34, 211, 238, 0.1)`                  |
| AI chat bubble border    | `rgba(34, 211, 238, 0.2)`                  |
| Primary button gradient  | `linear-gradient(135deg, #7c3aed, #22d3ee)` |

#### Favicon Colors

| Color     | Hex       | Usage                      |
|-----------|-----------|----------------------------|
| Primary   | `#863bff` | Main lightning bolt fill   |
| Deep      | `#7e14ff` | Internal glow layer        |
| Lavender  | `#ede6ff` | Highlight layer            |
| Blue      | `#47bfff` | Accent glow                |

---

### 3.2 Typography

**Font Family:**
```
'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif
```

Inter is loaded from Google Fonts with weights 300–900 via `@import` in `index.css` and `<link rel="preconnect">` in `index.html`.

| Property              | Value              |
|-----------------------|--------------------|
| Font family           | Inter (heading + body) |
| Base line-height      | `1.5`              |
| Base font-weight      | `400`              |
| Button font-weight    | `600` (Chakra override) |
| Color scheme          | `dark`             |
| Font synthesis        | `none`             |
| Text rendering        | `optimizeLegibility` |
| Antialiasing          | WebKit + Moz       |

---

### 3.3 Spacing & Layout

No custom spacing scale — uses **Chakra UI's default 4px-based scale**.

**Breakpoints** (Chakra defaults):

| Token | Width     | Pixels   |
|-------|-----------|----------|
| `sm`  | `30em`    | `480px`  |
| `md`  | `48em`    | `768px`  |
| `lg`  | `62em`    | `992px`  |
| `xl`  | `80em`    | `1280px` |
| `2xl` | `96em`    | `1536px` |

**Container:** All sections use `<Container maxW="container.xl">` for consistent max-width.

**Responsive pattern used throughout:**
```tsx
<Flex direction={{ base: 'column', lg: 'row' }}>
```

---

### 3.4 Surface & Card System

All cards follow a consistent visual language:

```tsx
<Box
  bg="surface.card"
  border="1px solid"
  borderColor="surface.border"
  borderRadius="2xl"
  p={6}
  _hover={{
    borderColor: "accent.{color}",
    transform: "translateY(-6px)",
    boxShadow: "deeper",
  }}
  transition="all 0.3s ease"
/>
```

Each section uses a **different accent color** for card hover states:
- **About:** `brand` (purple)
- **Experience:** `accent.cyan`
- **Projects:** `accent.pink`
- **TechStack:** `accent.green`

---

### 3.5 CSS Utility Classes

Defined in `index.css`, these provide effects that complement the Chakra token system:

| Class           | Effect                                              |
|-----------------|-----------------------------------------------------|
| `.gradient-text` | Purple→cyan gradient text via `background-clip`    |
| `.glow-purple`  | Purple `box-shadow` glow (20px + 60px layers)      |
| `.glow-cyan`    | Cyan `box-shadow` glow (20px + 60px layers)        |
| `.glass-panel`  | Glassmorphism — blur(10px), semi-transparent bg/border |
| `.input-field`  | Styled form input with purple focus ring            |
| `.btn-primary`  | Gradient button with hover/active/disabled states   |
| `.chat-bubble`  | Base chat message with fade-in animation            |
| `.chat-bubble.user` | Purple-tinted, right-aligned user message      |
| `.chat-bubble.ai`   | Cyan-tinted, left-aligned AI message           |
| `.marquee-track`| Infinite horizontal scroll, pauses on hover         |
| `.typing-cursor` | Blinking cursor effect (1s step-end)               |

---

### 3.6 Scrollbar Styling

**Global scrollbar** (Chakra global styles):
- Width: `6px`
- Track: `surface.dark`
- Thumb: `brand.600`, `borderRadius: full`

**Chat scrollbar** (CSS):
- Width: `4px`
- Thumb: `rgba(255, 255, 255, 0.1)`

---

## 4. Component Architecture

### 4.1 Component Tree

```
main.tsx
└── App.tsx
    ├── Route "/" → Home
    │   ├── Navbar
    │   ├── HeroChat ← (onScrollDown prop)
    │   ├── About
    │   ├── Values
    │   ├── Experience
    │   │   └── ExperienceItem (internal child)
    │   ├── Projects
    │   ├── TechStack
    │   │   └── MarqueeRow (internal child)
    │   └── Contact
    └── Route "/compliance" → Compliance
        └── Navbar
```

### 4.2 Component Contracts

#### Navbar

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/Navbar.tsx` (170 lines)   |
| **Props**    | None                                      |
| **State**    | `hidden` (bool), `scrolled` (bool), `isOpen/onToggle/onClose` (Chakra `useDisclosure`) |
| **Behavior** | Fixed-position navbar; hides on scroll-down (>150px), shows glassmorphism bg on scroll (>50px). Mobile hamburger menu via `Collapse`. |
| **Nav links** | About (`#about`), Experience (`#experience`), Projects (`#projects`), Stack (`#stack`), Contact (`#contact`) |
| **Logo**     | `FiTerminal` icon + "jncrd" (white) + ".dev" (`brand.400`) |
| **z-index**  | `100`                                     |

#### HeroChat

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/HeroChat.tsx` (284 lines) |
| **Props**    | `{ onScrollDown: () => void }`            |
| **State**    | 11 `useState` hooks — see [Section 6](#6-ai-chatbot-herochat) |
| **API calls**| 3 endpoints — see [Section 6.3](#63-api-contract) |
| **Key UX**   | Email→OTP→JWT auth flow, 3-question limit, suggested prompts, keyword fallback on error |

#### About

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/About.tsx` (197 lines)    |
| **Props**    | None                                      |
| **Section ID** | `#about`                                |
| **State**    | None (uses `useRef` + `useInView`)        |
| **Content**  | Bio text, 6 highlight tags (C#/.NET, Azure, React/Next.js, SQL, AI Integration, Agile/Scrum), 4 value cards (AI-Native, Clean Architecture, Cloud-First, Data-Driven) |
| **Accent**   | `brand` (purple)                          |

#### Values

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/Values.tsx` (67 lines)    |
| **Props**    | None                                      |
| **Section ID** | None — visual divider                   |
| **State**    | None (uses `useRef` + `useInView`)        |
| **Content**  | 5 large-text values: AI-First Development, Clean Architecture, Problem-Solving Mindset, Continuous Learning, Agile Collaboration |
| **Visual**   | `bg: surface.card`, bordered top/bottom, hover → `brand.300` |

#### Experience

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/Experience.tsx` (191 lines)|
| **Props**    | None                                      |
| **Section ID** | `#experience`                           |
| **State**    | Each `ExperienceItem` has local `useState(false)` for expand/collapse |
| **Content**  | 3 entries — Back9 Creative (2023–Present), Freelance (2021–2023), President MUN (2022) |
| **Accent**   | `accent.cyan`                             |
| **Interaction** | Click-to-expand/collapse with arrow rotation and `Collapse` animation |

#### Projects

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/Projects.tsx` (194 lines) |
| **Props**    | None                                      |
| **Section ID** | `#projects`                             |
| **State**    | None (uses `useRef` + `useInView`)        |
| **Content**  | 6 project cards in a responsive `SimpleGrid` (1/2/3 columns) |
| **Accent**   | `accent.pink`                             |
| **Card design** | Top gradient bar + colored vertical bar + tags |

#### TechStack

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/TechStack.tsx` (152 lines)|
| **Props**    | None                                      |
| **Section ID** | `#stack`                                |
| **State**    | None (uses `useRef` + `useInView`)        |
| **Content**  | 20 tech items in two opposite-direction marquee rows |
| **Accent**   | `accent.green`                            |
| **Animation** | CSS `@keyframes marquee` (30s infinite), pauses on hover |

#### Contact

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **File**     | `src/components/Contact.tsx` (191 lines)  |
| **Props**    | None                                      |
| **Section ID** | `#contact` (rendered as `<footer>`)     |
| **State**    | None (uses `useRef` + `useInView`)        |
| **Content**  | CTA heading with `.gradient-text`, 3 social links (GitHub, LinkedIn, Email), copyright, location "New Zealand" |
| **Links**    | GitHub: `github.com/Jomar77`, LinkedIn: `linkedin.com/in/jomnacorda`, Email: `hello@jncrd.dev` |

#### Compliance

| Aspect       | Detail                                    |
|--------------|-------------------------------------------|
| **Files**    | `src/Compliance.tsx`, `src/OTPCompliance.tsx` |
| **Props**    | None                                      |
| **Routes**   | `/compliance`, `/otp-compliance`          |
| **Content**  | General Privacy Policy & Compliance, and a dedicated OTP & Anti-Email Harvesting Compliance Policy |
| **Dynamic**  | Shows `new Date().toLocaleDateString()` as "Last updated" |

---

### 4.3 Section Pattern

Every main section follows a consistent structure:

```tsx
<Box as="section" id="section-id" py={{ base: 20, md: 32 }}>
  <Container maxW="container.xl">
    {/* 1. Section label — accent color, uppercase, small text */}
    <MotionBox initial={{ opacity: 0, x: -30 }} animate={isInView && { opacity: 1, x: 0 }}>
      <Text color="accent.{color}" fontSize="sm" fontWeight="600" textTransform="uppercase" letterSpacing="wider">
        Section Label
      </Text>
    </MotionBox>

    {/* 2. Section heading — large, white */}
    <MotionBox initial={{ opacity: 0, y: 30 }} animate={isInView && { opacity: 1, y: 0 }}>
      <Heading size="2xl">Section Title</Heading>
    </MotionBox>

    {/* 3. Content — cards, grids, etc. */}
    <MotionBox initial={{ opacity: 0, y: 20 }} animate={isInView && { opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
      {/* ... */}
    </MotionBox>
  </Container>

  {/* Optional: decorative gradient orb */}
  <Box
    position="absolute"
    bg="accent.{color}"
    filter="blur(150px)"
    opacity={0.08}
    borderRadius="full"
    w="500px" h="500px"
    pointerEvents="none"
  />
</Box>
```

**Section accent color assignments:**

| Section      | Accent Color    | Section Label        |
|--------------|-----------------|----------------------|
| About        | `brand` (purple)| "About"              |
| Experience   | `accent.cyan`   | "Career"             |
| Projects     | `accent.pink`   | "Work"               |
| TechStack    | `accent.green`  | "Technologies"       |
| Contact      | `brand` (purple)| "Contact"            |

---

## 5. Animation System

### 5.1 Framer Motion Conventions

All components create motion wrappers via:
```tsx
const MotionBox = motion(Box);
const MotionFlex = motion(Flex);
```

**Standard animation props used across all sections:**

| Pattern               | Props                                                  |
|-----------------------|--------------------------------------------------------|
| **Fade + slide up**   | `initial={{ opacity: 0, y: 20–30 }}` → `animate={{ opacity: 1, y: 0 }}` |
| **Fade + slide left** | `initial={{ opacity: 0, x: -30 }}` → `animate={{ opacity: 1, x: 0 }}`   |
| **Scroll trigger**    | `useInView(ref, { once: true, margin: '-50px' to '-100px' })`            |
| **Stagger**           | `transition={{ delay: baseDelay + index * increment }}`                   |
| **Duration**          | `0.5s–0.8s` (most commonly `0.6s`)                                       |

**Component-specific animations:**

| Component   | Animation                                            |
|-------------|------------------------------------------------------|
| HeroChat    | Welcome section: `AnimatePresence` exit animation. Suggested prompts: stagger `0.3 + i * 0.1`. Typing indicator: `AnimatePresence` fade. Scroll arrow: infinite bounce `y: [0, 6, 0]` over 2s. |
| Navbar      | `animate={{ y: hidden ? -100 : 0 }}` with 0.3s spring transition. |
| Experience  | Arrow icon rotates 180° on expand/collapse.          |
| Contact     | "Get in touch" button: `whileHover={{ scale: 1.03 }}`, `whileTap={{ scale: 0.98 }}`. Social links: CSS `translateX(-4px)` on hover. |

---

### 5.2 CSS Keyframe Animations

Defined in `index.css`:

| Keyframe   | Duration | Timing       | Usage                          |
|------------|----------|--------------|--------------------------------|
| `marquee`  | `30s`    | `linear infinite` | TechStack horizontal scroll |
| `blink`    | `1s`     | `step-end infinite` | Typing cursor            |
| `fadeIn`   | `0.3s`   | `ease-out forwards` | Chat bubble entrance     |

---

## 6. AI Chatbot (HeroChat)

The chatbot is the hero feature — an AI-powered conversational interface with email OTP authentication.

### 6.1 Authentication Flow

```
┌─────────────┐     POST /api/auth/request-otp     ┌─────────────┐
│  Email Step  │ ─────────────────────────────────► │   Backend   │
│  (email)     │ ◄───────────────────────────────── │   sends OTP │
│              │         { message }                │   via email  │
└──────┬───────┘                                    └─────────────┘
       │ otpSent = true
       ▼
┌─────────────┐     POST /api/auth/verify-otp       ┌─────────────┐
│  OTP Step   │ ─────────────────────────────────► │   Backend   │
│  (otp_code) │ ◄───────────────────────────────── │   validates │
│              │   { access_token,                  │   + JWT     │
│              │     questions_remaining }           └─────────────┘
└──────┬───────┘
       │ isVerified = true, token stored
       ▼
┌─────────────┐
│  Chat Step  │  ← User can now send messages
│  (question) │
└─────────────┘
```

### 6.2 Chat Flow

```
User types message
       │
       ▼
POST /api/chat/ask (Bearer token)
  Body: { email, question }
       │
       ├─── Success → { answer, questions_remaining }
       │                 → append assistant message
       │                 → decrement counter
       │
       └─── Error
              ├─── 403 → questions exhausted, disable input
              └─── Network error → keyword fallback response
```

### 6.3 API Contract

| Endpoint                    | Method | Auth     | Request Body                  | Success Response                              |
|-----------------------------|--------|----------|-------------------------------|-----------------------------------------------|
| `/api/auth/request-otp`     | POST   | None     | `{ email: string }`           | `{ message: string }`                         |
| `/api/auth/verify-otp`      | POST   | None     | `{ email: string, otp_code: string }` | `{ access_token: string, questions_remaining: number }` |
| `/api/chat/ask`             | POST   | Bearer   | `{ email: string, question: string }` | `{ answer: string, questions_remaining: number }` |

**Base URL:** `http://localhost:8000/api` (hardcoded in HeroChat.tsx)

### 6.4 Fallback Mechanism

When the API is unreachable, `getKeywordResponse(msg)` matches keywords:

| Keywords               | Response Topic   |
|------------------------|------------------|
| `skill`, `tech`, `stack` | Skills overview |
| `project`, `portfolio`, `work` | Projects overview |
| `experience`, `job`   | Experience overview |
| *(default)*            | Generic greeting |

### 6.5 State Variables

| Variable              | Type          | Default | Purpose                             |
|-----------------------|---------------|---------|-------------------------------------|
| `messages`            | `Array`       | `[]`    | Chat history `[{role, content}]`    |
| `input`               | `string`      | `''`    | Current text input                  |
| `isTyping`            | `boolean`     | `false` | Typing indicator visibility         |
| `showWelcome`         | `boolean`     | `true`  | Welcome screen visibility           |
| `email`               | `string`      | `''`    | User's email for OTP                |
| `otpSent`             | `boolean`     | `false` | Whether OTP was dispatched          |
| `otpCode`             | `string`      | `''`    | OTP code entered by user            |
| `isVerified`          | `boolean`     | `false` | Whether email is verified           |
| `token`               | `string|null` | `null`  | JWT access token                    |
| `isAuthLoading`       | `boolean`     | `false` | Loading state for auth requests     |
| `questionsRemaining`  | `number`      | `3`     | Questions left (disables at 0)      |

### 6.6 Chat Bubble Design

| Bubble Type | Background                     | Border                          | Alignment |
|-------------|--------------------------------|---------------------------------|-----------|
| **User**    | `rgba(124, 58, 237, 0.2)`     | `rgba(124, 58, 237, 0.3)`      | Right     |
| **AI**      | `rgba(34, 211, 238, 0.1)`     | `rgba(34, 211, 238, 0.2)`      | Left      |

- Max width: `85%`
- Border radius: `1rem` (with `0.25rem` tail corner)
- Entrance: `fadeIn` keyframe (0.3s ease-out)

---

## 7. Routing

| Path          | Component     | Description                    |
|---------------|---------------|--------------------------------|
| `/`           | `Home`        | Full portfolio (all sections)  |
| `/compliance` | `Compliance`  | Privacy policy & terms         |

Both routes share the `<Navbar />` component.

**In-page anchor links** (smooth scroll):
`#about`, `#experience`, `#projects`, `#stack`, `#contact`

---

## 8. SEO & Meta

### Tags Present

| Tag                  | Value                                                                    |
|----------------------|--------------------------------------------------------------------------|
| `<title>`            | `Jomar \| AI-Native Software Engineer`                                  |
| `meta description`   | AI-native Software Engineer crafting robust platforms with C#/.NET, Azure, and modern web technologies. |
| `meta author`        | `Jomar`                                                                 |
| `meta keywords`      | software engineer, AI native, C#, .NET, Azure, React, portfolio, full stack developer, New Zealand |
| `og:title`           | Same as `<title>`                                                       |
| `og:description`     | Same as meta description                                                |
| `og:type`            | `website`                                                               |
| `og:url`             | `https://jncrd.dev`                                                     |
| `twitter:card`       | `summary_large_image`                                                   |
| `twitter:title`      | Same as `<title>`                                                       |
| `twitter:description`| Same as meta description                                                |
| `lang`               | `en` (on `<html>`)                                                      |

### Favicon

- **Format:** SVG (`/favicon.svg`)
- **Design:** Lightning bolt with layered gaussian blur effects
- **Color space:** display-p3 (wide gamut)

### Icons Sprite

`/icons.svg` contains 6 SVG symbols:
`#bluesky-icon`, `#discord-icon`, `#documentation-icon`, `#github-icon`, `#social-icon`, `#x-icon`

### Missing SEO Elements

- `og:image` — no social sharing preview image
- `twitter:image` — no Twitter card image
- `<link rel="canonical">` — no canonical URL
- `robots` meta tag — not set
- JSON-LD structured data — not present
- PNG favicon fallback — not provided

---

## 9. Build & Tooling

### Vite Configuration

Minimal — single plugin, no aliases, no proxy, no custom build options:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ plugins: [react()] })
```

### TypeScript Configuration

| Setting                        | Value      |
|--------------------------------|------------|
| `target`                       | `ES2020`   |
| `module`                       | `ESNext`   |
| `moduleResolution`             | `bundler`  |
| `jsx`                          | `react-jsx`|
| `strict`                       | `true`     |
| `noUnusedLocals`               | `true`     |
| `noUnusedParameters`           | `true`     |
| `noFallthroughCasesInSwitch`   | `true`     |
| `verbatimModuleSyntax`         | `true`     |
| `noEmit`                       | `true`     |
| `erasableSyntaxOnly`           | `true`     |
| `noUncheckedSideEffectImports` | `true`     |

### ESLint Configuration

- Flat config format
- **Extends:** `@eslint/js` recommended + React hooks flat recommended + React Refresh vite config
- **Scope:** `*.js/*.jsx` files only — TypeScript linting relies on `tsc`
- **Ignores:** `dist/`

### Scripts

| Script      | Command           | Purpose           |
|-------------|-------------------|--------------------|
| `dev`       | `vite`            | Dev server (5173) |
| `build`     | `vite build`      | Production build  |
| `lint`      | `eslint .`        | Run ESLint        |
| `preview`   | `vite preview`    | Preview prod build|
| `test:e2e`  | `playwright test` | Run E2E tests     |

---

## 10. Deployment

### Docker Multi-Stage Build

```
Stage 1: node:18-alpine
  → npm ci
  → npm run build (vite build → /app/dist)

Stage 2: nginx:alpine
  → Copy /app/dist → /usr/share/nginx/html
  → Copy nginx.conf → /etc/nginx/conf.d/default.conf
  → Expose port 80
```

### Nginx Configuration

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html index.htm;
    location / {
        try_files $uri $uri/ /index.html;  # SPA fallback
    }
}
```

> [!WARNING]
> No caching headers, gzip compression, or security headers are configured. SSL/TLS is assumed to be handled upstream.

### Docker Compose

```yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    env_file: ./backend/.env
    restart: unless-stopped
  frontend:
    build: ./frontend
    ports: ["80:80"]
    restart: unless-stopped
    depends_on: [backend]
```

---

## 11. Testing

### E2E Test Coverage

| Test File               | Scenarios                                           |
|-------------------------|-----------------------------------------------------|
| `chat.spec.js`          | Hero header renders with correct text; chat input accepts text |
| `webhook-data.spec.js`  | Full pipeline: webhook sync → OTP request → DB OTP fetch → OTP verify → authenticated chat → AI response contains webhook data |

### Playwright Configuration

| Setting          | Value                          |
|------------------|--------------------------------|
| Test dir         | `./tests/e2e`                  |
| Parallel         | `true`                         |
| Browser          | Chromium only (`Desktop Chrome`)|
| Base URL         | `http://localhost:5173`        |
| Timeout          | `60s`                          |
| Retries          | `0` local, `2` CI              |
| Workers          | Default local, `1` CI          |
| Screenshots      | On failure only                |
| Tracing          | On first retry                 |
| Reporter         | HTML                           |
| Web server       | `npm run dev` (auto-started)   |

### Testing Patterns

- `page` fixture for UI rendering tests
- `request` fixture for API-level integration tests
- Direct PostgreSQL access (`pg` library) to fetch OTP codes for verification
- HMAC-SHA256 signature generation for webhook auth testing

---

## 12. Known Gaps & Recommendations

### Critical

| Gap | Impact | Recommendation |
|-----|--------|----------------|
| API base URL hardcoded as `http://localhost:8000/api` | Broken in production | Use `import.meta.env.VITE_API_URL` environment variable |
| Auth state not persisted | Token lost on page refresh; user must re-authenticate every time | Store JWT in `sessionStorage` or a persisted React context |
| No `og:image` / `twitter:image` | Social sharing shows no preview image | Add a branded OG image (1200×630px) |

### Moderate

| Gap | Impact | Recommendation |
|-----|--------|----------------|
| ESLint only covers `.js/.jsx` | TypeScript files not linted by ESLint | Add `**/*.{ts,tsx}` to ESLint file patterns |
| No canonical URL | Potential duplicate content issues | Add `<link rel="canonical" href="https://jncrd.dev" />` |
| No Nginx caching/gzip/security headers | Suboptimal performance, missing security hardening | Add `Cache-Control`, `gzip`, `X-Content-Type-Options`, `X-Frame-Options`, CSP headers |
| Playwright tests Chromium only | No cross-browser coverage | Add Firefox and WebKit projects |
| No Vite API proxy in dev | Must hardcode backend URL | Add `server.proxy` in `vite.config.ts` |

### Minor

| Gap | Impact | Recommendation |
|-----|--------|----------------|
| Unused imports in 4 components | Dead code, larger bundle | Remove: `Image` (About), `useDisclosure` (Experience), `LinkBox`/`LinkOverlay`/`FiExternalLink`/`FiGithub` (Projects), `Divider`/`SimpleGrid` (Contact) |
| No PNG favicon fallback | Older browsers show no favicon | Generate PNG fallback from SVG |
| No JSON-LD structured data | Missing rich search results | Add `Person` + `WebSite` schema |
| `MotionBox = motion(Box)` repeated in every file | Code duplication | Extract to shared `src/lib/motion.ts` |
| No custom hooks | Repeated scroll-trigger logic | Extract `useScrollReveal()` hook |

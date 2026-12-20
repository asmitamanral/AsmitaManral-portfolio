# Asmita Manral — Interactive Portfolio & Midnight Swan Garden

An interactive personal engineering and design portfolio integrating **Midnight Swan Garden**, a real-time 3D WebGL experience built with Three.js, within a single cohesive web application.

Rather than relying on static project cards, the site pairs software engineering case studies with working client-side prototypes and transitions seamlessly into a playable five-realm 3D game.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Interactive Controls & Easter Eggs](#interactive-controls--easter-eggs)
- [Accessibility & Performance](#accessibility--performance)
- [Persistence](#persistence)
- [Credits](#credits)
- [Author & Contact](#author--contact)

---

## Overview

This repository houses two seamlessly connected experiences managed by a lightweight React shell:

1. **Portfolio (`public/portfolio.html`)** — A chapter-based editorial portfolio featuring case studies, live client-side demos, an interactive star-chart view of disciplines beyond engineering, an ambient Canvas 2D night-garden background, and a wish-lantern composer.
2. **Midnight Swan Garden (`public/garden-enhanced.html` & `src/garden/`)** — A real-time 3D WebGL trail game with five themed realms, keyboard and touch steering, a dash mechanic, customizable spirit avatars, and unlockable keepsakes.

A portal section placed directly before the contact section lets visitors preview each realm in an animated arched diorama and launch into the 3D scene with one click.

---

## Features

### Portfolio & Interactive Case Studies
- **Project Showcase & Filterable Work Grid** — Filter across *Software*, *AI & Hardware*, and *Design*, with dedicated project pages and lightbox image viewing.
- **Working Client-Side Demos**
  - **GT-02 Scam Detector** — Rule-based message analyzer that flags scam indicators (urgent language, OTP/PIN requests, account threats) offline with highlighted matches.
  - **CardioSense** — Interactive alert-triage simulator demonstrating multi-sensor escalation logic for a 1.9 KB on-device cardiac-arrest concept.
  - **Interview OS** — Stage-by-stage walkthrough of the full-stack application and interview preparation workflow.
  - **Arduino Blink Lab** — Adjustable LED delay simulator (`300 ms` – `2000 ms`) with synchronized code highlighting.
- **Constellation of Curiosities** — Interactive SVG star chart highlighting rhythmic gymnastics, professional classical dancing, painting & visual design, German language study, and Edge AI, paired with optional Web Audio celesta chimes and a sequential *Trace all stars* animation.
- **Midnight Swan Garden Portal** — Two-column editorial gateway featuring a five-realm live SVG preview (*Lily Trail*, *Swan Lake*, *Wisteria*, *Koi Bridge*, *Sanctum*) and direct launch into the 3D game.
- **Wish Lantern Composer** — Visitors can write a short note (up to 42 characters) or pick a preset to launch a labeled floating lantern across the live night-sky canvas.
- **Theme System** — Three coordinated color themes (*Moon*, *Cotton*, and *Night*) driven by CSS custom properties.
- **Ambient Canvas 2D Scene** — Procedural moon (with four switchable moods: *Full Swan*, *Rose Crescent*, *Silver Mist*, *Lotus Gold*), stars, drifting blossom petals, lanterns, and koi fish that respond to pond clicks.
- **Optional Audio** — Background *Swan Lake* audio with play/pause control, fade-in, tab-visibility pause, and an inline credits popover.

### Midnight Swan Garden (3D WebGL Game)
- **Five Distinct Realms**
  1. *Starlight Lily Trail* — Winding stone slabs, glowing lilies, and warm stone lanterns.
  2. *Swan Lake & Moon Pavilion* — Gliding white swans, moon gates, and mirrored water.
  3. *Bioluminescent Wisteria Lagoon* — Cascading lilac curtains, luminous waterfall, and crystals.
  4. *Arched Bridge & Koi Sanctuary* — Vermilion torii, arched bridge, sakura boughs, and koi pond.
  5. *Celestial Lotus Sanctum* — Mirror pool, crystal obelisks, and blooming centerpiece lotus.
- **Gameplay** — Steer smoothly across the lantern-lit trail, dash through obstacles, collect starlight crystals, build combos, and reach the sanctum.
- **Avatar Studio** — Customize your spirit avatar using unlocked keepsake options.
- **Rewards & Progress** — Track best runs, scores, and unlocked keepsakes across sessions.

---

## Architecture

- **`src/App.tsx`** acts as a minimal full-viewport host shell:
  - Keeps the portfolio mounted so scroll position, active theme, and wish history stay intact when returning from the game.
  - Mounts the 3D WebGL game only while active, eliminating idle GPU usage while browsing the portfolio.
  - Coordinates transitions and background audio via origin-checked `window.postMessage` events (`OPEN_GARDEN`, `OPEN_PORTFOLIO`, `PORTFOLIO_PAUSE_AUDIO`, `PORTFOLIO_RESUME_AUDIO`).
- **Audio Coordination** — Launching the game gracefully pauses portfolio music; returning via **Back to portfolio** resumes playback only if the visitor had not manually paused it.
- **Modular 3D Source** — The Three.js game architecture is organized inside `src/garden/` (`engine.ts`, `builders.ts`, `shaders.ts`, `textures.ts`, `data.ts`, `audio.ts`, `rewards.ts`) with UI overlays in `src/components/`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Application Shell** | React 19, TypeScript, Vite |
| **Styling** | Tailwind CSS v4, CSS Custom Properties |
| **3D Graphics** | Three.js (WebGL) |
| **2D Graphics & Motion** | HTML5 Canvas 2D, Inline SVG, CSS Transforms & Keyframes |
| **Audio** | HTML5 Audio, Web Audio API |
| **Icons** | Lucide React |
| **State Persistence** | `localStorage`, `sessionStorage` |

---

## Getting Started

### Prerequisites
- Node.js 18+ (recommended)
- npm

### Installation & Commands

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev

# Run TypeScript type checking
npm run lint

# Build for production
npm run build

# Preview the production build locally
npm run preview

# Clean build artifacts
npm run clean
```

---

## Project Structure

```text
.
├── index.html                  # Root HTML entry point & OpenGraph metadata
├── metadata.json               # Application metadata
├── package.json                # Dependencies and npm scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite build & alias configuration
├── public/
│   ├── portfolio.html          # Enhanced night-garden portfolio & interactive demos
│   └── garden-enhanced.html    # Standalone production build of the 3D game
└── src/
    ├── main.tsx                # React application bootstrap
    ├── App.tsx                 # Portfolio <-> 3D Game shell & message bridge
    ├── index.css               # Shared styles, design tokens & Tailwind CSS v4
    ├── components/
    │   ├── AvatarStudioModal.tsx
    │   ├── GardenHud.tsx
    │   ├── Illustrations.tsx
    │   └── RewardsModal.tsx
    └── garden/
        ├── audio.ts            # Procedural game audio & chimes
        ├── builders.ts         # Three.js geometry & realm scene builders
        ├── data.ts             # Realm definitions, palettes & chapter copy
        ├── engine.ts           # Main WebGL render loop, physics & game state
        ├── rewards.ts          # Scoring ranks & unlockable keepsakes
        ├── shaders.ts          # Custom GLSL shaders
        └── textures.ts         # Procedural canvas textures
```

---

## Interactive Controls & Easter Eggs

| Area | Control | Result |
| :--- | :--- | :--- |
| **Portfolio Sky** | Tap the moon | Triggers a lantern wish burst |
| **Portfolio Sky** | **Moon** button (bottom of page) | Cycles moon mood (*Full Swan*, *Rose Crescent*, *Silver Mist*, *Lotus Gold*) |
| **Portfolio Pond** | Click near bottom water | Drops sakura petals and draws nearby koi toward the ripple |
| **Portfolio Keyboard** | Type `koi` | Spawns additional koi fish |
| **Portfolio Keyboard** | Type `wish` | Launches a shower of glowing lanterns |
| **Constellation** | Click star nodes or **Trace all stars** | Highlights constellation edges, plays a soft chime, and updates the note |
| **Game Steering** | `A` / `D`, Left / Right arrows, or drag | Steers along the garden trail |
| **Game Dash** | `Space` or **Dash** button | Triggers a speed dash when charged |
| **Navigation** | **Back to portfolio** button | Exits the 3D game and returns to the portfolio |

---

## Accessibility & Performance

- **Reduced Motion** — Honors `prefers-reduced-motion: reduce` across CSS transitions, intros, scroll reveals, and canvas loops.
- **Keyboard & Focus** — Visible `:focus-visible` outlines, keyboard-activatable constellation star nodes (`Enter` / `Space`), and ARIA labels/live regions on dynamic controls.
- **Compositor-First Motion** — Animates `transform` and `opacity` rather than layout geometry.
- **On-Demand WebGL** — The 3D game iframe mounts only when opened, keeping idle GPU and memory usage minimal on the portfolio view.
- **Responsive Layout** — Adapts from wide desktop monitors down to mobile touch viewports.

---

## Persistence

All state is stored client-side with zero backend or account requirements:
- **`localStorage`**: Saved sky wish lanterns (`asmita_sky_wishes_v1`), game progress, avatar customization, and unlocked keepsakes.
- **`sessionStorage`**: Portfolio music mute preference (`swanMusicOff`).

---

## Credits

- **Background Music**: *"Swan Lake, Op. 20 – Act 2, Part 1"* by P. I. Tchaikovsky. Recording via [Classicals.de](https://www.classicals.de), published by The European Archive.
- **Typography**: Cormorant Garamond, Quicksand, Fraunces, and Plus Jakarta Sans via Google Fonts.

---

## Author & Contact

**Asmita Manral**  
B.Tech Computer Science & Engineering, IIIT Naya Raipur (Expected 2030)

- **Email**: [asmita26100@iiitnr.edu.in](mailto:asmita26100@iiitnr.edu.in)
- **LinkedIn**: [linkedin.com/in/asmita-manral-9086843b7](https://www.linkedin.com/in/asmita-manral-9086843b7)
- **GitHub**: [github.com/asmitamanral](https://github.com/asmitamanral)

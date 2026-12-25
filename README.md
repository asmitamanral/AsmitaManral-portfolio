# Asmita Manral — Interactive Portfolio & Midnight Swan Garden

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2B-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

An interactive personal engineering and design portfolio integrating **Midnight Swan Garden**, a real-time 3D WebGL experience built with Three.js, within a single cohesive web application.

Rather than relying on static project cards, the site pairs software engineering case studies with working client-side prototypes and transitions seamlessly into a playable five-realm 3D trail game.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
  - [Portfolio & Interactive Case Studies](#portfolio--interactive-case-studies)
  - [Midnight Swan Garden (3D WebGL Game)](#midnight-swan-garden-3d-webgl-game)
- [The Five Realms](#the-five-realms)
- [Architecture & Cross-Frame Bridge](#architecture--cross-frame-bridge)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Interactive Controls & Easter Eggs](#interactive-controls--easter-eggs)
- [Accessibility & Performance](#accessibility--performance)
- [Client-Side Persistence](#client-side-persistence)
- [Credits](#credits)
- [Author & Contact](#author--contact)

---

## Overview

This repository houses two seamlessly connected experiences managed by a lightweight React host shell:

1. **Editorial Portfolio (`public/portfolio.html`)** — A chapter-based personal portfolio featuring engineering case studies, live client-side demos, an interactive star-chart view of disciplines beyond engineering, a procedural Canvas 2D night-garden background, and a wish-lantern composer.
2. **Midnight Swan Garden (`public/garden-enhanced.html` & `src/garden/`)** — A real-time 3D WebGL storybook trail game with five themed realms, keyboard and touch steering, a dash mechanic, customizable spirit avatars, unlockable keepsakes, and enhanced procedural rendering.

A dedicated portal section placed directly before the contact section lets visitors preview each realm in an animated arched SVG diorama and launch into the 3D scene with a single click—preserving scroll position, theme state, and wish history on return.

---

## Features

### Portfolio & Interactive Case Studies

- **Filterable Work Grid & Lightbox** — Browse and filter projects across *Software*, *AI & Hardware*, and *Design*, with dedicated case-study views and full-screen lightbox image inspection.
- **Working Client-Side Prototypes**
  - **GT-02 Scam Detector** — Offline, rule-based message analyzer that flags phishing and scam indicators (urgent language, OTP/PIN requests, account threats) with highlighted inline matches.
  - **CardioSense** — Interactive alert-triage simulator demonstrating multi-sensor escalation logic for a 1.9 KB on-device cardiac-arrest concept.
  - **Interview OS** — Stage-by-stage interactive walkthrough of the full-stack application and interview preparation workflow.
  - **Arduino Blink Lab** — Adjustable LED delay simulator (`300 ms` – `2000 ms`) with synchronized code highlighting.
- **Constellation of Curiosities** — Interactive SVG star chart highlighting rhythmic gymnastics, professional classical dancing, painting & visual design, German language study, and Edge AI, paired with optional Web Audio celesta chimes and a sequential *Trace all stars* animation.
- **Midnight Swan Garden Portal** — Two-column editorial gateway featuring a five-realm live SVG preview (*Lily Trail*, *Swan Lake*, *Wisteria*, *Koi Bridge*, *Sanctum*) and direct launch into the 3D experience.
- **Wish Lantern Composer** — Visitors can compose a short note (up to 42 characters) or select a preset to release a labeled floating lantern across the live night-sky canvas.
- **Coordinated Theme System** — Three color themes (*Moon*, *Cotton*, and *Night*) driven by CSS custom properties.
- **Procedural Canvas 2D Night Garden** — Animated moon (with four switchable moods: *Full Swan*, *Rose Crescent*, *Silver Mist*, *Lotus Gold*), twinkling stars, drifting blossom petals, floating lanterns, and koi fish that swim toward pond ripples on click.
- **Optional Background Audio** — *Swan Lake* audio with play/pause control, smooth fade-in, automatic pause on tab-visibility loss, and an inline credits popover.

### Midnight Swan Garden (3D WebGL Game)

- **Explore & Trail Modes** — Walk freely along the lantern-lit stone path or take on a timed crystal-collection run with combo multipliers, lives, and dash charges.
- **Enhanced 3D Rendering Pipeline (`public/garden-enhanced.html`)**
  - **Procedural Instanced Foliage & Props** — Instanced shoreline rocks, glowing bioluminescent mushroom caps, floating lilypads, wind-animated grass blades, and distant layered mountain ridges.
  - **Dynamic Camera-Following Shadows** — Directional key-light shadow frustum that tracks the player's position along the trail for crisp local shadows across the entire world.
  - **Planar Water Reflections & Ripples** — Custom shader uniforms (`uRefl`, `uReflM`, `uReflOn`, `uWake`) for real-time water surface reflections and wake ripples.
- **Avatar Studio** — Customize your spirit avatar's appearance using unlocked keepsake options.
- **Rewards & Stamp Book** — Track best runs, scores, and unlocked keepsakes across sessions with toast notifications and an interactive rewards modal.

---

## The Five Realms

| Chapter | Realm | Visual & Atmospheric Highlights |
| :--- | :--- | :--- |
| **Chapter I** | **Starlight Lily Trail** | Winding stone slabs, glowing lilies, and warm stone lanterns |
| **Chapter II** | **Swan Lake & Moon Pavilion** | Gliding white swans, moon gates, and mirrored water |
| **Chapter III** | **Bioluminescent Wisteria Lagoon** | Cascading lilac curtains, luminous waterfall, and crystals |
| **Chapter IV** | **Arched Bridge & Koi Sanctuary** | Vermilion torii, arched bridge, sakura boughs, and koi pond |
| **Chapter V** | **Celestial Lotus Sanctum** | Mirror pool, crystal obelisks, and blooming centerpiece lotus |

---

## Architecture & Cross-Frame Bridge

`src/App.tsx` acts as a minimal, full-viewport host shell that coordinates the portfolio and the 3D game without duplicating state or wasting GPU resources:

```text
┌────────────────────────────────────────────────────────────────────┐
│                        src/App.tsx (Host Shell)                    │
│                                                                    │
│  ┌──────────────────────────────┐  ┌────────────────────────────┐  │
│  │  iframe: /portfolio.html     │  │  iframe: /garden-enhanced  │  │
│  │  (Always mounted; hidden     │  │  (Mounted on demand when   │  │
│  │   when game is active)       │  │   view === 'game')         │  │
│  └──────────────┬───────────────┘  └──────────────┬─────────────┘  │
│                 │     origin-checked postMessage   │                │
│                 └───────────────┬──────────────────┘                │
│                                 ▼                                  │
│   OPEN_GARDEN · OPEN_PORTFOLIO · PORTFOLIO_PAUSE_AUDIO · RESUME    │
└────────────────────────────────────────────────────────────────────┘
```

- **State Preservation** — Keeping `/portfolio.html` mounted ensures scroll position, active theme, and wish history remain intact when returning from the game.
- **Zero Idle GPU Usage** — Mounting `/garden-enhanced.html` conditionally ensures the WebGL context is created only while actively playing.
- **Audio Handoff** — Launching the game dispatches `PORTFOLIO_PAUSE_AUDIO` to the portfolio iframe; returning via **Back to portfolio** dispatches `PORTFOLIO_RESUME_AUDIO` after a short transition delay, respecting the visitor's manual mute state.
- **Modular 3D Source** — The underlying Three.js architecture lives in `src/garden/` (`engine.ts`, `builders.ts`, `shaders.ts`, `textures.ts`, `data.ts`, `audio.ts`, `rewards.ts`) alongside React HUD/modal components in `src/components/`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Application Shell** | React 19, TypeScript, Vite 8 |
| **Styling** | Tailwind CSS v4, CSS Custom Properties |
| **3D Graphics** | Three.js (WebGL), Custom GLSL Shaders, Instanced Rendering |
| **2D Graphics & Motion** | HTML5 Canvas 2D, Inline SVG, CSS Transforms & Keyframes |
| **Audio** | HTML5 Audio, Web Audio API |
| **Icons** | Lucide React |
| **State Persistence** | `localStorage`, `sessionStorage` |

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (recommended)
- **npm** (or **bun**)

### Installation & Commands

```bash
# Clone the repository
git clone https://github.com/asmitamanral/AsmitaManral-portfolio.git
cd AsmitaManral-portfolio

# Install dependencies
npm install

# Start the development server at http://localhost:3000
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

> **Note:** `vite.config.ts` supports `DISABLE_HMR=true` for environments where file watching should be disabled.

---

## Project Structure

```text
.
├── index.html                      # Root HTML entry point & OpenGraph metadata
├── metadata.json                   # Application metadata
├── package.json                    # Dependencies and npm scripts
├── tsconfig.json                   # TypeScript configuration
├── vite.config.ts                  # Vite build, asset copy & alias configuration
├── public/
│   ├── portfolio.html              # Editorial night-garden portfolio & interactive demos
│   ├── garden-enhanced.html        # Standalone production build of the 3D game
│   └── assets/aistudio/            # Static showcase imagery and media assets
└── src/
    ├── main.tsx                    # React application bootstrap
    ├── App.tsx                     # Portfolio <-> 3D Game shell & postMessage bridge
    ├── index.css                   # Shared styles, design tokens & Tailwind CSS v4
    ├── components/
    │   ├── AvatarStudioModal.tsx   # Spirit avatar customization modal
    │   ├── GardenHud.tsx           # In-game HUD, realm navigation & controls
    │   ├── GardenView.tsx          # React wrapper mounting GardenEngine & GardenAudio
    │   ├── Illustrations.tsx       # Hand-crafted SVG illustrations
    │   └── RewardsModal.tsx        # Stamp book & unlocked keepsakes modal
    └── garden/
        ├── audio.ts                # Procedural Web Audio sound effects & chimes
        ├── builders.ts             # Three.js geometry & realm scene builders
        ├── data.ts                 # Realm definitions, palettes & chapter copy
        ├── engine.ts               # Main WebGL render loop, physics & game state
        ├── rewards.ts              # Scoring ranks, progress & unlockable keepsakes
        ├── shaders.ts              # Custom GLSL shaders (sky, water, aurora, particles)
        └── textures.ts             # Procedural canvas textures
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
| **Game Steering** | `A` / `D`, `Left` / `Right` arrows, or drag | Steers along the garden trail |
| **Game Dash** | `Space` or **Dash** button | Triggers a speed dash when charged |
| **Navigation** | **Back to portfolio** button | Exits the 3D game and returns to the portfolio |

---

## Accessibility & Performance

- **Reduced Motion** — Honors `prefers-reduced-motion: reduce` across CSS transitions, intros, scroll reveals, and canvas loops.
- **Keyboard & Focus Navigation** — Visible `:focus-visible` outlines, keyboard-activatable constellation star nodes (`Enter` / `Space`), and ARIA labels/live regions on dynamic controls.
- **Compositor-First Motion** — Animates `transform` and `opacity` rather than layout-triggering properties.
- **On-Demand WebGL** — The 3D game iframe mounts only when opened, keeping idle GPU and memory usage minimal on the portfolio view.
- **Responsive Design** — Adapts from wide desktop monitors down to mobile touch viewports.

---

## Client-Side Persistence

All state is stored locally in the browser with zero backend or account requirements:

- **`localStorage`**: Saved sky wish lanterns (`asmita_sky_wishes_v1`), game progress, best scores, avatar customization, and unlocked keepsakes.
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

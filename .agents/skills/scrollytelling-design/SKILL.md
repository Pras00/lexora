---
name: scrollytelling-design
description: >-
  Use this skill whenever designing, architecting, or implementing scrollytelling,
  scroll-hijacking, scroll-driven animations, spatial landing pages, interactive
  portfolios, or multi-act narrative websites. Defines core engineering and
  editorial laws, a zero-re-render CSS custom property scroll engine, custom FLIP
  and pointer drag patterns, choreography archetypes, and strict anti-AI-slop
  guardrails so every website is bespoke, human, responsive, and 60fps.
metadata:
  tags: "scrollytelling, scroll-hijacking, spatial-web, editorial-typography, animation, landing-page, portfolio, anti-ai-slop, css-custom-properties, responsive-scrollytelling"
---

# Scrollytelling & Spatial Scroll-Hijacking Design System

Use this skill to design and build **scrollytelling and scroll-hijacking web experiences** that feel intentional, human, expressive, and cinematically choreographed—never like a fade-up slide deck, a generic SaaS template, or a clone of another site.

Match the visual world to the brand's emotional register—whether **crisp, vibrant & joyful** (for everyday productivity/consumer apps) or **quiet, architectural & austere** (for luxury, studio, or hardware brands). References are sparks of craft, never rigid molds.

---

## Reference Library

Load only the manual you need for the current step:

1. **[Anti-Slop Guardrails, Typography & Copy](./references/anti-slop-guardrails.md)** — Strict AI-slop bans, brand/logo & icon craft, typography scales, humanized copywriting, and 3-viewport layout rules.
2. **[Choreography Catalog](./references/choreography-catalog.md)** — Proven scrollytelling mechanics (3D card fans, 3D unfold + FLIP beats, single next-card stack peels, iris portals, hairlines, and scrubbers).
3. **[Scroll Math, FLIP & Pointer Engine](./references/scroll-math-engine.md)** — Single-loop CSS custom property `engine.ts`, SSR fallback discipline, scroll-driven discrete beats with rollback, FLIP parabolic arcs, and 60fps pointer drag overlays.
4. **[5-Axis Improvisation Matrix](./references/improvisation-matrix.md)** — How to invent original domain-native scroll mechanics and apply the **Transmute, Never Clone** protocol.

---

## The 7 Core Laws

### 1. Sticky Stage + Scroll Runway (Zero-Library Native Scroll)
- Outer `<section>` sets the scroll runway via `min-height` (`260svh`–`480svh`) and holds `ref={sectionRef}`.
- Inner stage uses `sticky top-0 h-svh w-full overflow-hidden`. Always use `svh` so mobile address-bar resizing never causes jumps.
- Never wrap landing pages in heavy scroll-jacking libraries, `framer-motion`, or template `shadcn-ui` card shells. Build bespoke choreography with CSS custom properties, Web Animations API (FLIP), and Pointer Events—and use **zero arbitrary Tailwind `[]` brackets** (define semantic tokens and utilities in `globals.css`).

### 2. Dwell vs. Transition (User-Controlled Pacing)
- Separate **Dwell Zones** (text and interactive demos lock stationary for `>= 20%–35%` of the runway so users can read and click comfortably) from **Transition Zones**.
- **Scroll-Driven Beats Over Auto-Timers:** Never animate or shuffle UI elements on an unprompted `setInterval` timer (users feel out of control). Drive multi-step state changes via discrete **scroll beats** so scrolling down advances the story, scrolling up **rolls back** cleanly, and manual clicks/drags override gracefully (with a `Reset` button).

### 3. Spatial Depth, Z-Index Hygiene & Navbar Clearance
- Compose sticky stages in clear depth layers (Canvas `z-0` → Display Type / Context `z-10` → Focal Subject / Interactive Demo `z-20` → Asymmetric HUD `z-30`).
- **Fixed Navbar Always Wins (`z-50`):** Keep all sections at `z-10`–`z-40` so no later section or footer ever slices or hides the navbar. Flip navbar dark/light polarity automatically per active act.
- **Generous Top Clearance:** Every sticky stage below a fixed `64px` navbar must reserve `pt-20 sm:pt-24` so headings never feel cramped against the top bar.

### 4. Act-to-Act Vector & Tonal Contrast
- Never repeat the same spatial mechanic or surface tone on two consecutive acts.
- Alternate both **motion vector** (e.g., 3D Card Fan Split → 3D Perspective Unfold + FLIP Board → Physical Card Stack Peel → Expanding Circle Portal → Editorial Close) and **room temperature** (e.g., Crisp White → Clean Cloud → Crisp White → Deep Ink → White + Dark Footer).

### 5. Clear Narrative, Human Voice & Anti-Slop Discipline
- Every act answers **one clear user question** in plain, everyday language—zero robotic buzzwords, zero self-bragging telemetry badges, and zero `Sparkles` / eyebrow pills above headings.
- Let every visual element earn its place: either open hairline typography OR intentional, vibrant, tactile full-color artifacts—never repetitive gray-bordered 3-column feature cards.

### 6. Transmute, Never Clone
- Study great websites for **pacing, contrast, and craft**, never to copy their trademark gimmick or layout 1:1.
- Derive geometry, color temperature, interactive demos, and copy directly from the product's own core workflow and brand mark.

### 7. Zero-Re-Render 60fps Engine, SSR Safety & 3-Viewport Budget
- Use **one** passive scroll listener and **one** batched Read-then-Write `requestAnimationFrame` loop writing CSS custom properties directly to DOM nodes—**zero React `setState` per scroll frame**, `0%` idle CPU.
- **SSR Anti-Flash:** Every scroll-hidden element must have both an inline fallback (`opacity: var(--x, 0)`) and a typed `@property` `initial-value` in `globals.css`.
- **3-Viewport Budget:** Every sticky `h-svh` stage must fit with zero clipping, overlap, or horizontal overflow across **Desktop (`1366×650`)**, **Tablet (`768×1024`)**, and **Mobile (`375×667`)**—plus full `prefers-reduced-motion` equivalence.

---

## Execution Workflow

1. **Define Brand World & Narrative Spine:** Lock the emotional register, typography pairing, 3-layer CSS token palette, and a concise Act-by-Act Storyboard (Act, Question Answered, Runway `svh`, Tone, Mechanic, Interaction).
2. **Architect Feature-Sliced Code:**
   - `src/lib/scroll/` — `math.ts` (pure easing), `engine.ts` (single rAF scheduler + active act polarity)
   - `src/hooks/` — `use-stage.ts`, `use-reduced-motion.ts`
   - `src/components/landing/act-<name>/` — paired `<name>-section.tsx` + pure `choreography.ts`, plus `reduced-motion-story.tsx`
3. **Verify Before Finishing:**
   - Visually test in browser at `1366×650`, `768×1024`, and `375×667` (checking navbar clearance, z-index, scroll forward + rollback, touch/pointer interactions, and zero console errors).
   - Confirm zero arbitrary Tailwind `[]` brackets, clean `npx tsc --noEmit`, `npx eslint`, and `npx next build`.

# Anti-Slop Guardrails, Typography, Copy & Responsive Rules

Non-negotiable visual, editorial, and responsive standards for scrollytelling sites.

---

## 1. Strict AI-Slop Bans

Never ship these patterns:

1. **Timid Fade-Up Repetition:** Five sections in a row doing `translateY(20px -> 0)` on the same background. Alternate both spatial vector and surface tone every act.
2. **AI-Slop Chrome & Micro-Badges:**
   - Eyebrow pill badges above headings (`✨ A calmer way...`, `🚀 Powered by...`).
   - Single-word italic highlight boxes inside headlines (`one [friendly] board`).
   - Template boxed/capsule navbars (`rounded-full border shadow` floating bar) instead of a clean unboxed editorial top bar.
   - Generic `Sparkles` icons, purple/indigo glow gradients, or mechanical 3-bar rectangle logos.
3. **Card Soup:** Repetitive identical gray-bordered 3-column feature grids with icon-top + title + 2-line blurb.
   - *Distinction:* Bold, full-color tactile cards that fan, peel, stack, or drag as a choreographed focal artifact are **great**; lifeless identical SaaS grid boxes are **banned**.
4. **Unprompted Auto-Timers:** Never shuffle or move UI cards on a `setInterval` timer without user input—it makes visitors feel like the page is haunted or hacked. Tie movement to scroll progress (with rollback) or direct user interaction.
5. **Corporate Jargon & Number Soup:** Ban robotic filler (*"next-gen"*, *"seamless"*, *"effortless"*, *"elevate"*, *"unified hub"*, *"high-velocity"*, *"frictionless"*, *"zero-latency"*) and decorative telemetry (`"001 / 005 — PORTAL"`). Write short, plain human sentences—**one clear fact per beat**.
6. **Wrapped Figures & Ghost Overlays:** Always add `tabular` (`font-variant-numeric: tabular-nums`) and `whitespace-nowrap` to numbers/currency. Put `pointer-events-none` on decorative or faded-out layers so they never block clicks.
7. **Arbitrary Tailwind Brackets (`[]`) & Per-Frame `setState`:** Define reusable tokens/utilities in `globals.css` instead of `text-[#...]`, `min-h-[...]`, or `px-[...]`. Never call React `setState(progress)` on every scroll frame.

---

## 2. Typography & Scale Contrast

Eliminate the "muddy middle" (4–5 timid medium font sizes). Use **2–3 clear typographic tiers** with confident scale contrast:

- **Match Weight to Brand Personality:**
  - *Joyful / Modern Product:* Expressive display sans (`Bricolage Grotesque`, `Plus Jakarta Sans`, `Satoshi`, `DM Sans`) at bold `700–800`, tight tracking (`-0.035em` to `-0.045em`), tight leading (`0.88–0.94`), and monumental hero sizing (`clamp(2.85rem, min(8.6vw, 11.2svh), 8.25rem)`).
  - *Austere / Editorial / Studio:* Sculptural light `300` display sans or high-contrast editorial serif + grotesk pairing.
- **Keep Copy Scannable:** One monumental headline + one calm plain-language subcopy (`max-w-sm` to `max-w-md`, `0.875rem–1rem`) + crisp micro labels (`0.75rem`).

---

## 3. Brand Mark, Icons & Color Discipline

- **Logo & Favicon:** Use a confident typographic wordmark (e.g., `tasko.` with an accent period) paired with a clean, single-silhouette geometric SVG mark (zero gradients, zero thin lines) that stays unmistakable at `16×16px` favicon scale and flips polarity cleanly on dark surfaces.
- **Crisp, Intentional Color:** Avoid muddy/washed-out beige backgrounds unless explicitly requested. Commit to crisp contrast—e.g., Pure White (`#FFFFFF`) + Clean Cloud (`#F5F5F2`) + Deep Ink (`#111114` / `#0F0F16`) + one primary signal accent + deliberate full-color artifact surfaces when the brand is playful.
- **Consistent Polarity:** Keep Login/Register pages visually unified with the landing page (e.g., full-bleed split-screen matching the landing palette) rather than clashing legacy themes.

---

## 4. 3-Viewport Responsive Budget

Sticky `h-svh overflow-hidden` stages clip easily on real devices. Always design and verify all three:

1. **Desktop (`1366×650` usable laptop height):**
   - Reserve `pt-20 sm:pt-24` below the fixed `64px` navbar so headings have clean breathing room.
   - Budget card heights, row counts, and bottom bars so everything fits inside `650px` height with zero vertical clipping.
2. **Tablet (`768×1024`):**
   - Adapt multi-column interactive boards gracefully (e.g., `md:grid-cols-2` 2×2 grid instead of hiding 3 columns or squeezing 4 narrow columns).
3. **Mobile (`375×667`):**
   - Keep `overflow-x: clip` on `html`.
   - Center reduced card fans symmetrically via responsive CSS rules (`@media (min-width: 640px)`) so hidden desktop cards never skew mobile offsets off-center.
   - Make touch targets `>= 44px` (`h-11`), put `touch-none` only on explicit drag handles so page scrolling stays natural, and turn mobile stage switcher pills into live drop targets.

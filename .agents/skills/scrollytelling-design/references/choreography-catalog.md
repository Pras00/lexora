# Scrollytelling Choreography Catalog

A concise vocabulary of proven scrollytelling mechanics. Treat these as **structural grammar**—transmute geometry, colors, and copy to fit the brand.

---

## Hero & Opening Mechanics

### 1. Staggered Monumental Type + 3D Card Fan Explosion (`300svh–340svh`)
- **Dwell 1 (`0.00 -> 0.14`):** Staggered multi-line hero headline + tight tilted 3D fan of vibrant product cards + clean bottom CTA strip.
- **Transition (`0.14 -> 0.64`):** Bottom HUD fades early; top and bottom headline lines split outward horizontally (`-18vw` / `+18vw`) while the 3D card fan explodes into a flat, aligned 4-column interactive row.
- **Dwell 2 (`0.64 -> 1.00`):** Cards lock stationary under a calm reveal caption so visitors can interact before Act 2. *(Use symmetric 2-card centering on mobile.)*

### 2. Chiaroscuro Focal Occlusion -> Mosaic Docking (`340svh`)
- Foreground cutout/artifact (`z-20`) occludes monumental split typography (`z-10`), scales down into a 3×3 visual mosaic (`0.16 -> 0.56`), then dives through the center tile into Act 2.

### 3. Diagonal Reality Scrubber + Emblem Split Dive (`460svh–540svh`)
- Interactive `0%–100%` diagonal `clip-path` contrasts two worlds behind a whole focal object, then zooms through the brand's custom geometric emblem as its shards separate toward opposing quadrants.

---

## Interactive Product & Workflow Mechanics

### 4. 3D Perspective Unfold + Scroll-Driven FLIP Beats (`320svh–360svh`)
- **Entrance (`0.00 -> 0.30`):** Headline rises out of an `overflow-hidden` mask while the entire workspace/board unfolds forward from a 3D tilt (`perspective(1400px) rotateX(15deg -> 0deg) scale(0.88 -> 1)`) and columns cascade upward sequentially.
- **Scroll Beats (`0.35 -> 1.00`):** Discrete scroll thresholds (`Beat 0 -> Beat N`) move real items across columns via **custom FLIP parabolic arcs** (lift, tilt, drop highlight, micro-celebration). Scrolling upward rolls every move back cleanly; manual pointer drag-and-drop overrides gracefully with a `Reset` button.

### 5. Physical Card Stack Peel with Single Next-Card Teaser (`380svh–440svh`)
- Split stage: left column holds a clickable scroll-synced index with colored progress bars; right column stacks full-color cards that physically peel up from bottom (`114% -> 0%`) while underlying cards recoil (`scale`, `-y`, subtle tilt).
- **Single Next-Card Teaser Rule:** Keep only the *immediate next* card peeking cleanly at `114%` (`±1.5deg`), while all later cards stay hidden off-screen at `150%` until their turn—preventing tangled multi-card piles at the bottom.

### 6. Hairline Index + Vertically Centered Inspector (`380svh–460svh`)
- Full-width `1px`-divided typography rows reveal sequentially on scroll; hovering/clicking a row updates one vertically centered inspector (`md:inset-y-0 md:flex md:items-center`) so nothing clips at laptop `650px` height.

### 7. Progressive Thread Construction -> X-Ray Scrubber (`320svh–480svh`)
- Scroll-drawn SVG construction paths (`pathLength={1}`, `stroke-dashoffset`) solidify into the finished product, followed by a `0%–100%` draggable schematic-vs-rendered scrubber.

---

## Room Transitions & Atmospheric Mechanics

### 8. Expanding Circle / Iris Portal (`300svh–360svh`)
- A contrasting dark (or bright) room expands radially via `clip-path: circle(14% -> 105% at 50% 50%)` as navbar polarity flips automatically (`activeAtProgress: 0.22`), revealing a kinetic background marquee and one focused interactive deck.

### 9. Reverse-Portal Docking (`260svh`)
- Fullscreen visual scene (`0.00 -> 0.30`) scales and docks into a framed left column (`0.30 -> 0.70`) while editorial proof locks in on the right (`0.58 -> 1.00`).

### 10. Monolith Shrink & Curtain Morph (`240svh`)
- Opening dark canvas shrinks (`100% -> 27%`) into a left monolith, uncovering a bright canvas and headline on the right before gliding off-screen.

### 11. Scattered Fragments to Order (`300svh`)
- Deterministic scattered elements converge smoothly (`scatterAmount = 1 - easedRange(p, 0.10, 0.68)`) into a clean grid.

### 12. Adaptive Stacking Sheets (`sm:sticky`)
- Curatorial intro sticks on the left (`lg:sticky lg:top-28`) while right-side sheets stack with incrementing `sm:sticky` offsets on tablet/desktop and flow normally on mobile.

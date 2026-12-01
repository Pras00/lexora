# Scroll Math, FLIP & Pointer Drag Engine

Zero-dependency, 60fps engineering patterns for scrollytelling stages—**zero React `setState` per scroll frame** and **zero `framer-motion`**.

---

## 1. Pure Scroll Math (`src/lib/scroll/math.ts`)

```ts
export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t
}

export function smoothstep(t: number): number {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

export function rangeProgress(v: number, start: number, end: number): number {
  if (end <= start) return v >= end ? 1 : 0
  return clamp((v - start) / (end - start), 0, 1)
}

export function easedRange(v: number, start: number, end: number): number {
  return smoothstep(rangeProgress(v, start, end))
}

export function css(v: number, decimals = 3): string {
  return v.toFixed(decimals)
}
```

---

## 2. Single-Loop CSS Custom Property Engine (`src/lib/scroll/engine.ts`)

Use **one** passive `scroll` + `resize` listener and **one** batched Read-then-Write `requestAnimationFrame` loop across the entire page:
- **Read phase:** Measure all registered `el.getBoundingClientRect()` together.
- **Damp phase:** Smooth wheel ticks frame-rate independently (`alpha = 1 - Math.exp(-damping * dt)`), terminating the rAF loop once `Math.abs(delta) < 0.0004` (`0%` idle CPU).
- **Write phase:** Call each stage's pure `choreography(value)` and write only changed `--*` custom properties via `el.style.setProperty`.
- **Active Act Polarity:** Emit `{ id, surface: "light" | "dark", scrolled }` only when the active act or surface actually changes (with optional `activeAtProgress` threshold for portal reveals like `0.22`), so the fixed navbar flips polarity cleanly with minimal React renders.

---

## 3. Mandatory SSR Anti-Flash Discipline

Because `useStage` runs in `useEffect` after initial paint, every scroll-driven element needs **both**:
1. Inline fallback defaults: `opacity: "var(--cap-o, 0)"` (hidden at load) or `opacity: "var(--hud-o, 1)"` (visible at load).
2. Typed `@property` declarations in `globals.css` with matching `initial-value`.

---

## 4. Scroll-Driven Discrete Beats + Rollback (Zero Auto-Timers)

When a stage transitions between discrete UI states (e.g., moving Kanban cards across columns during scroll):
- Compute an integer `beat = getBeatForProgress(p)` inside the choreography callback.
- Trigger React state **only when `beat !== lastBeatRef.current`** (e.g., 4 renders across the entire act—zero jank!).
- Store a deterministic snapshot per beat (`BEAT_STATUS_MAPS[beat]`) so scrolling up **rolls back** identically to scrolling down.
- Gate updates behind `!manualModeRef.current` so direct user interactions are never overwritten by scroll, and expose a `Reset` button to re-sync to `lastBeatRef.current`.

---

## 5. Custom FLIP Parabolic Arc Flight (Web Animations API)

To animate elements moving smoothly across grid columns without `framer-motion`:
1. Before state updates, snapshot `getBoundingClientRect()` of all card nodes into `prevRectsRef`.
2. In `useLayoutEffect([items])`, compare `prevRect` vs `nextRect` (`dx = prev.left - next.left`, `dy = prev.top - next.top`).
3. For cross-column moves (`Math.abs(dx) > 40`), run `node.animate(...)` with a 4-keyframe parabolic arc (pick-up → lifted `scale(1.06)` + directional tilt `±4deg` + floating shadow → soft touchdown `scale(0.985)` → rest) over `~680ms` with `cubic-bezier(0.22, 1, 0.36, 1)`.
4. For same-column sibling reflows, animate `translate3d(0, dy, 0) -> translate3d(0, 0, 0)` over `~400ms`.
5. Keep `lg:overflow-visible` on desktop column lists so flying cards never clip mid-arc.

---

## 6. 60fps Custom Pointer Drag Overlay (Replaces Native HTML5 `draggable`)

Native HTML5 drag-and-drop produces faded OS ghost images and fails on touch. Use **Pointer Events** instead:
- On `pointerdown`: ignore nested `<button>` clicks; on touch (`e.pointerType === "touch"`), require grabbing an explicit `data-drag-handle` (`touch-none`) so vertical page scroll stays smooth.
- On `pointermove` (once distance `>= 5px`): render a solid `fixed top-0 left-0 z-50 pointer-events-none` overlay card and leave a dashed placeholder in the source column. Update `overlayRef.current.style.transform` **imperatively** at 60fps (`translate3d` + `scale(1.04)` + velocity-smoothed `rotate(±6.5deg)`) with zero React re-renders per pixel.
- Hit-test pointer coordinates against both visible column refs (desktop 4-col / tablet 2×2) and mobile stage switcher pill refs.
- On `pointerup`: pass the overlay's final `getBoundingClientRect()` into `prevRectsRef` before updating state so the FLIP engine glides the card seamlessly from right under the cursor into its landing slot.

---

## 7. Runway Sizing Guide (`min-height`)

- **Single-Beat Entrance / Portal:** `280svh – 340svh`
- **Interactive Board + 4 Scroll Beats:** `320svh – 360svh`
- **Multi-Card Stack Peel (4 chapters):** `380svh – 440svh`
- **Multi-Beat Dive / Construction:** `460svh – 540svh`

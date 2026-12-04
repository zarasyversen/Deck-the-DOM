# 4 December: Snowfall

**Date:** 4 December 2026

## What we built
A cozy window with about 20 snowflakes falling over two snowy hills and three little trees. A "Let it snow" switch starts and stops the snow. Today's practice was the **pause control** (2.2.2 Pause, Stop, Hide) and **`prefers-reduced-motion`**.

- **Pattern:** a native `<input type="checkbox">` with `role="switch"`, the same as day 1. The switch is now a shared component in `shared/base.css`.
- **No JavaScript.** `.day-main:has(.switch:checked) .flake` sets the animation running, and everything else stays paused.
- **The snow:** plain `<span>` flakes, varied with `:nth-child()` for size, speed and sway direction. The whole scene is `aria-hidden`, because it's decoration and the intro describes it.

## Known limitation
If the switch has focus when reduced motion is switched on, the switch disappears and focus goes back to the page. It's an edge case: someone changing a system setting while the snow is falling.

## Decisions
### Mine
- **The name is "Snowfall".**
- **The snow always starts paused**, so you have to start it yourself. Then the motion isn't automatic, so strictly 2.2.2 doesn't apply, but someone who starts the snow still needs a way to stop it.
- **An on/off switch instead of the button with a changing label**, after the label change wasn't announced in testing (see below). The fixed label is "Let it snow".
- **Labels in normal case.** I first wanted "LET IT SNOW". The AI pointed out that some screen readers spell out short all-caps words, so "IT" can become "I T".
- **Reduced motion in CSS only, with no JavaScript.** Without JS, turning on reduced motion didn't stop the snow. A media query re-evaluates when the setting changes, so CSS alone is enough.
- **The switch is a shared component** in `base.css` instead of a copy in day 1 and day 4. `CLAUDE.md` now lists it.

### The AI's (I agreed)
- **CSS, not canvas.** Canvas would need a `requestAnimationFrame` loop for pausing, `getComputedStyle` for the tokens, its own forced-colours handling and `devicePixelRatio` for sharp edges, and without JS you'd get a blank box. That's a lot of graphics plumbing for 20 flakes, and it would teach little about today's focus.
  **Saved for later:** a canvas build, for example a snow globe you shake.
- **The snow stays inside a window**, so it never floats over text or blocks clicks.
- **The control comes before the scene**, so you find the control before the motion.
- **Pausing freezes the flakes mid-air** with `animation-play-state: paused`. Each flake gets a negative `animation-delay` (`--offset`), so even a paused window is full of snow, not a row of flakes along the top.
- **Under reduced motion, only the "running" rule is wrapped**, not the `animation` itself. Without an animation, every flake would jump back to the top.
- **Under reduced motion, the switch is hidden**, so it can never say "on" while nothing moves. The intro became "The sky outside the window is full of snow.", because it no longer mentions a control.
- **The snowfall has its own durations (9, 12 and 15 s), not the `--duration-*` tokens.** Under reduced motion those tokens drop to 0.01 ms, and an infinite animation would loop thousands of times a second.
- **`forced-color-adjust: none` on the scene**, with the scene tokens mapped to system colours (see below).
- **Container query units:** flake size and drift use `cqi`, and the fall uses `100cqb`. The flakes scale with the window and always fall exactly its height.
- **New tokens** for the sky, snow, window frame, hills and trees. The frame got its own colour (dusty rose in light mode, warm grey in dark mode), because in sand it melted into the back hill.

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Accessibility | Recommended a button whose label changes ("Stop the snow" / "Let it snow"), the APG carousel pause pattern | A switch with the fixed label "Let it snow" | VoiceOver + Safari and NVDA + Chrome didn't announce the new label |
| Behaviour | Started the snow automatically, unless reduced motion was on | Always paused until you start it | I prefer motion to be opt-in |
| JS / CSS | A `matchMedia` listener in `app.js` to stop the snow when reduced motion was switched on | A `prefers-reduced-motion` media query in CSS, and no JS at all | Without JS, reduced motion wasn't respected. CSS does it live, with no script |
| CSS structure | Copied the day 1 switch CSS into day 4 | A shared `.switch` in `shared/base.css` | One component, not two copies |

## What AI got wrong for accessibility
- **Mistake:** the AI recommended a pause button whose label changes from "Stop the snow" to "Let it snow", and assumed the new name would be announced. VoiceOver + Chrome announced it, but VoiceOver + Safari and NVDA + Chrome said nothing after a press.
  - **WCAG:** technically no failure, because the new name is exposed to the accessibility tree (4.1.2 Name, Role, Value). But a screen reader user presses the button and hears nothing.
  - **Fix:** a switch with a fixed label. State changes ("on" and "off") are announced reliably, even while the control has focus.
  - **Caught by:** me (screen reader testing)
- **Mistake:** reduced motion was handled in JavaScript. With JS off, turning on reduced motion while the snow was falling didn't stop it.
  - **WCAG:** no AA failure, because the switch could still stop the snow (2.2.2). But it broke the project rule to respect `prefers-reduced-motion`.
  - **Fix:** `@media (prefers-reduced-motion: no-preference)` around the "running" rule, and the switch is hidden under `reduce`. Media queries update live.
  - **Caught by:** me (testing with JS off)
- **Watch out (caught before shipping):** the `--duration-*` tokens drop to 0.01 ms under reduced motion. An infinite animation that used them would loop thousands of times a second and could look like flashing.
  - **WCAG:** 2.3.1 Three Flashes or Below Threshold (risk)
  - **Fix:** the snowfall uses its own durations, not the tokens.
  - **Caught by:** the AI, in the plan
- **Watch out (caught before shipping):** the flakes are drawn with `background-color`, and forced colours replaces that with `Canvas`, so every flake would disappear.
  - **WCAG:** none (the scene is decorative), but the window would have been empty.
  - **Fix:** `forced-color-adjust: none` on the scene, with tokens in system colours: snow in `CanvasText` on a `Canvas` sky, and hills with a `CanvasText` edge.
  - **Caught by:** the AI, while building. My Windows test confirmed the snow, hills and trees show up.

## Contrast
| Pair | Light | Dark |
|---|---|---|
| "Let it snow" label on page | 13.01 | 13.01 |
| Switch border (off) on page | 5.51 | 7.89 |
| Switch thumb (off) on track | 5.51 | 7.89 |
| Switch track (on) on page | 6.16 | 8.86 |
| Switch thumb (on) on track | 6.73 | 8.86 |
| Snow on sky (decorative) | 6.03 | 7.68 |
| Trees on back hill (decorative) | 4.78 | 5.14 |

## Test checklist
- [x] **Keyboard:** Tab reaches the switch, Space toggles it, and focus is visible in both themes. Clicking the label text also toggles it.
- [x] **VoiceOver + Safari (Mac):** "Let it snow, switch, off", then "on". Nothing is read from the scene.
- [x] **NVDA + Chrome (Windows):** the same.
- [x] **Reduced motion:** with reduced motion already on when the page loads, the scene is still and there's no switch. Switching it on while the snow is falling freezes the snow and hides the switch. Switching it off again lets the snow carry on.
- [x] **Without JS:** the switch works and reduced motion is respected.
- [x] **Zoom:** works at 320 px wide and at 400% zoom. The flakes scale with the window.
- [x] **Contrast (Claude):** see the table above.
- [x] **Targets:** the switch is 52×30 px, and the label is part of the target.
- [x] **Forced colours:** Windows contrast theme and Chrome emulation. The snow, frame, hill edges, trees and switch are all visible.
- [x] **Hex audit (Claude):** clean.
- [x] **Page:** `lang="en"`, the title "4 December: Snowfall · Deck the DOM", one `h1` with the date eyebrow above it, and the back link works.

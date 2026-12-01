# 1 December: Cozy lamp toggle

**Date:** 1 December 2026

## What we built
A cozy lamp in a little room. Flip the switch, or click the lamp itself, and the bulb lights up. The lamp wakes up with a happy face, sparkles pop out and a warm glow fills the room. When it's off, the lamp has a sleepy face.

- **Pattern:** a native `<input type="checkbox">` with `role="switch"`, following the [APG switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/).
- **No JavaScript.** The checkbox holds the state, and CSS `.room:has(.switch:checked)` does all the lighting.

## Decisions worth remembering
- **A switch, not a plain checkbox.** A lamp is on or off, and the change happens straight away, so screen readers should say "on/off", not "checked". `role="switch"` is the only ARIA on the page.
- **A checkbox underneath, not a `<button aria-pressed>`.** The checkbox gives us Space to toggle, focus and a clickable label for free.
- **The name stays "Lamp".** The state changes, but the label never does. A label like "Turn on" or "Turn off" *plus* a state makes screen readers say confusing things like "Turn off, switch, on".
- **The lamp is part of the label.** The SVG is `aria-hidden`, so the name is still just "Lamp", but the whole lamp is a big, friendly click target.
- **The switch is the real input, styled with `appearance: none`.** Nothing is hidden with `display: none`, so the focus ring from `base.css` works as it is.
- **Enter doesn't toggle.** That's native checkbox behaviour, and the APG switch pattern makes Enter optional. I chose to keep it native.
- **There's no flicker effect.** Flickering could risk 2.3.1 Three Flashes. The glow just fades, and with reduced motion it switches instantly, because the duration tokens drop to about 0.
- **Forced colours use option B.** `tokens.css` got a `@media (forced-colors: active)` block that maps the switch and lamp tokens to system colours (`Canvas`, `CanvasText`, `Highlight`, `HighlightText`). Builds still only use tokens. The track also has a border, because borders survive forced colours and backgrounds don't.
- **Only strong text goes inside the room.** The glow lowers the contrast of whatever sits on it. See the lessons below.
- **Page layout change, applied to the template too:**
  - The date eyebrow ("1 December") sits above the `h1`.
  - The title matches the hub door: "1 December: Cozy lamp toggle · Deck the DOM".
  - The back link moved to a `<footer>` after `<main>`.

## What AI got wrong for accessibility
- **Mistake:** the back link was the first thing on the page, so screen readers announced "Back to the calendar" before the page content.
  **WCAG:** no failure, but it's poor reading order (related to 2.4.3 Focus Order and 1.3.2 Meaningful Sequence).
  **Fix:** moved it to a `<footer>` after `<main>`. That footer is the `contentinfo` landmark, so it's still easy to jump to. Changed in the template too, to keep navigation consistent (3.2.3).
- **Watch out (caught before shipping):** the warm glow lowers contrast for anything on it. In dark mode, muted text drops to 3.50:1 and links to 2.85:1.
  **WCAG:** 1.4.3 Contrast (Minimum).
  **Fix:** only `--color-text-strong` goes inside the room (6.17:1 or better), and the rule is documented in `tokens.css`. The switch still passes on the glow, with 4.20:1 as the tightest pair, where 3:1 is needed.

## Contrast (all four states)
| Pair | Light | Dark |
|---|---|---|
| "Lamp" text on the glow | 10.73 | 6.17 |
| Switch track (on) vs glow | 5.08 | 4.20 |
| Thumb vs track (on) | 6.73 | 8.86 |
| Track border (off) vs surface | 6.03 | 6.52 |
| Thumb vs track (off) | 5.51 | 7.89 |

## Test checklist
- [x] **Keyboard:** Tab reaches the switch, Space toggles it, and focus is visible in both themes.
- [x] **Screen reader:** VoiceOver + Safari announces it as a switch with an on/off state, and nothing is read from the SVG.
- [x] **Clicking the lamp** toggles it, and the new state is announced.
- [x] **Reduced motion:** the glow, sparkles and thumb change instantly.
- [x] **Zoom:** works at 320 px and 400%.
- [x] **Contrast:** checked in both light and dark mode (see the table above).
- [x] **Targets:** the switch is 52×30 px, and the whole lamp is clickable.
- [x] **Forced colours:** tested in a Windows contrast theme (Night sky) and in Chrome's emulation. The "on" track and bulb use `Highlight`, so on and off are clear in both.
- [x] **Hex audit:** clean.
- [ ] **Page:** retest after the layout change. Check that the title is announced, the date eyebrow is read before the `h1`, and the back link comes last, inside the content info landmark.

## Screenshots
- [Forced colours, Windows Night sky](../../screenshots/lamp-forced-colors-windows-night-sky.png)
- [Forced colours, Chrome emulation](../../screenshots/lamp-forced-colors-chrome-emulated.png)

Chrome's emulation uses its own fixed palette (cyan and yellow), while Windows uses the theme's colours (purple). In Chrome's emulation the stem outline shows through the bulb, but Windows draws it correctly. It's decorative, so I left it.

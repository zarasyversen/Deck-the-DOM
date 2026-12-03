# 3 December: Candy cane focus (mini)

**Date:** 3 December 2026

## What we built
A red-and-cream striped focus ring that only appears on `:focus-visible`, using CSS only. It's shown on a link, a `<details>` summary, a text input, a reset button and the back link. Today's practice was **visible focus** (2.4.7) and **forced colours**.

How the ring is built:
- The stripes are a `repeating-linear-gradient` on an `::after` ring. The mask (`content-box exclude`) cuts out the middle so only the ring is left.
- A solid `outline` in the stripe colour sits just outside the stripes as an edge, with a 2 px gap between them.
- `<input>` can't have pseudo-elements, so the input sits in a `.candy-wrap` span. The wrapper draws the stripes with `.candy-wrap:has(> input:focus-visible)::after`.

## Known limitation
The ring breaks on a link that wraps across two lines in running text. An absolutely positioned `::after` on an inline element spans from the start of the first line to the end of the last line, while the outline draws around each line separately, so the stripes and the edge don't match. It's fine here because every ringed element is a box (`inline-flex`, `block` or `summary`). I'll deal with it if I ever make this the site-wide ring.

## Decisions
### Mine
- **Diagonal gradient stripes**, not a dashed outline over a solid ring. They look like a real candy cane, and I accepted that inputs need a wrapper.
- **The ring stays on this page.** It doesn't replace the shared ring in `base.css`.
  **Saved for later:** make it the site-wide ring, which needs a fix for links that wrap across lines.
- **A 2 px gap between the stripes and the edge, on every control.** It started as a bug on the bordered controls (see below), and I liked the look.
- **Thursdays are now mini days.** The hub doors for 3, 10 and 17 say "Mini: …" with no customer day explanation, and the unused customer-day CSS and tokens are removed.
- **The page title stays "3 December: Candy cane focus"**, without "Mini". The eyebrow says "3 December · Mini".
- **The Wikipedia link opens in a new tab**, with a new-tab icon and visually hidden text "(opens in a new tab)". The warning is visible to sighted users and announced to screen reader users. 3.2.5 is AAA, but no surprise change of context is kinder.

### The AI's (I agreed)
- **Two new semantic tokens**, `--color-candy-stripe` and `--color-candy-cream`. `--color-focus` is saffron in dark mode, which doesn't look like a candy cane. In forced colours they map to `CanvasText` and `Canvas`.
- **The solid edge is a real `outline`.** In light mode the cream stripe is 1.09:1 against the linen page and disappears, and the edge (5.24:1) keeps the ring's outline unbroken. In forced colours the browser drops the stripes, and the outline is what's left.
- **The input gets real stripes through a wrapper**, instead of the solid fallback from the plan. `:has()` lets the wrapper react to the input's focus.
- **Every ringed element gets a `--candy-radius`** that also sets its own `border-radius`, so the stripes and the outline curve together at the corners. Without it, the back link had a square outline around rounded stripes.
- **The ring is wider than the shared one** (6 px of stripes, a 2 px gap and the 3 px edge), so the stripes are actually visible. The space above the input's label went from 8 px to 16 px, so the ring doesn't cover the label.
- **The new-tab icon is an inline SVG** with `aria-hidden="true"` and `currentColor`. The hidden text comes after the visible words, so the name starts with the visible label (2.5.3 Label in Name).

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| CSS | Placed the stripes with `inset` on an absolutely positioned `::after`, as if `inset` were measured from the outside of the border like `outline-offset` | A `--candy-border` property on bordered elements that pushes the stripes out by the border width, plus a deliberate `--candy-gap` between the stripes and the edge | `inset` is measured from the inside of the parent's border, so bordered controls got a 2 px gap and the others didn't. I spotted it in Safari, liked the gap, and asked for it on every control |

## What AI got wrong for accessibility
Nothing failed in testing today. Two risks were caught in the plan, before shipping:

- **Watch out:** a two-tone ring has a light stripe that can vanish against a light page. The cream stripe is 1.09:1 on linen, so on its own the ring would have had gaps in it.
  - **WCAG:** 2.4.7 Focus Visible, 1.4.11 Non-text Contrast
  - **Fix:** a solid outline edge in the stripe colour (5.24:1 light, 6.02:1 dark) around the stripes.
  - **Caught by:** the AI, in the plan
- **Watch out:** `<input>` can't have `::after`. If the stripes had been the only focus indicator, the input would have had no visible focus at all.
  - **WCAG:** 2.4.7 Focus Visible
  - **Fix:** the outline edge is on every control, and the input's stripes come from a wrapper using `:has()`.
  - **Caught by:** the AI, in the plan
- **Tip:** forced colours drops gradient backgrounds. In Chrome's emulation and in Windows Night sky, the stripes were gone and only the outline was left, as a solid ring in the system text colour.
  - **Caught by:** me (forced colours testing)

## Test checklist
- [x] **New-tab link:** the icon is visible, and VoiceOver and NVDA read "Where candy canes come from (opens in a new tab)" with no icon name.
- [x] **Keyboard:** Tab and Shift+Tab reach the link, summary, input, Clear button and back link. Each one shows the candy ring, and it doesn't appear on mouse click (except on the input, where browsers always show it).
- [x] **VoiceOver + Safari (Mac):** nothing about the ring is announced. The controls are announced as usual.
- [x] **NVDA + Chrome (Windows):** the same.
- [x] **Reduced motion:** nothing moves.
- [x] **Zoom:** the ring isn't cut off at 320 px wide or at 400% zoom, and it doesn't cover the label.
- [x] **Contrast (Claude):** stripe 5.24 light / 6.02 dark against the page, stripe on cream 5.73 light / 2.16 dark. The edge carries the ring, so the stripes don't need to contrast with each other.
- [x] **Targets:** every target is at least 24×24 px.
- [x] **Forced colours:**
  - Chrome emulation on Mac, light and dark: passed. Chrome drops the gradient stripes, and only the outline is left, as a solid ring in the system text colour.
  - Windows Night sky: passed. Same as the emulation, with a white ring. Chrome gives the `<summary>` the link colour, which comes from the browser, not my CSS.
- [x] **Hex audit (Claude):** clean.
- [x] **Page:** `lang="en"`, the title, one `h1` with the date eyebrow above it, and the back link works.

# 8 December: Cookie oven

**Date:** 8 December 2026

> **Status:** built on 8 December, tested and fixed on 9 December.

## What we built
A little oven with three cookies. Press "Bake a batch" and a progress bar fills over 12 seconds while the cookies turn from pale dough to golden. A "Pause" button stops and restarts the bake. Today's practice was **`<progress>`** and **live regions**.

- **Progress:** a native `<progress max="100">` with a `<label for>`. It gets the `progressbar` role and its value for free, with no ARIA.
- **Live region:** a `<p role="status">` that is empty at load and only announces four milestones: "Baking started. The kitchen smells lovely.", "Halfway there.", "Almost ready." and "Your cookies are ready!".
- **Pause:** a toggle button with `aria-pressed` and a fixed label.
- **The oven** is a decorative `aria-hidden` SVG. The cookies brown with `color-mix()` driven by a `--progress` custom property that the JS sets.

## Without JavaScript
The buttons can't do anything without JavaScript, so a `<noscript>` message before them says "The oven needs JavaScript to bake." That way, Bake a batch doesn't just fail silently. Hiding the controls would have been fuller progressive enhancement, but this was the smallest honest fix.

## Decisions
### Mine
- **Went with the AI's defaults:** the name "Cookie oven", an `aria-pressed` Pause button instead of a bake under 5 seconds, and the cookie browning as the cute moment.

### The AI's (I agreed)
- **Milestones only, never every percent.** Announcing each of 100 updates would drown out everything else.
- **The live region is in the DOM from the start.** A region that is added together with its text is often not announced.
- **A visible percentage with `aria-hidden="true"`.** It helps sighted users, and the progress bar already gives screen readers the value, so they don't hear it twice.
- **`aria-disabled` instead of `disabled`.** `disabled` would drop focus to `<body>` as soon as you press Bake a batch. With `aria-disabled` the button keeps focus and is announced as dimmed or unavailable. The JS ignores clicks while it's set.
- **Pause changes state (`aria-pressed`), not its label**, after the day 4 lesson.
- **The bar still fills under reduced motion.** It carries information, not decoration, and it moves in 1% steps, not a smooth slide.
- **Forced colours:** the fill is `CanvasText` on a `Canvas` track, a guaranteed pair. `Highlight` on `Canvas` isn't guaranteed (day 2 lesson). `forced-color-adjust: none` on the progress bar, so the fill isn't replaced with `Canvas`.
- **Didn't clear the live region before setting new text.** Two messages in a row are never the same, so the trick isn't needed here.

## What testing showed about screen readers
None of these are bugs. They're how each screen reader handles native progress bars and toggle buttons, and they're worth knowing.

- **VoiceOver plays a ticking sound on the progress bar** while it's in the VO cursor, until the bar is full. It's silent otherwise.
- **VoiceOver says nothing for `aria-pressed="false"`.** Pause is just "växlingsknapp", and only the pressed state adds "markerad". The state is exposed correctly.
- **VoiceOver + Safari doesn't announce the change on press.** You only hear "markerad" when you move back to the button. VoiceOver + Chrome announces it straight away. I kept it as is: announcing it ourselves in a live region would make Chrome say it twice.
- **NVDA beeps for the progress bar without focus.** The default "Progress bar output" setting is Beep, and the pitch rises with the value. It's the user's setting, so we don't override it. It isn't a 1.4.2 Audio Control issue, because the sound comes from NVDA, not the page.
- **NVDA says "not available" for `aria-disabled`.**
- **NVDA says "Your cookies are ready", then "unavailable"** when focus is on Pause as the bake finishes. That's an honest state change, so I kept it. Moving focus to Bake a batch would be more disorienting.

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Forced colours | `Highlight` and `HighlightText` on the pressed Pause, assumed safe | `forced-color-adjust: none` on the pressed button, with a `CanvasText` border and focus ring | The label vanished in Chrome emulation and in a real Windows theme |
| Code | The JS found elements by their styling classes (`.kitchen`, `.kitchen__status`) and by IDs added only for JS | `data-*` attributes (`data-kitchen`, `data-status` and so on), like day 2 | Renaming a class for styling shouldn't break the JS. Classes are for CSS, `data-*` attributes are for JS |
| Robustness | Left the no-JS case undecided | A `<noscript>` message before the buttons | Bake a batch no longer fails silently |

## What AI got wrong for accessibility
- **Mistake:** the pressed Pause used `Highlight` for the background and `HighlightText` for the text, a guaranteed pair. But in forced colours Chrome draws a `Canvas` backplate behind all text, so the text sat on `Canvas`, not on `Highlight`. The label disappeared: white on white in light emulation, black on black in dark, and almost invisible in a real Windows theme.
  - **WCAG:** no strict failure, because WCAG doesn't cover forced colours, but the button's label was gone for contrast-theme users (1.4.3 in spirit).
  - **Fix:** `forced-color-adjust: none` on the pressed button, so there's no backplate and `HighlightText` sits right on `Highlight`. Opting out also means the browser no longer adjusts the border and focus ring for us, so the new `--color-pressed-border` token is `CanvasText`, and `--color-focus` is `CanvasText` in forced colours for every build.
  - **Caught by:** me, in Chrome emulation and a Windows contrast theme

(Copy each lesson to `LESSONS.md` too.)

## Test checklist
- [x] **Keyboard:** Bake a batch, then Pause twice. Focus stays on Pause when the batch finishes.
- [x] **VoiceOver + Safari and Chrome (Mac):** all four milestones are announced. Pause says "markerad" when pressed. Safari only announces it when you move back to the button; Chrome announces it on press. The bar reads its percentage.
- [x] **NVDA + Chrome (Windows):** announcements work. NVDA beeps for the progress bar, says "not available" for dimmed buttons, and says "unavailable" on Pause when the bake finishes.
- [x] **Reduced motion:** the bar still fills, and the button transitions are instant. The bake lasts 12 s and has a pause control.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll. The label row and the buttons wrap.
- [x] **Contrast (Claude calculated):** light: fill 5.13 on track, track border 6.03, pressed text 8.39, pressed bg 8.39 on surface. Dark: 8.86, 6.52, 13.01 and 10.75.
- [x] **Targets and touch:** every target is at least 24×24 px.
- [x] **Forced colours:** the oven, the progress fill and the dashed dimmed buttons are fine. The pressed Pause first lost its label. After the fix it shows readable `HighlightText` on `Highlight` in Chrome emulation and in a real Windows theme. The `CanvasText` focus ring is fine on Pause and in other builds.
- [x] **Hex audit (Claude ran it):** the grep in `CLAUDE.md` finds nothing.
- [x] **Page:** `lang="en"`, the title is "8 December: Cookie oven · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.

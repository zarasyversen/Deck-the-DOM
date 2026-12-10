# 10 December: Party confetti

**Date:** 10 December 2026 (Thursday, mini build)

> **Status:** built and tested on 10 December.

## What we built
A "Throw confetti" button on a little party stage. Each press throws a burst of 30 confetti pieces, and a status message below the stage cycles through "Hooray!", "Woohoo!" and "Party time!". Today's practice was **a calm reduced-motion version** of a fun animation.

- **Button:** a native `<button>`. The 🎉 is CSS content with empty alt text (`content: "🎉" / ""`), so the name is just "Throw confetti".
- **Confetti:** `<span>`s in a decorative layer with `aria-hidden="true"` and `pointer-events: none`. JS only sets custom properties on each piece (`--dx`, `--dy`, `--spin`, `--delay`, `--piece-color`), and CSS does the animation.
- **Motion version:** pieces fly up from the button, spin flat and fall off the bottom of the stage in about 1.4 s.
- **Calm version:** pieces appear scattered around the button, fade in, stay a moment and fade out in 2 s. Opacity only, nothing travels.
- **Status:** a `<p role="status">`, visible to everyone, empty at load.
- **Stage:** the confetti is clipped to the stage with `overflow: clip`, so it never covers text.

## Without JavaScript
A `<noscript>` message says "The confetti needs JavaScript.", like day 8.

## Decisions
### Mine
- **Status message later:** I asked the AI to start the build and ask about it again after testing, so I could hear first how silent the button was. Then I said yes.
- **Stacking:** each press adds a burst on top of the ones still flying instead of replacing them. Extra, but fun.
- **A party stage:** I wanted the confetti contained (see below).

### The AI's (I agreed)
- **Calm is the default and motion is the extra.** The calm fade is the base style, and the flying burst only switches on inside `@media (prefers-reduced-motion: no-preference)`. If anything fails, you get calm confetti, not motion you didn't ask for. CSS media queries update live, so no JS is needed (day 4 lesson).
- **Own durations for the confetti** (`--calm-duration`, `--pop-duration`), because the `--duration-*` tokens collapse to 0.01 ms under reduced motion.
- **A flat spin (2D `rotate`), not the classic 3D flip.** A flip makes each piece blink light and dark, and many pieces blinking together edges toward flashing (2.3.1).
- **A burst under 5 s.** It's started by the user and stops on its own, so it needs no pause control (2.2.2).
- **A cap of 120 pieces (4 bursts).** The oldest pieces are removed first, so mashing the button can't slow the page down.
- **Colour and shape are set per piece, not with `:nth-child`.** With stacking, removing the oldest pieces renumbers the rest, so pieces would have changed colour mid-air. The AI caught this before shipping.
- **The button sits above the confetti** (`z-index: 1`), so pieces never cover its label.
- **Cycling messages.** Each press changes the text, so it gets announced again. Live regions can skip a message identical to the last one.
- **Forced colours:** `forced-color-adjust: none` on the confetti layer, with every confetti token set to `CanvasText`, so the pieces don't vanish (day 4 lesson). The button has a transparent border, which becomes visible in forced colours.

## What testing showed about screen readers
- **VoiceOver (Safari and Chrome) finishes what it's saying first.** On a press it finishes "Throw confetti, button", then reads only the *latest* message. Spamming the button doesn't queue up "Hooray! Woohoo! Party time!".
- **NVDA interrupts straight away.** It stops reading the button as soon as you press and says the new message.
- Neither one piles up messages, so no throttling was needed.

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Layout | Confetti flew over the whole page from a `position: fixed` layer | A party stage that clips the confetti | Pieces covered the heading and intro, and in forced colours they were the same colour as the text |

## What AI got wrong for accessibility
- **Mistake:** the AI made sure the confetti couldn't cover the *button*, but let it fly over the rest of the page. It landed on the heading and the intro text. In forced colours the pieces were `CanvasText`, the same colour as the text, so letters merged with confetti. The calm version keeps pieces still for 2 s, and stacking keeps them there as long as you keep pressing.
  - **WCAG:** no strict failure, because the decoration is short and user-triggered, but it hurt readability (1.4.3 in spirit).
  - **Fix:** a party stage. The confetti layer is `position: absolute` inside `.party__stage`, which has `overflow: clip`. The origin is measured within the stage (`offsetLeft` / `offsetTop`) instead of the viewport, which also made the code simpler. The status message sits below the stage, out of reach.
  - **Caught by:** me, testing in a Windows contrast theme and in Chrome emulation with reduced motion

(Copy each lesson to `LESSONS.md` too.)

## Test checklist
- [x] **Keyboard:** Enter and Space throw confetti, focus stays on the button, and the focus ring isn't clipped by the stage.
- [x] **VoiceOver + Safari and Chrome (Mac):** "Throw confetti, button", with no party popper. Each press reads the latest message after the current speech, with no queue.
- [x] **NVDA + Chrome (Windows):** each press interrupts and reads the new message.
- [x] **Reduced motion:** switches live without a reload. Calm pieces fade in place, fit inside the stage and don't blink when stacked.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll.
- [x] **Contrast (Claude calculated):** button text 5.73 light / 8.86 dark. Button and focus ring on the stage 5.24 / 8.86. Status text 14.23 / 10.75.
- [x] **Targets and touch:** the button is at least 44 px tall, and tapping works.
- [x] **Forced colours:** confetti shows as `CanvasText` and stays inside the stage, and the button border and focus ring are visible.
- [x] **Hex audit (Claude ran it):** the grep in `CLAUDE.md` finds nothing.
- [x] **Page:** `lang="en"`, the title is "10 December: Party confetti · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.

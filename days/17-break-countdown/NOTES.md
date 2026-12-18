# 17 December: Break countdown

**Date:** 17 December 2026 (Thursday, mini build)

> **Status:** built on 17 December and tested on 17 and 18 December with VoiceOver + Safari and Chrome, NVDA + Chrome, Chrome's forced colours emulation and a real Windows contrast theme. Every test passes.

## What we built
A countdown to the Christmas break, which starts on Friday 18 December 2026 at 17:00. Today's practice was **semantic `<time>` and quiet updates**: a value that changes on its own without talking over the user.

- **Start time:** `<time datetime="2026-12-18T17:00">Friday 18 December at 17:00</time>` in a plain sentence. The datetime has no time zone, so it means 17:00 local time wherever you are. The script reads its start time from this attribute, so the date lives in one place.
- **Time left:** "Only `<span>`1 day, 5 hours, 12 minutes and 30 seconds`</span>` to go." It's one plain text node in a `<span>`, not a `<time>` (see the mistakes below). `Intl.ListFormat` with `en-GB` joins the units without an Oxford comma. Units at the start that are zero are left out ("5 hours, 0 minutes and 4 seconds"), but once a unit appears, every smaller unit stays, even at 0. That keeps the seconds from vanishing on every whole minute.
- **Show seconds switch:** the shared `.switch` (`<input type="checkbox" role="switch">`) in a `<label>`. On, the countdown ticks every second. Off, it updates once a minute. It starts on, except with `prefers-reduced-motion: reduce`, where it starts off. If that preference changes while the page is open, the switch follows it.
- **The end:** when the time runs out, the countdown line and the switch are hidden, a `role="status"` message says "The Christmas break has started!", and the timer stops.

## Without JavaScript
The start sentence is in the HTML and is correct on its own. The countdown line and the switch have `hidden` until the script shows them, so there's no half-finished countdown and no switch that does nothing.

## Decisions
### Mine
- **The break starts on Friday 18 December at 17:00,** the end of the last build day.
- **Seconds.** The first version counted only minutes, and it felt too quiet and static. With seconds it feels alive.
- **Seconds only without reduced motion.** Ticking digits aren't motion, but people who choose reduced motion often prefer less change on screen too. They start with minute updates and can still turn seconds on.
- **Test a `<span>` instead of arguing about it.** After the AI explained why it would drop `<time>` on the countdown, I asked to test it so we'd know instead of guessing. The `<span>` fixed the split in Chrome.
- **Leading zeros ("09 seconds"):** my idea, to keep the line from changing width every second. It was visually better than the AI's suggestions (an invisible figure space before single digits, or fixed-width boxes around the numbers). But VoiceOver read the zero as the letter O ("O nine"), so we took it out again (see the tips below).
- **Stop there.** It's a mini build. The line still changes width a little, and Safari's VoiceOver box is still off with seconds on. Both are recorded here instead of being chased further.

### The AI's (I agreed)
- **No live region on the countdown.** The text changes in place, and a screen reader user hears the current value whenever they move to it. A live region would interrupt every second or minute.
- **A switch for the seconds (WCAG 2.2.2 Pause, Stop, Hide).** 2.2.2 covers auto-updating content as well as moving content. A countdown that changes every second, next to other content, needs a way to pause, stop or hide it, or to change how often it updates. Turning the switch off changes how often it updates, from every second to once a minute. The countdown stays visible and useful. A minute-only countdown was calm enough to do without a control.
- **Only one announcement:** the status message when the break starts. It's the only change worth interrupting for.
- **The time left comes from the clock on every tick,** not by counting down a number. Background tabs throttle timers and laptops sleep, so a counter would drift. The script also updates as soon as the tab becomes visible again (`visibilitychange`).
- **Ticks are lined up with the second or the minute,** so the number changes right when it should, not up to a whole step late. The time is rounded up, so without seconds and with 30 seconds left it says "1 minute", never "0 minutes".
- **`font-variant-numeric: tabular-nums`,** so digits all have the same width and the line moves less when they change.
- **Decorative emoji in CSS** with empty alt text (`content: "🎄" / ""`), so the status message isn't read as "Christmas tree, The Christmas break has started!".
- **The switch comes after the countdown in the DOM,** so a screen reader hears the time left before the control.
- **No new tokens.** The card uses `--color-surface`, and the switch has its own tokens from day 1.

## What testing showed about screen readers
**Start date** (`<time datetime="2026-12-18T17:00">`), its own stop in both browsers:
```text
VoiceOver + Safari:  Friday 18 December at 17:00, 18 december 2026 17:00
VoiceOver + Chrome:  Friday 18 December at 17:00
```
Safari reads the `datetime` of a date as well, formatted in the Mac's own regional style (lowercase "december").

**Countdown inside a `<time datetime="P1DT5H57M16S">`** (before):
```text
VoiceOver + Safari:  Only 1 day, 5 hours, 57 minutes and 16 seconds to go.
                     (one stop, but the VO box was drawn around "Only" and "to go" only)
VoiceOver + Chrome:  Only
                     1 day, 5 hours, 57 minutes and 16 seconds
                     to go.
                     (three stops, VO+Right between each)
```
Neither browser read the duration `datetime`.

**Countdown inside a `<span>`** (after): one stop in VoiceOver + Safari, VoiceOver + Chrome and NVDA + Chrome. Chrome draws the VO box around the whole sentence.

**Safari's VO box with seconds on:** even with the `<span>`, Safari often draws the box in the wrong place: offset from the text, or as several boxes. With seconds off it behaves better, so the cause is the text changing every second, not the markup. The speech is correct either way.

**Leading zeros:** with "05 hours" and "09 seconds", VoiceOver read "O five" and "O nine", like the letter O.

**The switch's label in NVDA browse mode:**
```text
NVDA + Chrome:       Show seconds
                     (Space does nothing here)
                     (Down arrow) switch
                     (Space toggles it)
VoiceOver + Safari:  VO+Space on "Show seconds" toggles the switch
```

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Update rate | Minutes only | Seconds, with a "Show seconds" switch | Minutes only felt too quiet and static |
| Styling | Big coloured numbers in their own `<span>`s | A plain sentence | The VO cursor box looked broken. Removing the styling didn't fix that, because the `<time>` and the ticking were the causes, but the plain line is calmer, so it stayed |
| Markup | `<time>` with a duration around the time left | A `<span>` | VO + Chrome split the sentence into three stops, and nobody hears the duration `datetime` (see the mistakes) |
| Text | Every unit that was 0 was left out | Smaller units stay, even at 0 | At every whole minute, "and 1 second" vanished and the line jumped |
| Intro | "The countdown updates once a minute, quietly." | Sentence removed | Not true any more once seconds were added |

## What AI got wrong for accessibility
- **Mistake:** the AI put the time left in a `<time datetime="P1DT5H12M30S">` inside the sentence "Only … to go." VoiceOver + Chrome split it into three stops: "Only", the time, "to go." Safari read it in one go but drew its box around "Only" and "to go", not around the time. Neither browser reads a duration `datetime`, so the element cost something and gave nothing back.
  - **WCAG:** no failure (the information is all there, in order), but it made a short sentence harder to read with a screen reader
  - **Fix:** a plain `<span>`. All three screen reader and browser pairs now read one sentence.
  - **Caught by:** me, testing. We removed the big-number styling first, one variable at a time, and it made no difference.
- **Mistake:** the AI said, as a fact, that neither VoiceOver nor NVDA reads `datetime` aloud. VoiceOver + Safari reads it on a date: "Friday 18 December at 17:00, 18 december 2026 17:00". The AI also misread my first Safari screenshots as proof that `<time>` split the sentence in Safari, when it was Chrome that split it.
  - **WCAG:** none, but a wrong claim about screen reader output leads to wrong decisions
  - **Fix:** tested it in both browsers and wrote down what was actually said.
  - **Caught by:** me, testing

## Parked for a later day
- **Date eyebrows and hub doors.** Every build page has `<time datetime="2026-12-NN">NN December</time>` above its `h1`, and every hub door has a `<time>` too. VoiceOver + Safari probably reads each one twice, for example "17 December, 17 december 2026". Check it, then decide whether `<time>` earns its place there.

## Test checklist
- [x] **Keyboard:** Tab reaches the switch and then the back link. Space toggles the switch, and focus is visible.
- [x] **VoiceOver + Safari and Chrome (Mac):** the countdown is read as one sentence, and nothing is announced while it ticks. The start date is read with its `datetime` in Safari.
- [x] **NVDA + Chrome (Windows):** the countdown reads well in browse mode. The label text and the switch are separate items, and the switch toggles from its own line.
- [x] **End message:** with the `datetime` set a minute or two ahead, "The Christmas break has started!" is announced once. After a reload with the time already passed, the message shows.
- [x] **Reduced motion:** the switch starts off and the countdown updates once a minute. Changing the setting while the page is open flips the switch.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll.
- [x] **Contrast (Claude calculated):** countdown and body text 8.39 light / 10.75 dark on the surface. Switch border 6.03 / 6.52 on the surface, thumb 5.51 / 7.89 on its track.
- [x] **Targets:** the switch is 52×30 px and its label text is clickable too. The back link is at least 24 px tall.
- [x] **Forced colours:** the text is readable, the card edge shows, and the switch's on and off states can be told apart. The "on" track uses `Highlight`. Windows draws the decorative 🎁 as a white outline, and Chrome's emulation keeps it in colour.
- [x] **Hex audit (Claude ran it):** the grep in `CLAUDE.md` finds nothing.
- [x] **Page:** `lang="en"`, the title is "17 December: Break countdown · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.

## Screenshots
- [Forced colours, Windows contrast theme](../../screenshots/break-countdown-forced-colors-windows.png)
- [Forced colours, Chrome emulation](../../screenshots/break-countdown-forced-colors-chrome-emulated.png)

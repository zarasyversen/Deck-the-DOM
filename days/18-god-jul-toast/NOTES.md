# 18 December: God jul toast

**Date:** 18 December 2026 (Friday, the last build day)

> **Status:** built and tested with VoiceOver + Safari and Chrome, NVDA + Chrome and forced colours. Two live region bugs came up in testing and were fixed one change at a time. Every test passes after the fixes.

## What we built
A greeting card with three buttons to send a Christmas greeting. Each greeting shows a toast: "🎄 Your God jul is on its way to Grandma!" Today's practice was **notifications**: a message that tells you something without taking focus, without talking over you more than needed, and without disappearing before you've read it.

- **Buttons:** "Send to Grandma", "Send to the neighbours" and "Send to the team", native `<button>`s in a `<ul>` under the `h2` "Send a God jul".
- **Toast:** a wrapper with a `<p role="status" aria-atomic="true">` for the message and a **Close** button next to it. The paragraph is in the HTML from page load, empty. The script fills it.
- **Close is outside the status element,** so the announcement is only the message. Its name is "Close notification": the visible word "Close" plus a visually hidden " notification", so the visible text starts the name (2.5.3 Label in Name).
- **No timer.** The toast stays until you close it or send another greeting.
- **Closing:** Close hides the toast and moves focus back to the button that sent the greeting, because the focused Close button disappears. Esc closes the toast from anywhere on the page, and focus only moves if it was on Close.
- **One toast at a time.** A new greeting clears the toast, waits 100 ms and fills it again. Then even the same greeting twice in a row is a change, and the slide-in plays again.
- **"God jul" is Swedish,** so it's in `<span lang="sv">` in the `h1`, the `h2` and the message. The `<title>` can't contain markup, so screen readers read "God jul" there with the page's English voice.
- **Position:** from 64em wide, the toast floats in the bottom corner (`position: fixed`). While it's open, the page gets extra space at the bottom and `scroll-padding-block-end`, so anything can be scrolled out from under it, by hand or by Tab. Below 64em, which includes 400% zoom, it sits in the page flow in a dashed slot under the buttons that keeps its space, so nothing jumps.
- **Motion:** a small slide-in, only with `prefers-reduced-motion: no-preference`.
- **Shared styles:** the toast's CSS is in `shared/base.css`, because the hub uses the toast too. The dashed slot is only on this page, in `style.css`.

## How the live region stays reliable
- **It exists before its text.** The empty `role="status"` paragraph is in the HTML from the start. A live region added at the same moment as its text is often not announced.
- **Its box never changes type.** The wrapper is always `display: flex`, and on wide screens always `position: fixed`. Only its edge, padding, background and shadow appear when the message has text (`.toast:has(> .toast__message:not(:empty))`). The first version switched `display` and `position` at the moment the text arrived, and VoiceOver + Safari never announced anything (see "What AI got wrong"). The guess is that WebKit rebuilt the region as a new element, and a new region that already has text isn't announced. Making the box stable fixed it.
- **It's read as a whole.** The message is three text pieces ("Your", the Swedish "God jul", "is on its way…"). `aria-atomic="true"` makes the browser hand it over as one sentence.

## Without JavaScript
The greeting card has `hidden` until the script shows it, and a `<noscript>` line says "Sending greetings needs JavaScript." There are no buttons that do nothing.

## Decisions
### Mine
- **A toast for the last day,** and the same toast greets visitors on the hub (the hub finale).
- **Keep space for the toast at zoom,** after the page jumped when it appeared.
- **A dashed slot** for the kept space, instead of blank space, so it looks deliberate and not like a layout bug.
- **One change at a time.** The stable box went in first and was tested, then `aria-atomic`, so we know which change fixed which bug.

### The AI's (I agreed)
- **No timer.** A toast that vanishes after a few seconds is a time limit (2.2.1 Timing Adjustable), and the message can be gone before someone has read it or found it.
- **Live region in the HTML from page load,** with Close outside it.
- **Clear, wait 100 ms and fill again** for every greeting, so repeats count as changes.
- **Close returns focus** to the button that sent the greeting, and **Esc** closes from anywhere. Esc also helps with 2.4.11 Focus Not Obscured: on a wide screen you can get the toast out of the way without moving focus.
- **Floating only from 64em.** A fixed toast at 400% zoom would cover a big part of a small viewport (1.4.10 Reflow, 2.4.11).
- **Three recipients and one toast at a time.** A stack of toasts would be extra work that isn't about notifications.
- **No new tokens.** The toast uses `--color-surface` and `--color-border`, the buttons use `--color-button-bg` and `--color-button-text` from day 15, and the slot uses `--color-border-soft` (decorative).

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Layout | The toast appeared from nothing under the buttons, and the card grew | A dashed slot that keeps the toast's space | At zoom, the page jumped when the toast appeared |

## What AI got wrong for accessibility
- **Mistake:** the toast's wrapper changed from `display: block` to `flex`, and on wide screens from in the flow to `position: fixed`, through a `:has()` rule that matched as soon as the message had text. VoiceOver + Safari announced nothing at all, whichever button I pressed and however many times. Chrome and NVDA were fine.
  - **WCAG:** 4.1.3 Status Messages
  - **Fix:** the wrapper is always `display: flex` and keeps the same position. Only its edge, padding, background and shadow change. VoiceOver + Safari now announces every greeting.
  - **Caught by:** me, testing
- **Mistake:** the AI relied on `role="status"` being atomic by default. VoiceOver + Chrome often read only the last part of the message: "is on its way to the neighbours", without "Your God jul". The message has three text pieces, and the middle one switches to a Swedish voice.
  - **WCAG:** 4.1.3 Status Messages (half the message wasn't heard)
  - **Fix:** `aria-atomic="true"` written out on the status paragraph. VoiceOver + Chrome now reads the whole sentence.
  - **Caught by:** me, testing

## What testing showed about screen readers
**VoiceOver + Chrome, before `aria-atomic`:**
```text
is on its way to the neighbours
```
"God jul" was read with a Swedish voice and the rest in English when it was heard. After `aria-atomic="true"`, the full sentence is read: "Your God jul is on its way to the neighbours!"

**Sending the same greeting twice:** at first, VoiceOver + Chrome didn't announce it again, even though the toast visibly popped up again. After the stable box and `aria-atomic`, repeats are announced in VoiceOver. We didn't test which of the two fixed it.

**NVDA + Chrome** announces the message straight away, even while it's still reading the button I just pressed, although `role="status"` is polite. Only the button's name gets cut off, and the message is heard in full. NVDA never split the message.

## Hub finale
On the last day, the hub became a finished showcase:
- **Opened doors:** the 14 build doors have a decorative door panel standing open on its left hinge. It's an empty `::before` with a `currentColor` edge, so screen readers skip it and forced colours keep its edge. The 4 weekend doors keep their ribbon and aren't links.
- **Greeting:** from 18 December, `app.js` shows the shared toast: "🎄 God jul! All 14 builds are open. Thanks for stopping by." It isn't a live region, because it's there on page load and isn't news, so it's read in page order, first in `main`. On a wide screen it floats in the corner, which means Tab reaches its Close button first, while it's drawn at the bottom. Close, or Esc from anywhere, hides it, and focus moves to the "The calendar" heading (`tabindex="-1"`) if it was on Close. It greets on every visit, with no `sessionStorage`.
- **What I learned:** an `h2` with my three favourite lessons as cards, each with an `h3` and links to its day: a live region needs a steady box (day 18), don't add announcements just in case (days 15 and 16), and test one change at a time (day 2).
- **Testing:** I didn't test the hub finale by hand. Claude reviewed the code, ran the hex audit and checked screenshots at wide, dark and 320 px. Links on the lesson cards are 5.73 light and 4.97 dark on the surface.

## Test checklist
- [x] **Keyboard:** Tab goes through the three Send buttons, Close (when the toast is open) and the back link. Close returns focus to the button that sent the greeting. Esc closes from anywhere, and focus stays where it was unless it was on Close.
- [x] **VoiceOver + Safari and Chrome (Mac):** every greeting is announced once, as a whole sentence, including the same greeting twice in a row. Closing says nothing.
- [x] **NVDA + Chrome (Windows):** every greeting is announced in full.
- [x] **Reduced motion:** no slide-in.
- [x] **Zoom:** at 320 px and 400% zoom, the toast sits in its dashed slot and nothing jumps. On a wide window it floats in the bottom corner.
- [x] **Contrast (Claude calculated):** toast text 8.39 light / 10.75 dark on its surface. Toast and Close edges 5.51 / 7.89 on the page, 6.03 / 6.52 on the card. Send button text 5.73 / 8.86 on the button.
- [x] **Targets:** the Send buttons and Close are 44 px tall.
- [x] **Forced colours:** the toast's edge and the Close button's edge show.
- [x] **Hex audit (Claude ran it):** the grep in `CLAUDE.md` finds nothing.
- [x] **Page:** `lang="en"`, the title is "18 December: God jul toast · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.

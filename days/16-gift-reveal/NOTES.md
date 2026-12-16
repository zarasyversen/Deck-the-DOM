# 16 December: Gift reveal

**Date:** 16 December 2026

> **Status:** built and tested on 16 December with VoiceOver + Safari and Chrome, NVDA + Chrome, Safari and Firefox on Mac, Chrome's forced colours emulation and a real Windows contrast theme. The final version focuses the dialog itself when it opens. It was retested and every test passes.

## What we built
Three wrapped gifts under the tree, each with a tag saying who it's from. Open one and a modal dialog shows what's inside, with a short line and a **Close** button. Today's practice was the **native `<dialog>`** and **focus**: where focus goes when the dialog opens, and that it always comes back to the gift that opened it.

- **Gifts:** a `<ul>` under the `h2` "Under the tree". Each gift is a native `<button>` named "Open the gift from Grandma". "Open the gift" is a visually hidden span, and the visible tag text "From Grandma" ends the name (2.5.3 Label in Name). The box and bow are CSS on an `aria-hidden` span.
- **Dialogs:** three `<dialog>` elements, one per gift, written in the HTML. Each one is named by its `h2` (`aria-labelledby`, for example "A toy mouse!"). There's no `aria-describedby`, see "What AI got wrong". The big emoji sits inside the `h2`, above the title, and is `aria-hidden`, because the title already says what the gift is. "From the cat" is a line under the heading.
- **Opening:** `showModal()` makes the rest of the page inert, so there's no focus trap code and no `aria-modal`. Then the script focuses the dialog itself (`tabindex="-1"`) and scrolls it back to its top. Tab goes on to **Close**.
- **Closing:** **Close** sits in a `<form method="dialog">`, so it closes the dialog without any JavaScript. Esc closes it natively.
- **Focus return:** the script remembers which gift button opened the dialog and calls `.focus()` on it in the dialog's `close` event. That event fires whichever way the dialog was closed.
- **Scroll lock:** `html:has(:modal) { overflow: hidden; }` stops the page behind from scrolling while a dialog is open.
- **Motion:** under `prefers-reduced-motion: no-preference` only, the dialog pops in with `@starting-style` and the emoji pops in once. On hover, a gift tilts a little. Nothing loops.

## Where focus goes when the dialog opens
It took three tries.

| Version | Focus on open | Result |
|---|---|---|
| 1 | `autofocus` on Close, at the bottom | At 400% zoom the dialog scrolls inside itself, so it opened scrolled to the bottom, with the heading out of view. |
| 2 | `tabindex="-1"` and `autofocus` on the `h2` | Opened at the top when zoomed, but NVDA said the title four times: as the dialog name, twice as the focused heading, and once more as it read on. |
| 3 | The dialog itself, from the script | Opens at the top. NVDA: "Woolly mittens, heading level 2, Woolly mittens, From Grandma…" and then the rest of the card. VoiceOver: "Woolly mittens!, web dialog, with 4 items, heading level 2, Woolly mittens!" |

### What NVDA + Chrome said
This is what I heard when I opened the gift from Grandma. A new line means NVDA paused. Text in brackets is where NVDA read on without me pressing anything. Version 1 wasn't tested with NVDA, because the zoom problem replaced it first.

**Version 2, focus on the heading, with `aria-describedby`:**
```text
Woolly mittens!
dialog Hand-knitted, a little lumpy, and the warmest thing you'll wear all winter.
Woolly mittens!
heading level 2
Woolly mittens!
heading level 2 Woolly mittens! From Grandma (the rest of the card, up to Close)
```

**Version 2, focus on the heading, without `aria-describedby`:**
```text
Woolly mittens!
dialog
From Grandma (the paragraph)
Woolly mittens!
heading level 2
Woolly mittens!
heading level 2 Woolly mittens! From Grandma (the rest of the card)
```

**Version 3, focus on the dialog:**
```text
Woolly mittens!
heading level 2
Woolly mittens!
From Grandma (the rest of the card)
```

Version 2 says the title four times and reads the card twice, with or without `aria-describedby`. Version 3 says the title twice and reads the card once.

**Why it's in the script:** Chrome ignores `autofocus` on the `<dialog>` element itself and focuses its first focusable child instead, here Close. A dialog also can't take focus without `tabindex="-1"`. So the script runs `dialog.showModal()`, then `dialog.focus()`, then `dialog.scrollTop = 0`. The scroll reset undoes the scroll Chrome made while it briefly focused Close. Screen readers only hear about focus once the script has finished, so the moment on Close isn't announced.

## Why focus return needs a script
Browsers now try to give focus back to whatever had it before a modal dialog opened. But **Safari on Mac doesn't focus a button when you click it**, so after a mouse click the "previously focused element" is `<body>`. Close the dialog and focus is lost at the top of the page. Calling `opener.focus()` in the `close` event makes it the same in every browser and for every input method. The `close` event fires after the browser has done its own focus restoring, so the script has the last word.

## Without JavaScript
The gift list starts `hidden` and the script shows it. Without JS you see the heading and a `<noscript>` line saying that opening the gifts needs JavaScript, with no buttons that do nothing.

## Decisions
### Mine
- **Gift reveal with a native modal dialog**, to practise dialogs and focus return.
- **Focus goes to the dialog itself when it opens**, after trying Close and the heading first (see "Where focus goes when the dialog opens"). The focus ring goes around the whole dialog, and I'm fine with that.
- **No × Close button in the corner.** It would also have solved the zoom problem, but an icon-only button needs a name that speech input users have to guess, focus would land on an action before the content, and a stray Enter would close the gift before it had been read.
- **Parked:** an opened gift looking unwrapped afterwards. It's a nice touch, but not about dialogs or focus.

### The AI's (I agreed)
- **One `<dialog>` per gift in the HTML**, instead of one dialog filled in by JavaScript. The content lives in the page, and the script only opens and closes dialogs.
- **New tokens:** `--color-gift-1-wrap` to `-3-wrap`, `--color-gift-1-ribbon` to `-3-ribbon` and `--color-backdrop`. Light mode has pastel wraps with ink ribbons, and dark mode has ink wraps with pastel ribbons. The wraps don't reach 3:1 against the card, so each box gets a `--color-border` edge.
- **No scrollbar gutter.** `scrollbar-gutter: stable` would stop the page from shifting when the scroll lock hides a classic Windows scrollbar, but it left an empty strip beside the backdrop. A small shift behind the dim backdrop is the smaller problem.
- **Not included:** closing by clicking the backdrop (`closedby="any"`, which Safari doesn't support yet), remembering which gifts were opened, and invoker commands (`commandfor`), which open a dialog with no JS but rely on the browser's own focus return.
- **The emoji is inside the heading.** It moved there for version 2, so the focused heading would be the first thing in the dialog. Now that the dialog itself takes focus, either place works, so it stayed.
- **CSS gotcha, found by the AI:** the `* { margin: 0 }` reset in `base.css` removes the browser's `margin: auto` that centres a modal dialog, so the dialog appeared in the top-left corner. `.reveal` sets `margin: auto` again.
- **Forced colours:** browsers drop gradient backgrounds in forced colours mode, so the ribbon cross on each box disappears. The box edge and the bow loops are borders, so they stay. The gift tokens use `ButtonFace` and `ButtonText` there, because the gifts are drawn inside buttons.

## Where I corrected the AI
Anything I changed or pushed back on, in any area: accessibility, JS, CSS, design, scope or workflow.
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Accessibility | Put `autofocus` on Close, at the bottom of the dialog | Focus on the dialog itself, from the script | At 400% zoom, focusing Close scrolled the dialog to the bottom. Focusing the heading instead made NVDA repeat the title. |
| Accessibility | Described each dialog by its paragraph with `aria-describedby` | Removed `aria-describedby` | NVDA reads the dialog's text by itself, and VoiceOver didn't read the description at all. |
| Accessibility | Set the gift's forced colours to `CanvasText` | `ButtonFace` and `ButtonText` | In a real Windows theme the bow was a different colour from the rest of the button. |

## What AI got wrong for accessibility
- **Mistake:** the AI put `autofocus` on the Close button at the bottom of the dialog. At 400% zoom the dialog is taller than the window and scrolls inside itself, so focusing Close scrolled it to the bottom. The heading and the emoji started out of view, and nothing on screen said what the gift was. The AI's first fix, `tabindex="-1"` and `autofocus` on the `h2`, solved the zoom problem but made NVDA say the title four times.
  - **WCAG:** no clear failure, but it works against 1.4.10 Reflow and 2.4.3 Focus Order (at high zoom, the dialog didn't start at its beginning), and the heading version was very repetitive in NVDA.
  - **Fix:** the script focuses the dialog itself (`tabindex="-1"`) and scrolls it to its top. NVDA says the title twice instead of four times, and VoiceOver reads the name and then the heading.
  - **Caught by:** the AI spotted the zoom problem in a 320×200 screenshot, and I confirmed it at 400% zoom. I found the NVDA repetition by testing.

- **Mistake:** the AI added `aria-describedby` on each dialog, pointing to its paragraph, so the reveal would be read as the dialog opened. NVDA read it straight after "dialog", with no pause, and later read the paragraph again. Removing `aria-describedby` made no difference in NVDA: when focus moves into a dialog, NVDA reads the dialog's text by itself. VoiceOver didn't read the description at all.
  - **WCAG:** no failure, but it was redundant in NVDA and did nothing in VoiceOver (related to 4.1.2 Name, Role, Value)
  - **Fix:** removed `aria-describedby`. The double reading really came from focusing the heading, and focusing the dialog fixed that.
  - **Caught by:** testing

- **Mistake:** in the forced colours block, the AI set the bow and ribbon tokens to `CanvasText`, the colour for ordinary page text. The gifts are drawn inside buttons, where Windows uses `ButtonText`. Browsers leave system colours that the author wrote as they are, but force the button's border to `ButtonText`. So in a real Windows theme, the button, its text and the box edge were yellow but the bow was white. Chrome's emulation uses white for both `CanvasText` and `ButtonText`, so it couldn't show the difference.
  - **WCAG:** no failure (the bow is decorative and still visible), but it doesn't respect the user's theme
  - **Fix:** the gift tokens use `ButtonFace` and `ButtonText` in forced colours.
  - **Caught by:** testing in a real Windows contrast theme

(Copy each lesson to `LESSONS.md` too.)

## What testing showed
- **Without a `tabindex`, the dialog itself was a tab stop in Safari and Firefox on Mac**, reached by Shift+Tab from Close at both 100% and 400% zoom. Chrome on Mac and Windows didn't do this. The AI first guessed that a scrolling box was being put in the Tab order, but at 100% the dialog doesn't scroll, so that's ruled out and the cause is unknown. With `tabindex="-1"` on the dialog, it's no longer a tab stop in any browser.
- **In a real Windows contrast theme, some emoji turn monochrome and some don't.** 🐭 and 🎄 were drawn as outlines in the text colour, but 🧤 stayed in colour.

## Test checklist
- [x] **Keyboard:** Tab to a gift, open it with Enter and with Space. Focus lands on the dialog, Tab goes to Close, and focus doesn't reach the page behind. Shift+Tab from Close doesn't stop on the dialog. Esc and Close both close it, and focus is back on the same gift.
- [x] **Mouse in Safari:** click a gift, then close with Esc and with Close. Focus (Tab from there) continues from that gift, not from the top of the page.
- [x] **VoiceOver + Safari and Chrome (Mac):** on open you hear the dialog name and then the heading. On close you hear the gift button again. VO+arrows can't reach the page behind the dialog.
- [x] **NVDA + Chrome (Windows):** on open you hear the heading and then the rest of the card, and the title isn't repeated over and over.
- [x] **Reduced motion:** the dialog and the emoji appear without the pop, and the hover tilt snaps instead of swinging.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll. The dialog opens at its top, and scrolls inside itself when it's taller than the window.
- [x] **Contrast (Claude runs it):** text has at least 4.5:1 and UI parts and graphics at least 3:1, in both light and dark mode. The ratios are in the gift reveal comments in `tokens.css`.
- [x] **Targets:** every target is at least 24×24 px.
- [x] **Forced colours:** in Windows High Contrast (or emulated in DevTools), the gift buttons, the dialog edge, the Close button and focus are still visible.
- [x] **Hex audit (Claude runs it):** the grep in `CLAUDE.md` finds nothing in this folder.
- [x] **Page:** `lang="en"`, the title is "16 December: Gift reveal · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.

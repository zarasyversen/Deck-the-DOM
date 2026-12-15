# 15 December: Wish list

**Date:** 15 December 2026

> **Status:** built and tested on 15 December with VoiceOver + Safari and NVDA + Chrome. The error fix and the heading focus were retested and work. The VoiceOver cursor is sometimes drawn in the wrong place after a removal in Safari, see "What testing showed about screen readers". Forced colours checked in Chrome's emulation and a real Windows contrast theme. Every test passes.

## What we built
A wish list styled as an airmail letter to Santa. You can add wishes with a form and remove them one at a time. Today's practice was **focus management and status messages**: where focus goes after something is added or removed, and how the result is announced.

- **Add form:** a `<form>` with a visible `<label>` "Your wish", a text input and an **Add wish** submit button, so Enter submits for free. `novalidate` turns off the browser's own error bubble.
- **Wishes:** a `<ul>` under the `h2` "My wishes". Each wish is a gift tag with a 🎁 added in CSS (`content: "🎁" / ""`), so it isn't part of the item's text.
- **Remove buttons:** named "Remove Woolly socks", with the wish name in a visually hidden span inside the button. The visible word "Remove" starts the name (2.5.3 Label in Name).
- **Status message:** one `role="status"` paragraph under the form, in the HTML from page load and visible to everyone. "Added Gingerbread. You have 4 wishes." / "Removed Woolly socks. 2 wishes left." / "Removed Snow on Christmas Eve. Your wish list is empty."
- **Empty input:** the error "Write a wish first." appears under the input, the input gets `aria-invalid="true"`, and `aria-describedby` links it to the message. The error clears as soon as you type.
- **Empty list:** CSS `:has()` hides the `<ul>` when it has no wishes and shows "Your wish list is empty. Time to dream up something new!" instead, so nobody hears "list, 0 items".
- **Motion:** a new wish pops in once, only under `prefers-reduced-motion: no-preference`. Removal is instant.

## Focus management
| Action | Focus goes to | Why |
|---|---|---|
| Add | the input, now empty | You'll most likely add another wish, and the status message confirms this one. |
| Remove a wish that has a wish after it | the next wish's Remove button | Keeps you at the same spot in the list. |
| Remove the last wish in the list | the previous wish's Remove button | The nearest wish that's left. |
| Remove the only wish | the `h2` "My wishes" (`tabindex="-1"`) | You stay where you were, in the list's part of the page, and in NVDA's browse mode. The next line is "Your wish list is empty…". |
| Add with an empty input | the input | The error belongs to the input, and that's where you fix it. |

The script removes the wish and then moves focus to the neighbour, in the same synchronous step. Focus is on `<body>` for a moment in between, but screen readers only hear about focus after the script has finished, so they never see it. What matters is that the script *always* sets focus again: if a focused button is simply removed, focus drops to `<body>` and a screen reader user loses their place.

The status text is set **after** focus moves. A focus change interrupts speech, so a message set first might be cut off by the new focus being announced.

## Without JavaScript
The form starts `hidden`, and the script adds the Remove buttons and then shows the form. Without JS you get a plain list of the three starter wishes and a `<noscript>` line saying that adding and removing needs JavaScript, with no controls that don't work.

## Decisions
### Mine
- **Wish list with add and remove**, to practise focus management and status messages.

### The AI's (I agreed)
- **Focus goes to the `h2` "My wishes" when the last wish is removed.** The first version sent focus to the input, see "What AI got wrong". The trade-off: from the heading, Tab goes to the back link, so the input is two Shift+Tabs away (via Add wish). This is the pattern Heydon Pickering's "Inclusive Components" todo list uses.
- **An inline error instead of native `required`.** The browser's bubble disappears after a moment, doesn't scale with zoom and looks different in every browser.
- **The status message is visible, right under the form.** A new wish is added at the bottom of the list, which can be off screen at 400% zoom, so sighted users need the confirmation where focus is too.
- **Airmail letter look:** a cream card with a red and green striped top edge, and a coloured ribbon edge on each gift tag (`--color-ribbon-1` to `-4`, decorative).
- **New tokens:** `--color-button-bg` and `--color-button-text` for a general filled button, `--color-error`, and the four ribbon colours.
- **Not included:** saving the list in `localStorage`, editing a wish and reordering wishes.

## Where I corrected the AI
Anything I changed or pushed back on, in any area: accessibility, JS, CSS, design, scope or workflow.
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Accessibility | Made the empty-input error an `aria-live` region as well as the input's `aria-describedby` | `aria-describedby` and `aria-invalid` only | My testing showed VoiceOver and NVDA read the error twice. |
| Accessibility | Sent focus to the input when the only wish was removed | Focus on the `h2` "My wishes" | In NVDA the status wasn't heard, and focus mode made it feel like being stuck in the input. |

## What AI got wrong for accessibility
- **Mistake:** the AI expected the empty-input error to be silent when you press Enter in the input, because focus doesn't move, so it made the error paragraph an `aria-live="polite"` region as well as the input's `aria-describedby`. In testing, VoiceOver + Safari and NVDA + Chrome both read the focused input again when its `aria-invalid` and description changed, and then the live region read "Write a wish first." a second time.
  - **WCAG:** no failure, but every error was heard twice (related to 3.3.1 Error Identification and 4.1.3 Status Messages)
  - **Fix:** removed `aria-live`. `aria-invalid` and `aria-describedby` cover both ways in: with Enter, the focused input is read again, and after clicking Add wish, focus moves to the input and its description is read. The paragraph stays in the DOM and is just emptied when there's no error, because an empty description adds nothing.
  - **Caught by:** testing

- **Mistake:** when the only wish was removed, focus went to the input. NVDA switched to focus mode, as it does for every edit field. It read "form landmark, Your wish, edit, blank", and the status "Removed … Your wish list is empty." was never heard (probably dropped during the mode switch, not proven). The arrow keys then went to the field and only said "blank", so it felt like being stuck until Tab, Esc or NVDA+Space.
  - **WCAG:** 4.1.3 Status Messages (the status wasn't heard), related to 2.4.3 Focus Order (an unexpected context change)
  - **Fix:** focus goes to the `h2` "My wishes" with `tabindex="-1"`. NVDA stays in browse mode, and Down arrow reads the empty message.
  - **Caught by:** testing

(Copy each lesson to `LESSONS.md` too.)

## What testing showed about screen readers
- **Status and focus come in a different order.** After Remove, VoiceOver + Safari reads the new focus first ("Remove A good book, button") and then "Removed Woolly socks. 3 wishes left." NVDA + Chrome reads the status first and then the new focus. Both read everything, and the page can't control the order, so nothing to fix.
- **NVDA switches to focus mode in an edit field.** When focus moves into the input, the arrow keys go to the field, and in an empty field Down, Right and NVDA+Down arrow (say all) can only say "blank". Tab, Esc or NVDA+Space gets you out. Expected NVDA behaviour, but it makes moving focus into a field a bigger jump than it looks.
- **The VoiceOver cursor is drawn in the wrong place after a wish is removed (Safari).** After removing the first wish, the black and white VoiceOver rectangle sat on the next wish's Remove button, one row below the real focus. After removing the last wish, it sat on the empty spot where that wish had been. Real focus was on the right button (the page's focus ring and Tab agreed), and VoiceOver spoke the right button. It doesn't happen every time. VO+Right from there went to "Snow on Christmas Eve", the next thing after the real focus, so VoiceOver navigates from the right place, and only the drawing is off. Removing the wish before or after moving focus made no difference, so it's how Safari and VoiceOver draw the cursor, not our order. NVDA + Chrome placed its focus highlight correctly. The page's own focus ring doesn't show in an inactive Safari window, which helped tell the two rings apart.

## Test checklist
- [x] **Keyboard:** add with Enter and with the Add wish button. Remove the first, a middle, the last and the only wish, and check where focus lands each time. Focus is always visible, including on the heading.
- [x] **VoiceOver + Safari (Mac):** removing reads the new focus first and then "Removed…", with both in full. Remove buttons are one stop, named "Remove Woolly socks".
- [x] **NVDA + Chrome (Windows):** removing reads "Removed…" first and then the new focus, with both in full.
- [x] **Retest, both screen readers:** the empty-input error is read once, with Enter and with the Add wish button. Removing the only wish lands on "My wishes, heading level 2", the status is heard, NVDA stays in browse mode, and Down arrow reads the empty message.
- [x] **VoiceOver cursor, Safari:** sometimes drawn in a stale place after a removal, while real focus, speech and VO+Right navigation are correct. Changing the order didn't help.
- [x] **Reduced motion:** a new wish appears without the pop.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll. Long wishes wrap.
- [x] **Contrast (Claude checked):** wish text 7.68 / 13.01 on its tag, Remove border 5.51 / 7.89, status 6.03 / 6.09, error 5.73 / 4.97, button 5.73 / 8.86 (light / dark).
- [x] **Targets:** Remove is 32 px tall, the input and Add wish are 44 px.
- [x] **Forced colours (Chrome emulation):** the card, tags, input and buttons keep their edges (transparent borders become visible), the ribbon edges show, and the focus outline is visible.
- [x] **Forced colours (real Windows theme):** the same. The 🎁 turns into a monochrome outline in the theme's text colour. In forced colours the invalid input loses its error colour, but the error text is still there, so the error doesn't rely on colour (1.4.1).
- [x] **Without JavaScript:** a plain list and the `<noscript>` line, with no form and no Remove buttons.
- [x] **Hex audit (Claude ran it):** nothing found.
- [x] **Page:** `lang="en"`, the title is "15 December: Wish list · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.

# Lessons: where AI gets accessibility wrong

This is a running list of accessibility mistakes AI made while building Deck the DOM, and how I fixed them. Each entry names the WCAG 2.2 success criterion, so I can spot patterns across days.

## Entry format

```md
## Day NN · Component name
- **Mistake:** what the AI did
  - **WCAG:** number and name of the success criterion
  - **Fix:** what we changed, and why it works
```

---

<!-- New entries go below, newest last. -->

## Day 00 · Setup and hub

- **Mistake:** the closed doors have a decorative "ribbon" stripe behind the label. Contrast was checked against the door colour, but not against the ribbon. On the sage door in dark mode, text over the ribbon dropped to 3.69:1.
  - **WCAG:** 1.4.3 Contrast (Minimum)
  - **Fix:** the number and label sit on a small solid "gift tag" in the door's own colour, so the ribbon passes behind the tag, never behind the text.
  - **Takeaway:** check contrast against *every* layer behind text: gradients, overlays, patterns and glows.

- **Mistake:** the AI added `role="list"` to the calendar `<ol>` with no comment. It looked like redundant ARIA, so I removed it. NVDA and Narrator in Chrome still announced the list, but Safari + VoiceOver didn't, because WebKit drops list semantics when CSS sets `list-style: none`.
  - **WCAG:** 1.3.1 Info and Relationships (the list structure was lost in Safari)
  - **Fix:** put `role="list"` back, with a comment naming the Safari quirk and the test date.
  - **Takeaways:** ARIA that works around a browser quirk needs a comment, or it looks like a mistake. A fix for one browser has to be tested in *that* browser. "Works in screen reader X" isn't the same as "works".

- **Tip:** Chrome DevTools' forced-colors emulation is not the same as a real Windows contrast theme. Chrome uses one fixed palette (black, white and yellow links), while Windows uses the user's theme (Night sky makes links purple). Emulation shows *whether* things survive, and a real theme shows *what they become*. Test both.
  - Screenshots: `screenshots/hub-forced-colors-*.png`

## Day 01 · Cozy lamp toggle

- **Mistake:** the AI put "Back to the calendar" at the top of the page, a common pattern. Screen readers then announced the way out before the page content, and the first Tab went to the link instead of the component.
  - **WCAG:** no failure, but it's poor reading order (related to 2.4.3 Focus Order and 1.3.2 Meaningful Sequence)
  - **Fix:** moved the link to a `<footer>` after `<main>`. As the `contentinfo` landmark, it's still easy to jump to. Changed in the template, so every page keeps the same navigation (3.2.3).
  - **Takeaway:** a "common pattern" isn't automatically the right reading order. Listen to the page from the top.

- **Watch out (caught before shipping):** the lamp's warm glow lowers the contrast of anything on it. In dark mode, muted text drops to 3.50:1 and links to 2.85:1.
  - **WCAG:** 1.4.3 Contrast (Minimum)
  - **Fix:** only `--color-text-strong` goes on the glow, and the rule is documented in `tokens.css`.
  - **Takeaway:** a "lit" or hover state is a new background. Check contrast in every state, not just the default.

## Day 02 · Cookie match

- **Mistake:** the intro said "Press the heart to like this profile", but the button had no visible text and was named "Like Ginger". A speech-input user saying "click heart" got nothing.
  - **WCAG:** 1.3.3 Sensory Characteristics, related to 2.5.3 Label in Name
  - **Fix:** a visible "Like" label on the button, and the intro says "Press Like to match". The name "Like Ginger" starts with the visible label.
  - **Takeaway:** instructions should use the control's name, not its shape. An icon-only button makes that hard, and a visible label solves both.

- **Mistake:** in forced colours, the liked heart used `Highlight` on the button's `ButtonFace`. Windows only guarantees that `Highlight` contrasts with `HighlightText`, so in some themes the filled heart could disappear. Chrome's emulation hid the problem.
  - **WCAG:** 1.4.11 Non-text Contrast
  - **Fix:** both states use `ButtonText`. The state is carried by shape (outline vs filled), so it doesn't need a colour change.
  - **Takeaway:** use system colours only in the pairs they're designed for. Showing state by shape survives any theme.

- **Mistake:** each list item started with a decorative emoji in `<span aria-hidden="true">`. VoiceOver + Safari skipped the whole list with VO+Right. VoiceOver + Chrome and NVDA + Chrome were fine.
  - **WCAG:** 1.3.1 Info and Relationships
  - **Fix:** the emoji moved to CSS, `li::before { content: attr(data-emoji) / ""; }`, with empty alt text.
  - **Takeaways:** `aria-hidden` at the *start* of a list item can hide the item from VoiceOver + Safari. Emoji at the end, or in CSS, worked. Decorative icons belong in CSS with empty alt text. When something breaks, test one variable at a time: the AI's guess (the whitespace) was wrong.

## Day 03 · Candy cane focus (mini)

- **Watch out (caught before shipping):** a two-tone focus ring has a light stripe that can vanish against a light page. The cream stripe was 1.09:1 on linen, so the ring would have had gaps in it.
  - **WCAG:** 2.4.7 Focus Visible, 1.4.11 Non-text Contrast
  - **Fix:** a solid outline edge in the stripe colour (5.24:1) around the stripes.
  - **Takeaway:** in a patterned indicator, check each colour against the page, not just against each other. A solid edge makes the pattern decoration.

- **Watch out (caught before shipping):** `<input>` (and other replaced elements) can't have `::before` or `::after`. A focus ring drawn only with a pseudo-element gives inputs no visible focus at all.
  - **WCAG:** 2.4.7 Focus Visible
  - **Fix:** a real `outline` on every control, and a wrapper with `:has(> input:focus-visible)` for the input's stripes.
  - **Takeaway:** decorate focus with pseudo-elements, but always keep a real `outline` underneath.

- **Tip:** forced colours drops gradient backgrounds. In Chrome's emulation and in Windows Night sky, the stripes disappeared and only the outline was left. An `outline` is the part of a focus indicator you can rely on in a contrast theme.

## Day 04 · Snowfall

- **Mistake:** the AI recommended a pause button whose label changes ("Stop the snow" ↔ "Let it snow"), the APG carousel pattern, and assumed the new name would be announced. VoiceOver + Chrome announced it. VoiceOver + Safari and NVDA + Chrome said nothing.
  - **WCAG:** technically no failure, because the name change is exposed (4.1.2 Name, Role, Value). But the user presses the button and hears nothing.
  - **Fix:** a `role="switch"` checkbox with the fixed label "Let it snow". On/off state changes are announced reliably, even while the control has focus.
  - **Takeaways:** screen readers rarely re-read the name of an element that already has focus. To show a change, change the *state* (checked, pressed), not the name. An APG pattern isn't proof that screen readers support it.

- **Mistake:** reduced motion was handled with a `matchMedia` listener in JavaScript. With JS off, turning on reduced motion while the snow was falling didn't stop it.
  - **WCAG:** no AA failure (the switch could still stop the snow, 2.2.2), but `prefers-reduced-motion` wasn't respected.
  - **Fix:** a `prefers-reduced-motion` media query in CSS. Media queries update live, so no script is needed.
  - **Takeaway:** if CSS can react to a user preference, let CSS do it. JavaScript is one more thing that can fail.

- **Watch out (caught before shipping):** our tokens drop `--duration-*` to 0.01 ms under reduced motion. That's fine for transitions, but an *infinite* animation using those tokens would loop thousands of times a second and could look like flashing.
  - **WCAG:** 2.3.1 Three Flashes or Below Threshold (risk)
  - **Fix:** looping animations get their own durations, not the tokens, and are paused under reduced motion instead.
  - **Takeaway:** a global "make everything instant" rule is only safe for animations that run once.

- **Watch out (caught before shipping):** forced colours replaces `background-color` with `Canvas`, so flakes drawn as coloured `<span>`s would have disappeared.
  - **WCAG:** none (decorative), but the scene would have been empty.
  - **Fix:** `forced-color-adjust: none` on the scene, with its tokens mapped to system colours (`CanvasText` snow on a `Canvas` sky).
  - **Takeaway:** anything drawn with `background-color` vanishes in forced colours. Opt out on purpose, and use system colours.

- **Tip:** to freeze an animation in a natural-looking state under reduced motion, pause it (`animation-play-state: paused`) instead of removing it. Removing the animation sends every element back to its starting position. With negative `animation-delay`s, each paused element sits at a different point in its animation.

- **Tip:** if a control can't do anything under reduced motion, hide it rather than leave a switch that says "on" while nothing moves. Then check that the page text doesn't mention the missing control.

## Day 07 · Gingerbread toggletip

- **Mistake:** the AI suggested Swedish words for the hub's weekend labels (pepparkakor, glögg, lussekatter) on a `lang="en"` page without marking their language. Screen readers read them with English pronunciation. The AI noticed after the edit, but only offered the fix as optional.
  - **WCAG:** 3.1.2 Language of Parts
  - **Fix:** `<span lang="sv">` around each Swedish word. VoiceOver and NVDA switch to a Swedish voice for them.
  - **Takeaway:** when the AI writes copy, check it for words in other languages, too. Words that aren't everyday English need `lang`, and a fix for a WCAG failure is required, not optional.

- **Watch out (caught before shipping):** anchor positioning with `position-area: block-end span-inline-end` only gave the toggletip the space between its button and the edge of the screen. At 320 px the bubble shrank into a thin column. The flip fallbacks never kicked in, because the bubble shrank to fit instead of overflowing.
  - **WCAG:** 1.4.10 Reflow
  - **Fix:** a fixed width, `min(18rem, 100vw - 2rem)`, with the horizontal position clamped to the viewport using `clamp()` around `anchor(start)`, and `flip-block` for vertical room.
  - **Takeaway:** fallback positions only kick in when something overflows. A box that can shrink will shrink first, so test anchored popups at 320 px.

- **Tip:** a native popover (`popovertarget`) doesn't announce its content when it opens. VoiceOver (Safari and Chrome) and NVDA + Chrome only say "expanded". That's normal disclosure behaviour, the same as `<details>`, so it's fine as long as the content comes right after the button in the DOM. The next VO+Right or Down arrow reads it, and Esc returns focus to the button ("collapsed"). Weigh a live region that reads the content out against double reading and unreliable support.

- **Tip:** a tooltip needs `visibility: hidden` when it's hidden, not just `opacity: 0`, or the invisible tooltip still catches the pointer. A transparent `::before` strip bridges the gap to the button, so the pointer can move onto the tooltip (1.4.13 Hoverable).

- **Tip:** VoiceOver on a Mac set to Swedish (Swedish default voice, "Detect languages" on) respects `lang` on an element but not reliably on the page. In a test page, the `<span lang="sv">` word was always Swedish, while the page's `lang="en"` lost to VoiceOver's own guessing. Short or ambiguous chunks ("Second paragraph.", "150 g butter", headings) came out in Swedish, and long sentences in English. The result changed between reading on its own and stepping with VO+Right, because those split the text differently. With "Detect languages" off, VoiceOver ignored `lang` completely. NVDA got it right with either default voice. With a Swedish default it read the page in English and the `lang="sv"` words in Swedish. Its own announcements ("button", "list") stayed in English, because NVDA's interface language follows Windows, which is in English. My guess is that VoiceOver gets confused when the system language and the page language differ, but I haven't proven that.
  - **Takeaways:** a screen reader whose default voice already matches the page language can't tell you whether it respects the page's `lang`. Test with a default voice in another language. On a Swedish Mac, VoiceOver's voice switching isn't a reliable test of `lang="en"`, so use NVDA to check `lang`.

## Day 08 · Cookie oven

- **Mistake:** the pressed Pause used `Highlight` for the background and `HighlightText` for the text, a guaranteed pair. But in forced colours Chrome draws a `Canvas` "readability backplate" behind all text, so the text sat on `Canvas` instead of `Highlight`. The label disappeared: white on white in light emulation, black on black in dark, and almost invisible in a real Windows theme.
  - **WCAG:** no strict failure, because WCAG doesn't cover forced colours, but the button's label was gone for contrast-theme users (1.4.3 in spirit).
  - **Fix:** `forced-color-adjust: none` on the pressed button, so there's no backplate. Opting out also means the browser no longer adjusts the border and focus ring for us, so the pressed border and `--color-focus` are `CanvasText` in forced colours.
  - **Takeaways:** a guaranteed system-colour pair only works if nothing sits between the two colours. A system-colour background behind text needs `forced-color-adjust: none`. When you opt out, you own *every* colour on that element, including its focus ring.

- **Tip:** VoiceOver says nothing for `aria-pressed="false"`, and "markerad" (selected) for `"true"`. VoiceOver + Chrome announces the change on press, while VoiceOver + Safari only says it when you move back to the button. The state is exposed correctly, so it's not a bug. Announcing it in a live region would make Chrome say it twice.

- **Tip:** a native `<progress>` makes sounds. VoiceOver plays a ticking sound while it's in the VO cursor. NVDA beeps by default ("Progress bar output: Beep") for any progress bar in the window, with or without focus, and the pitch rises with the value. It's the user's setting, so don't hide the bar to silence it. It isn't a 1.4.2 Audio Control issue, because the sound comes from the screen reader, not the page.

- **Tip:** NVDA says "unavailable" when the focused button becomes `aria-disabled`. When the bake ends with focus on Pause, you hear "Your cookies are ready", then "unavailable". That's honest feedback, and better than moving focus somewhere the user didn't ask to go.

## Day 09 · Christmas traditions FAQ

- **Tip:** on touch, Chrome paints a "tap highlight" over anything tappable. `-webkit-tap-highlight-color: transparent` removes it in normal mode, but forced colours overrides it. In Chrome's emulation and in a real Windows theme, the tap still flashes a solid block in the theme's colour, the same colour as the text (yellow in emulation, purple in Night sky). The hub doors and day 3 flash too, so it's the browser, not the build. We left it: hiding it would need `forced-color-adjust: none`, and then we'd own every colour on the control, just to remove feedback the browser adds on purpose. One flash is far below the 2.3.1 threshold.
  - **Takeaways:** in forced colours, the browser also takes over colour properties you might not think of as colours. Test touch and forced colours *together*, because neither test alone showed the flash.

- **Tip:** VoiceOver never calls `<summary>` a button. Safari says "översikt" (summary), and Chrome says "grupp" for the `<details>` and "expanderingstriangel" (disclosure triangle) for the summary. The triangle is macOS's role name, not the marker icon, and a default `<details>` sounds the same. NVDA says "button, collapsed/expanded". Both are correct native mappings, so don't add `role="button"` to "fix" it.

- **Tip:** in forced colours, Chrome paints `<summary>` in the link colour (`LinkText`): yellow in emulation and purple in Night sky, including its borders. DevTools' Computed tab only shows the resolved `rgb()`, so compare it with a link and a button to work out which system colour it is.

- **Tip:** NVDA saying "Dutch not supported" means the markup works: it read `lang="nl"` but had no Dutch voice. Add the voice in Windows Settings → Time & language → Speech, then restart NVDA.
  - **Takeaway:** install a voice for every language you mark up, or you can't test 3.1.2 Language of Parts.

- **Tip:** find in page (Cmd/Ctrl+F) finds text inside closed `<details>` and opens it. That's a big plus over hiding content with `display: none`.

- **My question:** should a link inside a closed `<details>` get `aria-hidden="true"`? No. A closed `<details>` doesn't render its content, so the link is already gone from the screen, the tab order and the accessibility tree, and it all comes back when the question opens. `aria-hidden` would need JavaScript to remove it again, and if that fails you get a focusable link that screen readers can't see (4.1.2 Name, Role, Value). Tested with a Wikipedia link in each card of the TV question.
  - **Takeaway:** this is a strong reason to use `<details>` instead of a custom collapse. The browser keeps visibility, focus and the accessibility tree in sync for free, while a custom collapse has to get all three right in JavaScript.

## Day 10 · Party confetti (mini)

- **Mistake:** the AI made sure the confetti couldn't cover the *button*, but let it fly over the rest of the page. It landed on the heading and intro text. In forced colours the pieces were `CanvasText`, the same colour as the text, so letters merged with confetti. The calm reduced-motion version keeps pieces still for 2 s, and stacking bursts keeps them there as long as you keep pressing.
  - **WCAG:** no strict failure, because the decoration is short and user-triggered, but it hurt readability (1.4.3 in spirit).
  - **Fix:** a "party stage" with `overflow: clip` holds the confetti layer, so pieces can't reach any text. The status message sits below the stage.
  - **Takeaways:** check what decoration *covers*, not just what it moves past. In forced colours, decoration and text often become the very same colour. A calm version that holds still makes an overlap last longer, not shorter.

- **Tip:** make the calm version the default and add motion inside `@media (prefers-reduced-motion: no-preference)`. If anything goes wrong, users get the calm version, not motion they didn't ask for.

- **Tip:** on a button that updates a `role="status"` region, VoiceOver (Safari and Chrome) finishes reading the button first and then reads only the *latest* message, so spamming the button doesn't queue up messages. NVDA stops reading the button as soon as you press and reads the new message straight away. Neither piles up messages, so there was no need to throttle them.

## Day 11 · Rate the glögg

- **Mistake:** each star radio got its name from a `<span class="visually-hidden">1 star</span>` inside its label. The name was right, but the hidden text was still text on the page. VoiceOver (Safari and Chrome) stopped on it between the stars and read the name a second time. NVDA in browse mode said "radio button, not checked" and only read "2 stars" on the next Down arrow. The label's `display: grid` and the span's `position: absolute` split the radio and its text onto separate "lines" for the screen reader.
  - **WCAG:** no failure (the name, role and state were correct, 4.1.2 Name, Role, Value), but every star took two stops.
  - **Fix:** `aria-label="1 star"` on each radio, and the span removed.
  - **Takeaways:** visually hidden text is still *content*, not only a name. Screen readers in browse mode read it as text. In the accessibility tree, look for a `StaticText` next to a control that repeats its name. Layout CSS (grid, absolute positioning) changes how screen readers group a control with its text.

- **Watch out (caught before shipping):** our shared `.visually-hidden` has `:not(:focus)`, so the skip link can appear when focused. On a radio, that would have made the input pop into view on focus.
  - **WCAG:** none, but a visual glitch on every keypress.
  - **Fix:** a transparent radio (`opacity: 0`) covering the star, with a real `outline` on the label through `:has(.rating__input:focus-visible)`.
  - **Takeaway:** check what a shared utility class does on focus before using it on a focusable element.

- **Watch out (caught before shipping):** the obvious star colour, saffron, is only 1.61:1 on the cream card, so a filled star would barely differ from an empty one.
  - **WCAG:** 1.4.11 Non-text Contrast
  - **Fix:** the filled star is saffron-ink in light mode (5.61:1), and the state is shown by shape (filled vs hollow).

- **Tip:** with no radio checked, Shift+Tab into a group lands on the first radio in Chrome (as in the APG pattern) and on the last in Safari. Both are allowed. Once a radio is checked, every browser lands on it.

- **Tip:** NVDA's Swedish voice spelled out `<span lang="sv">glögg</span>` letter by letter ("g-l-ö-g-g"). The markup works, because the voice switched. "Lussekatter" on the hub is read normally by the same voice, so it's a quirk of this word in this voice, not of the markup.

## Day 14 · Christmas menu

- **Mistake:** the AI hid the tablist with the `hidden` attribute for when JavaScript doesn't run, but its CSS gave the tablist `display: flex`. Author CSS beats the browser's built-in `[hidden] { display: none }`, so without JS the tabs showed anyway: `role="tab"` buttons that did nothing, with a hover effect.
  - **WCAG:** 4.1.2 Name, Role, Value (tabs exposed that don't work)
  - **Fix:** `[hidden]:not([hidden="until-found"]) { display: none !important; }` in `shared/base.css`, so every build is protected.
  - **Takeaways:** `hidden` is only a default style, and any `display` rule overrides it. Test the "without JavaScript" state for real instead of trusting the markup.

- **Mistake:** the course name was only on the tab. At 400% zoom the selected tab scrolled out of view, so the panel was just a list of dishes with no clue which course it was. Only the panel's colour edge hinted at it.
  - **WCAG:** 1.3.1 Info and Relationships, related to 2.4.6 Headings and Labels and 1.4.1 Use of Color
  - **Fix:** every panel starts with a visible `h2` naming its course.
  - **Takeaways:** the link between a tab and its panel is visual: they sit next to each other. When zoom or reflow pulls them apart, the panel needs its own label. 400% zoom is narrow *and short*, unlike a phone in portrait, and screen magnifiers don't trigger media queries at all, so always show the label instead of using a media query.

- **My question:** should the tablist, panels and wrapper be more semantic than `div`? No. A `role` replaces the element's own semantics, so `<section role="tabpanel">` or `<ul role="tablist">` sounds exactly like a div. A layout-only wrapper should stay a div, because a named `<section>` would add a landmark that repeats `main` and the `h1`.
  - **Takeaway:** "native first" mattered for the *tabs*: real `<button>`s gave us focus, Enter and Space, and forced colours handling for free.

- **Tip:** on a Mac laptop, Home and End are Fn+Left and Fn+Right. Cmd+Left is a different shortcut (back in Chrome), so the tab script ignores arrows pressed with Cmd, Ctrl or Alt.

## Day 15 · Wish list

- **Mistake:** the AI expected the empty-input error to be silent when you press Enter in the input, because focus doesn't move. So it made the error an `aria-live` region as well as the input's `aria-describedby`. VoiceOver + Safari and NVDA + Chrome both read the focused input again when its `aria-invalid` and description changed, and then the live region read the error a second time.
  - **WCAG:** no failure, but every error was heard twice (related to 3.3.1 Error Identification and 4.1.3 Status Messages)
  - **Fix:** removed `aria-live`. `aria-invalid` + `aria-describedby` cover Enter (the focused input is read again) and clicking Add wish (focus moves to the input).
  - **Takeaway:** don't add a live region because you *expect* silence. Test first. An extra announcement is a bug too.

- **Mistake:** when the only wish was removed, focus went to the input. NVDA switched to focus mode, as it does in every edit field. The status "Removed … Your wish list is empty." was never heard (probably dropped during the mode switch, not proven), and the arrow keys only said "blank", so it felt like being stuck until Tab, Esc or NVDA+Space.
  - **WCAG:** 4.1.3 Status Messages (the status wasn't heard), related to 2.4.3 Focus Order
  - **Fix:** focus goes to the list's `h2` with `tabindex="-1"`. NVDA stays in browse mode, the status is heard, and Down arrow reads the empty message.
  - **Takeaway:** moving focus into an edit field changes how NVDA's arrow keys work. That's expected when you're filling in a form, like after Add, but a surprise when you were browsing a list.

- **Tip:** after Remove, VoiceOver + Safari reads the new focus first and then the status message. NVDA + Chrome reads the status first and then the new focus. Both read everything, and the page can't control the order.

- **Tip:** in Safari, VoiceOver sometimes draws its cursor in the wrong place after an item is removed: on the next row, or on the empty spot where the item was. Real focus, speech and VO+Right navigation were all correct, and removing before or after moving focus made no difference. NVDA + Chrome placed its highlight correctly.
  - **Takeaways:** VoiceOver's cursor rectangle isn't the page's focus. Check where focus really is with Tab or VO+Right before "fixing" it. Safari doesn't paint the page's focus styles in an inactive window, so a screenshot taken there shows only VoiceOver's ring, which helps tell the two apart.

- **Tip:** in a real Windows contrast theme, a colour emoji like 🎁 is drawn as a monochrome outline in the theme's text colour. Chrome's emulation on a Mac kept it in colour.

## Day 16 · Gift reveal

- **Mistake:** the AI put `autofocus` on the Close button at the bottom of a modal dialog. At 400% zoom the dialog was taller than the window and scrolled inside itself, so focusing Close scrolled it to the bottom, with the heading out of view. The AI's first fix, `tabindex="-1"` and `autofocus` on the `h2`, solved the zoom problem but made NVDA say the title four times: as the dialog name, twice as the focused heading, and once more as it read on.
  - **WCAG:** no clear failure, but it works against 1.4.10 Reflow and 2.4.3 Focus Order
  - **Fix:** the script focuses the dialog itself (`tabindex="-1"`) and sets `scrollTop = 0`. It opens at its top, NVDA says the title twice instead of four times, and VoiceOver reads the name and then the heading.
  - **NVDA + Chrome, before and after** (a new line is a pause, brackets mean NVDA read on by itself; the full transcripts are in the day's `NOTES.md`):
    ```text
    Heading focused:
    Woolly mittens!
    dialog
    From Grandma (the paragraph)
    Woolly mittens!
    heading level 2
    Woolly mittens!
    heading level 2 Woolly mittens! From Grandma (the rest of the card)

    Dialog focused:
    Woolly mittens!
    heading level 2
    Woolly mittens!
    From Grandma (the rest of the card)
    ```
  - **Takeaway:** the APG advice is to focus the first control unless that would scroll the start of the content out of view, and then to focus something static at the top. For a short dialog that's mostly something to read, the dialog itself can be that static element. Check both 400% zoom and NVDA before choosing.

- **Mistake:** the AI added `aria-describedby` on the dialog, pointing to its paragraph, so the content would be read on open. NVDA read it straight after "dialog" with no pause, and later read it again. Removing it made no difference in NVDA, because NVDA reads a dialog's text by itself when focus moves in. VoiceOver didn't read the description at all.
  - **WCAG:** no failure, but it was redundant in NVDA and did nothing in VoiceOver (related to 4.1.2 Name, Role, Value)
  - **Fix:** removed `aria-describedby`. The double reading really came from focusing the heading.
  - **Takeaway:** as on day 15, an extra announcement added "to be safe" made things wordier. Add one only after testing shows it's needed. And when something is read twice, find out which part causes it before removing anything.

- **Mistake:** in forced colours, the AI set the colours of a drawing inside a button to `CanvasText`. Windows uses `ButtonText` inside buttons. A system colour the author wrote is left alone, but the button's other colours are forced to `ButtonText`, so in a yellow-on-black theme the bow was white and everything else in the button was yellow.
  - **WCAG:** no failure (the bow is decorative), but it doesn't respect the user's theme
  - **Fix:** `ButtonFace` and `ButtonText` for anything drawn inside a button.
  - **Takeaway:** Chrome's forced colours emulation uses white for both `CanvasText` and `ButtonText`, so this only shows in a real Windows theme with different button colours.

- **Tip:** Chrome ignores `autofocus` on a `<dialog>` element itself and focuses its first focusable child instead, even when the dialog has `tabindex="-1"`. To focus the dialog, call `dialog.focus()` after `showModal()`.

- **Tip:** in Safari, a mouse click doesn't focus a button. A native `<dialog>` tries to give focus back to whatever had it before it opened, which after a click is `<body>`. Remember the button that opened the dialog and focus it in the `close` event.

- **Tip:** without a `tabindex`, Safari and Firefox on Mac made a modal `<dialog>` itself a tab stop (reached by Shift+Tab from its first control), at 100% and at 400% zoom. Chrome didn't. It isn't because the dialog scrolls, which was the AI's first guess. `tabindex="-1"` on the dialog removes the tab stop.

- **Tip:** in a real Windows contrast theme, 🐭 and 🎄 were drawn as monochrome outlines, but 🧤 stayed in colour.

## Day 17 · Break countdown

- **Mistake:** the AI put the time left in a `<time datetime="P1DT5H12M30S">` inside the sentence "Only … to go." VoiceOver + Chrome split it into three stops. Safari read it in one go but drew its box around "Only" and "to go", not around the time. Neither browser read the duration `datetime`, so the element cost something and gave nothing back.
  - **WCAG:** no failure (the information is all there, in order), but it made a short sentence harder to read with a screen reader
  - **Fix:** a plain `<span>`. VoiceOver (Safari and Chrome) and NVDA + Chrome now read one sentence.
  - **VoiceOver + Chrome, before and after** (a new line is a VO+Right):
    ```text
    <time>:
    Only
    1 day, 5 hours, 57 minutes and 16 seconds
    to go.

    <span>:
    Only 1 day, 5 hours, 57 minutes and 16 seconds to go.
    ```
  - **Takeaway:** semantic doesn't automatically mean better for the listener. Check what an element really does in each screen reader, and test one variable at a time: removing the styling first, which made no difference, is what pointed at the `<time>`.

- **Mistake:** the AI said, as a fact, that neither VoiceOver nor NVDA reads `datetime` aloud. VoiceOver + Safari does, on a date. The AI also misread Safari screenshots as proof that `<time>` split the sentence in Safari, when it was Chrome that split it.
  - **WCAG:** none, but a wrong claim about screen reader output leads to wrong decisions
  - **Fix:** tested in both browsers:
    ```text
    VoiceOver + Safari:  Friday 18 December at 17:00, 18 december 2026 17:00
    VoiceOver + Chrome:  Friday 18 December at 17:00
    ```
  - **Takeaway:** treat the AI's statements about screen reader output as guesses until they're tested, even when they sound certain.

- **Tip:** my idea of leading zeros to keep a ticking line the same width ("05 hours", "09 seconds") looked better than the AI's suggestions (an invisible figure space, or fixed-width boxes around the numbers), but VoiceOver read the zero as the letter O: "O five", "O nine". We went back to plain numbers and accepted a line that changes width a little.

- **Tip:** with text that changes every second, VoiceOver in Safari often draws its box in the wrong place (offset, or split into several boxes), even around a plain `<span>`. With updates once a minute it behaves better. The speech was right the whole time. Same family as the day 15 tip: the VO box isn't the truth.

- **Tip:** in NVDA browse mode, the text of a `<label>` and the switch inside it are separate items. Space on "Show seconds" does nothing, and the switch toggles from the next item. In VoiceOver, VO+Space on the label text clicks the label, which toggles the switch. Both are normal, and there's nothing to fix.

## Day 18 · God jul toast

- **Mistake:** the toast's wrapper changed from `display: block` to `flex`, and on wide screens to `position: fixed`, through a `:has()` rule that matched the moment the `role="status"` paragraph got its text. VoiceOver + Safari never announced anything. Chrome and NVDA were fine.
  - **WCAG:** 4.1.3 Status Messages
  - **Fix:** the wrapper is always `display: flex` and keeps the same position. Only its edge, padding, background and shadow change when there's a message. Safari now announces every greeting.
  - **Takeaway:** a live region that's in the HTML from page load isn't enough. Its box, and its parent's box, shouldn't change type (`display`, `position`) at the moment its text arrives. If the region is rebuilt, it looks new, and a new region with text already in it isn't announced (the likely cause in WebKit, not proven). Show and hide a toast with paint and spacing, not with layout type.

- **Mistake:** the AI relied on `role="status"` being atomic by default. The message has three text pieces: "Your", a Swedish "God jul" in `<span lang="sv">` and "is on its way to the neighbours!". VoiceOver + Chrome often read only the last one.
  - **WCAG:** 4.1.3 Status Messages (half the message wasn't heard)
  - **Fix:** `aria-atomic="true"`, written out. VoiceOver + Chrome now reads the whole sentence. NVDA never split it.
  - **Takeaway:** a default in the ARIA spec isn't a default in every browser. When a live message is built from more than one piece, especially with a language switch inside, write `aria-atomic="true"`.

- **Tip:** at first, VoiceOver + Chrome didn't announce the same greeting twice in a row, even though the toast visibly popped up again. After the two fixes above, it does. We didn't test which one fixed it.

- **Tip:** NVDA + Chrome reads a polite `role="status"` straight away, cutting off the name of the button you just pressed. The message itself is heard in full, so there's nothing to fix.

- **Tip:** testing one change at a time paid off again. The stable box went in first and fixed Safari and the zoom jump. `aria-atomic` went in second and fixed Chrome. With both changes at once, we wouldn't know which bug each one fixed.

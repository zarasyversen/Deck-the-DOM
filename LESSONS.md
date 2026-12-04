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

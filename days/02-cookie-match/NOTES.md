# 2 December: Cookie match

**Date:** 2 December 2026

## What we built
A dating-app-style profile card for Ginger, a 3-week-old gingerbread cookie. Press **Like** and the heart fills, pops and sparkles burst out around the button. Today's practice was **toggle state** and **reduced motion**.

- **Pattern:** a native `<button aria-pressed>`, following the [APG button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) (toggle button).
- **JS:** a few lines that flip `aria-pressed` on click. CSS reads `[aria-pressed="true"]` for every visual change, so what you see always matches what screen readers hear.

## Decisions
### Mine
- **A funny dating profile for a gingerbread cookie**, not a plain card. The name is "Cookie match".
- **One card, not a swipe stack.** I first wanted 3 stacked profiles with Nope and Like. The AI pointed out that a stack is a different component, because a liked card leaves, so there's no toggle state to practise, and it adds focus management. I kept today on toggle state and reduced motion.
  **Saved for later:** a swipe stack where the next card appears after each choice, with focus management, announcing the next card and an end state.
- **No like count, and no memory after a reload.** Kept it small.
- **With reduced motion, the sparkles still appear**, just without the burst. The delight stays without the movement.
- **A visible "Like" label** on the button, instead of only rewording the intro (option B from the review).
- **A bigger cookie** in the photo. Cuter.

### The AI's (I agreed)
- **A toggle button, not a checkbox.** A like is an action you can undo, not a setting. "Toggle button, selected" fits better than "checkbox, checked". The trade-off: without JS, the button does nothing. A checkbox would have worked without JS, like day 1.
- **The name never changes.** It's always "Like Ginger". The visible label stays "Like" (not "Liked"), and only `aria-pressed` changes. Otherwise screen readers get mixed messages like "Unlike, selected".
- **The visible "Like" is followed by a visually hidden " Ginger".** The name starts with the visible label (2.5.3 Label in Name), so speech users can say "click Like".
- **The state is shown by shape, not colour.** The outline and fill colours are almost the same lightness (1.05:1 in light mode), so you tell liked from not liked by outline vs filled (1.4.1 Use of Color).
- **The label uses `currentColor`**, so it gets the heart's contrast, which also passes 4.5:1 for text.
- **Light mode uses coral-ink, not coral.** Plain coral is only 2.16:1 on linen.
- **Reduced motion is handled by tokens alone.** The heart pop and the sparkle transitions use the duration tokens, which collapse to about 0 in `tokens.css`. Every animation lasts under 1 s, so no pause control is needed.
- **The sparkles start at the centre.** Each sparkle has a `--from` offset pointing back toward the centre. Inside an SVG, `px` in a CSS transform means viewBox units, not screen pixels.
- **The hover scale only applies on devices that can hover** (`@media (hover: hover)`), because `:hover` sticks after a tap on touch screens. This came from the code review.
- **The emoji come from CSS** (`content: attr(data-emoji) / ""`), not from `aria-hidden` spans. That fixes the Safari quirk below. A browser that doesn't support the alt syntax drops the rule, so the emoji just don't show.
- **The cookie is sized by height** (`block-size: 88%`), so it fills the 4:3 photo at any width without overflowing.
- **CSS gotcha, found by the AI:** `base.css` caps every `svg` at `max-inline-size: 100%`. That squashed the sparkle layer, which is bigger than the button, so it uses `max-inline-size: none`.

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| JS | Used `var` | `const` and arrow functions | There's no reason for `var`. Classic scripts support modern syntax; only ES modules fail from `file://`. |
| JS | Found the button by its CSS class (`.heart`) | A data attribute, `[data-toggle-button]` | Classes are for styling. Renaming one to restyle the button would silently break the behaviour. |
| Workflow | Wrote long explanatory comments in the HTML, CSS, JS and tokens | Minimal comments, with the reasoning in NOTES.md | The comments bloated the files, and NOTES.md is where I want to learn from. |
| Design | Drew the cookie small in the photo | A cookie that fills most of the photo | It looks cuter. |

## What AI got wrong for accessibility
- **Mistake:** the intro said "Press the heart to like this profile", but the button had no visible text and was named "Like Ginger". A speech-input user saying "click heart" got nothing, and a screen reader user heard about a "heart" that no control was called.
  - **WCAG:** 1.3.3 Sensory Characteristics (instructions that rely on shape), related to 2.5.3 Label in Name.
  - **Fix:** added a visible "Like" label to the button and reworded the intro to "Press Like to match", using the control's real name.
  - **Caught by:** code review (subagent)
- **Mistake:** in forced colours, the liked heart used `Highlight` on the button's `ButtonFace` background. Windows only guarantees that `Highlight` contrasts with `HighlightText`, so in some themes the filled heart could disappear. Chrome's emulation looked fine, which hid the problem.
  - **WCAG:** 1.4.11 Non-text Contrast (in a contrast theme).
  - **Fix:** both states use `ButtonText`. The state still shows, because it's carried by shape.
  - **Caught by:** code review (subagent)
- **Mistake:** each fact started with a decorative emoji in `<span aria-hidden="true">`. VoiceOver + Safari skipped the whole list with VO+Right. VoiceOver + Chrome and NVDA + Chrome read it fine.
  - **WCAG:** 1.3.1 Info and Relationships (the list content was lost in Safari)
  - **Fix:** the emoji moved to CSS, `li::before { content: attr(data-emoji) / ""; }`. The empty alt text after the `/` keeps them silent, and nothing hidden is left in the DOM.
  - **How we found the cause:** a scratch test page with one change per variant. It's only a problem when the hidden element comes *first* in the item. Emoji at the end worked, and so did CSS. Swapping `<span>` for `<i>`, wrapping the text in its own span, and removing the space after the emoji did not help. The AI's guess (the space) was wrong.
  - **Takeaway:** `aria-hidden` at the start of a list item can hide the whole item from VoiceOver + Safari. Decorative icons belong in CSS with empty alt text. Test one variable at a time instead of guessing.
  - **Caught by:** me (VoiceOver + Safari testing)

(Copy each lesson to `LESSONS.md` too.)

## Contrast
| Pair | Light | Dark |
|---|---|---|
| Heart + "Like", not liked, on the button | 5.51 | 7.89 |
| Heart + "Like", liked, on the button | 5.24 | 6.02 |
| Outline colour vs fill colour | 1.05 | 1.31 |
| Focus ring on the card | 5.73 | 7.31 |
| Button border | decorative | decorative |

## Test checklist
- [x] **Keyboard:** Tab reaches Like, Enter and Space toggle it, and the focus ring is visible around the pill in both themes.
- [x] **VoiceOver + Safari (Mac):** you hear "Like Ginger, toggle button", plus "selected" when it's pressed. The name stays the same, and nothing is read from the SVGs or emoji. The facts are announced as a list of 3.
- [x] **NVDA + Chrome (Windows):** you hear "Like Ginger, toggle button, not pressed", then "pressed" after Space or Enter. The facts are announced as a list of 3.
- [x] **Label in Name (accessibility tree):** the button's name is "Like Ginger" and starts with the visible "Like".
- [x] **Reduced motion:** no pop and no burst. The heart fills instantly and the sparkles just appear.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll, and the sparkles don't cover the text.
- [x] **Contrast:** checked in both light and dark mode (see the table above).
- [x] **Targets:** the button is at least 56 px tall.
- [x] **Forced colours:** a real Windows contrast theme *and* Chrome's emulation. Liked (filled) and not liked (outline) are clearly different, and the focus ring is visible.
- [x] **Touch (Chrome DevTools device mode):** after a tap, the button doesn't stay enlarged.
- [x] **Hex audit (Claude runs it):** clean.
- [x] **Page:** `lang="en"`, the title is "2 December: Cookie match · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works. Door 2 on the hub opens the build.

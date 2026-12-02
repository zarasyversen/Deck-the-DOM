# NN December: Component name

**Date:** NN December 2026

## What we built
A short description of the component, plus the native element or ARIA pattern it uses.

## Decisions
### Mine
Choices I made, including picking between options the AI offered.
-

### The AI's (I agreed)
Choices the AI proposed that I accepted as they were.
-

## Where I corrected the AI
Anything I changed or pushed back on, in any area: accessibility, JS, CSS, design, scope or workflow.
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| | | | |

## What AI got wrong for accessibility
- **Mistake:**
  - **WCAG:** (for example 4.1.2 Name, Role, Value)
  - **Fix:**
  - **Caught by:** me / code review / testing

(Copy each lesson to `LESSONS.md` too.)

## Test checklist
- [ ] **Keyboard:** everything works with Tab, Shift+Tab, Enter and Space (plus arrows or Esc where the pattern expects them). Focus is always visible and the focus order makes sense.
- [ ] **VoiceOver + Safari (Mac):** names, roles and states are announced, and state changes are heard.
- [ ] **NVDA + Chrome (Windows):** the same, in browse mode and focus mode.
- [ ] **Reduced motion:** animation is removed or softened. Anything that moves for more than 5 s has a pause control.
- [ ] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll.
- [ ] **Contrast:** text has at least 4.5:1 and UI parts and graphics at least 3:1, in both light and dark mode.
- [ ] **Targets:** every target is at least 24×24 px.
- [ ] **Forced colours:** in Windows High Contrast (or emulated in DevTools), boundaries, icons and focus are still visible.
- [ ] **Hex audit (Claude runs it):** the grep in `CLAUDE.md` finds nothing in this folder.
- [ ] **Page:** `lang="en"`, the title is "D December: Name · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.

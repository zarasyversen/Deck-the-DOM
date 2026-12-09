# Deck the DOM

## What this is
My personal advent calendar of small builds. From 1 to 18 December 2026, I build one small, cute and accessible UI component on each build day, with Claude Code. On Thursdays I only do a mini build. Weekends are away from the keyboard: their doors aren't links, and their labels start with "Weekend: " followed by something cozy.

The goals:
- Get confident building with AI.
- Have fun making cute things.
- Learn where AI gets accessibility wrong, and collect those lessons in `LESSONS.md`.

## Structure
- `index.html`, `style.css` and `app.js` make up the hub: an advent calendar page where each door links to that day's build.
- `days/01-lamp-toggle/`, `days/02-cookie-match/` and so on: one folder per build, each with its own `index.html`, `style.css` and `NOTES.md`, plus an `app.js` only when the build needs JavaScript.
- `shared/tokens.css` holds shared colours, fonts and spacing, so every build looks like part of the same family.
- `shared/base.css` holds the shared reset, focus ring, `.visually-hidden`, `.skip-link`, `.back-link` and the `.switch` component (`<input type="checkbox" role="switch" class="switch">`). Every page loads `tokens.css`, then `base.css`, then its own `style.css`.
- Every build page follows the template: the title is "1 December: Name · Deck the DOM", matching the hub door's link text, and a date eyebrow sits above the `h1`. The "Back to the calendar" link goes in a `<footer>` after `<main>`, so the content is heard first.
- `days/_template/` is the starter for each build. Copy it to `days/NN-name/`, where NN is the **date**, for example `03-candy-cane-focus`.
- `LESSONS.md` is a running list of accessibility mistakes AI made and how I fixed them.

## Tech
- Plain HTML, CSS and vanilla JavaScript. No framework, no build step and no npm packages unless I say yes first.
- Every build works on its own when its folder is opened in a browser.
- Prefer modern CSS (custom properties, grid, `:has()`, `@media (prefers-*)`) over JavaScript for anything visual.
- Use classic `<script defer>`, never `type="module"`, because ES modules don't load from `file://`.
- JavaScript finds elements by `data-*` attributes, never by styling classes. Classes are for CSS, so renaming one for styling can't break the JS.

## Colours and tokens
- Use CSS variables only. Never hard-code a colour value (hex, `rgb()`, `hsl()` or a named colour) anywhere except `shared/tokens.css`. This includes inline SVG: use `currentColor` or a variable.
- Tokens come in two layers. The **palette primitives** (`--saffron`, `--coral-ink` and so on) are only used inside `tokens.css`. Builds use the **semantic tokens** (`--color-text`, `--color-surface`, `--color-focus`, `--color-festive-N-bg` and so on).
- Dark mode and reduced motion are switched in `tokens.css` alone. Builds shouldn't need their own `prefers-color-scheme` colour overrides.
- If a new colour is needed, add a semantic token to `tokens.css` for both light and dark mode, with its contrast ratio in a comment.
- Use the spacing, radius, font-size and duration tokens instead of magic numbers wherever one fits.
- Hex audit, which should print nothing:
  `grep -rnE '#[0-9a-fA-F]{3,8}\b' --include='*.css' --include='*.html' --include='*.js' . | grep -v shared/tokens.css`

## Look and feel
- Cute and cozy with a Christmas feel: soft shapes, warm colours, small moments of delight.
- My palette: #F6BD60 (saffron), #F7EDE2 (linen), #F5CAC3 (pale pink), #84A59D (sage), #F28482 (coral), #424B54 (slate), #B38D97 (mauve), #D5ACA9 (dusty rose), #EBCFB2 (sand), #C5BAAF (warm grey).
- Many of these are too light for text. Use darker shades derived from them wherever contrast matters.
- Light and dark mode via `prefers-color-scheme`.

## Accessibility (non-negotiable, WCAG 2.2 AA)
I'm a certified Web Accessibility Specialist and I test every build.
- Use native elements first (`button`, `details`, `dialog`, `input`). Use ARIA only when there's no native option, and then follow the ARIA Authoring Practices pattern.
- Everything works with a keyboard alone, with a visible focus indicator.
- Names, roles and states are exposed correctly to screen readers.
- Text contrast at least 4.5:1, UI and graphics at least 3:1, targets at least 24×24 px.
- Respect `prefers-reduced-motion`. Anything that moves for more than 5 seconds needs a pause control.
- Works at 320 px wide and at 400% zoom.
- `lang="en"` on every page, and a sensible heading structure and page title.

## How I test
- Screen readers: VoiceOver + Safari on Mac, and NVDA + Chrome on Windows.
- Forced colours: a real Windows contrast theme and Chrome's emulation.
- I can't test speech input (Voice Control). For Label in Name, I check the accessible name in the accessibility tree instead.
- Touch: Chrome DevTools device mode, which emulates touch and `hover: none`.
- Claude runs the hex audit and the contrast calculations before handing over, so they aren't on my manual test list.

## How each build day works
1. I tell you the component. You propose a short plan and wait for my go-ahead.
2. Build it in one small step if possible.
3. Tell me what to test: keyboard, screen reader, reduced motion, zoom.
4. Help me write `NOTES.md` for the day: what we built, what you got wrong for accessibility, and how we fixed it. Add each lesson to `LESSONS.md` too.
5. Link the build from its door in the hub: swap the door's `<div class="door__inner">` for `<a class="door__inner" href="days/NN-name/index.html">` and replace "Not open yet" with the build name. On Thursdays, start the label with "Mini: ".

## How to work with me
- Plan first, then small steps.
- Explain decisions in a sentence or two. I want to learn, not just receive code.
- Ask before adding files, dependencies or features I didn't ask for.

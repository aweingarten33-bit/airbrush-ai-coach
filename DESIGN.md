# Design

The reader has just heard a frightening word. The page should feel like a quiet room where someone tells them the truth.

## The idea

**White powder on a navy table.** One material carries the site, and everything else stays quiet:

1. A finger writes the opening question in the powder. The page does the writing. Nobody is asked to touch it, and nothing depends on it.
2. The powder names, very large. The one in the middle of the screen lights up, and the picture beside it turns to dust and becomes the next.
3. The award that was later cut. Scrolling draws the line through the number while the reader sees what really happened.
4. The hosts' voices. Powder on a dark plate dances into a different figure for each of them, driven by the real recording.

A new effect has to be made of the same powder, or it doesn't go in. No glowing orbs.

## Type

- Newsreader for headings, powder names and anything said to the reader. Archivo for reading and controls. The handwriting is drawn only in the powder and is never a third family.
- Sizes are fluid, with `clamp()`. Body is 17 to 18 px or more. Lines stay under about 75 characters.
- Sentence case. No small label above a heading. No single word in a headline singled out by colour or italics.

## Colour

All colours are OKLCH variables in `src/styles.css`. White page, one navy, a pale blue surface, and one amber that belongs to a single button: "Tell us what happened". Amber is used for nothing else that can be pressed.

## Layout

- Left aligned. Wide type against calm space.
- Dotted lines separate rows. Rounded boxes are for pictures and for the one box that says what to do next.
- Never a grid of identical cards, a wall of logos, a carousel or a floating blob.

## Motion

- Motion answers one question: what changed? If it can't, leave it out.
- Use what the browser does by itself: CSS transitions, `animation-timeline: view()` and `IntersectionObserver`. The powder is WebGL through OGL, loaded after the page is readable, and it stops when nothing moves. No animation library and no scroll hijacking. Many readers are ill, older or on slow phones.
- Curve `cubic-bezier(0.23, 1, 0.32, 1)`. Controls answer in under 300 ms.
- Every effect has a finished still state without JavaScript and under `prefers-reduced-motion`.

## Before it ships

Look at it in a real browser at 390 and 1440 pixels wide. Check contrast (4.5 to 1 for text), keyboard focus, touch targets of 44 px, no sideways scrolling and no layout jumps.

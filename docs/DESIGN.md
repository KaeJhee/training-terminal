# Design principles

The look is the **Ghost HUD**, shared with the other Ghost Suite tools: a calm, dark instrument panel. The code is the source of exact values: the tokens at the top of `src/index.template.html`, and `docs/v5/READER.md` for the book reader.

## Look

- **Stage and panels.** Near-black blue-green stage, slightly lighter panels, 1 px teal-grey borders, square corners with corner ticks. No rounded cards, no new decorative gradients; shadows only on overlays.
- **Type.** Monospace for the terminal, labels, numbers and code; DM Sans (`--sans`) for longer reading text. Labels are small, uppercase and letter-spaced.
- **Colours have fixed meanings.** Teal and amber also mark tiers, always beside the tier's name. Use the tokens (`hsl(var(--h-up))`), never a raw hex value.

| Token | Means |
|---|---|
| `--h-up` teal | correct, done, live |
| `--h-down` crimson | wrong |
| `--h-amber` | active, the thing to look at |
| `--h-hit` green | hit, passed |
| `--h-violet`, `--h-magenta` | tiers |
| `--h-blue` | Absolute Beginner, daily drill |
| `--h-fg`, `--h-muted`, `--h-dim` | text, in falling weight |

- **Two themes, one design.** Every change works in the dark theme (`ghost`) and in `paper`. Both sets of tokens exist; a new token needs both.
- **Glow only on live things.** If everything glows, nothing does.

## Motion

- Motion explains a change: a tier opens, a book draws in, a value moves. It is never there to fill time.
- It goes through `GhostMotion`: `full`, `reduced` (fades only) and `off`. Every tween also snaps to its end state on a timer, because background tabs pause animation frames.
- Nothing waits for an animation: typing, grading and focus go on at once.

## Layout

- Design at 375 px first, then 1280. Nothing scrolls sideways at 320 px except code inside its own box.
- The phone terminal has 41 columns. Beginner code lines have at most 37 characters.
- Touch targets in the reader are 44 px high at 1000 px and below. The phone keyboard must not cover the button that is needed next.
- Pictures are HTML or SVG, not canvas, so text stays text and follows the theme.

## Everybody can use it

- Text contrast at least 4.5:1 in both themes, control outlines 3:1. `--h-control` is the token for the outline of a control; `--h-border-strong` is for panels (`tests/page_rows.mjs`, `outlines`). Colour is never the only sign: add a word or a mark.
- Everything works by keyboard. Focus is visible and returns to where it came from.
- One step makes one screen-reader message. Symbols are read as words ("semicolon", not `;`).

## Words

- Product voice: direct, no padding, "why" after "what".
- Beginner and book voice: a friendly coach in a garage, calm, exact, on the learner's side. Short sentences, one everyday comparison per idea. Say what is right first. Never "simply", "obviously", "easy". Rules and banned words: `docs/v5/LEARNING.md` section 7.

## Before you call it done

Look at it yourself at 375 and 1280 px, in both themes, with motion `full` and `reduced` (the `verify` skill, step 2).

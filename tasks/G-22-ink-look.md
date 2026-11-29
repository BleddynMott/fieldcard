# G-22 INK in the theatre's look: the board and lamps lit, not flat

## Restart point (update after every step)

- **Done:** his words recorded (29 Nov). Nothing drawn or built.
- **Next (a new chat, with G-21 Part C):** look at INK's screens at 390 by 720 beside two games he has liked the look of (Pair's shadow screen, Repeat's wall of lamps); draw options on one page; stop for his pick.

Size: project, and why: it restyles one game's every screen (opening, play, three guesses, reveal) and its lamps, which the four inks share with no other game; options are drawn and picked before anything is built ([[feedback-compare-by-screen]] in memory: one page, options by screen with ids).

## His words, 29 Nov (as written)

> in next slice i also want you to make the INK's screen mathc a bit more of the style as well as lamps are a bit flat

## Spec

- **The standard:** `design/DESIGN.md`, "The design language": every new thing is a machine that stands on the stage, hangs in it or is set into the stage front; it casts a shadow, and its light falls on the floor, the back cloth and its neighbours. His memory notes: lit scenes with depth, light and detail, not flat shapes; try a look on 2 or 3 screens first.
- **What to draw:** the pale word board as a thing on the stage (hung or standing, lit by its own `--ink` light, its shadow and spill), and the four ink lamps as lamps (glass, a brass rim, lit from inside, their light on the stage front and the thumb's area), in the same build as the stage's other lamps (`BigLamp`, `Bulb`, `SoundLamp`). The four inks stay paint colours and never a state (DESIGN.md).
- **Options page:** `design/directions/ink-g22.html`, INK's play screen and its reveal, two or three options each with ids, beside today's screen.
- **After his pick:** build it on `src/screens/Ink.svelte` and `src/components/ink/`; every value a token in `design/tokens.css`; nothing outside INK restyled.

## Named checks, fixed before work

1. Options: the page rendered at 390 by 720 for each screen and looked at; his pick recorded.
2. Build: `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → `play-checks: 12 passed` (`ink.play.mjs` among them); INK's opening, play, G1, G2, G3 and reveal looked at, 390 by 720, before and after. One fresh-context review, CI first.

Signed:
Merge:
User can now:

## Log

- 29 Nov. His words recorded on `g20-eight`. Nothing drawn.

## Rulings

Mine, under K03. Numbering runs on from G-21 (194 to 200).

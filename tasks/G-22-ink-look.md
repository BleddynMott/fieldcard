# G-22 INK in the theatre's look: the board and lamps lit, not flat

## Restart point (update after every step)

- **Done:** his words recorded (29 Nov). Options drawn on `design/directions/ink-g22.html` (29 Nov): play I1 to I3, reveal J1 to J3, beside today's INK and Pair's and Repeat's screens. Nothing built; `src/` untouched.
- **Next:** stop for his pick (my pick: I1 J2, ruling 208). After it: build on `src/screens/Ink.svelte` and `src/components/ink/`, new paints as tokens, then check 2.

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
- 29 Nov. **The options page: `design/directions/ink-g22.html`** (branch `g21c-g22`). Nothing in the app changed. First, today's INK looked at by headless Chrome at 390 by 720 (card 43: opening, play at word 3, the G1 guess, the reveal) beside Pair's shadow screen and Repeat's wall of lamps: INK is the one game with no stage (no back cloth, floor, curtains or house), its board a cream card in a brass edge, its lamps four discs with one shine each. Those four screens are on the page as pictures (`design/directions/ink-g22/*.jpg`); the options are drawn as svg with the card's own tokens, text classes and self-hosted typefaces, and new paints written literally (ruling 207). **Ids, play** (the word, the twelve bulbs and the line kept): **I1** the board hung on chains from a batten, a dark wooden frame with brass corners, the twelve set into its foot, one hooded lamp over it, its shadow on the back cloth; lamps: domed glass in a screwed brass bezel, a lens's rings and a filament in the glass, each one's colour falling down the stage front to the thumb. **I2** the board a canvas flat standing on the boards, lit from the stage edge, its shadow climbing the back cloth; lamps: cut-glass jewels in knurled brass rings, throwing rays. **I3** the act-card frame: a brass frame under a red border, cards stacked, the word on a split flap, two small hoods on brackets; lamps: glass domes standing in cast-iron collars with four bolts. **Ids, reveal** (Find's dial, the title, the footlights and the result kept as drawn by the app; the footlights stand on the stage's top sill): **J1** the dial standing on INK's boards under a spot, curtains either side. **J2** the hung board turned over on its pivots, the dial set into its plank back, the same hood over it. **J3** J1 with the house's heads in front, INK's light on their rims.
  - **Check 1, what I saw:** the page rendered in headless Chrome at 1700 wide on vite; each of the six phones captured at 390 by 720 and looked at; **no page error**; the four typefaces loaded (Bungee, Doto, Outfit). Two fixing passes on what I saw: the paper's grain read as static and the lit lamp's glass as white (grain finer and lighter, the lit glass kept its colour); I3's hoods floated beside the chains (now on brackets from the frame); I2's shadow did not read (the rising light on the back cloth made stronger); J3's heads were lost under the shade (drawn over it). The word budget is today's: 4 words on a play screen (plus the word and the tag), today's reveal words unchanged.
  - Checks: `ci-checks: all passed` · `design-check: pass`. No review: a design page, as G-21's (check 1 is the page check above). His pick not yet recorded.

## Rulings

Mine, under K03. Numbering runs on from G-21 (194 to 200); 201 to 205 are kept for G-21's Part C.

206. **Only play and the reveal are drawn.** The opening (the sign and the dim example) follows the play pick, and G1 and G3's guess screens follow the reveal pick, since they share its board and its dial. G2 (the drawing on the house) is the read's `Draw` and is not restyled here (DESIGN.md Don't 5). To overrule: "draw the opening too".
207. **The page draws the options in svg with the card's tokens and text classes linked from `design/tokens.css` and `src/stage.css`**, and the new paints (each ink's light and deep glass, the frame's wood, the iron) written literally, as direction pages are exempt; the build adds them as tokens. Find's dial, the footlights and the result are redrawn on the page to the app's geometry, not changed. To overrule: name it.
208. **My pick is I1 and J2**: one hung board and one hood is the plainest machine that reads as INK, its lamps are Repeat's round lamps built up with a lens and a spill, and J2 keeps the same board for the reveal, so INK is one object from the first word to the result. I3's flap is the most tactile but its split runs through the word read at speed. To overrule: his ids.

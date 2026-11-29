# G-05 The grounding: the picked look as tokens, a design file and shared pieces

## Restart point (update after every step)

- **Done:** G-05, committed `cca36f5`; its review is in the Log when it lands. The live restart point is now at the top of `tasks/G-06-home.md`.
- **Done so far:** tokens, `DESIGN.md`, `PICK.md`, 30 shared pieces, the bench, the browser harness. Review next.
- **Next after G-05:** G-06 Home and the card's order (`tasks/G-06-home.md`), then one task file per screen in card order: Stop, Count, Repeat, Long jump, Hide and Seek, Pair, Sort, the graph read, Find yourself, the scorecard.
- **His brief for the whole run** is quoted in "The brief" below. He is away; rulings are numbered at the bottom.

Size: project, and why: it replaces the picked look's tokens and `DESIGN.md`, and every later screen is built from it. No interview (he is away and said so): G-04's picked page, its Rulings and G-02b's Rules are the spec.

## The brief (his words, 27 Nov, in short)

"Build the real game in the picked look, as far as you can get on your own. I am away for a few hours. Do not stop to ask me things. Where you would ask, make the call yourself, write it as a numbered ruling in the task file with your reason, and carry on."

G-05 is his step 1: "Move the picked look into design/tokens.css ... named by job ... The mock-up page writes values literally; the app must not. Rewrite design/DESIGN.md for this look ... Update design/PICK.md to say what was picked, in my words from G-04. Build the shared pieces once, as components, from the mock-up's own drawing code: the house and its cards, the bulb bar, big lamps, flap numbers, the rail and its lamp, curtains, the stage, buttons, titles."

Not granted: push, pull request, merge into main; touching `../daily-game-rules`, `g04-look` or `g02b-rules`; changing a signed rule's numbers in `config/games.json`; anything under `.method/`; a dependency a task can be done without.

## Spec

1. **Tokens.** `design/tokens.css` holds every colour, typeface, type size, weight, tracking, radius, line width, shadow and duration that the picked page's studio screens use, named by job: you, the crowd, each game's stage light, brass, curtain, bulb on and off, flap, seat, floor, beam. The old Sports day tokens stay in one marked block until G-06 deletes the old screens that use them.
2. **`DESIGN.md`** (60 lines at most, as `design-check.sh` enforces): the design language (ruling 26 and "the aim" in G-04), a row of name, mark and stage-light token for every game and step (Long jump, Hide and Seek, Find yourself and the peek included), the state marks, Do and Don't. What still holds from the old file is kept.
3. **`PICK.md`** says what was picked, in his words from G-04; the Sports day record is kept below it.
4. **Shared pieces,** each a Svelte component in `src/components/stage/`, drawn from the mock-up's own code, with no raw colour, typeface or type size: the stage frame (the dark house, scan lines, vignette, the shared gradients and blurs), the house and its cards, the heads in the pit, the bulb bar, the bulb, the big lamp, the lens lamp, the knob lamp, the flap number, the rail, curtains, the boarded stage, the top stage, the apron, the tag, titles and sub lines, the dot-matrix line, the glowing number, the buttons (one, two, Next), the beam.
5. **A bench page** (`?bench`, preview and dev builds only) shows every shared piece, so a piece can be looked at beside the mock-up.
6. **A browser harness with no new dependency:** headless Chrome driven over its debugging port from Node (`tests/browser/cdp.mjs`), a tap and a drag, a screenshot, and a side-by-side of a mock-up phone and an app screen at 390 by 720.

## Named checks, fixed before work

1. `grep` finds no hex colour, colour function or typeface name in `src/` (this is `design-check.sh` check 1), and `bash scripts/design-check.sh` ends `design-check: pass`.
2. Every colour in the studio part of `design/directions/look-g04-picked.html` that a shared piece draws is a token in `tokens.css` (a script lists the page's colours against the tokens; any that are left out are listed in the Log with the reason).
3. `DESIGN.md` is 60 lines or fewer and has a row for each of: Home, Stop, the peek, Count, keep or switch, double or bank, Repeat, bank or go on, Long jump, Hide and Seek, Pair, Sort, the graph read (Draw, Select, Adjust), Find yourself, Scorecard.
4. The bench page, rendered in headless Chrome at 390 wide, is looked at beside the mock-up's Home, Stop (2), Count keep or switch (5) and Repeat (8a); the Log says what differed.
5. `bash scripts/ci-checks.sh` ends `ci-checks: all passed`.
6. One fresh-context review, graded against this spec, the picked page and `DESIGN.md`; told to report everything; CI first.

Signed: 29 Nov 2026, on pull request #2: his play test of the whole game ("I have tsted teh game and is good") and his "merge all".
Merge: pull request #2 into `main`, 29 Nov 2026 (with G-02 to G-20).
User can now: open `?bench` in a preview build and see every shared piece of the studio look drawn from tokens; read the look's rules in `design/DESIGN.md`.

## Log

- 27 Nov. Read G-04 (restart point, §5, Rulings), the picked page's drawing code, G-02b's Rules, the app and the check scripts. Wrote the spec and named checks above before any code.
- 27 Nov. **Tokens.** `design/tokens.css` rewritten for the studio: 185 tokens named by job. The old Sports day tokens (101) are kept in one marked block for the old screens, until G-06 deletes both.
  - Named check 2: of 147 colours in the picked page's studio code, 118 are tokens. The 29 left out, with the reason: 20 are only in helpers the 27 picked screens do not use (round 4 to 8 drawings: front-facing seats and faces, tin figures, boxes, chains, the warm lamp); 9 are near-blacks and near-whites within a step of a token and rounded to it (`#05020a` to `--pit`, `#12060e` and `#170911` to `--socket`, `#150810` and `#1d0810` to `--row`, `#24121f` and `#2b1626` to `--head`, `#d9fbfb` to `--crowd-pale`, `#ffd9c4` to `--rim-light`).
- 27 Nov. **Shared pieces,** 30 components in `src/components/stage/`, each ported from the picked page's own function (named in its comment): Stage and Defs (the frame, gradients, blurs), House, Card, Heads, Bulb, BulbBar, BigLamp, Lens, Knob, Flap, FlapNumber, Rail, Curtains, Boards, TopStage, Apron, Wash, Shade, Beam, Tag, Title, Dots, Score, Call, Sign, Button, TwoButtons, NextButton. Shared styles in `src/stage.css`; geometry helpers in `src/lib/stage.ts`.
- 27 Nov. **The bench** (`?bench=a` to `d`, preview and dev only) and **the browser harness** (`tests/browser/cdp.mjs`, `shot.mjs`, `scripts/play-checks.sh`): Node's own WebSocket to headless Chrome, no dependency.
- 27 Nov. **Named check 4, looked at side by side** (mock-up left, app right, 390 by 720): board a against Stop's reveal (3), b against keep or switch (5), c against Repeat (8a), d against Count (4). The house, cards, bulb bar, rail, rings, lamps, flaps, curtains, boards, tag, titles and buttons match. What differed: the bench shows 0-to-100 numbers where the mock-up shows 5 · 1 · 5 (ruling 7); title sizes are the nearest of three tokens (ruling 5); the mock-up page's rounded phone corners are its frame, not the screen.
- 27 Nov. `DESIGN.md` rewritten (60 lines); `PICK.md` records the pick in his words, with the Sports day record kept below.
- 27 Nov. Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: 1 passed`.
- 27 Nov. **K05 review, round 1, fresh context** (CI first, by the reviewer, on `cca36f5`: `ci-checks: all passed`, `design-check: pass`, `play-checks: 1 passed`). Told to report everything. **65 findings.**
  - **Moot by the time it landed (1 to 5):** the new shared styles and renamed tokens restyled the old Sports day screens (`.screen`, `.sub`, `--crowd`, the title face). True for one commit; G-06 deleted those screens, their tokens and Bowlby One an hour later. I should have deleted them in the same commit.
  - **Taken:** your card never showed in the house's tallest column (49: a column you stand on now keeps its last row for you); `columns()` guards a range with no width and has tests, `tests/stage.test.ts` (50, 51); a held key no longer fires a button again and again (43); the focus ring shows on the yellow button too (44); the wide button's highlight is the mock-up's 22 (7, 8); the dead `bare` prop and the unused `--line-brass` are gone (26, 47); Score's comment no longer claims a drawn decimal point (11); the harness waits for its own page's load event, times out a silent Chrome, removes its log, and composes side-by-sides at true size (53, 54, 57, 58); `DESIGN.md` gives Home's light as the beam and the wall rings, not yellow (30); `PICK.md` has his condition on the meter back in full, his round 9, 11 and 13 second-pass words, and no label of mine on round 1 (40, 41, 42); the count of pieces is right (61).
  - **Left, with the reason (his to overrule):**
    - 24, 31: **radius.** `CLAUDE.md` and `.claude/rules/design.md` list radius as a token; ruling 4 makes a corner in the drawing geometry, because a browser cannot be relied on to take `rx` from CSS. His to rule; I did not edit `CLAUDE.md`.
    - 38: `config/games.json` still carries the Sports day marks ("notch on a line"). Not a rule's number, but the rules session is editing that file; left for the merge.
    - 63: `design/reference/*.png` are still Sports day and `design-check` still asks for those three names. Redrawn at the end of the run if the screens land.
    - 45, 46: not run on a phone. The press-sink may not show on iOS, and a house of blurred cards may be slow there. Needs his phone.
    - 6, 9, 10, 12, 13, 15, 16, 20, 22: small differences from the mock-up's literals (a teal fringe under a card, 1 px on the scorecard sign's side bulbs, tracking of 1.5 against the token's 2). Within "round to the nearest token".
    - 14: a flap's digit is sized from the flap's height in markup; that is the drawing's scale, not a type size chosen by hand.
    - 17, 18, 19, 21: pieces the picked screens do not use, or that one screen owns (Home's own curtains and audience are in `Home.svelte`).
    - 23: named check 2's script was not committed; the reviewer's own render found four colours without an exact token, all Home's audience, rounded to `--head`, `--crowd-pale` and `--rim-light-2`.
    - 25, 27, 28, 29, 32 to 37, 52, 55, 56, 59, 60, 62, 64, 65: naming, unused-for-now tokens, wording of `DESIGN.md` at its 60-line cap, harness clean-up on a failed start, bench coverage. Listed, not done.
  - **One round.** The fix is small and in files the screen tasks do not edit; it is read again with the first screen's review.

## Rulings

Mine, under K03, because he is away. All reversible; his to overrule by number. The numbering runs on through every task file of this run (G-05 to the scorecard), so one number means one ruling.

1. **Work is committed on `g02-card`** (his "Work on g02-card or a branch off it"). Nothing is pushed.
2. **Two dependencies added: `@fontsource/bungee` and `@fontsource/doto`.** The picked look's titles are Bungee and its numbers are Doto; the build self-hosts its fonts (as it does Outfit and Bowlby One), so the look cannot be drawn without them. Bowlby One leaves with the old screens in G-06.
3. **Every screen is one drawing, 390 by 720,** scaled to fit the phone and centred, on the house's dark. The mock-ups are drawn that way, and it is what makes a screen match its mock-up. On a taller phone the dark shows above and below.
4. **What is a token and what is not.** Colours, typefaces, type sizes, weights, tracking, durations and line widths of the pieces a finger touches (buttons, rails, sockets, rings) are tokens. Where a lamp stands in the 390 by 720 drawing, how big it is and how round its corners are is the drawing's geometry (a corner radius cannot be set from CSS on every phone's browser) and lives in the component (the same line `design-check.sh` already draws: "Markup, SVG geometry ... are not scanned", G-02 R7). Opacity is not in the list he gave and stays in the drawing.
5. **Type sizes round to the nearest token** (the old `DESIGN.md` rule, kept). The mock-ups use titles of 25 to 31; the build has three title sizes.
6. **The rules session has newer rules that are not on this branch** (`../daily-game-rules`, uncommitted: R-19 open track 0 to 100, R-20 every event 0 to 100 and the day's points their sum, R-21 the peek, R-22 Pair as one pick, R-23 Count's look at five). I may not touch that folder. Where a screen needs one of those, I write the smallest function with **the same name and meaning** in a file of my own, `src/lib/rules/for-<game>.ts`, marked as a stand-in, so merging the rules session's work later is a swap of imports, not a rewrite. No existing rule's numbers change.
7. **Scores follow his latest words, not the mock-up's 5 · 1 · 5.** The picked page shows Stop paying 1 to 5. His reply to the rules session the same day: "No idea what the 5 1 5 scoring is?? Surely is just most to least. Sure can do up to 100." So every game shows and stores 0 to 100 (R-19, R-20), and the day's points are their sum.

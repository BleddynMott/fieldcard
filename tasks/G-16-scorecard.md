# G-16 The scorecard

## Restart point (update after every step)

- **Done:** the scorecard in the look (`src/screens/Scorecard.svelte`, `src/components/scorecard/Footlight.svelte`), what it says (`src/lib/rules/for-scorecard.ts`), its tests (`tests/scorecard.test.ts`, `tests/browser/scorecard.play.mjs`), three tokens under the G-16 marker. Named checks 1 to 5 run; see the Log.
- **Next:** his look at it. Then the crowd twin and the badge (left, ruling 118), once something records each player's choices.
- **Rulings:** 110 to 118, at the bottom. 119 is not used.
- **How to look at it:** `VITE_PREVIEW=1 npx vite --port 5316`, then `/?card=43&at=scorecard`.

Size: project, and why: it is the screen that shows how the day added up, and it adds the share text (the only words that leave the game). No interview (he is away): picked screen 21 (`t21`), `tasks/G-06-home.md` spec 4 and rulings 7, 8, 10, 15, `design/DESIGN.md` and G-04 P9 are the spec.

## Spec

1. **The screen is picked screen 21:** the red curtain down, a beam from above, the lit sign holding one big yellow number, one sentence, the Hands and Hunch line, the personality word and its line, the curtain's hem, the stage front, one footlight a game in its stage light with what it paid, and Share.
2. **It reads the day's record and never recomputes it.** `day: DayRecord` is fixed when the card is finished. The big number is `day.score.points`; the sentence is "Better than `day.better` in 100 today."; the line is `day.score.hands` and `day.score.hunch`; the word and its line come from `day.personality`, or nothing shows if it is null.
3. **Nine footlights,** one for each step in `STEPS`, in card order, each in its game's stage light, with what it paid (`day.score.paid`) and a short name of at most six letters. A step that paid 0 or less is a dark lamp with its number still shown; a negative number keeps its minus sign. A step that was left is a dark lamp.
4. **Share** is `shareText(day, card)` in `src/lib/rules/for-scorecard.ts`: plain text, words and numbers only, no link, nothing about the card's contents, three or four lines. The button hands it to the phone's share sheet where there is one, otherwise copies it and says "Copied"; when neither works the text is shown so it can be copied by hand.
5. **Your run** shows as "DAY N" in the dot matrix, from `streakDays`.
6. **Preview builds** have a quiet "Play again" that calls `onagain`.
7. **The machine:** the curtain comes down when the screen opens, then the footlights click on one after another with their numbers. Durations are tokens. Nothing moves under reduced motion.
8. **Words:** 50 at most, numbers and names not counted. It reads in one look: the number, the sentence, then the row of games.
9. **Left for later** unless everything above is done with all checks passing: the crowd twin and the badge.

## Named checks, fixed before work

1. The scorecard is rendered beside `t21` at 390 by 720 and looked at (`node tests/browser/shot.mjs t21 "http://localhost:5316/?card=43&at=scorecard" <out.png>`), and looked at again with a varied day (a wrong double, a left step, a zero, the personality word). The Log says what matches and what differs and why.
2. `tests/browser/scorecard.play.mjs` opens the scorecard on two cards with every step filled (`stepResult(s, 50)`, Find at −10, as `src/App.svelte` fills them), reads the big number, the sentence, Hands, Hunch and the nine footlights' numbers from the page, and checks each against `dayRecord(card, results)` recomputed in Node. It presses Share and checks that the text copied, and the text shown when copying fails, both equal `shareText(day, card)`. It presses Play again and reaches Home.
3. `tests/scorecard.test.ts` (vitest): `shareText` and every other function in `for-scorecard.ts`, by worked examples, and over 60 cards the same output twice, three or four lines, no link, words and numbers only.
4. What the screen shows equals what the rules return for the same results (check 2 asserts it for the filled day; a varied day stored on the device asserts the lamps' states, the minus signs and the personality line).
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5316 bash scripts/play-checks.sh` pass; last lines cited in the Log.

Signed:
Merge:
User can now: finish the card and see the curtain come down on one number, one sentence and nine footlights, one a game, each with what it paid; and share the day as four plain lines.

## Log

- 27 Nov. Wrote the spec and named checks above before any code. Read the recipe (G-06), G-05, `DESIGN.md`, G-04 (P9, §5 row 21, "Known and left"), the mock-up's own drawing code for `t21`, and the shared pieces.
- 27 Nov. Built `for-scorecard.ts` (`SHORT`, `signed`, `footlights`, `personalityLine`, `shareText`), `Footlight.svelte`, `Scorecard.svelte`; tokens `--curtain-fall`, `--foot-gap`, `--copied-shows`.
- 27 Nov. **Named check 1, looked at side by side** (mock-up `t21` left, app right, 390 by 720, `?card=43&at=scorecard`).
  - Matches: the red curtain down and shaded, the beam from above, the sign at the same place and size ringed with lit bulbs, one big yellow number in the dot matrix with its glow, the sentence under it, the Hands and Hunch line, the personality word in the title face with its line, the hem, the stage front, footlights in their games' lights with beams up the curtain (blend mode screen), a dark window under each with what it paid in yellow, the name under that, Share at the foot.
  - Differs, and why: nine footlights where the mock-up has four, so each lamp is about two thirds the size and the windows sit on two levels (ruling 110). The numbers are 0 to 100 a game and add up to the big number, where the mock-up's 86 and 19 · 20 · 16 · 31 had no common unit (G-05 ruling 7, ruling 114). Added, none in the mock-up: POINTS TODAY under the number, CARD 43 · DAY 1 above the sign, SIMULATED CROWD under the block (ruling 114, 117), PLAY AGAIN at the top right in preview builds. The filled day has no dares, so no personality word shows there; the number sits 6 higher in the sign to make room for its caption. Share sits 2 lower (648, not 646).
  - The varied day (stored as a finished card on the device, opened as a returning player opens it): 421, "Better than 61 in 100 today.", BOLD, "You took 4 dares of 5. Most take 2."; Count dark at −60 in the loss colour, Jump (left) and Graph (0) dark at 0, Find dark at −13 in yellow, the other five lit. Reads in one look.
  - The machine, with motion allowed (frames at 180 ms, 350, 700, 1050): the curtain is part-way down over a dark stage, then down; the lamps come on left to right with their numbers; dark lamps show their number in turn. Under reduced motion everything is in place from the first frame (that is how the play tests see it).
  - The share text shown when copying fails covers the top of the sign (ruling 116). Looked at; it reads.
- 27 Nov. **Word count** (numbers and names not counted): Better than in today 4, HANDS HUNCH 2, POINTS TODAY 2, CARD DAY 2, SIMULATED CROWD 2, the word 1, You took dares of Most take 6, Share 1, Play again 2: 22 of 50. The share text, when shown, adds 10.
- 27 Nov. **Named checks 2 to 4:** `tests/browser/scorecard.play.mjs` passes (cards 43 and 7 filled, and a varied day on today's card); it loads `for-day.ts` and `for-scorecard.ts` in Node through Vite, so the page is checked against the same functions. `tests/scorecard.test.ts`: 12 tests pass.
- 27 Nov. **Named check 5.** `design-check: pass` · `play-checks: 3 passed` · `ci-checks`: run as CI runs it (`CI=1 bash scripts/ci-checks.sh`) it ends `ci-checks: all passed` (vitest 188 passed in 8 files). Run plain in this worktree it stops at "pre-commit is switched on" with `FAIL pre-commit is off`: the worktree's `core.hooksPath` is the absolute path of the main checkout's `.githooks`, and the check wants the literal `.githooks`. The hook is on (it is the main checkout's); changing the setting is refused by the secrets hook and is not mine to change. Every step before it passed, and every step after it passed under `CI=1`.

## Rulings

Mine, under K03, because he is away. All reversible; his to overrule by number. Numbers 110 to 119 are this task's block.

110. **Nine footlights stand in one row on the stage's edge, in card order; their windows sit on two levels.** The lamps are 40 apart (the mock-up's four are 90 apart), so each is about two thirds the size. A window wide enough for "−100" in the footlight's number size is 56, wider than 40, so odd lamps (Stop, Repeat, Hide, Sort, Find) have their window just under them and even lamps (Count, Jump, Pair, Graph) have theirs one level down, on a short conduit. One row of lamps keeps the mock-up's idea (a row of footlights, one a game); two rows of lamps would put the lower row's beams through the upper row's numbers. Names: STOP, COUNT, REPEAT, JUMP, HIDE, PAIR, SORT, GRAPH, FIND. The footlight's number is the 22 size, not the mock-up's 30, to fit.
111. **A game that paid nothing, or less, is a dark lamp with no beam; its number still shows, in turn.** The name goes quiet (`--mute`). The number stays yellow: it is still yours.
112. **A minus is in `--lose` only when it is a wrong double:** the step offers double or bank, a dare was taken that did not come off, and the step paid less than 0. Find yourself below zero ("too proud") is a dark lamp with a yellow minus, as its own reveal draws it; `DESIGN.md` keeps `--lose` for what a wrong double costs.
113. **A step that was left is a dark lamp showing 0.** It paid 0, the player was told when it happened (G-06 ruling 12), and the nine numbers then add up to the big one. It looks the same as a game that paid 0; a word such as LEFT would be the only word on the row.
114. **The big number has a caption, POINTS TODAY,** on the sign under it, so every number on the screen has its words (`DESIGN.md` Don't 1). With G-06's scoring every lamp is in the same unit and the nine add up to the number on the sign, which answers G-04's "no common unit". SIMULATED CROWD sits once, under the sentence and the personality line, which both stand against the simulated field.
115. **The share text is three lines, or four with a personality word:** "Fieldcard 43", "186 points · better than 64 in 100", "Hands 122 · Hunch 64", "Bold: 3 dares of 3". No link, no picture, nothing a game paid and nothing about the card's contents. A minus is a real minus sign. Its marks are the middle dot and the colon only.
116. **Share opens the phone's share sheet where there is one; otherwise it copies and the button says "Copied"** for `--copied-shows`. Closing the sheet says nothing. If the sheet fails it falls back to copying; if copying fails the four lines are shown as real, selectable text at the top of the screen (the same plain strip `App.svelte` uses for its notice), because text in the drawing cannot be selected. It is a flat strip on a screen of machines; it only shows when the phone refuses both.
117. **"CARD 43 · DAY 3" sits above the sign** in the dot matrix: the day of your run, as on Home, with the card's number so a screenshot says which card it is. Home has it under its button; here that place is the footlights'. "Play again" (preview builds only) is quiet dot-matrix words at the top right, not a second button.
118. **Left for later: the crowd twin and the badge.** The twin (`crowdTwin`) needs each player's choices in one fixed order, for you and for everyone; no screen records one yet, the simulated field has none, and a modelled player may never be a twin (K05 8), so with a simulated field there is nobody to name. The badge has no rule on this branch saying what earns one. Each needs a rule before a drawing. Also not drawn: the Sunday week and the flag (G-04 §5 rows 20, 22).

## For the shared pieces

- `cdp.mjs` starts Chrome with reduced motion forced, so a play test cannot see a look animation. I checked the curtain and the lamps by hand with `Emulation.setEmulatedMedia`; a `motion: true` option on `launch` would let a test do it.
- `Sign.svelte` served as it is. `Button.svelte` served as it is (its `id` keeps `data-btn` steady while the label changes to "Copied").
- `scripts/ci-checks.sh` fails in a git worktree at "pre-commit is switched on", because the worktree's hooks path is absolute (see the Log). Not changed here.
- Nothing in `src/lib/rules/` needed changing. `home.play.mjs` reads HANDS 250, HUNCH 140 and the sentence from this screen; they are still there and it passes.

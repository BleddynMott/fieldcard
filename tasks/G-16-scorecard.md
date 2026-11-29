# G-16 The scorecard

## Summary of the whole run, for him (27 Nov; read this first)

**Since this was written (see `tasks/G-17-settle.md`):** the rules branch is merged; the worktrees are gone; the screens were made to start, end and word things one way; the graph read is about Repeat's crowd; he picked the lever as built. Where the summary below says otherwise, G-17 is the newer word.

**The game is playable start to finish in the picked look on `g02-card`.** Nothing is pushed, no pull request, nothing merged into main. To play it: `VITE_PREVIEW=1 npx vite`, open the address it prints, press Play. One screen at a time: add `?card=43&at=count` (any of `stop count repeat jump hideseek pair sort read find scorecard`).

### What a player can now do, screen by screen

| screen | what you do | task file |
|---|---|---|
| Home | the lit sign, your lamp in the spot, Play | `G-06-home.md` |
| Stop, the open track | peek at yesterday or play blind; stop the running bulb three times where nobody else will; the crowd's cards go up under the bulbs, each go's number over its bulb, the peekers line | `G-07-stop.md` |
| Count | count the lit figures as they cross; slide your lamp along the rail; keep or switch against the crowd's number; throw the lever to bank or double; the truth's white ring and beam | `G-08-count.md` |
| Repeat | watch the wall of nine lamps, press them back; after each round, bank what you hold or go on | `G-09-repeat.md` |
| Long jump | tap to start the light, tap again as late as you dare; your card is planted where you jumped | `G-10-jump.md` |
| Hide and Seek | hide behind a piece of scenery; drag the follow spot to where most hid; the lever; everyone's cards come up from behind the scenery | `G-11-hideseek.md` |
| Pair | one shadow is lit, tap its twin; see what four of the crowd tapped, keep or switch; the lever; the twin's white ring | `G-12-pair.md` |
| Sort | drag five pools of light into order; the lever; each pool's true place | `G-13-sort.md` |
| The graph read | one form a day: draw where the crowd stopped, pick the real crowd of two, or slide the crowd into place | `G-14-read.md` |
| Find yourself | push the needle to where you think you came; it falls back and leaves its ghost; everyone's guesses stand on the rim | `G-15-find.md` |
| Scorecard | the curtain comes down; the day's points on the sign, "Better than N in 100 today", Hands and Hunch, your word (Bold or Careful), nine footlights with what each game paid, Share | this file |

Every score comes from `src/lib/rules/` and every reveal says SIMULATED CROWD. Grounding: `G-05-grounding.md` (tokens, `DESIGN.md`, `PICK.md`, 30 shared pieces, a browser harness with no new dependency).

### The last line of each check (on `b74b704`)

- `CI=1 bash scripts/ci-checks.sh`: `ci-checks: all passed` (319 unit tests, types, build, lockfile, audit).
- `bash scripts/ci-checks.sh` without `CI=1`: **stops** at `FAIL pre-commit is off: run  git config core.hooksPath .githooks`. The hook still runs on every commit; the setting became an absolute path when the first worktree was made, and a guard hook refuses any change to it, so it is left for you (item 1 below).
- `bash scripts/design-check.sh`: `design-check: pass`.
- `bash scripts/play-checks.sh`: `play-checks: 13 passed`, all thirteen run together on the final tree (each screen by tap or drag, and the whole card twice from Home to the scorecard).
- Not run: nothing was tried on a real phone. Reviews: G-05 and G-06 one round each by a fresh reviewer; each screen one round (the scorecard two) started by its builder; one fresh review of the whole card. No round 3 anywhere.

### What I ruled, by number (overrule by number; the reason is in the file named)

Mine, `G-05-grounding.md` and `G-06-home.md`:
1. Work is on `g02-card`. 2. Two typefaces added as dependencies (Bungee, Doto); Bowlby One removed. 3. Every screen is one 390 by 720 drawing scaled to the phone. 4. Where a lamp stands, how big and how round is geometry, not a token (**this conflicts with `CLAUDE.md`, which lists radius as a token; yours to rule**). 5. Type sizes round to the nearest token. 6. Rules the screens need that are not on this branch are stand-ins in `src/lib/rules/for-*.ts`. 7. **Scores are 0 to 100, not 5 · 1 · 5**, from your words to the rules session.
8. The card is all nine steps every day, in your order. 9. Home does not choose Dare or Read. 10. Hands is Count, Repeat, Long jump, Pair, Sort; Hunch is Stop, Hide and Seek, the graph read, Find yourself and keep-or-switch. 11. **Double or bank is the signed rule whole; "right" is a score of 50 or more on that step** (revised twice after reviews). 12. A step you leave pays its worst: 0, or −100 on Find yourself. 13. The graph read takes one form a day in turn and reads plain Stop's notch field. 14. Find yourself's truth is your Hands share so far. 15. The simulated field is scored on every step by the same functions. 16. `config/games.json` is untouched; my numbers are in `config/screens.json`. 17. Count keeps keep-or-switch (the rules session's "look at five" is not built). 18. DAY n is your run. 19. The peekers line on a simulated field is two random groups. *(G-18, 28 Nov: the sentence is now your place on the eight games before Find, ruling 165; the personality word is off the scorecard, his "161 no".)*

The screens' own (the ones most likely to be overruled; the rest are in each file):
- 20: Stop waits for a first tap before the bulb runs. 23: Stop's reveal pools the three goes into one house.
- 30: Count's figures cross once and you count the lit ones. 32: Count's rail runs 0 to 60.
- 42, 43: Repeat's flap shows what banking pays now on 0 to 100; its end is the bank picture, not a new screen.
- 50, 51: Long jump is one go, started by a tap. 53, 54: one card is about twenty people; no-jumpers lie in the pit.
- 60: Hide and Seek's follow spot is the rule's circle laid on the floor (an egg). 61: its reveal shows the two halves and what the step paid.
- 72: **Pair's fourth feature (the old colour) is beads on the rod,** since a shadow has no colour. 73: your key for "the four" is a random name kept on the device.
- 83, 84: Sort's reveal is a white true-place number under each pool and teal cards for the share who got it perfect.
- 90: the graph read uses twelve columns for the rule's twelve bins. 94: a line further from the stage means more people.
- 100, 102: the needle starts at 50 and must be touched; the captions are TOO PROUD, TOO MODEST, SPOT ON (exactly 0 only).
- 110 to 117: nine footlights in one row with their numbers on two levels; a game that paid 0 or less is a dark lamp; the share text is three or four lines and says "simulated crowd".

### What is left, and why

**For you to rule (the whole-card review's main findings, not fixed because they are design calls):**
- **The lever's stake is a multiple of a score you have not seen** (×1 IF RIGHT · WRONG 0, ×2 IF RIGHT · WRONG −×1). Your mock-up showed points (+10, +20). On a 0-to-100 scale hidden until the reveal there is no number to show. This is the least clear moment on the card.
- **The graph read asks about a Stop the player did not play** (plain Stop's notch; they played the open track). Stop's reveal can say "49% stopped in the middle" and the read "79% stopped early".
- **The screens were built side by side and differ in small ways:** how a step starts (a Ready button, "Tap to start", or at once), where Next sits (four places), how a double's result is captioned (four wordings), title sizes. One consistency pass would settle them; I did not start it without you.
- **Pair and Sort never say that time counts.** Long jump shows the crowd's take-offs before you jump, where Stop and Hide and Seek keep the crowd dark.
- **"Better than 100 in 100"** can show: the simulated crowd never doubles, so a day of doubles that come off beats all of it.
- A double-tap on Count's Keep or Switch can throw the lever that appears under the finger (the same fault between screens is fixed).

**Not built:** the crowd twin and the badge (nothing records a player's choices yet; no rule says what earns a badge); the flag; the Sunday week; Count's "look at five" (R-23). **Built beyond the list:** reveals for Sort, Pair, Repeat, Select and Adjust; twenty pieces of scenery for Hide and Seek with shadows and light.

**The rules session's branch (`g02b-rules`, `1996e59`) is not merged.** It has R-19 to R-23 for real. My stand-ins use the same names, but three differ in shape (`G-06-home.md`, review, "Left" 3 to 6), so merging it is a small task, not a swap.

**Other things to know:** the old card's records on a phone are ignored (the new run keeps its own), so a streak restarts. The Pages workflow builds any pushed `g0*` branch with the preview switch on, so pushing `g02-card` would put `?card`, `?at` and "Play again" on the public address. Ten git worktrees and their `worktree-agent-*` branches are left under `.claude/worktrees/`; all are merged and can be removed.

### What you type next (each with my recommendation)

1. `git config core.hooksPath .githooks` — **do this first.** It makes `bash scripts/ci-checks.sh` pass plainly again.
2. `VITE_PREVIEW=1 npx vite` and play one card on your phone — **recommended before anything else is built.** Nothing here has been on a phone, and a house of blurred cards may be slow on one.
3. `overrule 11: <what right should mean>` or `11 stands` — I recommend it stands until you have played the lever once.
4. `consistency pass` — I recommend yes: one task that sets one way to start a step, one place for Next and one wording for a double's result across the nine screens.
5. `lever: show <what>` — your call on what the lever should show as the stake. I have no recommendation better than your mock-up's points, which needs the base shown before the reveal.
6. `read: open track` or `read: stays` — whether the graph read should be about the Stop the player just played. I recommend open track; it needs a rule for a pile without a notch.
7. `merge rules` — to bring `g02b-rules` in. I recommend after 3 and 6, since both touch the same functions.
8. `sign G-05` … `sign G-16`, or ids and what to change. `Signed:` and `Merge:` are empty in every file.
9. `clean worktrees` — to remove the ten merged worktrees and their branches. Safe; I left them because deleting is yours to grant.

---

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

Signed: 29 Nov 2026, on pull request #2: his play test of the whole game ("I have tsted teh game and is good") and his "merge all".
Merge: pull request #2 into `main`, 29 Nov 2026 (with G-02 to G-20).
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
- 27 Nov. **Word count** (numbers and names not counted): Better than in today 4, HANDS HUNCH 2, POINTS TODAY 2, CARD DAY 2, SIMULATED CROWD 2, the word 1, You took dares of Most take 6, Share 1, Play again 2: 22 of 50. The share text, when shown, adds 12 (10 before "simulated crowd" was added).
- 27 Nov. **Named checks 2 to 4:** `tests/browser/scorecard.play.mjs` passes (cards 43 and 7 filled, and a varied day on today's card); it loads `for-day.ts` and `for-scorecard.ts` in Node through Vite, so the page is checked against the same functions. `tests/scorecard.test.ts`: 12 tests pass.
- 27 Nov. **Named check 5.** `design-check: pass` · `play-checks: 3 passed` · `ci-checks`: run as CI runs it (`CI=1 bash scripts/ci-checks.sh`) it ends `ci-checks: all passed` (vitest 188 passed in 8 files). Run plain in this worktree it stops at "pre-commit is switched on" with `FAIL pre-commit is off`: the worktree's `core.hooksPath` is the absolute path of the main checkout's `.githooks`, and the check wants the literal `.githooks`. The hook is on (it is the main checkout's); changing the setting is refused by the secrets hook and is not mine to change. Every step before it passed, and every step after it passed under `CI=1`.
- 27 Nov. **Review, round 1** (fresh context, graded against this spec, the recipe, `DESIGN.md` and the mock-up; told to report everything; it ran CI's lines first and all three passed). 31 findings. Fixed: "Copied" could stick after a closed share sheet, and a second press while the sheet was open copied behind it (one press at a time now, and every press starts clean); the share text now says "simulated crowd" (ruling 115); the timer is cleared when the screen goes; the shown text is a `status`; Play again shows keyboard focus and its target is 150 by 52; a dark lamp keeps a trace of its game's light; glow copies of numbers are hidden from screen readers; ruling 111 said a lost lamp's name goes quiet and the code keeps it cream (the ruling now says so); an unused prop and two comments. Tests added: a failed sheet falls back to copying, a closed sheet says nothing, a field that is not simulated is not called one.
  - **Left, with the reason:** the shown share text cannot be dismissed and sits where `App.svelte` puts its notice (it shows only when the phone refuses both sharing and copying; pressing Share again clears it). "Copied" is the button's label, not a live announcement (`Button.svelte` is shared). The curtain overshoots its hem a little as it lands (`--ease-drop`): meant, a drop that settles. The sign and its number are there from the first frame, in front of the falling curtain: meant, the number is read first (P9). A lamp's state reads `doubles()` from config at draw time, so a change to which steps offer a double would redraw old cards' loss colour (not their numbers). The play test checks each lamp's state and number, not its paint. DAY is not shown when `streakDays` is 0, which a finished card cannot have.
  - Checks after the fixes: `ci-checks: all passed` (under `CI=1`, as above; vitest 189) · `design-check: pass` · `play-checks: 3 passed`.
- 27 Nov. **Review, round 2** (fresh context, the fix diff only; it ran the three checks and all passed). No blocking defect; 8 small findings. Fixed: the `status` region is now always in the page, so the text is announced when it arrives; no timer starts after the screen has gone; the play test's fallback case now starts from a known clipboard and compares the whole text; a play-test case for one press at a time; rulings 111 and 116 and the word count brought into line with the code. Left: `DayRecord.simulated` is typed `true`, so the test of a field that is not simulated needs a cast (`for-day.ts` is not mine to change). No round 3: nothing repeated and what was left is words.
  - Checks after round 2's fixes are the last lines in the report and in the commit that follows this entry.

## Rulings

Mine, under K03, because he is away. All reversible; his to overrule by number. Numbers 110 to 119 are this task's block.

110. **Nine footlights stand in one row on the stage's edge, in card order; their windows sit on two levels.** The lamps are 40 apart (the mock-up's four are 90 apart), so each is about two thirds the size. A window wide enough for "−100" in the footlight's number size is 56, wider than 40, so odd lamps (Stop, Repeat, Hide, Sort, Find) have their window just under them and even lamps (Count, Jump, Pair, Graph) have theirs one level down, on a short conduit. One row of lamps keeps the mock-up's idea (a row of footlights, one a game); two rows of lamps would put the lower row's beams through the upper row's numbers. Names: STOP, COUNT, REPEAT, JUMP, HIDE, PAIR, SORT, GRAPH, FIND. The footlight's number is the 22 size, not the mock-up's 30, to fit.
111. **A game that paid nothing, or less, is a dark lamp with no beam; its number still shows, in turn.** Its dome keeps a trace of its game's light, so the row still reads as nine games. The name goes quiet (`--mute`), except on a wrong double, where it stays cream so the loss is read. The number stays yellow, as it is still yours, except on a wrong double (ruling 112).
112. **A minus is in `--lose` only when it is a wrong double:** the step offers double or bank, a dare was taken that did not come off, and the step paid less than 0. Find yourself below zero ("too proud") is a dark lamp with a yellow minus, as its own reveal draws it; `DESIGN.md` keeps `--lose` for what a wrong double costs.
113. **A step that was left is a dark lamp showing 0.** It paid 0, the player was told when it happened (G-06 ruling 12), and the nine numbers then add up to the big one. It looks the same as a game that paid 0; a word such as LEFT would be the only word on the row.
114. **The big number has a caption, POINTS TODAY,** on the sign under it, so every number on the screen has its words (`DESIGN.md` Don't 1). With G-06's scoring every lamp is in the same unit and the nine add up to the number on the sign, which answers G-04's "no common unit". SIMULATED CROWD sits once, under the sentence and the personality line, which both stand against the simulated field.
115. **The share text is three lines, or four with a personality word:** "Fieldcard 43", "186 points · better than 64 in 100 · simulated crowd" (the last two words for as long as the field is simulated: it is the only text that leaves the game, and it should not claim a real crowd), "Hands 122 · Hunch 64", "Bold: 3 dares of 3". No link, no picture, nothing a game paid and nothing about the card's contents. A minus is a real minus sign. Its marks are the middle dot and the colon only.
116. **Share opens the phone's share sheet where there is one; otherwise it copies and the button says "Copied"** for `--copied-shows`. Closing the sheet says nothing. One press at a time. If the sheet fails it falls back to copying; if copying fails the three or four lines are shown as real, selectable text at the top of the screen (the same plain strip `App.svelte` uses for its notice), because text in the drawing cannot be selected. It is a flat strip on a screen of machines; it only shows when the phone refuses both.
117. **"CARD 43 · DAY 3" sits above the sign** in the dot matrix: the day of your run, as on Home, with the card's number so a screenshot says which card it is. Home has it under its button; here that place is the footlights'. "Play again" (preview builds only) is quiet dot-matrix words at the top right, not a second button.
118. **Left for later: the crowd twin and the badge.** The twin (`crowdTwin`) needs each player's choices in one fixed order, for you and for everyone; no screen records one yet, the simulated field has none, and a modelled player may never be a twin (K05 8), so with a simulated field there is nobody to name. The badge has no rule on this branch saying what earns one. Each needs a rule before a drawing. Also not drawn: the Sunday week and the flag (G-04 §5 rows 20, 22).

## For the shared pieces

- `cdp.mjs` starts Chrome with reduced motion forced, so a play test cannot see a look animation. I checked the curtain and the lamps by hand with `Emulation.setEmulatedMedia`; a `motion: true` option on `launch` would let a test do it.
- `Sign.svelte` served as it is. `Button.svelte` served as it is (its `id` keeps `data-btn` steady while the label changes to "Copied").
- `scripts/ci-checks.sh` fails in a git worktree at "pre-commit is switched on", because the worktree's hooks path is absolute (see the Log). Not changed here.
- Nothing in `src/lib/rules/` needed changing. `home.play.mjs` reads HANDS 250, HUNCH 140 and the sentence from this screen; they are still there and it passes.

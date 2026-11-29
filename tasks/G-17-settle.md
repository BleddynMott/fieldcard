# G-17 Settle the card: the rules merged, one way of doing things, the read on Repeat's crowd

## Restart point (update after every step)

- **Done:** the eleven merged worktrees and their branches are removed; `g02b-rules` (`1996e59`, R-19 to R-23) is merged into `g02-card` and the stand-ins for Stop, Pair and Repeat now are the signed rules.
- **Done since:** the consistency pass (spec 2, merged); the graph read on Repeat's crowd (spec 3, his ruling); he picked L0 for the lever (spec 4).
- **Next:** one fresh review of spec 2 and 3 on the merged tree; his look on a phone.
- **Rulings:** from 120, at the bottom.

Size: project, and why: it merges scoring rules and changes which field the graph read is about. The interview is his reply of 27 Nov, after the run's summary (`tasks/G-16-scorecard.md`): "go and merge rules and clean worktrees, if it makes sense to do that first adn then me to check it?" That grants the merge of `g02b-rules` into `g02-card` and the removal of the worktrees, and takes my recommendations for the rest: ruling 11 stands, a consistency pass, the read on the open track, and options drawn for the lever.

## Spec

1. **The rules.** `g02b-rules` is merged. Where a stand-in in `src/lib/rules/for-*.ts` has a signed twin (the open track's score and points, the peek's field and line, Repeat's score, Pair's board and score), the stand-in is removed and the signed function is used. No signed rule's numbers change. What stays mine is listed in the Log.
2. **One way of doing things, on all nine steps** (the whole-card review's findings 1 to 15):
   - how a step starts; where Next sits; how what a step paid is captioned after the lever; the sign on a number; how a loss is drawn; how SIMULATED CROWD is said; title sizes for the same kind of state; the lever's title; focus colour.
   - Each is settled once, written as a ruling, and applied to every screen.
3. **The graph read is about how far everyone got in Repeat** (his ruling, 27 Nov: "Currently, easiest to do read:repeat"). Built after the consistency pass merges, since both touch the read's screens.
4. **The lever's stake:** two or three options drawn on one page for him to pick. Nothing in the app changes for this until he picks.

## Named checks, fixed before work

1. `bash scripts/ci-checks.sh` ends `ci-checks: all passed`; `bash scripts/design-check.sh` ends `design-check: pass`; `bash scripts/play-checks.sh` ends `play-checks: 13 passed` (or more), after each of spec 1, 2 and 3.
2. Spec 1: no function in `for-stop.ts`, `for-pair.ts` or `for-events.ts` duplicates a signed one (`grep` for the bodies); the tests that pinned the stand-ins now pin the signed functions.
3. Spec 2: a table in the Log, one row per step, one column per item, read off the running screens, with every cell the same or its difference explained.
4. Spec 3: `readPile(card)` is built from `fieldsFor(card).repeat.longest`; a unit test over 60 cards and the read's play test assert it; the read's fact line and Repeat's own "N in 10 got this far" agree on the same card.
5. One fresh-context review after spec 2 and 3, graded against this spec and `DESIGN.md`; CI first; told to report everything.
6. He looks at it on a phone.

Signed: 29 Nov 2026, on pull request #2: his play test of the whole game ("I have tsted teh game and is good") and his "merge all".
Merge: pull request #2 into `main`, 29 Nov 2026 (with G-02 to G-20).
User can now: play the card on the rules session's real rules, with the worktrees gone.

## Log

- 27 Nov. **Worktrees.** All eleven `worktree-agent-*` branches were fully merged into `g02-card` with nothing uncommitted (checked each); removed the worktrees and deleted the branches. `git worktree list` shows the main checkout and `../daily-game-rules` only.
- 27 Nov. **The rules merged.** `git merge g02b-rules` had no conflicts in git. One seam broke, as the G-06 review had said it would: the open track's field entries are `{ place, peeked }`, not numbers (17 type errors, 20 failing tests). Fixed by:
  - `for-stop.ts` is now the signed rules re-exported (`openStopScore`, `openStopPoints`, `openStopScoresWithin`, `peekLine`, `peekField`), plus three things the screens need: `stopFields(card)` (today's places, one list a go), `simStopPoints`, and `simPeekLine(card, you)` (the signed line with you added). **The peekers are now the field's own:** from card 2 a share of simulated players peek and half of them follow yesterday's emptiest spots, so ruling 19 ("two random groups") no longer holds and is withdrawn.
  - `for-pair.ts`: `pairPickCard` and `pairPickScore` are `pick.ts`'s. `for-events.ts`: `repeatScore` is `dare.ts`'s.
  - `config/screens.json` lost its "peek" block; `rules.peek` in `games.json` is used.
  - Still mine, with no signed twin: `countScore`, `sortScore`, `jumpScore` and Long jump's run, `hideSeekPoints`, everything in `for-day.ts` (how a day adds up, `rightFor`, the simulated field's day), and each screen's own `for-<step>.ts`.
  - Not used yet from the merge: Count's look at five (R-23: `countLooks`, `lookFor`, `lookLine`), which has no screen; `doubleOn(card)`, which drops Count's lever on look days; Pair's trap-day decoy (nothing feeds it yesterday's wrong picks).
  - Checks: `ci-checks`: see the next entry · `design-check: pass` · `play-checks: 13 passed` · 345 unit tests.
- 27 Nov. **Spec 4, the lever's stake:** `design/directions/lever-g17.html`, one page, four phones on Count with ids: L0 as built (×1, ×2), L1 your number face down on the flaps with the lamps in words (Keep it, Twice it), L2 a dark dial with the line at 50, L3 points on the lamps as ranges (50–100, 100–200). Rendered in headless Chrome and read. Nothing in the app changes until he picks. My recommendation: L1 (the stake is a thing, and it turns over on the reveal). Not run: no review of the page; he judges it at a glance.
- 27 Nov. **He picked the lever: L0, as built.** His words: "LO the rest are weurd and don't make sense immediately e.g. twice it". So the lever keeps ×1 IF RIGHT · WRONG 0 and ×2 IF RIGHT · WRONG −×1 under "Sure of 50?" / "Right is a score of 50 or more." (ruling 125 is now his). L1 to L3 are withdrawn; nothing in the app changes for spec 4.
- 27 Nov. **He ruled on the graph read.** His words: "First of all, read will be integrated in a number of ways in the future. So in future, read: open track, just do it directly after you do yours, and is interesting task to find out. Currently, easiest to do read:repeat". So: now, the read is about Repeat's crowd (spec 3). Later, and not this task: the read is woven into games in several ways, first the open track directly after your own stops, before its reveal. Ruling 131 is settled by him.

- 27 Nov. **The consistency pass (spec 2), rulings 122 to 130 applied to all nine steps** by a builder in its own worktree. Rulings 140 to 149 are the builder's, where 122 to 130 did not settle something. Scoring is untouched: no rule file changed, and every play test still recomputes the stored result in Node.
  - **Two small pieces now carry the lever on all four steps,** so the four cannot drift again: `src/components/lever/Ask.svelte` (the shared `Lever`, the step's tag, "Sure of 50?" and its sub line) and `src/components/lever/Paid.svelte` (the shared `Score` with `lose` for a lost double, `leverCaption` as the caption, and the Hunch line). They compose the shared pieces and change none (ruling 141).
  - **122, how a step starts.** Sort has a Ready state: the closed curtain, no pool, `onstart()` and the clock on the tap. Repeat's instruction is now the title's sub line ("Watch the lamps." / "Then press them back."), as on Count and Pair. The graph read's Select and Adjust call `onstart()` when shown; Draw still at the first touch. Stop, Long jump, Hide and Seek and Find yourself already matched.
  - **123, Next.** Find yourself: `NextButton` and `Score` back at their own places (were y 614 and 660). Repeat's end: the shared `Score` at the left with "OF 100" and the shared `NextButton` at the right (was one full-width button at y 636); the flap number stays as the picture, and the dot-matrix line under it now shows on the bank screen only, since `Score` says it at the end. Hide and Seek's reveal: the big left number is what the step paid, through `Score`; the two halves are two small lines over it; Next is the shared one (was a 144-wide button at y 634); the two small lamps and the right-hand number are gone, because the caption now says the same thing (ruling 142). The graph read's no-crowd screen: `Score` 0 and the shared `NextButton` (ruling 143).
  - **124, after the lever.** Count, Pair, Sort and Hide and Seek draw `Paid`: no plus sign (Count had "+122"), `--lose` for a lost double, `leverCaption` and nothing else (gone: "RIGHT · BANKED", "DOUBLED · OF 200", "POINTS · UNDER HALF", "POINTS · 42 IS UNDER 50"). The Hunch line is the same piece on Count and Pair; Pair's sub line no longer says "Kept: Hunch +2." (ruling 148).
  - **125, the lever.** All four draw `Ask`. Gone: "Sure about 14?", "Beat half the crowd?" (twice, at two sizes), Hide and Seek's own sub line.
  - **126, title sizes.** Every `size="l"` is gone (Count ready, play and reveal; Repeat watch and turn; Long jump's start; Hide; Seek). Every `s` that fits at `m` is `m` (Count's keep or switch, Pair's reveal, Sort's reveal, Select's reveal). Sort's "Smallest to largest." would end at x 375 at `m`, so it is two lines at `m`. One `s` is left: Select's "Which crowd is real?" (ruling 144).
  - **127, focus.** White on Repeat's lamps, Select's crowds, Adjust's lamp, Pair's cut-outs, the dial, Hide and Seek's pieces and follow spot (were cream), Count's rail (was cream) and Sort's pool under a keyboard (was the yellow edge; the pool under a finger keeps it). Long jump's call is now inside its tap target, so it has a focus mark at all (ruling 147). **Not done, because it is a shared piece:** the shared `Button`'s focus ring is `--sign` (dark ink) in `src/stage.css`; ruling 127 says shared pieces too. See "For the shared pieces" below.
  - **128.** Every reveal says SIMULATED CROWD through `Score` (read off each page, table below); Repeat's bank screen keeps its line.
  - **129.** Count's reveal follows the lever after `--dur-step` (was `--dur-reveal`). Hide and Seek's timer is now cleared if the screen goes.
  - **130.** Long jump draws no crowd card on "Tap to start": 0 before the tap, 55 once the light runs, on card 43.
  - **Also:** the notice reads "You left Stop, Count and Repeat before it finished" (`src/lib/run.ts`, with its test). All eleven play tests and the table script load the rules through one `rulesServer()` in `tests/browser/same.mjs` (a temporary `cacheDir` outside the tree, `server: { watch: null }`), so none writes `node_modules/.vite`.
- 27 Nov. **Named check 3: the table, read off the running screens** by `tests/browser/settle.table.mjs` (it plays every step in headless Chrome at 390 by 720 and reads positions, text, classes and computed paint from the page; `BASE=http://localhost:5331 node tests/browser/settle.table.mjs`). Places are in the drawing's own units.

  | step | how it starts | Next | lever: title / sub | title size: play · lever · reveal | focus mark |
  |---|---|---|---|---|---|
  | Stop | "Tap to start", a tap anywhere | (206, 604), score (28, 652) | none | m · none · m | white |
  | Count | Ready (45, 630) under "They cross once." | (206, 604), score (28, 652) | "Sure of 50?" / "Right is a score of 50 or more." | m · m · m | white |
  | Repeat | Ready (45, 630) under "Then press them back." | (206, 604), score (28, 652) | none | m · none · m | white |
  | Long jump | "Tap to start", a tap anywhere; 0 crowd cards before it | (206, 604), score (28, 652) | none | m · none · m | white |
  | Hide and Seek | shown at once, started when shown | (206, 604), score (28, 652) | "Sure of 50?" / "Right is a score of 50 or more." | m · m · m | white |
  | Pair | Ready (45, 630) under "One shadow is lit. Tap its twin." | (206, 604), score (28, 652) | "Sure of 50?" / "Right is a score of 50 or more." | m · m · m | white |
  | Sort | Ready (45, 630) under "Drag the pools into order."; 0 pools before it | (206, 604), score (28, 652) | "Sure of 50?" / "Right is a score of 50 or more." | m · m · m | white |
  | The graph read | shown at once; Select and Adjust started when shown, Draw at the first touch | (206, 604), score (28, 652) | none | Draw m, Select **s**, Adjust m · none · m | white (Select, Adjust) |
  | Find yourself | shown at once, started at the first touch | (206, 604), score (28, 652) | none | m · none · m | white |

  The reveal's big number, its paint and its caption (every caption ends "· SIMULATED CROWD"; the lever's word "Bank" stands at (103, 608) on all four):

  | step | banked, right | banked, under 50 | doubled, right | doubled, lost |
  |---|---|---|---|---|
  | Count | 94 yellow "94 BANKED" + "KEEP OR SWITCH · HUNCH +2" | 0 yellow "9 · UNDER 50" + "KEEP OR SWITCH · HUNCH −1" | 122 yellow "61 DOUBLED" | −9 `--lose` "9 · DOUBLE LOST" + "KEEP OR SWITCH · HUNCH −1" |
  | Hide and Seek | 56 yellow "56 BANKED" (halves 96, 16) | 0 yellow "42 · UNDER 50" (83, 0) | 116 yellow "58 DOUBLED" (95, 20) | −42 `--lose` "42 · DOUBLE LOST" (84, 0) |
  | Pair | 100 yellow "100 BANKED" + "KEEP OR SWITCH · HUNCH +2" | 0 yellow "0 · UNDER 50" | 200 yellow "100 DOUBLED" | −39 `--lose` "39 · DOUBLE LOST" + "KEEP OR SWITCH · HUNCH +2" (the twin, found slowly); 0 `--lose` "0 · DOUBLE LOST" + "KEEP OR SWITCH · HUNCH −1" (a wrong shape) |
  | Sort | 100 yellow "100 BANKED" | 0 yellow "0 · UNDER 50" | 200 yellow "100 DOUBLED" | −5 `--lose` "5 · DOUBLE LOST" |

  Steps with no lever: Stop 70 "OF 100"; Repeat 9 "OF 100" banked and 0 "OF 100" missed; Long jump 12 "OF 100"; Draw 78 "IN 100 MATCHED"; Select 0 "OF 100 · ALL OR NONE"; Adjust 33 "OF 100 · BY SEATS OUT"; Find yourself −9 "TOO PROUD". All yellow, all through `Score`.

  **Every cell in a column is the same, except these, each by a ruling:**
  - *How it starts:* three ways, as ruling 122 sets them (Ready for a clock or a one-time show; "Tap to start" where the gesture is a tap anywhere; shown at once where there is no clock).
  - *Title size:* Select's play title is `s` (ruling 144). No `l` anywhere.
  - *Focus:* Draw has no control of its own that takes focus (the seats are a drawing pad; its one button is the shared one). **The shared `Button`'s focus ring reads `--sign`, not white, on every screen** (not mine to change; below).
  - *The big number:* Find yourself's is a minus number in yellow: its scores run −100 to 0, it has no lever, and ruling 124 keeps `--lose` for a lost double. Captions on steps with no lever say what each number is in that step's own words, since `leverCaption` is the lever's.
  - Not rendered: the graph read's no-crowd screen. No card has an empty field under the simulated crowd, so `readSetup` never returns null; its change was type-checked only.
- 27 Nov. **Named check 4: looked at, at 390 by 720** (PNGs from `settle.table.mjs` with `SHOTS=`, and six states beside their mock-ups with `shot.mjs`: t6, t7, t15b, m1, t12, t13a). What I saw:
  - *The lever* (Count, Pair, Sort, Hide and Seek): one picture on all four but for the tag and the stage light; "Sure of 50?" on one line at `m` with its sub line; nothing else moved against t6.
  - *Count's reveal:* "94" with "94 BANKED · SIMULATED CROWD" and the Hunch line under it in the dimmer yellow; a lost double is "−9" in the loss paint with a true minus. Against t7 the number has no plus sign and the caption carries the base.
  - *Hide and Seek's reveal:* the two halves are two small lines ("96 IN 100 MISSED YOU", "16 IN 100 YOU FOUND") over the big "56" and its caption; Next at the right. Against t15b the halves are small and the paid number is big, which is ruling 123 and 124 overruling the picked page. My first layout put the halves side by side and they ran into each other; they are stacked now.
  - *Repeat's end:* the flap number in its window, the two sentences, the house, then "9" at the left with "OF 100 · SIMULATED CROWD" and Next at the right. The number shows twice (flap and score), as the brief allowed.
  - *Find yourself's reveal:* Next and the score 10 units higher than m1; they clear "Each card is someone's guess." by 26.
  - *Sort:* Ready on the closed curtain with SMALL and LARGE and no pool; then five pools and Done. The title is two lines at `m`. On the reveal the yellow sub line sits close under the second title line (10 units), tighter than at `s`; readable, not touching.
  - *Long jump's start:* the dark runway, your lamp at the back, no teal card; cards beside the runway once the light runs.
  - *Focus:* a white ring on Count's lamp, Repeat's lamp and the dial; a white dashed ring on a cut-out; a white frame on a Select crowd with the picked crowd's frame still yellow; a white edge on a Sort pool.
- 27 Nov. **Named check 2: the play tests.** `tests/browser/same.mjs` holds what every test now checks the same way: `readyInPlace` (the shared Button at (45, 630), "Ready", one sub line), `revealInPlace` (Next at (206, 604), `Score` at (28, 652), SIMULATED CROWD, no plus sign, no `l` title), `leverAsks` (title, sub, size, place), `paidSays` (the number, the paint, `leverCaption` recomputed in Node by the caller, the Hunch line's exact words), `revealAfterStep` (the screen's own timer is read: `--dur-step`, never `--dur-reveal`) and `focusIsWhite`. New: Sort opens on Ready with no pool, and its stored time runs from Ready (the test waits 1.5 s on Ready first); Select and Adjust are started when shown and Draw is not until touched; Count has a fifth play (banked under 50); Long jump has no crowd card before the tap; Sort's edge is yellow under a finger and white under a key.
- 27 Nov. **Named check 1, after spec 2** (on the builder's branch `worktree-agent-a8d33f91e59dff445`): `ci-checks: all passed` with `CI=1` (346 unit tests; without `CI=1` it stops at the local-only line "pre-commit is off", as the G-06 Log records) · `design-check: pass` · `play-checks: 13 passed`, on two full runs one after the other (one run before them was stopped by hand at the stall described next).
  - **Seen while testing, not fixed (the harness is not this task's):** twice a play test printed its last line and then did not exit, which stalls `play-checks` for good. Both times another shell command of the builder's had just been timed out and put in the background by its own tooling; run alone, the same tests exited every time (Pair 4 of 4, Hide and Seek 7 of 7). A diagnostic showed the test's process had been stopped for minutes, and in one case that all that kept it alive was the pipe of Chrome's error output: `tests/browser/cdp.mjs` `close()` kills Chrome but does not close that pipe. Closing it there (`proc.stderr.destroy()`) would make the exit certain.
- 27 Nov. **Named check 5, the fresh-context review: not run to its end.** One was started on the commit (told to run the three checks first, graded against spec 2, rulings 122 to 130 and `DESIGN.md`, told to report everything). It was cut off by a network error after its checks and before it reported a finding, so nothing was taken or left. The review is to run on the merged result.
- 27 Nov. **Merged the consistency pass** (`c8990e0`; its own Log entries and rulings 140 to 149 are above and below). After the merge, in the shared pieces it could not touch: the shared button's focus ring is white (ruling 127), and the browser driver lets go of Chrome's pipe on close, so a play test no longer hangs after printing its result.
- 27 Nov. **Spec 3, the graph read on Repeat's crowd.**
  - `for-day.ts`: `readRounds(card)` (how many of the day's rounds each simulated player's longest run reaches), `readBins()` (the rounds plus one: 8), `readPile(card)` (shares over 0 to 7 rounds), `readDrawings(card)` (everyone's drawings of that pile). `fieldDay` scores the field's Draw on the same pile and drawings.
  - The three screens: tag REPEAT in Repeat's green; no notch; a number of rounds, 0 to 7, under each bulb; eight columns, set wider so the house stays full; Draw asks "How many rounds of Repeat did they clear?"; the fact line is two title lines, "42% cleared" / "4 rounds or more."; the scorecard's GRAPH footlight is in Repeat's light.
  - Looked at (one sheet, 390 by 720): Draw, Draw's reveal, Select, Adjust, Adjust's reveal. Fixed after looking: the fact line ran off the right edge on one line; Draw's teal line sat on the title's second line.
  - Tests: `tests/for-read.test.ts` checks the pile against Repeat's field counted by hand over 60 cards, and that the pile past column 0 equals Repeat's own share that cleared round 1; the play test recomputes all three forms from `readPile` and `readDrawings`.
- 27 Nov. Checks after spec 2 and 3: `ci-checks: all passed` with `CI=1` (348 unit tests); plain `ci-checks.sh` stops again at the local-only hooks-path line, because making the consistency pass's worktree set the path to an absolute one once more (**he types** `git config core.hooksPath .githooks` again) · `design-check: pass` · `play-checks: 13 passed`.
- 27 Nov. **K05 review, one round, fresh context, on `8903076`** (CI first, by the reviewer: `ci-checks: all passed` with `CI=1`, `design-check: pass`, `play-checks: 13 passed`). Graded against this file's spec and rulings 120 to 151, `DESIGN.md` and the signed rules. Told to report everything. **31 findings.** It found the scoring equal to the signed rules, rulings 122 to 130 true on the running screens, and no diff line without a Log entry.
  - **Taken:** the read's axis is named on all three forms ("ROUNDS OF REPEAT CLEARED" over the bulbs), since Select and Adjust never said what 0 to 7 were (1); Draw's sub line says which way is more ("A deeper line means more people.") (2); Adjust speaks in rounds, not seats ("You were 1 round out.", "BY ROUNDS OUT") (24); this file's title and ruling 131 no longer talk about the open track (28).
  - **Left, for him (the first two matter):**
    - 3: **Repeat has already told the player most of the read's answer.** Its bank screen says "N in 10 cleared it" for each next round, and the read's fact line is one of those numbers. The pile is also much the same every day (it peaks at 3 rounds on two cards in three). His ruling called this the easiest for now; the read woven into a game, before that game's reveal, is the real answer.
    - 4: on Adjust, 94 of 133 cards start with some of the crowd pushed off the side of the house (eight columns, a shift of up to three). The score is unaffected; the start picture misstates the crowd.
    - 8, 9: **Count still runs keep-or-switch and its lever every day,** where the merged R-23 replaces keep-or-switch with the look at five and takes the lever away on look days. Rulings 17 and 121 hold it there until the look has a screen.
    - 15, 16: "Sure of 50?" straight after locking a number on Count can read as "is the answer 50?"; Hide and Seek's base (the mean of its halves) is not explained on its reveal. He picked the lever as built; for his look on the phone.
    - 22: Select's made-up crowd is the flatter one on most days and can be impossible against what Repeat said (people clearing all seven rounds).
    - 6, 13, 14, 23, 25: `for-stop.ts` repeats the body of the signed `simPeekLine` to add you; Stop counts as started at the peek offer, not at "Tap to start"; the table script reads Sort's focus after a touch; `readDrawings` keeps an even pile where the signed function would drop one (unreachable); no test sets the read's fact against Repeat's own line.
    - 26 to 31: stale words in older task files (G-06 rulings 13 and 19, G-12 ruling 79, G-14's spec, G-16's summary) and in comments and tests of the read ("notch", "twelve bins"). The task files are records of their day; G-16's summary now points here.
  - **One round.** The fix is words on three screens; checked by the read's play test and looked at on one sheet.

## Rulings

Mine, under K03. Numbering runs on from the run (1 to 118).

120. **Ruling 19 is withdrawn.** The peekers line now comes from the rules session's simulated peekers, who follow yesterday's gaps.
121. **Count keeps its lever every day** until the look at five has a screen. `doubleOn(card)` would take it away on half the days and put nothing in its place.
122. **How a step starts.** A step with a clock or a one-time show starts on the player's own tap: Count, Repeat, Pair and Sort on a Ready button (at y 630, the place of the screen's main button); Stop and Long jump on "Tap to start", because their own gesture is a tap anywhere. Nothing of the puzzle is drawn before that tap, and `onstart()` fires on it. A step with no clock (Hide and Seek, the graph read, Find yourself) shows at once; if what it shows is the day's puzzle (Hide and Seek's playground, Select's two crowds, Adjust's shifted crowd) it counts as started when shown, otherwise at the first touch.
123. **Next sits in one place:** the shared `NextButton` (x 206, y 604), with what the step paid as the big number at its left (the shared `Score` at x 28, y 652). No reveal moves it.
124. **After the lever, the number and its words are the same on all four steps.** The big number is what the step paid: no plus sign, a true minus, in `--lose` only for a lost double. Under it, `leverCaption`: "56 BANKED", "56 DOUBLED", "43 · UNDER 50", "43 · DOUBLE LOST". Keep-or-switch's Hunch, where it is not 0, is one small line under that: "KEEP OR SWITCH · HUNCH +2".
125. **The lever asks the same thing on all four steps,** until he picks how the stake is shown (spec 4): title "Sure of 50?", sub line "Right is a score of 50 or more."
126. **Title sizes:** `m` for a play state, the lever and a reveal; two lines are allowed; `s` only where a line would not fit at `m`; `l` is not used.
127. **Focus is white** (`--white`), on shared and screen-owned pieces alike; yellow is only you.
128. **SIMULATED CROWD** is said on every reveal by the shared `Score`, and on Repeat's bank screen, which shows the crowd's share. Not on other play states (the word budget).
129. **The reveal follows the lever after `--dur-step`** on all four steps.
130. **Long jump shows the crowd's take-off cards only once the light is running,** not on its start state, so nothing of the day shows before `onstart()`.
131. **(Settled by him, 27 Nov: the read is on Repeat's crowd; see the Log.)** As first written: the graph read stays on plain Stop's notch for now; his to rule. My recommendation in the run's summary was to move it to the open track. On building it I saw that Stop's own reveal already shows that exact crowd at step 1, so the read at step 8 would be a memory test of a picture the player has seen. Three ways: it stays as it is (a Stop nobody played today); it moves to the open track (already revealed); or it reads a game whose crowd is never drawn in full, such as how far everyone got in Repeat. I recommend the third.

140. **A lost double is drawn in the loss paint even when it lost nothing.** A wrong tap on Pair doubled reads "0" in `--lose` over "0 · DOUBLE LOST". The paint follows the caption (`choice` is double and it was not right), the same test on all four steps, instead of "the number is below 0", which Count and Pair used and Sort and Hide and Seek did not.
141. **The lever's two states are two small pieces of their own,** `src/components/lever/Ask.svelte` and `Paid.svelte`, used by all four steps. They only put shared pieces together (`Lever`, `Tag`, `Title`, `Score`) and call `leverCaption`. They are not in `src/components/stage/` because I may not change that folder; they belong there.
142. **Hide and Seek's reveal shows the halves as two small lines over the score,** and drops the two small lamps and the right-hand number. With the paid number big at the left and `leverCaption` under it ("42 · DOUBLE LOST"), the lamps said the same thing a third time. The picked page (15b) has the halves big; rulings 123 and 124 overrule it here.
143. **The graph read with no crowd pays 0 and says so through `Score`: "OF 100 · NO CROWD TODAY", without SIMULATED CROWD,** because there is no crowd to simulate. It cannot be reached today (every card has a field), so it was not looked at.
144. **"Fits at m" means the line ends by x 366,** the left margin (24) mirrored. Two titles did not: Sort's "Smallest to largest." (375) is now two lines at `m`; Select's "Which crowd is real?" (378) stays one line at `s`, because the bulb bar sits 28 units under it and there is no room for a second line. It is the only `s` on the card.
145. **The words on the new start states:** Repeat "Watch the lamps." with "Then press them back." under it; Sort "Smallest / to largest." with "Drag the pools into order." The sub line stays up while you sort, as Pair's does while you look.
146. **Sort hands the keyboard to the first pool when Ready is pressed.** Ready is removed once pressed, and without this a keyboard's next Tab landed on Done, past the pools.
147. **Long jump's "Tap to start" is inside its tap target,** as Stop's is, so the shared rule that turns a focused control's words white applies to it. It had no focus mark before.
148. **Keep or switch's Hunch is said in one place.** Pair's sub line no longer says "Kept: Hunch +2."; a Hunch of 0 is not said at all (ruling 124: "where it is not 0").
149. **Two files for the checks:** `tests/browser/same.mjs` (the shared assertions and the one rules server) and `tests/browser/settle.table.mjs` (named check 3; it reports and asserts nothing, so `play-checks` does not run it). The graph read's hidden `output` gained `data-started` so a test can see when `onstart()` fired.

### For the shared pieces (not changed; his or the next task's)

- `src/stage.css`: `.btn:focus-visible .btn-face > rect:first-child { stroke: var(--sign) }`. Ruling 127 wants `--white`. Read off the page: the shared Button's focus ring is `--sign` on every screen.
- `src/components/stage/`: `Ask.svelte` and `Paid.svelte` (ruling 141) belong here.
- `Title.svelte` puts a sub line 24 units under a second title line whatever the sub's size; at `subTone="you"` (19 units tall) that is tight (Sort's reveal).
- Not in rulings 122 to 130, left as they are: the main button of a play state sits at y 620 (Draw), 628 (Adjust), 630 (Count, Pair, Sort), 632 (Hide, Seek), 634 (Find yourself), 636 (Select); two-button rows at 606 (Stop's peek, Count's keep or switch), 630 (Pair) and 636 (Repeat).
150. **The graph read has eight columns, not the draw rule's twelve.** Repeat has seven rounds, so there are eight answers (0 to 7 cleared); twelve bins would leave four always empty. Every signed read function takes the pile's own length; `rules.draw.bins` is not changed. `simulatedDrawings` is fixed to twelve, so `readDrawings` in `for-day.ts` makes the crowd's drawings the same way (same blend, same signed `rules.sim.drawing` numbers) over eight.
151. **The read's fact line is the share that cleared four rounds or more** (the right half of the columns): one number, read off the picture.

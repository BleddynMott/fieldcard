# G-17 Settle the card: the rules merged, one way of doing things, the read on the Stop you played

## Restart point (update after every step)

- **Done:** the eleven merged worktrees and their branches are removed; `g02b-rules` (`1996e59`, R-19 to R-23) is merged into `g02-card` and the stand-ins for Stop, Pair and Repeat now are the signed rules.
- **Next:** the consistency pass (spec 2); the graph read on the open track (spec 3); the lever's stake drawn as options for him (spec 4); then his look on a phone.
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

Signed:
Merge:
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
131. **The graph read stays on plain Stop's notch for now; his to rule.** My recommendation in the run's summary was to move it to the open track. On building it I saw that Stop's own reveal already shows that exact crowd at step 1, so the read at step 8 would be a memory test of a picture the player has seen. Three ways: it stays as it is (a Stop nobody played today); it moves to the open track (already revealed); or it reads a game whose crowd is never drawn in full, such as how far everyone got in Repeat. I recommend the third.

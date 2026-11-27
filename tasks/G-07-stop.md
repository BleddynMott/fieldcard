# G-07 Stop on the open track, with the peek and its reveal

## Restart point (update after every step)

- **Done:** the screen (`src/screens/Stop.svelte`), its rules file and tests, the play test, the four side-by-sides, one review and its fixes. See the Log for the checks' last lines and for what the review left.
- **Open:** named check 5 is not met as written: `bash scripts/ci-checks.sh` stops at its "pre-commit is switched on" line in this worktree (see the Log, check 5). His or the main session's to settle; nothing of this task depends on it.
- **Next:** `G-08-count.md`.
- **Rulings:** 20 to 29 at the foot (numbering runs on from G-06). The ones most worth his eye: 20 (a first tap starts the light), 22 (answering the offer starts the play), 24 (the fact line).

Size: project, and why: it is a whole screen of the card with its own timing loop, and it stores a score (scoring is never trivial). No interview (he is away): `tasks/G-06-home.md` (spec 4, the recipe, rulings 7 and 19), G-04 rulings 38 and 40 to 42 and the picked page's `u2p`, `u2q`, `t2`, `t3` are the spec.

## Spec

1. **The offer** (`u2p`), from card 2 on, once, before go 1: "Peek at yesterday?", two buttons, "Play blind" (yellow) and "Peek". Free. The house shows nothing of yesterday until Peek is pressed. On card 1 `peekField` is null and the offer is skipped.
2. **Play** (`t2`, and `u2q` having peeked): no notch. One yellow bulb runs back and forth along the bar of 13 with a trail of two; its beam falls down the seats under it. Tap to stop it. Three goes. The crowd stays dark. Having peeked, yesterday's field stays up in the house, dimmed, under the word YESTERDAY, for all three goes. A small yellow tick under the bar marks where each earlier go stopped.
3. **The clock is the signed Stop's:** `dareStopCard(card)` gives the three goes, `markerAt(t, go)` the place at time t, `stopParams().pauseBetweenGoesMs` the pause. A stop is judged where the finger landed (the event's own time stamp), as the old screen did. Your stop is that place, 0 to 1.
4. **Scoring is the rules':** `openStopPoints(places, fields)` with one field a go from `fieldsFor(card).openStop.places`; each go's own number is `openStopScore`. The screen stores `stepResult('stop', points, { play: { places, peeked } })` once, before the reveal shows it.
5. **The reveal** (`t3`), on the same picture: the crowd's cards go up under the bulbs they stopped on, your three stops are yellow bulbs each with what that go scored above it, your yellow cards sit on their columns, the big number with OF 100 · SIMULATED CROWD, and Next. The title is one fact line built from today's field. Under it, the peekers line from `simPeekLine`, or nothing if it returns null.
6. **Contract:** `onstart()` once when play begins, `onresult(r)` once, `onnext()` on Next. `data-state`, `data-go`, `data-points`, `data-places` (JSON) and `data-peeked` are on the drawing for the play test.

## Named checks, fixed before work

1. Each state beside its mock-up at 390 by 720, looked at: `u2p` (the offer), `u2q` (play, having peeked), `t2` (play blind, go 2 with go 1's tick), `t3` (the reveal). `node tests/browser/shot.mjs <id> "http://localhost:5307/?card=43&at=stop" <out.png> <steps.mjs>`. The Log says, state by state, what matches and what differs and why.
2. `tests/browser/stop.play.mjs` plays three goes by tap, from the first state to Next, on card 43 (peeking), card 44 (blind) and card 1 (no offer), tapping at arbitrary moments and waiting on states, and checks the result the screen handed over and that the card moved on to Count.
3. `tests/stop.test.ts` (vitest) covers each function in `src/lib/rules/for-stop-reveal.ts`: worked examples by hand, and over 60 cards the same output twice and in range.
4. The stored points equal `openStopPoints` recomputed in Node from the `play` record (`places`, and that card's fields), in the play test; each go's number over its bulb equals `openStopScore` rounded.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5307 bash scripts/play-checks.sh` pass; last lines cited in the Log.

Signed:
Merge:
User can now: play Stop on the open track in the look: take or refuse a free look at yesterday, stop the running bulb three times, and see where everyone stopped, what each go scored and the score out of 100.

## Log

- 27 Nov. Wrote the spec and named checks above before any code. Worktree fast-forwarded to `g02-card` at `48d19a3`.
- 27 Nov. `src/lib/rules/for-stop-reveal.ts` (`stopColumn`, `goScores`, `crowdedThird`) with `tests/stop.test.ts` (10 tests); `src/screens/Stop.svelte` replaces the stub whole; `tests/browser/stop.play.mjs`. No token added; nothing shared changed.
- 27 Nov. **Named check 1, looked at side by side** (mock-up left, app right, 390 by 720, card 43):
  - **`u2p`, the offer.** Matches: tag, title, sub line, the lit strip, the dark bar of 13, the empty house under its dim, the shade, the two buttons with Play blind yellow. Differs: "Play blind" is set smaller than the mock-up's, because the shared `TwoButtons` shrinks any label over nine letters (see "For the shared pieces").
  - **`u2q`, play having peeked.** Matches: title and sub, the yellow bulb on the fifth bulb with two trail bulbs behind it, the beam down the seats, YESTERDAY in teal under the bar, yesterday's cards up and dimmed, Tap to stop, GO 1 OF 3. Differs: the cards are card 42's real simulated field (ends and middle busy), not the mock-up's example piles; YESTERDAY is 13 where the mock-up's is 12 (sizes round to a token, halfway up). Also looked at on go 2, with go 1's tick under the ninth bulb: the tick is shorter here than on `t2` so it stands clear of the word (the mock-up never shows the two together).
  - **`t2`, play blind, go 2.** Matches: everything, with go 1's yellow tick under the eleventh bulb. No difference seen beyond the page's rounded phone corners, which are the mock-up's frame.
  - **`t3`, the reveal.** Matches: three yellow bulbs each with a yellow number over it, the crowd's teal cards under the bulbs, a yellow card on top of each of your three columns, the big yellow number, the caption, Next. Differs, each by a ruling: the numbers are 0 to 100 (99, 2, 82 and 61 OF 100) where the mock-up has 5, 1, 5 and 3.7 OF 5 (G-05 ruling 7); the title is today's fact, "49% stopped in the middle." (ruling 24), where the mock-up's example says "The middle was crowded."; the peekers line carries today's numbers; the piles are today's field, tallest 8 (ruling 23).
  - Also looked at: three stops on two neighbouring bulbs (card 44). The numbers go to 13, two stack over the shared bulb and the neighbour's stands beside them with a gap (ruling 25); all stay clear of the sub line.
- 27 Nov. **Named checks 2 and 4:** the play test plays cards 43 (Peek), 44 (Play blind) and 1 (no offer) by tap at random moments, reads `data-points`, `data-places`, `data-peeked` from the reveal, recomputes `openStopPoints` and `goScores` in Node from the places (the rules are loaded through Vite's own loader, which is already a dependency), checks the fact line and the peekers line against the rules, and presses Next through to Count. It also checks that the word YESTERDAY is absent before the offer is answered, that a tap while the bulb rests is not a stop, that a double tap on start leaves go 1 running, that a click with no finger behind it starts the light, and that each go's number stands over its own bulb. **Its limit:** the `data-` values are read from the result object the screen handed to `onresult`, not from the store (a preview card is kept in memory and the page has no way to show it); that the store took it is shown only by Next reaching Count.
- 27 Nov. **Named check 5:**
  - `bash scripts/ci-checks.sh`: **did not pass.** It stops at `FAIL pre-commit is off: run  git config core.hooksPath .githooks`. The hook is on: the repository's setting is the absolute path of the main checkout's `.githooks`, which is what makes it work from a worktree, and the script compares against the literal `.githooks`. I may not change that setting (the secrets hook refuses it, rightly) or the script. Every section before that line passed (hook tests 49 and 22, capture 27, method lines). The sections after it, run by hand with the same commands: `design-check.test.sh` `passed: 39   failed: 0`; `design-check: pass`; `task-checks: pass` (types 0 errors 0 warnings; vitest 185 passed in 8 files; build); lockfile unchanged; `found 0 vulnerabilities`.
  - `bash scripts/design-check.sh`: `design-check: pass`.
  - `PLAY_PORT=5307 bash scripts/play-checks.sh`: `play-checks: 3 passed`.
- 27 Nov. **Review (K05), one round, fresh context, told to report everything; it ran the checks first** (types, vitest 185, design-check, play-checks 3 passed; `ci-checks.sh` stopped at the same line). 38 items. **Fixed:** a double tap on "Tap to start" spent go 1 (a stop is now ignored for `--dur-slide` after the starting tap); a held key's repeats counted as stops; a click with no pointer (a screen reader's) did nothing; a second finger or another mouse button stopped the bulb; an event time stamp later than now was trusted; the GO label named the next go while resting; the go just stopped already had its tick; the tap target had no visible focus, lost the keyboard after the offer and did not say it was resting; two close numbers could read as one; the play test read the screen's state, not the handed-over result, did not check which bulb a number stood over, matched the fact line loosely and could leave its loader open; `stopColumn` had no 60-card test; the tick ran into YESTERDAY; the restart point said "committed" before it was. Re-run after the fixes: `task-checks: pass` (vitest now 186 passed), `design-check: pass`, `play-checks: 3 passed`; `ci-checks.sh` still ends at the same FAIL line.
- 27 Nov. **Left from the review, not fixed:** the sizes 22, 15 and 13 and a glyph width of 0.62 are written in the screen's layout of the numbers, a second copy of three type tokens (geometry, so the check allows it; it would go stale if those tokens moved); `BAR = 13` repeats `CX.length` (a test pins the two); nothing guards the count of goes against the count of fields beyond the rule's own throw; Next is not given the keyboard on the reveal (the shared button); the play test's taps are random, not seeded, and it does not play by keyboard or leave mid-go; the test for "nothing of yesterday before the offer" looks for the word, not for cards; the spec's own text does not mention the "Tap to start" state (ruling 20 does; the spec was fixed before work).

## Rulings

Mine, under K03, because he is away. All reversible; his to overrule by number.

20. **The bar is dark until your first tap ("Tap to start"); goes 2 and 3 start themselves after the signed pause.** On card 1 there is no offer, so without this the bulb would be running the moment the screen opened. It is the same after the offer, so every card plays alike. It costs one tap.
21. **A place lights the bulb of its cell: the track is cut into 13 equal cells** (`stopColumn`), not rounded to the nearest of 13 points. That is the cut `columns()` uses for the crowd, so your bulb, your card and the people who share your cell stand in one column, and every bulb covers the same length of track. The continuous place is what is stored and scored.
22. **Play begins when the offer is answered** (either button), or at the first tap on card 1. So "peeked" cannot be undone by reloading and playing blind, which would spoil the peekers line. A reload after answering counts as leaving the step and pays nothing (G-06 ruling 12).
23. **The reveal pools the three goes into one house,** as the mock-up and the peek do: 1,200 stops in 13 columns, the tallest pile 8 cards so your card has a seat above it. Each go is still scored against its own go's field. Two of your goes on one bulb share one yellow card.
24. **The fact line is "N% stopped in the middle." (or "on the left.", "on the right."):** the third of the track that held most of today's stops, and its share. A screen may not work out a share, so it is `crowdedThird` in `src/lib/rules/for-stop-reveal.ts`, tested. Thirds are a way of speaking, not a game number, so they are not in config; a tie goes to the middle. The share is of stops (three a player, pooled), and the thirds do not fall on bulb edges, so it cannot be counted off the picture exactly.
25. **Each go's number is `openStopScore` rounded** (`goScores`). The big number is the rules' own average, so it can differ by 1 from the mean of the three shown. The numbers are 22 high when the three stand clear; when stops are close they go to 15 or 13 and stack over their bulb, in the order played. They carry no caption of their own, as in the mock-up: the one caption under the big number is their sentence. His to overrule if each needs its own.
26. **A place is stored to four decimals and scored from that same value,** so the stored record recomputes to exactly the stored points.
27. **A stop is judged where the bulb was when the finger landed. Taps while the bulb rests do nothing, and after go 3 it rests for the same pause before the reveal,** so the tap that stopped it cannot also press Next. A second tap within `--dur-slide` of the tap that starts the light is taken as the same tap, so a double tap does not spend go 1.
28. **Nothing is scored on screen until the reveal.** A number after each go would tell you how crowded that spot was, and the crowd stays dark while you play.
29. **The play test loads the rules in Node through Vite** (`createServer` and `ssrLoadModule`), because the rules are TypeScript that imports JSON. Vite is already a dependency; nothing is added.

## For the shared pieces

Nothing shared was changed. What this screen ran into:

- **`TwoButtons`** sets any label over nine letters small, so "Play blind" (ten) is 16 where the mock-up's is 18 and would fit.
- **`House`** takes `you` as columns, so two of your cards on one column cannot both show; and a pile that is the full `rows` high has no seat left for your card (hence the tallest pile of 8 here).
- **`Dots`** always carries letter spacing; the numbers over the bulbs have none in the mock-up, so they are plain `t-dots` text in the screen.
- **`scripts/ci-checks.sh`** compares the hooks setting with the literal `.githooks`; in a worktree the setting is the main checkout's absolute path, so the line fails although the hook is on.

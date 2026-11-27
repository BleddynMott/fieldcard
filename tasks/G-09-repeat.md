# G-09 Repeat, with bank or go on

## Restart point (update after every step)

- **Done:** Repeat in the look, start to Next: Ready, watch, your turn, bank or go on, the end. `src/screens/Repeat.svelte`, `src/lib/rules/for-repeat.ts`, `tests/repeat.test.ts`, `tests/browser/repeat.play.mjs` (with `repeat.rules.mjs` and `repeat.steps.mjs`), one token (`--dur-press`). Named checks 1 to 4 met; check 5 with one line failing for a reason outside this task (Log, last entry).
- **Next:** his look at the end state (ruling 43) and at ruling 42's words; G-10 Long jump.
- **Rulings:** 40 to 49 below.
- **How to look at it:** `VITE_PREVIEW=1 npx vite --port 5309 --strictPort`, then `/?card=43&at=repeat`.

Size: project, and why: it sets what a Repeat round pays on the 0-to-100 scale, what the dare is and how it is stored (scoring is never trivial). No interview (he is away): the recipe in `tasks/G-06-home.md`, its spec 4 and rulings 7, 10 and 12, G-04 ruling 33, G-02b "Repeat's bank (V1)" and picked screens 8a, 8b and 9 are the spec.

## Spec

1. **The wall** (picked 8a, 8b): nine stage lamps, three by three. Watch: the day's pattern (`generateRepeat(card)`, signed) blazes one lamp at a time in Repeat's green and lights the house. Your turn: press the lamps back in order; the lamp you press blazes yellow. The row of bulbs in the stage front counts the pattern as it plays (warm) and your right presses (yellow).
2. **Rounds** are `roundLengths()`: 3 lamps, then one more each round, to 9. Flash, gap and pause timings are `config/games.json`'s. A wrong press ends the game as failed.
3. **Bank or go on** (picked 9) after every round you clear but the last: the big flap number is what you hold, `repeatScore(clearedLen, 'banked', field)`; under it what the next round would make it and how many in ten of the crowd cleared that round; the small house shows that as cards up, one card in ten; the note says a miss loses it; "Bank N" is yellow, "Go on" is cream.
4. **What it pays** (0 to 100, Hands): banked, `repeatScore(clearedLen, 'banked', field)`; a missed round, 0 (`'failed'`); the last round cleared, `'finished'`, banked for you. `field = values(fieldsFor(card).repeat.longest)`. The screen computes none of it: `src/lib/rules/for-repeat.ts` does, on `repeatScore`.
5. **Dares:** every offer is a chance, every "Go on" a dare taken, and it came off if you cleared that round. Stored as `stepResult('repeat', points, { dares, play: { cleared, clearedLen, outcome } })`.
6. **The end** has no drawn mock-up: it is the bank-or-go-on picture with the number you ended on (ruling 43).

## Named checks, fixed before work

1. Each state beside its mock-up at 390 by 720, looked at: watch against `t8a`, your turn against `t8b`, bank or go on against `t9` (`node tests/browser/shot.mjs <id> "http://localhost:5309/?card=N&at=repeat" <out.png> tests/browser/repeat.steps.mjs`, the state chosen by `REPEAT_STATE`). The end state is looked at too (it has no mock-up). The Log says, state by state, what matches and what differs and why.
2. `tests/browser/repeat.play.mjs` plays Repeat by tap from Ready to Next on two cards, two ways each: (a) clear two rounds, go on once, then bank; (b) clear one round, go on, then press a wrong lamp. It reads the pattern from `generateRepeat` run in Node, waits on states and never on a fixed sleep, and checks the result the screen handed to the card (points, dares, the play record) and that Next moves to Long jump.
3. `tests/repeat.test.ts` (vitest) covers every function in `for-repeat.ts`: worked examples by hand, and over 60 cards the same output twice and in range.
4. The stored points equal `repeatScore` recomputed in Node from the stored `play` record alone (in the play test), so the screen did not compute the score.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5309 bash scripts/play-checks.sh` pass; last lines cited in the Log.

Signed:
Merge:
User can now: play Repeat on the wall of nine lamps, bank what he holds or go on after each round, and see what it paid against the simulated crowd.

## Log

- 27 Nov. Spec and named checks written first. Then `for-repeat.ts` (the offer and the end, on `repeatScore`), its tests, the screen, the play test.
- 27 Nov. **Named check 1, looked at side by side** (mock-up left, app right, 390 by 720, card 133, whose pattern has lamp 2 second and lamp 6 third as the mock-ups draw; watch and your turn held in round 4, a round of six lamps).
  - **Watch against `t8a`:** matches: the dark wall and its three rails, nine lamps in brass rings, the lit lamp in green with its rays and its glow over the neighbours, the stage front and brass lip, the socket of six bulbs with two warm, the heads in the pit with green rims under the lamp, the tag and "Watch.". Differs: nothing I can see but the mock-up page's rounded phone corners, which are its frame.
  - **Your turn against `t8b`:** matches: the pressed lamp in yellow with its rays and glow, three yellow bulbs of six, yellow rims and floor glow on the right of the pit, "Your turn.". Differs: nothing I can see. The still is a finger held on the lamp; a quick tap keeps it lit for `--dur-press`.
  - **Bank or go on against `t9`:** matches: the window, two big flaps and the glow behind them, the pool of light under it, the two lines (cream, then teal), the small house of four rows of ten with cards up, the shade, the note, the yellow and cream buttons. Differs, and why: the number is 0 to 100 ("41", not "6.4"; ruling 7), so the small lamp the mock-up draws as the decimal point is gone; the line reads "Round 4 makes it 63." where the mock-up reads "Round 6 pays 3.3 more." (ruling 42); the cards are the day's real share (5 in 10 on this card) in seeded seats; the title is the 28 token where the mock-up is 29 (ruling 5).
  - **The end (no mock-up; ruling 43), banked and missed:** looked at. The flap number, "OF 100 · SIMULATED CROWD" under it, the sentence, the teal line, the cards with yours in yellow among them (banked) or none of yours (missed), one Next button.
  - **Ready (no mock-up; ruling 40):** the wall dark, three bulbs dark, two title lines, one button.
- 27 Nov. **Named checks 2 and 4:** `repeat.play.mjs` plays (a) two rounds, one go-on, bank and (b) one round, go on, a wrong lamp, on cards 43 and 44, and for each recomputes `repeatScore(play.clearedLen, play.outcome, field)` in Node and compares it with the stored Hands. The pattern is never in the page: the test runs `generateRepeat` in Node through Vite's own module loader (`repeat.rules.mjs`; no new dependency). **Named check 3:** `tests/repeat.test.ts`, 9 tests.
- 27 Nov. **Named check 5:**
  - `bash scripts/design-check.sh`: `design-check: pass`.
  - `PLAY_PORT=5309 bash scripts/play-checks.sh`: `play-checks: 3 passed` (bench, home, repeat).
  - `bash scripts/ci-checks.sh`: **fails**, last line `FAIL pre-commit is off: run  git config core.hooksPath .githooks`. The repository's `core.hooksPath` is the absolute path of the main checkout's `.githooks` (so the hook is on, and it refused nothing of mine), and the script compares it with the literal `.githooks`. The setting is shared by every worktree and the secrets hook forbids touching it, so I left it. Run as CI runs it, `CI=1 bash scripts/ci-checks.sh` skips that one local line and ends `ci-checks: all passed` (vitest 185 tests in 8 files, svelte-check 0 errors, build, lockfile audit).

## Rulings

Mine, under K03, because he is away. Numbers 40 to 49 are this task's block.

40. **Play starts on a Ready button, not when the screen opens.** Opening a step should not spend your one attempt (ruling 12: a step left after it started pays nothing), and a memory game needs you looking. The mock-ups have no such state; it is the wall, dark, with "Watch the lamps. Press them back."
41. **The row of bulbs has one bulb for each lamp of the round** (3 to 9), centred. The mock-up's six is a round of six; G-04's review left "Repeat's six bulbs" to this task.
42. **Bank or go on, on 0 to 100.** The flap number is what banking now pays. The line under it is "Round N makes it M." (not "pays X more": the new score is the number you would see next, and no sum is asked of you). Rounds are named 1 to 7, not by their length. "K in 10 cleared it." is the field's share rounded to a card, 10 only if everyone did, and "Fewer than 1 in 10" under half a card; which seats hold the cards is seeded by card and round. The small lamp between the flaps was the decimal point and is gone.
43. **The end is the bank-or-go-on picture, not a new machine.** The flap number is what Repeat paid, with "OF 100 · SIMULATED CROWD" under it; the title is "Banked.", "Missed." or "Every round cleared."; one sentence says what the number is ("You beat 41 in 100.", which is `repeatScore` itself, ties counted half); the teal line and the cards say how many of the crowd got as far ("7 in 10 got this far."), with your yellow card standing among theirs; one Next button across the foot, because there is no score beside it for `NextButton` to sit next to.
44. **A miss reads the same way whenever it comes.** The flap shows 0 and the title is "Missed.". After a go-on: "The 25 is gone." and "6 in 10 cleared round 3." (the round that beat you; your card is not up). In the very first round there was nothing held and no dare offered: "A miss pays nothing." and "9 in 10 cleared round 1.". It is stored as `failed` with `clearedLen` 0 and dares 0 of 0.
45. **`src/lib/rules/for-repeat.ts` is new:** `inTen`, `seatsUp`, `clearedLenOf`, `repeatOffer`, `repeatEnd`. Each score in it is `repeatScore` asked one question; no rule's number changes. It exists so the screen computes no score and no share (recipe, "Scoring").
46. **A lamp you press blazes yellow while your finger is on it, and for at least `--dur-press`** (260ms, the one token this task adds), so a quick tap is still seen. A wrong press blazes yellow too, since it is your press; the lamp that was right is not shown, because the wall has no third mark and the next screen says "Missed.".
47. **After "Go on" the pattern starts after `pauseBeforeMs`;** `betweenRoundsMs` is not used, because the bank screen now stands between rounds. Each round replays the pattern from its first lamp, as the signed game does.
48. **The play test reads the result from the screen's own `data-result`** (exactly what it handed to `onresult`). A `?card=` run is kept in memory by `App.svelte`, which shows nothing of it, and I may not change `App.svelte`. The pattern is not put in the page at all.
49. **Lamps act on touch-down** (as the old screen did, for speed), take Enter or Space from a keyboard, and each lamp of the pattern is announced ("Lamp 4") for a player who cannot see the wall, as the old screen announced its squares.

## For the shared pieces

- `FlapNumber` has no decimal point and no paint: fine here (two or three whole digits, yours). Three digits ("100") are drawn with narrower flaps by this screen (`w` 84, `gap` 7).
- `Lens` has no mark for "this was the right lamp" (a truth state). Not needed under ruling 46; needed if he wants the miss shown on the wall.
- `NextButton` is fixed at the right, for a reveal with a `Score` at the left. This end state has its number on the flaps, so it uses `Button` with `id="next"`.
- `scripts/ci-checks.sh` cannot pass in a worktree while `core.hooksPath` is an absolute path (Log, named check 5). Not a shared drawing piece, but shared, and not mine to change.

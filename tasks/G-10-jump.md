# G-10 Long jump: play and reveal

## Restart point (update after every step)

- **Done:** the screen (`src/screens/Jump.svelte`), its rules file (`src/lib/rules/for-jump.ts`), `tests/jump.test.ts` (13 tests), `tests/browser/jump.play.mjs`; the four states looked at; one review round and its fixes. Committed on the worktree's branch, not pushed.
- **Next:** his rulings on 50 to 57, and on the finding at the foot of the Log (the simulated field takes off about 40 ms before the edge). Left from the review: the list at the foot of the Log.
- **Ruled:** 50 to 57 below.
- **How to look at it:** `VITE_PREVIEW=1 npx vite --port 5310 --strictPort`, then `/?card=43&at=jump`.

Size: project, and why: it is a scored step of the card (scoring is never trivial) and a whole screen in the look. No interview (he is away): picked screens 13a and 13b (`jump10` in `design/directions/look-g04-picked.html`), G-06 spec 3 and 4, G-02b "Long jump (V3)" and `config/screens.json` "jump" are the spec.

## Spec

1. **One picture, three states,** on picked screen 13: the boarded stage in Long jump's red, a runway of 16 pairs of bulbs running to the stage's lit edge, the curtains, the pit and the heads.
   - **ready:** your lamp waits at the back of the stage. "Tap to start".
   - **run:** the lamp runs down the runway, slow at the back and fast at the edge (`lightAt`); the bulbs it passes click on. "Tap to jump". One tap takes off. Past the edge the lamp drops out of sight behind the stage front and goes out; the go ends as a no-jump at the end of the overrun.
   - **reveal:** your yellow card planted where you took off (a no-jump plants nothing: a dark lamp lies in the pit), the fact line, the score with OF 100 · SIMULATED CROWD, Next.
2. **The crowd is on the board in all three states:** teal cards stand beside the runway where the day's field took off; those who went over the edge lie in the pit.
3. **The light's place is the rule's number.** 100 is the back of the runway, 0 its last pair of bulbs at the edge, below 0 the pit. The take-off is `takeoffAt(t, run)` at the time of the tap.
4. **Scoring is `jumpScore(takeoff, field)`** with `field = values(fieldsFor(card).longJump.takeoffs)`. The screen stores `stepResult('jump', points, { play: { takeoff, noJump } })` once, before the reveal shows, and calls `onstart()` when the light starts to run.
5. **Words:** at most 20 on play and 25 on the reveal; the fact line is built from the day's numbers.

## Named checks, fixed before work

1. Side by side at 390 by 720, looked at: `t13a` against the run state mid-runway, `t13b` against the reveal of a jump; the ready state and the no-jump reveal are rendered and looked at too (they have no mock-up). The Log says what matches and what differs and why.
2. `tests/browser/jump.play.mjs` plays two cards from the first state to Next: on one it starts, waits until `data-light` is below 40 and taps (a jump from the runway); on the other it starts and never taps (a no-jump). It checks the state, the words, and that the next step opens.
3. `tests/jump.test.ts` (vitest) covers every function in `src/lib/rules/for-jump.ts`: worked examples by hand, and over 60 cards the same output twice and in range.
4. In the play test, the stored result (`data-result` on the screen, the object passed to `onresult`) equals `stepResult('jump', jumpScore(play.takeoff, field), { play })` recomputed in Node from the `play` record and the card's field, loaded from the same source files.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5310 bash scripts/play-checks.sh` pass; the last line of each is cited.

Signed: 29 Nov 2026, on pull request #2: his play test of the whole game ("I have tsted teh game and is good") and his "merge all".
Merge: pull request #2 into `main`, 29 Nov 2026 (with G-02 to G-20).
User can now: play Long jump in the look: start the light, tap to take off as late as he dares, and see his card planted among the crowd's with a score out of 100.

## Log

- 27 Nov. Spec, named checks and rulings 50 to 56 written before any code. Then `for-jump.ts` (`jumpCrowd`, `jumpFact`), the screen, `tests/jump.test.ts`, `tests/browser/jump.play.mjs`.
- 27 Nov. **Named check 1, looked at side by side** (mock-up left, app right, 390 by 720, card 43).
  - **Run, against `t13a`:** the back cloth and its red wash, the boards, the runway and its 16 pairs of bulbs (lit behind the light, dark ahead), the yellow lamp with its pool and beam, the curtains, the hot edge, the pit, the heads, the tag, "Jump late." and its line, "Tap to jump" all match. **What differs: the crowd.** The mock-up spreads its teal cards along the runway from station 6 to 14, most of them mid-stage. The day's real field takes off almost wholly in the last tenth of the runway, so the app's cards are two small clumps at the front corners, six ranks deep, with one or two more lying in the pit (rulings 53, 54). The ranks are about 8.6 units apart and a card is about 13 tall, so each rank overlaps the one behind; each card has a dark edge in place of the mock-up's teal pool under it, so the ranks read apart. Cards are a little smaller than the mock-up's (8.5s+2 by 11.5s+2.5 against 10s+3 by 13s+3) so three fit a side between the bulbs and the curtain; the outermost of the front rank still touches the curtain's edge.
  - **Reveal, against `t13b`:** the planted yellow card and its pool, bulbs lit up to it, the title, the line, the big yellow number, OF 100 · SIMULATED CROWD and Next match. Differences: the crowd, as above; your card is drawn in the runway's perspective (smaller further back; the mock-up's is one fixed size); the line reads "You took off later than 1 in 100. 10 went over." because it gives both halves of the score (ruling 55); the number is the day's real one.
  - **Ready (no mock-up):** the run picture with every bulb dark, the lamp small at the back of the stage, "Tap to start".
  - **No-jump reveal (no mock-up):** every bulb lit, nothing planted, a dark lamp tipped over in the pit with a trace of yellow on it, "Over the edge." / "A no-jump scores nothing.", 0.
  - **Past the edge, during the run:** the lamp sinks behind the stage front and fades; it is not drawn falling through the pit (the stage front is drawn over it). The dark lamp in the pit appears at the reveal.
- 27 Nov. **One fresh-context review** (CI's lines first; told to report everything; 46 points). Fixed: letting go of a long press on the start took off (the click fallback now acts only on a press with no finger behind it); a double tap on the start spent the go (ruling 57); Next is now timed before `onresult` is called and the result is stored before the reveal shows; only the main finger or button counts; the back bulbs are dark until the run starts; the fallen cards are brighter; ruling 53 and 55 reworded to what the code does; tests added for rounding, the band edges, a bad field, the double tap, the long press and Next's beat.
- 27 Nov. **Left from the review, not done:** (a) named check 4 reads `data-result`, the object the screen passed to `onresult`, not the store itself, which is in memory inside `App.svelte` and which I may not change; (b) keyboard focus is not moved to Next when it appears, and the tap area has no visible focus mark (`.hit:focus-visible` in `stage.css` styles only text); (c) the no-jump line has no number in it; (d) the play test does not count words or use the keyboard; (e) it depends on a tap landing between light 50 and the edge, about half a second.
- 27 Nov. **A finding for him, about the rule's numbers, not changed here.** The simulated field's take-offs are mean 3, sd 2.5 (% of the runway). On card 43 the light crosses the last 3% in about 41 ms and the last 10% in about 140 ms. A person's timing is not that fine, so a real player will mostly either beat only the no-jumpers (about 10) or go over. Either the field's spread or the light's speed at the edge wants widening (`config/games.json` sim.longJump, `config/screens.json` jump); both are outside this task.
- 27 Nov. **Named check 5.** `CI=1 bash scripts/ci-checks.sh`: `ci-checks: all passed` (187 tests). Plain `bash scripts/ci-checks.sh` stops at its local-only line "FAIL pre-commit is off": the repo's shared git config holds the hooks path as an absolute path to the main checkout's `.githooks`, and the check wants the relative one; the hook is on, the setting is shared by every worktree and is not mine to change. `bash scripts/design-check.sh`: `design-check: pass`. `PLAY_PORT=5310 bash scripts/play-checks.sh`: `play-checks: 3 passed`.

## For the shared pieces

- `Card` has no way to lie down or dim; the fallen cards wrap it in a turned group. It has no dark edge for overlapping ranks; the screen draws one behind each card.
- `Card you` glows less than the mock-up's planted card; the screen draws your card itself.
- `stage.css` gives `.hit` a focus mark only on text inside it; a tap area with no text shows none.
- `Score` and `NextButton` were used as they are.

## Rulings

Mine, under K03, because he is away. Numbers 50 to 59 are this task's block.

50. **One go.** The signed rule scores one take-off, his "results are instant" and "stakes clear to a first-timer" both favour a single dare, and the card already has nine steps. A second go would turn the first into a practice and the edge into no risk.
51. **A beat before the run.** The screen opens with the lamp waiting at the back and "Tap to start"; the tap starts the light and the call becomes "Tap to jump". `onstart()` fires on that first tap, so a step left before it is not counted as played.
52. **The tap is taken on finger-down, anywhere on the screen,** and timed by the event's own timestamp, not the next drawn frame, because a late take-off is decided in tens of milliseconds. Next appears a beat after the reveal so the same tap cannot press it.
53. **How cards stand for people.** The field is about 400 and nearly all of it takes off in the last tenth of the runway, so cards do not stand at the 16 bulb stations (two stations would hold everyone). They stand in ranks 2% of the runway deep, each rank at its true place on the runway, up to six cards a rank (three a side, which is the room between the bulbs and the curtain). One card is the fewest people that keeps the fullest rank to six cards or under (21 people a card on a field of 400); a rank with anyone in it has at least one card, so a lone take-off far back is drawn as large as a rank of ten. A rank with more people never has fewer cards. `jumpCrowd` in `for-jump.ts`, tested.
54. **No-jumpers are shown,** as teal cards lying in the pit just past the edge, on the same people-per-card scale, during play as well as on the reveal. They are about one in nine of the field, the score counts them as beaten, and they are the stake as a thing (G-04's review: "no stake as a thing on five play screens").
55. **The fact line says both halves of the score.** The score is everyone you beat: those who took off further back and those who went over. So the line is "You took off later than L in 100." and, when V is 1 or more, "V went over." V is the share of the field over the edge, rounded; L is the score less V, so the two add up to the big number (L can be one off the true rounded share). The title is "Later than most." when L is 50 or more, "Ahead of most." when the score is 50 or more, else "Most went later."; a no-jump reads "Over the edge." / "A no-jump scores nothing." `jumpFact` in `for-jump.ts`, tested; it calls `jumpScore` and changes no rule.
56. **Never tapping is a no-jump at the end of the overrun,** stored as take-off −overrun (−14), 0 points, as the brief says. The clock is real time: a tab put to sleep mid-run comes back to a finished run.
57. **A tap in the first 350 ms of the run is not a take-off** (`JUMP_ARM_MS` in `for-jump.ts`). People double-tap, and the second tap would spend the one go at the back of the stage for nothing. In that time the light covers about the first 9% of the runway, where no one would mean to jump. Found by the review.

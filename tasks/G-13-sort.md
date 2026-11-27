# G-13 Sort: play, double or bank, and a reveal

## Restart point (update after every step)

- **Done:** Sort is built: play (`t12`), double or bank on the shared lever, and a ruled reveal on the same curtain. Rules in `src/lib/rules/for-sort.ts`; tests `tests/sort.test.ts` and `tests/browser/sort.play.mjs`. Named checks 1 to 5 and one review round are in the Log; check 5's first script needs `CI=1` in a worktree (see the Log). `g02-card` at `5a61f35` is merged in.
- **Next:** his look at the reveal (rulings 83, 84, 86), which has no mock-up; then G-14.
- **Rulings:** 80 to 89 below.
- **How to look at it:** `VITE_PREVIEW=1 npx vite --port 5313 --strictPort`, then `/?card=43&at=sort`.

Size: project, and why: it is a whole step of the card with a score and a double (scoring is never trivial). No interview (he is away): `tasks/G-06-home.md` (spec 4, rulings 7, 10, 11, the recipe), picked screen 12 (`t12`) and 6 (`t6`), and the signed old event `src/lib/events/sort.ts` are the spec.

## Spec

1. **Play** is picked screen 12: a closed grey curtain in Sort's violet, five pools of light each with its beam, SMALL and LARGE, the hem, the stage front with its brass line, the crowd in the pit, one button, Done. The pools are the day's five blobs (`generateSort(card)`, drawn with `blobPath`), shown in the day's starting order.
2. **One gesture:** drag a pool along the curtain. The one you hold lifts and has a yellow edge; the others slide to make room. It works with one finger and with a keyboard.
3. **Sizes are true:** every pool is drawn at one scale, so areas on screen keep the blobs' ratios.
4. **Done** locks the order. Time runs from when the pools show to Done. The result is `sortResult(order, timeMs)`; the field is the simulated crowd's results on the same pools; base is `sortScore(mine, field)`.
5. **Double or bank** is the shared `Lever` in Sort's light, with Tag SORT and one question. Right is `rightFor('sort', { perfect })`; points are `dared(base, right, choice)`; the stored result is `stepResult('sort', points, { dares, play: { order, timeMs, pairsOut, choice } })`.
6. **The reveal** is on the same curtain: the pools in your order, the truth marked in white, one fact line from the field, the big number with its caption, SIMULATED CROWD, Next. No new machine.
7. The screen computes no score, share or "right": every number comes from `src/lib/rules/`.

## Named checks, fixed before work

1. Play is rendered beside `t12`, the lever beside `t6`, and the reveal beside `t12` (it has no mock-up; same curtain), at 390 by 720, and looked at. The Log says what matches and what differs and why.
2. `tests/browser/sort.play.mjs` reads the true order in Node from `generateSort(card)`, then on one card drags the pools into the right order, presses Done and banks; on another leaves one pair swapped, presses Done and doubles; both reach Next. It also moves a pool with the arrow keys.
3. `tests/sort.test.ts` covers every function in `src/lib/rules/for-sort.ts`: worked examples by hand, and over 60 cards the same output twice and in range; and that a pool drawn from `blobPath` has the blob's area.
4. The play test recomputes in Node, from the stored `play` record alone, `pairsOut`, `sortScore`, `rightFor` and `dared`, and they equal the stored result and the number on screen. It also measures the drawn pools' areas in the page against the blobs' areas.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5313 bash scripts/play-checks.sh` pass; last lines cited in the Log.

Signed:
Merge:
User can now: play Sort in the look: drag five pools of light into order on the curtain, press Done, throw the lever to bank or double, and see which pools were out of place and what it paid.

## Log

- 27 Nov. Wrote the spec and named checks above before any screen code. Then `src/lib/rules/for-sort.ts` with `tests/sort.test.ts` (12 tests), four small pieces in `src/components/sort/` (Drape, Front, Pool, Cards), `src/screens/Sort.svelte` (the stub replaced whole), `tests/browser/sort.play.mjs`. No token was added: the marker line in `design/tokens.css` is untouched.
- 27 Nov. **Named check 1, looked at side by side** (mock-up left, app right, 390 by 720, card 43):
  - **Play, a pool held, beside `t12`.** Matches: the grey curtain and its violet, the dark at the top, the five pools with their glow and beams, the held one lifted with a yellow edge, SMALL and LARGE, the scalloped hem, the stage front and brass line, the heads with a pale violet rim, the tag, the title, Done. Differs: the pools are the day's real blobs, so they are closer in size and less wobbly than the mock-up's (25 to 36 across; ours about 26 to 31 on a Thursday), and all drawn at one scale (ruling 82); the held pool is where the finger is, not at the mock-up's fixed offset; labels are 13 where the mock-up has 12 (nearest token). The mock-up's small pools on the stage front are almost wholly under the stage front in the mock-up too; ours are ported the same way and show as the same faint light at the hem.
  - **Double or bank beside `t6`.** Matches: lamps, lever, slot, arrows, Bank and Double, the heads. Differs: Sort's violet for Count's blue, the tag SORT, the title "Beat half the crowd?" at the small title size so it fits one line, and the lever's own ×1 and ×2 words (G-06 ruling 11).
  - **The reveal beside `t12`** (no mock-up; looked at lost, won and nothing-in-order). Same curtain, stage front, heads and labels. Added: a white number under each pool (its true place), a white ring on each pool out of its place, teal cards up in the front row, a two-line fact title with a yellow line under it, the score with its caption, Next. Fixed after looking: the rings were 40 across and ran into each other with five out of place, now 34; a lost double on a base of 0 said DOUBLED, now DOUBLE LOST in the loss colour.
- 27 Nov. **Named checks 2 and 4:** `tests/browser/sort.play.mjs` passes: card 43 dragged into order and banked (stored 100), card 44 left with one pair swapped and doubled by throwing the lever (stored −65), both to Next; the stored result equals `stepResult(dared(sortScore(...), rightFor(...)))` recomputed in Node from the `play` record; the number on screen, the fact line, the rings and the true places equal the rules'; the drawn pools' areas over the blobs' areas agree to within half a point in 100 across the five; Tab reaches the first pool and the arrow keys move it.
- 27 Nov. **Named check 3:** `tests/sort.test.ts`, 12 tests at first and 14 after the review, pass.
- 27 Nov. **Named check 5:** `bash scripts/ci-checks.sh` as written **stops** at "pre-commit is switched on" in this worktree: the repo's shared git config holds the hooks path as an absolute path to the main checkout's `.githooks` (so the hook is on, and it refused two of my commands), and the script compares it with the relative `.githooks`. I may not change that setting or the script. Run as CI runs it, `CI=1 bash scripts/ci-checks.sh`: `ci-checks: all passed` (that skips the local-only line and the vault copy of the method lines, which had passed in the plain run before the stop). `bash scripts/design-check.sh`: `design-check: pass`. `PLAY_PORT=5313 bash scripts/play-checks.sh`: `play-checks: 3 passed`.

- 27 Nov. **After `5a61f35` on `g02-card`** (double or bank is the signed rule whole; right on Sort is a base of 50 or more), merged in. Changed: `rightFor` is passed the base; the lever's title is "Beat half the crowd?"; the reveal's captions (ruling 86); `onstart` is called before the pools are drawn; the vitest and play tests recompute by the new rule, and the play test now plays four cards: 43 in order and banked (100), 44 one pair out and doubled (130: it beat half), 46 backwards and banked (0), 47 under half and doubled (−5). Looked at again beside `t6` and `t12`: the lever now reads IF RIGHT and WRONG 0 on the bank side like the mock-up; an under-half caption that ran off the right edge was shortened.
- 27 Nov. **K05 review, one round, fresh context** (CI first, by the reviewer, at `5fdf21e`: `ci-checks: all passed` under `CI=1`, `design-check: pass`). Standard given: this file's Spec and named checks, G-06's recipe, `DESIGN.md`, the mock-up's code, the signed rules. Told to report everything. **33 findings** (0 to 32).
  - **Fixed:** 0 (after the merge, the committed screen called `rightFor` without the base and stuck at the lever: fixed by the change above, never pushed in that state); 1 (a press on a pool's beam or glow grabbed it, or its neighbour: the light now takes no finger, only the round place does); 2 (a right click started a drag); 3 (the yellow edge could stay on a dropped pool: it now follows keyboard focus only); 13 (the dare's tally was built in the screen and rebuilt the same way in the test: now `sortDares` in the rules, with the test's expected tally written by hand); 17 (same-twice and range now run for every function over 60 cards); 20 (one perfect player in 400 rounded to "Nobody": `perfectShare` is now 0 only if nobody and 100 only if everybody); 27 (a shadowed name).
  - **Left, his to rule:** 5 (a gesture the phone cancels keeps the order it had reached; the lever treats a cancel as no choice); 10 (keyboard focus on a pool is the yellow edge, where the shared pieces now show focus in white); 26 (the beam's width and the stage-front pool carry each pool's radius, so the page's markup can be read for the order; the bundle holds `generateSort` anyway).
  - **Left, with the reason:** 4 (the lift is instant, the drop slides); 6 (drag cost on a slow phone, unmeasured); 7, 8, 9 (pools are announced as buttons; focus is not moved to the lever or Next when the state changes; no Home or End keys); 11, 12 (an empty first frame of a few milliseconds; Next has no once-guard and none was reachable); 14 (the play test reads the result the screen handed over, not the app's store, which the page does not expose); 15 (areas are computed from the outline and its scale, not measured as rendered); 16 (the time is only checked to be in range); 18 (not played in the browser: "Nobody got it perfect", a second finger, a cancelled gesture, the whole step by keyboard); 19, 21 to 25, 28 to 32 (small: duplicated test arithmetic, a ring that crosses the largest pool's edge, names, a literal scale in the edge's stroke width, the seating copied from Heads).
- 27 Nov. **Checks at the last commit:** `CI=1 bash scripts/ci-checks.sh`: `ci-checks: all passed` (190 tests; plain `bash scripts/ci-checks.sh` stops at the hooks-path line, as above) · `design-check: pass` · `PLAY_PORT=5313 bash scripts/play-checks.sh`: `play-checks: 3 passed`.

### For the shared pieces (not changed here)

- `Score` is always yellow. A lost double must be `--lose`, so the reveal draws that one number itself with the same classes.
- `Heads` cannot hold cards up. `components/sort/Cards.svelte` seats its row by repeating Heads' first-row draws from the same seed; if Heads' seating changes, the cards will sit off the heads.
- `scripts/ci-checks.sh` cannot pass unaided in a worktree (above).
- `Title` has no width check: the lever's question needed the small size to fit.

## Rulings

Mine, under K03, because he is away. All reversible; his to overrule by number.

80. **The pools show at once and the clock starts then.** There is no Ready screen (the mock-up has none). `onstart` is called before a pool is drawn, so a reload cannot buy a second look; time runs from there to Done. Time only breaks ties between equal numbers of pairs out.
81. **How you drag.** Finger: press a pool, it lifts and follows the finger along the curtain, the others slide to make room, and it drops into the nearest place when you let go; one finger at a time. Keyboard: Tab to a pool (it takes the yellow edge), Left and Right arrows move it one place, Tab on to Done. Tab reaches the pools in the order they were first shown, never in size order.
82. **Sizes are true.** Every pool is `blobPath` drawn at one scale (the blob's 100-unit square is 74 wide), so areas on screen are in the blobs' ratios; the glow is 1.25 times each pool. The largest is about 31 in radius where the mock-up draws 36, so the wobbliest largest pool still fits its place.
83. **The reveal's truth marks:** under every pool, its true place (1 to 5) in white; a white ring on each pool that is not in its true place. The fact line counts pairs out of order; the rings show pools out of place (one swapped pair is two rings), which is why the yellow line says the pairs. No new machine.
84. **The crowd is on the reveal as cards:** the front row of the pit (13 heads) holds up teal cards for the share that got it perfect, rounded, never none if anyone did. One card is several people, as in the house. The title is the fact line: "44 in 100 got it perfect."
85. **Six small rule functions added** in `src/lib/rules/for-sort.ts`, because a screen may not compute a share, a truth or a tally: `sortField`, `perfectShare`, `outOfPlace`, `truePlaces`, `cardsUp`, `sortDares`. No existing rule's numbers change.
86. **The score's words** (revised for G-06 ruling 11 as revised, `5a61f35`). Under the title, in yellow: "1 pair out. You beat 56 in 100." (the base). The big number is what the step paid: POINTS · BANKED or POINTS · DOUBLED when you beat half the crowd; POINTS · UNDER HALF when you banked and did not (it pays 0); POINTS · DOUBLE LOST, in the loss colour with its number, when you doubled and did not.
87. **The lever asks "Beat half the crowd?"** (revised: right on Sort is now a base of 50 or more, not a perfect order, so the question says what right means). The result is stored the moment the lever is thrown; the reveal follows one step's pause later so the lever is seen to land. Leaving between Done and the lever is a step left: it pays nothing (G-06 ruling 12).
88. **The play test loads the rules in Node through Vite** (`ssrLoadModule`; Vite is already a dev dependency), so the recomputation runs the same TypeScript as the app without a new dependency.
89. **The page never says which pool is which size while you play.** A pool carries only where it started and where it stands; the stored record appears in the page at the reveal. The test works out the order in Node from `generateSort(card)`.

# G-11 Hide and Seek: Hide, Seek, double or bank, and the sealed reveal of both

## Restart point (update after every step)

- **Done:** nothing yet; the spec and named checks below were written before any code.
- **Next:** build in this order: the rules file and its tests, the floor's projection, the scenery, the screen, the play test, the side-by-sides.
- **Rulings:** 60 to 69, at the bottom.
- **How to look at it:** `VITE_PREVIEW=1 npx vite --port 5311 --strictPort`, then `/?card=43&at=hideseek`.

Size: project, and why: it stores a score (scoring is never trivial) and draws four states. No interview (he is away): the spec is G-06's recipe, spec 4 and rulings 7, 10, 11; G-02b "Hide and Seek (V3)"; G-04 ruling 36 and the picked page's `t14`, `t15a`, `t15b`.

## Spec

1. **Four states, in this order, on one screen file** (`src/screens/HideSeek.svelte`): Hide, Seek, double or bank, the reveal. Nothing of the crowd is drawn or put in the page until Hide and Seek are both locked and the lever is thrown (the reveal is sealed).
2. **The playground is today's:** `generatePlayground(card)`, 12 pieces of 20 kinds at seeded places. Each is painted scenery standing on the boarded stage, placed from its `x`, `y` with depth (further back is higher and smaller), drawn back to front. All 20 kinds are drawn; the 8 the mock-up lacks (tyres, nets, hut, log, trolley, flowerbed, sandpit, fence) are drawn in the same manner, each with a paint token.
3. **Better than the mock-up's cut-outs, inside the design language:** every piece casts a shadow on the boards, has a lit edge from the stage light, and when the follow spot is on it there is light on the floor around it. No props.
4. **Hide:** tap a piece; your yellow light leaks out from behind it; "Hide here" locks it. **Seek:** drag the follow spot; the pieces the rule would find show their paint; "Look here" locks it.
5. **Double or bank:** the shared `Lever`, with the tag HIDE AND SEEK and a title that says what "right" is here (you beat at least half the field: base 50 or more).
6. **Scoring is the rules' only:** hide = `hideScore(yourSpot, fieldSeeks)`, seek = `seekScore(yourTap, fieldHides)`, base = `hideSeekPoints(hide, seek)`, right = `rightFor('hideseek', { base })`, points = `dared(base, right, choice)`. Stored once with `stepResult('hideseek', points, { dares: { taken, offered: 1, cameOff }, play: { spot, seek: { x, y }, hide, seekScore, choice } })`.
7. **The reveal,** on the picture you played on: everyone's cards up from behind the piece they hid behind (one card is several people), your yellow card behind yours, the follow spot where you looked, one fact line from the day's numbers, the two halves as numbers with captions, what the step paid after the dare, SIMULATED CROWD, Next.
8. **Words:** at most 20 on a play screen and 25 on the reveal.

## Named checks, fixed before work

1. Each state beside its mock-up at 390 by 720, looked at: `t14` (Hide), `t15a` (Seek), `t15b` (the reveal), with `node tests/browser/shot.mjs`. The scenery is expected to sit at today's seeded places, not the mock-up's three rows. The Log says, state by state, what matches and what differs and why.
2. `tests/browser/hideseek.play.mjs` plays the step by finger on three cards: taps a piece (`data-btn="spot-<id>"`), locks, drags the follow spot, locks, banks on one card and doubles on the others, reaches Next and the next step. It checks that no crowd card is in the page before the lever is thrown.
3. `tests/hideseek.test.ts` (vitest) covers every function this task adds: the projection of a spot onto the stage and back, the follow spot's outline against the rule's own `spotsFound`, card counts per spot, the biggest crowd, and the outcome of a play; worked examples by hand, and over 60 cards the same output twice and in range.
4. The result the screen stores equals what the rules return for the same play: the play test recomputes `hideScore`, `seekScore`, `hideSeekPoints`, `rightFor`, `dared` and `stepResult` in Node from the stored `play` record and compares the whole result.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5311 bash scripts/play-checks.sh` pass; the last line of each is cited in the Log.

Signed:
Merge:
User can now: hide behind a piece of today's scenery, swing the follow spot to where he thinks everyone hid, double or bank, and see everyone's cards come up with what it paid.

## Log

## For the shared pieces

## Rulings

Mine, under K03, because he is away. Numbers 60 to 69 are this task's block.

# G-23 Clear and fair: every instruction plain, Count and Pair harder, scores that mean what they say

## Restart point (update after every step)

- **Done:** his words recorded (29 Nov); Hide and Seek's score cap found and measured (below). Nothing built.
- **Next (a new chat, branch from `g21c-g22` once he has heard G-21 on his phone, or from main once it is merged):** his answers to the four questions at the end; then Part A (the score audit, numbers only) and Part B (the instruction lines drafted as a table), then the options page for Part D; stop for his pick.

Size: project, and why: it changes what every game says, two games' difficulty (seeded rules and the simulated field), at least one game's scoring (Hide and Seek), and the reveal's bottom-left meter on every game. Rules and scoring are never trivial (CLAUDE.md N01).

## His words, 29 Nov (as written)

> Also descriptions need work. Stop the light where the fewest crowd members did. Ensure all isntructions have the clarity like my suggestions. Also, make count harder and pair harder still. Also ensure scoring is intutive and actually correct. I also think bottom left dial and unmbers need to be clearer what is ahppening each round and your score as didn't feel too intuivei when i was playing. The design is fine, just maybe heirarchy and arrangement etc. Also scoring for hide is weird, is it just like 10 people hide on each so you can never get a good score?

**My reading:** five parts. (A) every score correct and intuitive, Hide first; (B) every instruction line written the way his example is: the goal, said against the crowd, in one sentence ("Stop the light where the fewest crowd members did."); (C) Count harder, Pair harder still; (D) the reveal's bottom-left meter and its numbers say what happened this round and where your score stands, by hierarchy and arrangement, not a new look ("the design is fine"); (E) Hide and Seek's scoring fixed.

## What was found before the spec (29 Nov, from the code)

- **Hide and Seek is capped near 55, as he felt.** It pays the mean of two halves (`for-events.ts` `hideSeekPoints`): Hide = the share of seekers who did not look within `seekRadius` of your piece (usually high, about 85 to 95); Seek = the share of *all* hiders within `seekRadius` of your tap (`hideseek.ts` `seekScore`). The field spreads over twelve pieces, so the busiest piece holds about 14 to 15 in 100 (the play test's own reveals: "drew the most: 14 in 100", "15 in 100"), and a perfect seek scores about 15. So (90 + 15) / 2 is about 55: the play tests' best play paid 56, the worst 42. A first-timer cannot tell a good play from a bad one. Likely fix (for his pick): score Seek against the best spot there was (finding the biggest crowd = 100, an empty piece = 0), and Hide against the emptiest.
- **Where the knobs are:** Count's day in `src/lib/rules/for-count.ts` with `countParams()` (`src/lib/config.ts`); Pair's board in `pick.ts` (`pairPickCard`) and its field in `for-pair.ts` (near-twins, `sim.pairNearFool`). The opening lines are `Opening line="..."` in each screen (`src/screens/*.svelte`), Stop's from `LINES[setup.form]`. The bottom-left meter is `src/components/understood/Meter.svelte` (Find yourself's dial, small: LAST to BEST, "better than N in 100").

## Spec (draft; fixed after his answers)

- **A. Score audit.** For every game: what a play can pay (lowest, highest, and what a typical, a good and a bad play pay), from the rules over 30 cards with the simulated field; what the reveal says; whether a first-timer would read it right. A table in this file; anything wrong or capped becomes a ruling and a fix.
- **B. Instruction lines.** Every opening line, every guess question and every reveal headline rewritten in his example's way: the goal in one sentence, said as what wins against the crowd, no rule to learn first ([[feedback-screens-minimal-text]], [[feedback-understood-at-a-glance]] in memory). Drafted as one table (today's line beside the new one) for his yes before anything changes.
- **C. Difficulty.** Count harder and Pair harder still, by his answer to question 2, with the simulated field moved to match so the crowd's numbers stay honest.
- **D. The meter.** The reveal's bottom-left: this round's points, your running place and what it means, ordered so the eye reads them in that order. Options on one page by screen with ids ([[feedback-compare-by-screen]]), today's beside them; his pick, then built.
- **E. Hide and Seek's score**, by A's audit and his pick.

## Named checks, fixed before work

1. A: the audit table over 30 cards, each game's lowest, highest, median and the share of plays over 70, recomputed by a script in `scripts/` and pasted here.
2. B and D: the table and the options page looked at; his pick recorded.
3. Build: `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → `play-checks: 12 passed`, with each changed game's stored score recomputed in Node as today. One fresh-context review, CI first.

## Questions for him (asked 29 Nov)

1. Hide and Seek: score each half against the best there was (finding the biggest crowd = 100, hiding where nobody looked = 100)? (my pick: yes)
2. Count harder and Pair harder: by what? Count: more people crossing, faster, or lit ones harder to tell from the rest; Pair: more near-twins (one detail different), less time, or more shapes. (my pick: Count faster with more people; Pair more near-twins)
3. Instruction lines: shall I draft all of them in your example's style for you to approve as one table before any is changed? (my pick: yes)
4. The bottom-left meter: keep the dial, and make the numbers around it say "this game +N" and "so far: better than N in 100", in that order? Or draw options first? (my pick: draw 2 or 3 options)

Signed:
Merge:
User can now:

## Log

- 29 Nov. His words recorded while G-21's sound was being tuned by ear. Hide and Seek's cap found from the code and the play tests' own reveals. Nothing built.

## Rulings

Mine, under K03. Numbering runs on from G-21 (up to 230).

# G-23 Clear and fair: every instruction plain, Count and Pair harder, scores that mean what they say

## Restart point (update after every step)

- **Done (29 Nov, branch `g23-clear` from `g21c-g22`):** his four answers recorded (rulings 233 to 236). **A** the audit, run and pasted below (check 1). **E** Hide and Seek scored against the best there was (ruling 233). **C** Count harder (237) and Pair harder (238). Unit tests 432 passed; play checks hideseek, count, pair, card passed (log). The options page for **B** and **D**, with rulings 239 and 240 for his yes: `design/directions/clear-g23.html`.
- **Round 1 of B and D rejected (29 Nov, his reply below); A signed off.** Round 2 on the same page: **S** his idea (each game's number is how many in 100 you beat; the day is the average of the eight; the lever kept; the keep-or-switch +2/−1 dropped; it replaces 239 and 240), **B** cut (the drawn words on the 22 screens listed go from 269 to 133), **D4 to D6** at four words at most.
- **His pick (29 Nov): "Try S, D4, B yes".** Building S, D4 and B together (rulings 241 to 247); 239 and 240 are folded into S. Steps: (1) rules: `placeOf`, the field's day, the day as an average, Find's truth; (2) each game's outcome through `placeOf`; (3) the score display as D4; (4) B's words on every screen; (5) the scorecard, interval, share text; (6) tests by hand and the play checks; (7) CI, one fresh-context review.
- **S, D4, B built and reviewed twice (29 Nov):** commits 436c3e1, 970a152, a61613d. CI all passed, play checks 12 passed (log). **Played by other people on a phone (30 Nov): not understood on almost every screen.** His notes are recorded in `tasks/G-24-engagement.md`, which plans a full engagement review in a new chat. **Next:** G-23 stays unsigned; sign it together with G-24's fixes, or on its own if he says so.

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

## A. The score audit (check 1, 29 Nov)

`node scripts/score-audit.mjs` (cards 1 to 30, the simulated field: 400 players a card, each scored by the same rules as you, `fieldDay`).

**Before G-23** (branch point 3257471):

| game | plays | lowest | 10th | median | 90th | highest | over 70 |
|---|---|---|---|---|---|---|---|
| stop | 12000 | 0 | 10 | 50 | 90 | 100 | 29% |
| count | 12000 | 0 | 10 | 53 | 89 | 97 | 26% |
| repeat | 12000 | 5 | 9 | 40 | 80 | 100 | 35% |
| jump | 12000 | 0 | 0 | 50 | 90 | 100 | 30% |
| hideseek | 12000 | 38 | 45 | 50 | 55 | 68 | 0% |
| pair | 12000 | 0 | 0 | 0 | 90 | 100 | 30% |
| ink | 12000 | 62 | 99 | 139 | 179 | 200 | 100% |
| find | 12000 | -56 | -24 | -9 | -2 | 0 | 0% |

**After C and E** (rulings 233, 237, 238):

| game | plays | lowest | 10th | median | 90th | highest | over 70 |
|---|---|---|---|---|---|---|---|
| stop | 12000 | 0 | 10 | 50 | 90 | 100 | 29% |
| count | 12000 | 0 | 9 | 51 | 92 | 98 | 29% |
| repeat | 12000 | 5 | 9 | 40 | 80 | 100 | 35% |
| jump | 12000 | 0 | 0 | 50 | 90 | 100 | 30% |
| hideseek | 12000 | 0 | 18 | 43 | 69 | 100 | 8% |
| pair | 12000 | 0 | 0 | 0 | 90 | 100 | 30% |
| ink | 12000 | 62 | 99 | 139 | 179 | 200 | 100% |
| find | 12000 | -62 | -24 | -9 | -2 | 0 | 0% |

| day total | plays | lowest | 10th | median | 90th | highest | over 560 |
|---|---|---|---|---|---|---|---|
| all eight | 12000 | 139 | 301 | 402 | 511 | 703 | 3% |

hideseek, looking straight at a piece: best play 72 to 100 (median 82); worst play 4 to 9 (median 6). Before: every play 38 to 68.

**Under S** (after rulings 241 to 247, `node scripts/score-audit.mjs`):

cards 1 to 30, the simulated field

| game | plays | lowest | 10th | median | 90th | highest | over 70 |
|---|---|---|---|---|---|---|---|
| stop | 12000 | 0 | 10 | 50 | 90 | 100 | 29% |
| count | 12000 | 0 | 9 | 51 | 92 | 98 | 29% |
| repeat | 12000 | 5 | 9 | 40 | 80 | 100 | 35% |
| jump | 12000 | 0 | 0 | 50 | 90 | 100 | 30% |
| hideseek | 12000 | 0 | 10 | 50 | 90 | 100 | 29% |
| pair | 12000 | 0 | 0 | 0 | 90 | 100 | 30% |
| ink | 12000 | 0 | 10 | 50 | 90 | 100 | 29% |
| find | 12000 | 0 | 10 | 50 | 90 | 99 | 29% |

| the day (G-23: the average of the eight) | plays | lowest | 10th | median | 90th | highest | over 70 |
|---|---|---|---|---|---|---|---|
| the day | 12000 | 10 | 34 | 48 | 62 | 89 | 2% |

hideseek, looking straight at a piece: best play 72 to 100 (median 82); worst play 4 to 9 (median 6)

**What the audit said before S, game by game:**

- **Stop, Count, Long jump: correct, and the points are your place.** Each pays the share of the crowd you beat, so 50 is the middle every day. The reveal then says the same number twice: "62 POINTS" and "BETTER THAN 62 IN 100". That is honest but reads as two facts when it is one. Count's top is 98, not 100, because ties count half.
- **Repeat: correct.** Points are by rounds cleared against the crowd; a median of 40, 100 for clearing all.
- **Hide and Seek: was capped, now fixed** (ruling 233, above).
- **Pair: correct, harsh.** A wrong tap pays 0, so the simulated median is 0 (more than half the simulated crowd misses since G-20's near-twins). Its lever then pays 200 or −100 on what finding the twin pays. The lever says its odds before you choose, so this one stays.
- **INK: worth twice any other game.** It pays its play (0 to 100) plus its guess (0 to 100), so 62 to 200, and every play is over 70 (ruling 185). Nothing on screen says INK is worth more. Ruling 239.
- **Find yourself: negative.** It pays −100 to 0 (0 is the best; ruling 12, G-06). The only game whose best is 0, so its "POINTS" read as a loss even when you did well. Ruling 240.
- **The day: 8 games, median 402, top 703.** "Each game up to 100" is untrue in three places today (INK 200, Pair's lever 200, Find below 0). That is the root of his "doesn't make clear how scoring works overall": no sentence can say it simply.

## Named checks, fixed before work

1. A: the audit table over 30 cards, each game's lowest, highest, median and the share of plays over 70, recomputed by a script in `scripts/` and pasted here.
2. B and D: the table and the options page looked at; his pick recorded.
3. Build: `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → `play-checks: 12 passed`, with each changed game's stored score recomputed in Node as today. One fresh-context review, CI first.

## Questions for him (asked 29 Nov)

1. Hide and Seek: score each half against the best there was (finding the biggest crowd = 100, hiding where nobody looked = 100)? (my pick: yes)
2. Count harder and Pair harder: by what? Count: more people crossing, faster, or lit ones harder to tell from the rest; Pair: more near-twins (one detail different), less time, or more shapes. (my pick: Count faster with more people; Pair more near-twins)
3. Instruction lines: shall I draft all of them in your example's style for you to approve as one table before any is changed? (my pick: yes)
4. The bottom-left meter: keep the dial, and make the numbers around it say "this game +N" and "so far: better than N in 100", in that order? Or draw options first? (my pick: draw 2 or 3 options)

### His answers, 29 Nov (as written)

> Hide: yes. Harder: more people, faster. Pair:should be more near twins and more shapes.
> Instructions: yes Bottom left yes, as also doesn't even make clear early on how scoring works overall

### His reply to the page, 29 Nov (as written)

> No More text doesn't help, and the balance is wrong. I just mean later on you do games and theres like 4 sentences and you don't konw's what going on etc. Also then i was thinking, if each game is how many out of 100 you are can you not work out your overall score from each of your individual ones? Then for B, count the lit ones 'closer' than the crowd does doesn't make much sense is just count the lit ones, then later your score realtes to evryone else as well as meeting teh crowd. A few lines are just as clunkly like B7 today to new get's way less understandable. So retry them. A works though

**My reading:** A is signed off. D1 to D3 are all rejected: they answered "unclear" with more words. His complaint is the number of sentences on the later screens, so B becomes cutting, not rewording: the openings say the action only, and the crowd appears only where it is the goal. His question on scoring: if every game's number is "how many in 100 you are", then the day's number should be one you can work out from the eight. Round 2 of the page answers both.

Signed: 1 Dec 2026, on `g24-engagement`, together with G-24, as his answer to G-24's question 4 set (ruling 255); his words: "the sounds are good. g22 is good. g24 is good for now. Then I will move to g25 in new chat".
Merge:
User can now: read every game's number as how many of the test 100 you beat, and the day as the average of the games, in plainer words on every screen.

## Log

- 29 Nov. His words recorded while G-21's sound was being tuned by ear. Hide and Seek's cap found from the code and the play tests' own reveals. Nothing built.
- 29 Nov. His answers in. Branch `g23-clear` from `g21c-g22` (G-22 already merged into it). `scripts/score-audit.mjs` written (check 1) and run before and after. E built: `hidePoints`, `seekPoints`, `mostOneTapFinds` in `hideseek.ts`; the outcome and the field use them; the plates keep their raw facts. Hide was first scaled from "nobody looked" and paid a best play of only 53 to 90 (median 71), so it was rescaled from the quietest piece (ruling 233 says why). C built: config, `crowd.ts` (count spread by figures a second), star and cross in `Cutout.svelte`, five across in `Scrim.svelte`. Tests re-pinned by hand: Count's worked examples on cards 43 and 45, Pair's board and crowd, the card fingerprint (`cf4f596b`, was `7454b75a`). `npx vitest run`: 22 files, 432 passed. `bash scripts/play-checks.sh hideseek`: best play 79, worst 0, card 45 84 (was 56 and 42). `bash scripts/play-checks.sh pair count card`: 3 passed. `bash scripts/ci-checks.sh`: all passed; committed 87474a0. Then B's lines collected from every screen and D drawn on today's reveals of Stop (game 1), Hide and Seek (game 5) and Pair (game 6, doubled): `design/directions/clear-g23.html`; `bash scripts/design-check.sh`: pass. Found on the way: `config/games.json`'s `how` lines are out of date and never shown (folded into B); a running "better than N so far" needs a new rule, since `placeSoFar` counts unplayed games as 0 (folded into D).

- 29 Nov. Round 2 drawn after his reply. His scoring idea checked on the simulated crowd first: each of the eight games as the share of the crowd beaten, the day as their average: cards 1 to 30, 12000 days, lowest 14, 1st percentile 27, 10th 37, median 50, 90th 64, 99th 77, highest 91. B redrawn as cuts with the words counted on the page (269 to 133 on 22 screens). D4 to D6 drawn on the same three reveals. `bash scripts/design-check.sh`: pass; the page loads in Chrome with no errors. Memory `feedback-screens-minimal-text` updated with his words.

- 29 Nov. His pick "Try S, D4, B yes". Built: `placeOf`, `placesWithin`, `RANKED`, `dayBeforeFind`, `findBaseOf` in `for-day.ts`; the field's day rebuilt on bases and numbers; the day an average; Count, Pair, Hide and Seek, INK, Repeat, Stop, Long jump and Find through `placeOf`; keep or switch's Hunch gone (Pair's final tap counts); `Score.svelte` as D4 (caption beside the number, under it when it would reach Next); `Result.svelte` and `Meter.svelte` removed; `leverCaption` one or two words; B1 to B22 on the screens; SIMULATED CROWD on Home and the scorecard only; the scorecard's sentence, Find line and Hands/Hunch line gone; the share text two lines; the `how` lines gone from `config/games.json`. Found while testing: ranking Stop, Count, Repeat, Long jump and Pair a second time lost their ties to rounding (card 1, Count: a 34 read 41), so only Hide and Seek, INK and Find are ranked (ruling 241 says so). The audit under S (cards 1 to 30): every game 0 to 100 with a median of 50, except Repeat 40 and Pair 0 (misses pay 0, as their rules always did); the day 10 to 89, median 48, 2 in 100 over 70.

- 29 Nov. CI all passed, play checks 12 passed (the fork updated `tests/browser/`; it found two bugs, fixed: Stop's two-line sentence read "thefewest" because Svelte trims the space; Pair's reveal said "Your tap missed." after a switch to the twin). Test links fill every game at 50 (Find was -10, out of range now). Committed 436c3e1. Review round 1 (fresh context, CI first: all passed): 1 high, Pair's switch exploit (fixed: ruling 245 revised, the four shown not offered); 2 medium, Find's truth against the scorecard (ruling 243 text made true, Find.svelte's comment too) and results stored by the old build read on the new scale (left: only a card played across the deploy; the stored attempt has no version; noted for his phone check); stale comments (fixed in for-day, Find, for-find, Interval, for-scorecard, for-count, for-hideseek, for-repeat); Find's truth past 100 after a doubled Pair (fixed: held to 0 to 100); Long jump's empty `sub` and style (removed); the scorecard test's fill and two Pair tests (fixed; a by-hand `pairOutcome` test added); a test that you are scored as the crowd is (added: `placeOf` of a crowd member's base equals its number within 1, 10 cards, every game). Left as they are: the exports now used only by tests (`meetHunch`, `crowdOff`, `inkFieldPaid`, `simPeekLine`, signed rules or tests' own); `stepResult`'s `extraHunch` (no caller in src now; kept as the option the signed rules allow); `FieldDay.hands`, `.hunch`, `.before` (kept for the record and Find); the empty-field case paying 50 (as every rule does, R-10); `Score.svelte`'s measured caption width (raw geometry, as the codebase draws); `.claude/rules/design.md` "every score has a sentence" against D4's one word (his pick; not changed by me).

- 29 Nov. Review round 2 (fix diff 436c3e1..970a152 only; CI first: all passed): no correctness bug; every claimed fix confirmed. Fixed from it: Pair's dead switch code (`settle` takes no argument, `kept` and the SAID ghost gone from the screen); stale comments in Pair.svelte and for-pair.ts; `offered` commented as "the four disagreed"; `dayBeforeFind`'s 0-to-100 hold tested at both ends; the card play test's truth held the same way; the like-for-like test named for what it checks; the Pair by-hand test asserts a stake above 0; test wording. Stopped after round 2: its findings repeat round 1's kinds (stale wording, test gaps) with no correctness bug. Left: the stored-record version (a card played across the deploy); at the very top, seven games at 100 with a doubled Pair, Find reads SPOT ON at 100 while the scorecard shows 125 (ruling 243 accepts it).
- 30 Nov. Other people played it on his phone; almost every screen was not understood (his words in G-24). G-24 written for a new chat. Not signed.

## Rulings

Mine, under K03. Numbering runs on from G-21 (up to 232).

- **233.** Hide and Seek: each half scored against the best there was that day (his "yes" to question 1). Seek: the hiders your look lit over the most one look could have lit (`seekPoints`): the biggest crowd = 100, an empty piece = 0. Hide: 100 behind the piece the fewest looks reached, 0 behind the piece the most reached, in between by looks (`hidePoints`). Hide is scaled from the quietest piece and not from "nobody looked", because looks spill onto a piece from its neighbours (the look's reach, 0.16, is wider than the gap between pieces, 0.14): scaled from nobody, the best hiding place paid about 60 and the best play a median of 71. The plates keep their facts (N in 100 looked elsewhere, N in 100 hid where you looked); the points are the halves. The event is still the mean of the two halves (`hideSeekPoints`, unchanged).
- **234.** Count harder by more people crossing and faster (his words). Pair harder by more near-twins and more shapes on the board (his words). "Lit ones harder to tell" and "less time" are not done. The simulated field's numbers move with the rules so the crowd stays honest.
- **235.** Instruction lines: all drafted in his example's style as one table, today's beside the new, for his yes before any is changed (his "yes" to question 3).
- **236.** The bottom-left meter: his "yes" read as yes to my pick (draw 2 or 3 options first), since he gave no words for the other reading. His added reason sets a fourth thing the options must do: say, from the first game, how the day's score works overall (eight games, each up to 100 points, added up; your place against the crowd). Every option shows how it says that on game one. *(Its "added up" was superseded by ruling 242: the day is the average.)*
- **237.** Count, built: 24 figures on a Monday and 5 more a day, so 54 on a Sunday (G-20: 18 and 4, so 42); crossing 2.0 s on a Monday, 0.15 s quicker a day, so 1.1 s on a Sunday (G-20: 2.4 to 1.5); `targetMax` 36 (was 30) so a Sunday's lit share is not cut. The simulated crowd's spread of counts grows with figures a second (`crowd.count.refPerSecond` 11.25, G-20's Monday, and `densityPower` 0.5, both made up). Its share within 1 of the truth, cards 1 to 60, Monday to Sunday: 50, 45, 40, 34, 32, 27, 22 in 100 (G-20: 63, 57, 55, 47, 47, 39, 33).
- **238.** Pair, built: 20 shapes in four rows of five (was 16 in four of four); two new forms, star and cross, so a board can hold 10 near-twins (was 8); near-twins wanted 0.44 of the others on a Monday, 0.05 more a day, so 8 on a Monday, 9 on a Tuesday, 10 from Wednesday (G-20: 6, 7, 8). The cut-outs and every ring round them are drawn at 21/23 of their size to fit five across. The simulated crowd's time for the twin is 6.5 s at the median (was 5.2 s; made up, for a board a quarter bigger); its share finding the twin, Monday to Sunday: 47, 45, 43, 43, 42, 44, 43 in 100 (G-20: 53, 51, 47, 49, 47, 48, 47).
- **241 (S, his idea, "Try S").** Every game's number is how many in 100 of the crowd you beat at it: Stop, Count, Repeat, Long jump and Pair already score exactly that (their rules rank you against the crowd, ties half, a miss 0), so their number is their score; ranking them again lost ties to rounding (card 1, Count: 62 players tied with a 34 had scored 33, so the 34 "beat" them all and read 41). Hide and Seek, INK and Find yourself score something else, so their score (the base) is ranked against the crowd's bases that day, ties half, rounded (`placeOf`, `RANKED`). A miss pays 0, as today: a base of 0 or less (a wrong Pair tap, a failed Repeat, a no-jump, an abandoned game) is not ranked, since tied misses would otherwise "beat" about 25 in 100. INK's base is its play plus its guess (as paid until now); Find yourself's base is 100 minus the gap. The crowd's numbers are made the same way, each against the rest.
- **242.** The day is the average of the games played, rounded (`dayScore`): eight on the scorecard, the ones so far at the interval. "Better than N in 100 today" and the Hands and Hunch line leave the screens; Hands, Hunch and the personality are still worked out and kept.
- **243.** Find yourself's truth is your day over the seven games before it (the average of their numbers, a game not played counting 0), held to 0 to 100 (it was `placeSoFar`, a rank of totals). "Their numbers" means what each game paid, so a doubled Pair (up to 200) counts as paid, as it does in the scorecard's average; the crowd takes no doubles. The scorecard's average of eight adds Find's own number, so it can differ from this by a few: said 60, told SPOT ON, the scorecard 64. Kept, since Find cannot ask about a number that includes itself; B21's question is his.
- **244.** Pair's lever is kept: it stakes the number finding the twin pays at your time (the place of P), and right is still the twin and a base of 50 or more. A doubled 90 pays 180 into the average.
- **245.** Keep or switch pays no Hunch (it was +2 or −1 on Count and Pair, shown as a fourth line). On Count your final number counts, as now. **Revised after review 1:** on Pair a counted switch handed you the four's answer at your blind tap's time (tap anything at 0.6 s, switch: 64 on average against the crowd's 34; with a double 93), and timing the switch would not close it. So Pair keeps "switching can't buy the score" (K05 round 5, 11): your locked-in tap is your answer, and the four are shown, not offered (one Carry on button). The Keep and Switch buttons leave Pair.
- **246 (D4).** A reveal's bottom left is the number and one caption beside it: IN 100; after the lever BANKED, MISSED, DOUBLED or DOUBLE LOST; on Find yourself IN 100 and TOO PROUD, TOO MODEST or SPOT ON. The small dial and the per-game "better than" line go. SIMULATED CROWD leaves every reveal and stays on Home and the scorecard.
- **247 (B).** B1 to B22 of round 2 as drawn. The out-of-date `how` lines in `config/games.json` are removed.
- **239.** INK pays 0 to 100 like every other game: the mean of its play and its guess, as Hide and Seek's two halves are, instead of their sum (0 to 200, ruling 185). Built with D, after his reply, unless he says no. *(Superseded by ruling 241 on his "Try S": INK is ranked on play plus guess.)*
- **240.** Find yourself pays 0 to 100: 100 minus the gap between where you thought you finished and where you did (was −100 to 0, ruling 12). Left after it started, it pays 0, its worst, like every other game. Built with D, after his reply, unless he says no. With 239 and 240 one sentence is true of the whole card: "Eight games, each up to 100 points; the lever can double one." *(Superseded by ruling 241: Find is ranked on 100 minus the gap.)*

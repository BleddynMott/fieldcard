# G-18 Understood at a glance: what each screen is, what a result means, where you are in the card

## Restart point (update after every step)

- **Done:** his words recorded; the spec and named checks; part A's four faults, each committed, all three checks passing (27 Nov).
- **Next:** the fresh-context review of part A (take or leave each finding in the Log); part B's page `design/directions/understood-g18.html`, rendered and read; the note on clicks; then stop for his pick.
- **Rulings:** from 160, at the bottom.

Size: project, and why: it changes how every screen explains itself, what a result says, which steps carry the lever, and two games' difficulty numbers in `config/games.json`. The interview is his words below and his answers to my questions.

## His words, 27 Nov, after playing the card on his phone (as written)

> 1)Want a bit more tactility as all the machines and stuff are good, but would be good to have the clicks and stuff; also for the graph drawing one don't undetsand the scale whether up or down is good. Also, the double it says 50 on each of them which I don't really get. Also I think all round results need to be cleraer on what it means. The final score thing doesn't make sense i guessed, it said i was beter tahn 95 but overall said I was only better than 28 so not exactly sure first of all what i was voting on and the result. Overall need a bit of that as each new screne not exactly sure what relates to what, and the overall structure as you progress through should be cleraer. Same as all the numbers everywhere, just need a bit of work related to giving context as making it understoof intuitively. So instructions are immediately obvious and the game is easilty understood. Evenf ro example i opened it up and it immediately said the peek questions, but I didn't know what game it was referring to , and in the game I feel like i naturally ignored the text at the top and coudln't fgiure out what I was meant to be doing. We need to a thorough review of like interaction design and engaging with the app to think most seamelss way to use it, and to get across the structure of sense of spacing. Also the lights game is too easy, should be like 3 lights then 6 lights then 9 lights etc otherwise +1 every time is really borign.

> Then game where the lamp comes forward, slighltly took me by surprise as to what is going on and not sure why i can see everyone along the side. Also doesn't it just mean see how late you can clik without it running or something, is there any other game mechanic. If so I don't really understand it. For example, hide and seek is really interesting, but again the result for it are slightly confusing and don't immediately get that feeling as a result. Also. not sure double or nothing scren needs to be on every one, don't need that. The in order game is too easy. The share card comes up but I can't get rid of it. Stop server to move on

## My reading (mine, not his words; for him to correct)

**What is good and stays:** the machines; Hide and Seek ("really interesting").

**Plain faults, to fix without asking:**
1. The share text on the scorecard cannot be closed.
2. Repeat is too easy: +1 lamp a round is boring. He wants rounds of 3, then 6, then 9. This changes `config/games.json` (Repeat's lengths) on his word.
3. Sort is too easy. Its gap between pool sizes is a number in `config/games.json`.
4. The lever is not wanted on every game. It is on four now.

**The main thing, which needs a design pass before code:**
5. **You open a screen and do not know which game it is or what to do.** The peek question came before he knew what Stop was. He ignored the words at the top. So the instruction has to be where the eye already is (on the machine, by the finger), and each game needs a moment that says "this is the game" before it asks anything of you.
6. **You do not know where you are in the card** or how one screen relates to the next ("the overall structure as you progress through should be clearer", "sense of spacing").
7. **A result does not say what it means.** Every number needs its meaning with it, in the same form on every reveal. Hide and Seek's result "doesn't immediately get that feeling".
8. **The numbers disagree with each other.** Find yourself told him he was better than 95; the scorecard said better than 28. Both are true (the first is Hands only, the second is the whole day against a crowd that never doubles), but nothing says so, so it reads as broken. "Not exactly sure what I was voting on."
9. **Double or bank:** "Sure of 50?" is not understood.
10. **Draw:** he cannot tell whether up or down means more.
11. **Long jump:** it surprised him; he does not know why the crowd stands along the side; and he asks whether there is anything to it beyond "tap as late as you can". There is not: that is the whole game, and the cards are where everyone else took off.
12. **Tactility:** the machines should click. No sound or vibration is built.

## His second word, 27 Nov (the job)

Part A, the plain faults, first, with tests, a commit each. Part B, one page of options on three screens, then stop for his pick. And on the lever: "not hind and seek for the lever choose a game that has that has like a chosen answer rahte rhtan something liek hide and seek which is more qualitative in terms fo rough location".

## Spec

**Part A (built now).**
1. **The share text closes.** When the phone can neither share nor copy, the text is shown with a Close button; Close, Escape, or a tap outside it takes it away, and Share shows it again.
2. **Repeat is rounds of 3, 6 and 9 lamps.** `config/games.json` gains Repeat's `lengthStep: 3` (start 3 and max 9 stay). The simulated crowd's longest run is 0 or one of the lengths played; "N in 10 cleared it", the bank screen's numbers and Repeat's score all come from that same field. Whatever reads Repeat's rounds (the graph read) still works and says what it shows.
3. **Sort's pools are closer in size.** Only `gapMonday`, `gapStepPerDay` and `gapMin` change. The Log gives the old and new numbers and, for each weekday, how many in 100 of the simulated crowd sort them perfectly.
4. **One lever a day, on a game with a chosen answer** (ruling 160: Count). Pair, Sort and Hide and Seek go straight from the answer to the reveal and pay their 0 to 100 score as it is, captioned as Repeat and Long jump are ("OF 100"). The rule (`doubleOrBank`, `dared`, `rightFor`) and the Lever piece stay, and the list of steps that offer it is one line of `config/screens.json`. The personality word still shows on a day with fewer dares (ruling 161).

**Part B (drawn, not built).** One page, `design/directions/understood-g18.html`: three screens (Stop with the peek, Hide and Seek's reveal, and one of mine), two or three options each, left to right with ids, answering his seven points. How clicks would be added, and the cost, is written here; nothing is built for it. Then stop for his pick.

## Named checks, fixed before work

1. Fault 1: `tests/browser/scorecard.play.mjs` shows the text, closes it by the button, by Escape and by a tap outside, and shows it again.
2. Fault 2: `tests/repeat.test.ts`: `roundLengths()` is `[3, 6, 9]`; over 60 cards every simulated longest run is 0, 3, 6 or 9; `inTen` and `repeatOffer` are counted by hand from that field. `tests/browser/repeat.play.mjs` plays three rounds and checks the stored result against `repeatEnd`.
3. Fault 3: `tests/sort.test.ts`: the gap for each weekday by hand from the new numbers; a table in the Log from a script over 60 cards (perfect share by weekday, old and new).
4. Fault 4: `tests/day.test.ts`: `doubles` is true for Count only; a no-lever step pays its base. The play tests for Pair, Sort and Hide and Seek find no lever state and recompute the stored result; Count's still throws the lever. `tests/day.test.ts` or `tests/scorecard.test.ts`: the personality word on a day of two chances and none on a day of one.
5. After part A: `bash scripts/ci-checks.sh` ends `ci-checks: all passed`; `bash scripts/design-check.sh` ends `design-check: pass`; `bash scripts/play-checks.sh` ends `play-checks: 13 passed`.
6. One fresh-context review after part A, graded against this spec and his words above; CI first; told to report everything. Taken and left go in the Log.
7. Part B: the page rendered in headless Chrome at its full size and read by me; the Log says what I saw.

Signed:
Merge:
User can now: close the share text; play Repeat in rounds of 3, 6 and 9; sort closer pools; meet the lever once a day, on Count.

## Log

- 27 Nov. Server stopped on his word. His words recorded; nothing built.
- 27 Nov. **Fault 1, the share text closes** (`4a051a9`). On a phone that can neither share nor copy (his: the page is served over plain http on the home network, where a browser allows neither), the text was shown with no way to remove it. It now has a Close button; Escape and a tap outside it also close it; Share shows it again. `scorecard.play.mjs` does all three.
- 27 Nov. **Fault 2, Repeat is rounds of 3, 6 and 9.**
  - `config/games.json`, Repeat: **added `"lengthStep": 3`**. `startLength` 3 and `maxLength` 9 are as they were. Old rounds: 3, 4, 5, 6, 7, 8, 9 lamps (seven rounds, six bank-or-go-on offers). New: 3, 6, 9 (three rounds, two offers). No other number in the file changed.
  - The simulated crowd (`src/lib/crowd.ts`): each simulated player still draws how many lamps they can hold from the same signed numbers (`crowd.repeat`); their longest run is now the longest *round played* that fits in it (0, 3, 6 or 9), where before it was any length from 3 to 9. "N in 10 cleared it", the bank screen's two numbers and Repeat's score all read that one field, as before.
  - How the simulated crowd does, averaged over ten weeks of cards, Monday to Sunday: **clear 3 lamps: 98 to 100 in 100 ("9 in 10") · clear 6: 53 falling to 35 in 100 ("5 in 10" early in the week, "4 in 10" late) · clear 9: 4 falling to 1 in 100 ("Fewer than 1 in 10")**. Banking after 3 pays 24 to 33; after 6 pays 72 to 82; all 9 pays 98 to 100.
  - **The graph read** read "rounds of Repeat cleared", 0 to 7. With three rounds that would be four columns, three of them already said on Repeat's bank screen, and Adjust's slide of up to 3 would push the whole crowd off the house. It now reads **lamps in a row, 0 to 9, ten columns** (ruling 162). Words: axis "LAMPS IN A ROW IN REPEAT"; fact line "42% got / 5 lamps or more."; Adjust "You were 2 lamps out.", "BY LAMPS OUT".
  - Tests: `repeat.test.ts` (lengths by hand, the field over 60 cards, "in 10" by hand), `for-read.test.ts` (the pile by hand from the crowd; the pile from 3, 6 and 9 lamps on equals Repeat's own share that cleared each round), `repeat.play.mjs` and `read.play.mjs` in the browser. The pinned fingerprint of cards 1 to 60 moved on purpose (`c6a79c1e` to `c543e09`). `find.test.ts` compared a spot-on guess with minus zero; it now compares with zero (the stored number was always 0).
  - Looked at, 390 by 720: the bank screen after round 1 on today's card ("Round 2 makes it 79. 4 in 10 cleared it."), round 2 with six bulbs on the stage front, Draw, Adjust and Select with ten columns numbered 0 to 9. Ten columns fill the house edge to edge; nothing overlaps.
- 27 Nov. **Fault 3, Sort's pools are closer.** `config/games.json`, Sort: **`gapMonday` 0.14 to 0.08; `gapStepPerDay` −0.018 to −0.008.** `gapMin` (0.03) and every other number are as they were. The gap is how much bigger in area each pool is than the one before it. He played Friday's card.

  | | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
  |---|---|---|---|---|---|---|---|
  | gap, old | 14% | 12.2% | 10.4% | 8.6% | 6.8% | 5.0% | 3.2% |
  | gap, new | 8% | 7.2% | 6.4% | 5.6% | 4.8% | 4.0% | 3.2% |
  | simulated crowd, all five in order, in 100: old | 73 | 66 | 56 | 44 | 32 | 20 | 9 |
  | the same, new | 40 | 36 | 30 | 24 | 18 | 13 | 9 |

  (Crowd rows: `perfectShare` over ten cards of each weekday, averaged.) Sunday is unchanged, so the week now starts where the old Thursday was and ends where it always did. **A caution:** he found Friday's 6.8% too easy when the simulated crowd got it perfect only 32 times in 100, so the simulated crowd is worse at this than he is; its eyesight (`crowd.sort.perceptionSd`) is not mine to change here. With closer pools the crowd is weaker still against a good eye, so Sort will pay a careful player well. Tests: `sort.test.ts` has the seven gaps by hand; the fingerprint is re-pinned (`a2489230`). Looked at: Monday's and Friday's pools at 390 by 720; all five stand in their places and the steps are visibly finer.
- 27 Nov. **Fault 4, one lever a day, on Count.** His second word moved it off Hide and Seek to "a game that has like a chosen answer"; I chose Count (ruling 160).
  - `config/screens.json` (mine, not the signed file): `dares.doubleOn` was `["count", "pair", "sort", "hideseek"]`, now `["count"]`; `dares.minChances: 2` added. `config/games.json` is untouched by this fault. The signed rule (`doubleOrBank`), `dared`, `rightFor`, `leverCaption`, the Lever piece and the two lever pieces (`Ask`, `Paid`) are all kept; a step goes back on the lever by adding its name to that one list.
  - Pair, Sort and Hide and Seek ask `doubles(step)`: where it is false they go from the answer straight to the reveal, pay their 0 to 100 score as it is, store no dare and no choice, and caption the number "OF 100 · SIMULATED CROWD" as Repeat and Long jump do. **What this changes in points:** a bank used to pay 0 for a score under 50; with no lever a 42 pays 42. So these three steps pay a little more on a poor go, and never go below 0 or above 100.
  - **The personality word** (ruling 161). A day now offers at most three dares: the lever, and bank-or-go-on after Repeat's rounds 1 and 2 (it was up to ten). The simulated field is offered the same three. The word shows from two chances; one chance (Repeat missed in round 1, so only the lever) gives no word, and the scorecard already draws that. The line still reads "You took 1 dare of 3. Most take 1."
  - Tests: `day.test.ts` (the list; a step with no lever; the word at one, two and three chances; the field's three chances), `hideseek.test.ts` (no lever pays the base, the halves unchanged), and the play tests for Pair, Sort, Hide and Seek and the whole card, each of which now fails if a lever or any of its words appears on those steps (`noLever` in `same.mjs`). Count's play test still throws the lever five ways.
  - Looked at, 390 by 720, today's card: Sort's reveal ("4" over "OF 100 · SIMULATED CROWD"), Hide and Seek's (the two halves, "46", "OF 100"), Pair's ("0", "OF 100", the Hunch line under it), and the share text with its Close button over the scorecard.
  - `design/DESIGN.md`: the lever's row now says Count only.
  - Not updated: `tests/browser/settle.table.mjs` (G-17's table script; it is not one of the play checks and still expects four levers).
- 27 Nov. **Checks after part A:** `bash scripts/ci-checks.sh`: `ci-checks: all passed` (355 unit tests; it ran through without `CI=1`, so the hooks path is right) · `bash scripts/design-check.sh`: `design-check: pass` · `bash scripts/play-checks.sh`: `play-checks: 13 passed`.

## Rulings

Mine, under K03. Numbering runs on from G-17 (120 to 151).

160. **The one lever is on Count.** His word: a game with a chosen answer, not Hide and Seek. Count's answer is one number you set and lock, and the truth is one number, so "how sure are you?" has something exact to be sure of. Pair was the other candidate (one tap, right or wrong), but its score is also your speed, so a right tap can still lose a double. Known clash, not new: the signed R-23 takes Count's lever away on "look at five" days, and the look has no screen yet (G-17 ruling 121 stands).
162. **The graph read counts lamps in a row, not rounds cleared.** His ruling stands that the read is about how far everyone got in Repeat; with rounds of 3, 6 and 9 "rounds cleared" has four answers and Repeat has just told the player three of them. Each simulated player's best go is now also kept as lamps pressed right in a row (`reach`, 0 to 9: their run, or how far into the next round they got), from the same draw as their run, so the two always agree. To overrule: say "read on rounds" and the read is four columns.
161. **The personality word shows from two chances, not three.** The signed number (`rules.personality.minChances`, 3) is not changed; the card passes its own (`config/screens.json` `dares.minChances`, 2) into the signed function. With one lever and three rounds of Repeat a day offers three chances only if you go on after round 1 and clear six lamps, so at 3 the word would almost never show, and his word was that it must still work. Two chances is a thin sample; the line under the word says the numbers, so it does not claim more than it knows.


# G-18 Understood at a glance: what each screen is, what a result means, where you are in the card

## Restart point (update after every step)

- **Done:** part A (four faults, the review's fixes in); part B's page; the note on clicks; **his picks, 28 Nov: S1, H2, J2, F2, D2** and my other recommendations accepted (see "His picks" below). All three checks passed on `b6b9189`.
- **Next (a new chat):** part C, build the picks on three screens only (Stop with the peek, Hide and Seek's reveal, Long jump) plus F2 and D2, for his phone; drop the personality word (161 no); fill the read's empty column at 2 lamps (162 ok). And a new design pass, drawn before it is built: **the flow through the whole card**, which he says is still not good enough to know where you are.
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

Part A, the plain faults, first, with tests, a commit each. On the lever, as first written: "Double or bank comes off every game except Hide and Seek, one lever a day. Keep the rule and the Lever piece; just stop offering it on Count, Pair and Sort. The personality line must still work with fewer dares." On Repeat: "rounds are 3 lamps, then 6, then 9, not +1 each round." Part B, one page of options on three screens, then stop for his pick. And on the lever: "not hind and seek for the lever choose a game that has that has like a chosen answer rahte rhtan something liek hide and seek which is more qualitative in terms fo rough location".

## His picks, 28 Nov (as written)

> D2, F2, J2, H2, S1, accept the rest of your recommendatinos, andw ant to run it in new chat. Still doesn't have good enough flow thoruhg the app to orient yourself and know where you are overall so that neesd works

What that settles (my reading, for him to correct):
- **S1**: every game opens with its sign over its machine, the light runs once by itself, one line above the thumb; the peek is asked second, by its buttons. Nine footlights on the stage's edge.
- **H2**: Find yourself's dial, small, on every reveal: your place in the crowd is the needle, LAST to BEST, beside the points. (I had recommended H1.) The two halves sit on the picture.
- **J2**: Long jump's runway is empty while you play; the crowd's cards come with the result.
- **F2**: Find yourself asks for the number the scorecard is about to show. **This changes a signed rule on his word:** the truth becomes your place on the whole day so far, not your Hands (G-06 ruling 14, Q4). (I had recommended F1.)
- **D2**: on Draw, faint cards rise under your line.
- **"The rest of your recommendations":** `161 no`, so the personality word is dropped until it can agree with its line; `162 ok`, the read counts lamps, and the empty column at 2 lamps is to be fixed; the lever stays on Count until he has played once; clicks are tried (Stop, Repeat, the lever) after the picks are on his phone.
- **Not settled, and the main thing:** "Still doesn't have good enough flow through the app to orient yourself and know where you are overall." S1's footlights and S3's bill were my two answers and neither is enough. This needs its own options, drawn across the whole card (Home to scorecard), before any of it is built.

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

  (Crowd rows: `perfectShare` over cards 1 to 70, ten of each weekday, averaged; the throwaway script that made them is not kept, and the reviewer's own script gave the same numbers.) Sunday is unchanged, so the week now starts where the old Thursday was and ends where it always did. **A caution:** he found Friday's 6.8% too easy when the simulated crowd got it perfect only 32 times in 100, so the simulated crowd is worse at this than he is; its eyesight (`crowd.sort.perceptionSd`) is not mine to change here. With closer pools the crowd is weaker still against a good eye, so Sort will pay a careful player well. Tests: `sort.test.ts` has the seven gaps by hand; the fingerprint is re-pinned (`a2489230`). Looked at: Monday's and Friday's pools at 390 by 720; all five stand in their places and the steps are visibly finer.
- 27 Nov. **Fault 4, one lever a day, on Count.** His second word moved it off Hide and Seek to "a game that has like a chosen answer"; I chose Count (ruling 160).
  - `config/screens.json` (mine, not the signed file): `dares.doubleOn` was `["count", "pair", "sort", "hideseek"]`, now `["count"]`; `dares.minChances: 2` added. `config/games.json` is untouched by this fault. The signed rule (`doubleOrBank`), `dared`, `rightFor`, `leverCaption`, the Lever piece and the two lever pieces (`Ask`, `Paid`) are all kept; a step goes back on the lever by adding its name to that one list.
  - Pair, Sort and Hide and Seek ask `doubles(step)`: where it is false they go from the answer straight to the reveal, pay their 0 to 100 score as it is, store no dare and no choice, and caption the number "OF 100 · SIMULATED CROWD" as Repeat and Long jump do. **What this changes in points:** a bank used to pay 0 for a score under 50; with no lever a 42 pays 42. So these three steps pay more on a poor go, and never go below 0 or above 100. **For Hide and Seek this is a big change, not a small one:** its score is the mean of two shares and sits near 50 for almost everyone (the simulated field's middle eight in ten score 45 to 55; the play test's worst play pays 42 and its best 56). With the bank gone, the step pays about 50 whatever you do. That is the rule's shape, not this change's, but the lever was what gave it stakes; see the review, finding 13.
  - **The personality word** (ruling 161). A day now offers at most three dares: the lever, and bank-or-go-on after Repeat's rounds 1 and 2 (it was up to ten). The simulated field is offered the same three. The word shows from two chances; one chance (Repeat missed in round 1, so only the lever) gives no word, and the scorecard already draws that. The line still reads "You took 1 dare of 3. Most take 1."
  - Tests: `day.test.ts` (the list; a step with no lever; the word at one, two and three chances; the field's three chances), `hideseek.test.ts` (no lever pays the base, the halves unchanged), and the play tests for Pair, Sort, Hide and Seek and the whole card, each of which now fails if a lever or any of its words appears on those steps (`noLever` in `same.mjs`). Count's play test still throws the lever five ways.
  - Looked at, 390 by 720, today's card: Sort's reveal ("4" over "OF 100 · SIMULATED CROWD"), Hide and Seek's (the two halves, "46", "OF 100"), Pair's ("0", "OF 100", the Hunch line under it), and the share text with its Close button over the scorecard.
  - `design/DESIGN.md`: the lever's row now says Count only.
  - Not updated: `tests/browser/settle.table.mjs` (G-17's table script; it is not one of the play checks and still expects four levers).
- 27 Nov. **Checks after part A:** `bash scripts/ci-checks.sh`: `ci-checks: all passed` (355 unit tests; it ran through without `CI=1`, so the hooks path is right) · `bash scripts/design-check.sh`: `design-check: pass` · `bash scripts/play-checks.sh`: `play-checks: 13 passed`.
- 27 Nov. **Part A's wording corrected after the review:** "3, then 6, then 9 etc" could mean the rounds go on past 9; I read it as three rounds ending at nine lamps, because the wall has nine lamps and `maxLength` 9 is a signed number he did not name. His to overrule.
- 28 Nov. **K05 review, one round, fresh context, on `01607f3`** (CI first, by the reviewer: `ci-checks: all passed`, `design-check: pass`, `play-checks: 13 passed`). Graded against his words, this spec and its named checks, `CLAUDE.md`, `DESIGN.md` and his limits. Told to report everything. **31 findings.** It confirmed: only `lengthStep`, `gapMonday` and `gapStepPerDay` changed in `config/games.json`; both of the Log's tables (re-run with its own script); every simulated run is 0, 3, 6 or 9 and "N in 10" reads that field; no result is stored twice and no timer is left on the no-lever paths; every no-lever caption says SIMULATED CROWD.
  - **Taken:**
    - 7, 8: "no lever pays the score as it is" was decided in two screens. It is now one rules function, `paidFor(base, right, choice)` in `for-day.ts`, used by Pair, Sort and Hide and Seek, with worked examples by hand in `day.test.ts`.
    - 6: named check 2's browser part was not done. `repeat.play.mjs` now plays all three rounds (3, 6, 9 lamps) on card 45 to "Every round cleared", and every play is checked against `repeatEnd` as well as `repeatScore`.
    - 17, 18, 19: when the share text shows, a keyboard lands on Close, and goes back to Share when it closes; Close is taller (a finger's height, checked at 40 or more); a tap on the text itself leaves it up (tested).
    - 2, 3, 12, 13, 23, 27, 28: words. Ruling 161 now quotes his word, no longer says "almost never", and says plainly that a signed number is set aside; the cap at nine lamps is written down as my reading; the Log no longer calls Hide and Seek's change small; the table's cards are stated; three stale comments; rulings in order.
  - **Left, for him (the first four matter):**
    - 13: **Hide and Seek now pays about 50 whatever you do.** Its score is the mean of two shares; the lever was its only stake. This is the strongest reason to look again at where the one lever sits, or at how the two halves add up.
    - 4, 5: **the personality word can disagree with its own line** (ruling 161). The simulated field is given three chances outright; a player gets the third only by going on and clearing six.
    - 1: the signed `minChances` is set aside (ruling 161); his to confirm.
    - 9, 10, 11: **the read's pile has an empty column at 2 lamps** and nearly empty ones at 0 and 1, because the crowd model rounds a player who can hold two lamps up to clearing three (an old rule of the model, kept). A hand-drawn curve is marked down there, and on Adjust the hole gives the shift away. The player's own play records no lamps-in-a-row, so the player cannot be placed on the read's axis. Fixing it means changing how the simulated crowd fails round 1, which moves Repeat's field.
    - 14, 16: Count does not ask `doubles()`: taking it off the list would not take its lever away. The lever branches kept in Pair, Sort and Hide and Seek are no longer played by any browser test.
    - 20: the fingerprint is re-pinned in Node only; it was once checked in WebKit and Chromium too.
    - 24, 25: every weekday of Sort now sits near Sunday's difficulty, and the simulated crowd's eyesight, the real cause of "too easy", is untouched.
    - 15, 21, 22, 26, 29, 30: an old stored lost double on Sort, Pair or Hide and Seek would draw its footlight dark, not lost; `findYourself` still returns minus zero; one "by hand" count repeats `inTen`'s formula; `settle.table.mjs` is stale; one test comment promises more than it asserts; `roundLengths` does not check that the step lands on `maxLength`.
  - **One round.** The fixes are one small rules function, tests, focus and words; checked by the unit tests and the play tests named above.
- 28 Nov. **Part B, the page: `design/directions/understood-g18.html`** (with the three screens as built in `design/directions/understood-g18/`). Nothing in the app changed for it. It is drawn with the picked look's own drawing code, copied whole into the page, so the options are in the studio look. Rendered in headless Chrome at full size, each option cut out and read. Ids, left to right:
  - **Stop with the peek** (how a game introduces itself; where the instruction sits; where you are): S0 as built · **S1** the game's sign comes down over its machine, the light runs once by itself, one line above your thumb, nine footlights on the stage's edge; the peek is asked second, by its buttons · **S2** no extra beat: the instruction is a brass plate on the machine, the press is a real button under the thumb, the peek is a switch, nine pips by the name · **S3** the bill: the curtain down between games with the day's nine lamps.
  - **Hide and Seek's reveal** (one form for every result): H0 as built · **H1** the points, then "better than N in 100 at" this game · **H2** Find yourself's dial, small, on every reveal · **H3** ten cards with yours among them. In all three the two halves sit on the picture (on your hiding place, on your light) and the game's footlight lights with what it paid.
  - **Long jump** (my third screen: the one that surprised him): J0 as built · **J1** the crowd stays and is named, the edge is named, the rule is by the thumb, a ghost run before your tap · **J2** an empty runway while you play; the crowd's cards come with the result.
  - **Two details, as strips, not screens:** **F1** Find yourself and the scorecard each say which games they are about, and the scorecard shows Hands and Hunch as "better than" too · **F2** Find yourself asks for the scorecard's own number (changes a signed rule: his word needed) · **D1** Draw with a scale down the side, NOBODY to MOST PEOPLE · **D2** Draw with faint cards rising under your line.
  - What I saw: every phone draws whole at 390 by 720; no words run off an edge; the unlit footlights and pips were invisible on the first render and are now a dim outline; H2's dial is tight against the Next button's left edge but clear of it. The as-built Long jump is a real screenshot mid-run on a Monday card; the drawn options use the mock-up's own crowd, which is tidier than the built one.
  - **My picks: S1, H1, J2, F1, D2.** S1 because the peek question then comes after the name and the demonstration, which is his first complaint, and the footlights tie every screen to the scorecard. H1 because the same sentence at three sizes (this game, Hands so far, the whole day) is what makes 95 and 28 stop contradicting each other. J2 because the cards cannot help you while you play and were the thing he did not understand. F1 because it needs no rule change. D2 because it adds no words. Not reviewed by a second reader: he judges it at a glance.
- 28 Nov. **Clicks (sound and vibration): how, and what it costs. Nothing built.**
  - *Sound.* One small module (`src/lib/click.ts`) that makes each sound in the browser with the Web Audio API: a short burst of noise through a filter for a lamp's click, a lower thud for the lever and the curtain, a soft tick for each flap that turns, a rising pair of notes for a result. No sound files and no dependency. Screens call it by name at the moments they already have (`click('lamp')` where a lamp lights). Browsers only allow sound after a touch, so it wakes on Play.
  - *Vibration.* `navigator.vibrate(10)` beside the same calls. **It works on Android Chrome and not on an iPhone:** Safari has no vibration for web pages. On an iPhone the game would have sound only, unless it is later wrapped as an app.
  - *What it needs from him:* a mute switch (one small lamp on Home, remembered on the device) and the rule that it starts muted or not; the iPhone's silent switch mutes it anyway.
  - *Cost:* about half a day for the module, the mute lamp and wiring three screens (Stop, Repeat, the lever) to try on his phone; about a day more to tune the sounds by ear with him and carry them to the other screens. Size: small, then project if it goes card-wide. Tests: the module is tested with a stand-in audio context (it asks for the right sound, is silent when muted, never throws where audio is missing); how it sounds is his ear on his phone, not a check.
  - *Risk:* sound that is slightly late feels worse than none; it must fire on the touch itself, not on the animation's end.
- 28 Nov. **He picked: S1, H2, J2, F2, D2**, accepted my other recommendations, and said the flow through the app still does not orient him. Recorded above under "His picks". Nothing built for the picks in this chat; he is running part C in a new one.

## Rulings

Mine, under K03. Numbering runs on from G-17 (120 to 151).

160. **The one lever is on Count.** His word: a game with a chosen answer, not Hide and Seek. Count's answer is one number you set and lock, and the truth is one number, so "how sure are you?" has something exact to be sure of. Pair was the other candidate (one tap, right or wrong), but its score is also your speed, so a right tap can still lose a double. Known clash, not new: the signed R-23 takes Count's lever away on "look at five" days, and the look has no screen yet (G-17 ruling 121 stands).
161. **The personality word shows from two chances, not three.** His word: "The personality line must still work with fewer dares." The signed number (`rules.personality.minChances`, 3) is not changed in the file, but the card now passes its own (`config/screens.json` `dares.minChances`, 2) into the signed function, so the signed 3 no longer has any effect on the card: that is a signed number set aside on my reading of his word, and his to confirm. At 3 the word would show only for a player who goes on after round 1 and clears six lamps (35 to 53 in 100 of the simulated crowd clear six), and never for one who banks after round 1. **Known fault, left for him (review 4):** the word and its line can disagree. The simulated field's middle rate is one dare in three on every card, so 1 dare of 2 is called Bold under "Most take 1", and 1 of 3 is called Careful under the same line.
162. **The graph read counts lamps in a row, not rounds cleared.** His ruling stands that the read is about how far everyone got in Repeat; with rounds of 3, 6 and 9 "rounds cleared" has four answers and Repeat has just told the player three of them. Each simulated player's best go is now also kept as lamps pressed right in a row (`reach`, 0 to 9: their run, or how far into the next round they got), from the same draw as their run, so the two always agree. To overrule: say "read on rounds" and the read is four columns.

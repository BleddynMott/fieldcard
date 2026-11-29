# G-19 Towards the final card: keep or switch every day, a double worth the risk, Repeat in 4-6-8-10, clicks, and a Stroop game drawn

## Restart point (update after every step)

- **Done:** his words recorded and read (below). Branch `g19-final`, made from `g18-flow` (FL3 is his pick, so `g18-flow` is the base now). Parts A to D committed; reviewed once, fixes committed; part E drawn and committed (`design/directions/stroop-g19.html`).
- **Next:** his picks are recorded below (INK in Sort's place, P1, the read asks about INK rotating G1-G2-G3). Waiting on two answers before building: does the read at game 8 become INK's guess, and where does the lever go now Sort is gone. `g19-final` is served on the home network at http://192.168.1.78:5173/.
- **Rulings:** from 170, at the bottom.

Size: project, and why: it changes two scores (Count's Hunch when the crowd agrees, Sort's lost double), three numbers in `config/games.json` (Repeat's rounds, on his word), the graph read's columns, adds sound and vibration to every screen, and draws a new game. The interview is his words below; my readings are marked as mine, for him to correct.

## His words, 28 Nov (as written)

> Yeah the three acts works for me. I want to try the g18-flow actually. Banking short pays 0, the key is double means more risk more reeward as you could get negative points. Make it actually worth itwith the number of negative points to be interesting. I take your rcommendations, but wnat you to add the clicks and stuff now and try everythign to get clsoer to the final app properly. The crowd count one didn't ask me today what the crowd said, which i would hav eliked the option of keep or switch is good. Also the read for sliding crowd in place for lamp in a row. 1) Doesn't make sense as can only get 3, 6, 9 now. So unless we change to 5,6,7,8 like that, or do 4,6,8,10. Because even the distribution doesn'ty make any sense. But also don't want it being too boring by just doing loads of rounds of the thing. We could add a stroop effect game and guess people's reaction times/changes due to colour thing

> if you are going to do a lot of coding to make the final thing, we will do in new chat so give me prompt to paste

## His words on the Stroop page, 28 Nov (as written)

> I like it rotating between the G options, starting with the G1 for the fist day. It can replace the sort game. I think it replaces the the read on the repeat game. And do P1. how can I play g19 final

My reading, asked back before building: INK takes Sort's place (act III, game 7), played as P1; the graph read at game 8 stops reading Repeat and asks about INK instead, rotating G1, G2, G3 by day, G1 on card 1. Nine games and three acts stay. Open: the one lever is on Sort, so it needs a new home.

## What that settles (my reading, for him to correct)

- **FL3 stays** (three acts, two intervals). `g18-flow` is the base; `g02-card` is history.
- **His other answers to my last list:** a bank of anything short of all five in order keeps paying 0 (he declined my "bank pays its score"); "rank the whole day" not taken (ruling 165 stands); "real cards on the offer" not taken (167 stands); clicks: build them now, card-wide, not as a three-screen trial.

## Spec

**Part A. Count always meets the crowd.** Today Count skips keep-or-switch whenever the crowd's answer (the hill's peak, `countDay().crowd`) is the number you locked (`countFinal`'s `agreed`), so he never saw what the crowd said. My reading (ruling 170): keep or switch is shown every day. When the crowd's peak is your number, the screen says "The crowd says N too." and the other choice is the crowd's next most-said answer ("Switch to M"), so it is still a real choice. Hunch is `meetHunch` against whichever answer was offered, as now. When there is no crowd at all (an empty field) nothing changes. Tests by hand on a card where the peak agrees, and over 60 cards: every play meets the crowd; the stored result is the rules'.

**Part B. The double is worth the risk** (his: "more risk more reward ... make it actually worth it with the number of negative points to be interesting"; a wrong bank still pays 0). Today a wrong double pays minus *your* base, and an out-of-order sort has a low base, so a wrong double costs little (card 47: −21) and doubling nearly always beats banking. My reading (ruling 171): **you stake what a perfect order pays today.** Call it P (Sort's score for all five in order on that card). Bank: P if all in order, 0 if not. Double: 2P if all in order, **−P** if not. So doubling is an even bet: worth it exactly when you are more than half sure. The lever shows the four numbers before you choose ("Bank 90 or 0 · Double 180 or −90"), worked out from the card, which gives nothing away about your own order. The signed `doubleOrBank` and `config/games.json`'s `double` multipliers are not changed: the stake is a setting in `config/screens.json` (`dares`) applied in `for-day.ts` `dared`, for Sort's "perfect" kind only. The Log gives P by weekday and, for the play test's cards, old and new pay. The simulated field still banks (unchanged).

**Part C. Repeat is rounds of 4, 6, 8 and 10** (his offer: "5,6,7,8 ... or 4,6,8,10"; "don't want it being too boring by just doing loads of rounds"). My reading (ruling 172): 4, 6, 8, 10, because 5-6-7-8 is the +1 a round he called boring, and four rounds is one more than now, not "loads". **This changes three numbers in `config/games.json` on his word:** Repeat's `startLength` 3 → 4, `maxLength` 9 → 10, `lengthStep` 3 → 2. Three bank-or-go-on offers a day instead of two (so a day offers four dares; check `dares.minChances` and the personality tallies still agree). The 3 by 3 grid stays (the sequence never repeats a square twice running, so 10 is fine). Wherever "nine lamps" or nine bulbs is drawn for Repeat's rounds, check it fits ten. The Log gives the simulated crowd's clear-4/6/8/10 by weekday.

**Part C2. The read on Repeat makes sense** (his: "can only get 3, 6, 9 ... even the distribution doesn't make any sense"). My reading (ruling 173): the graph read stops counting lamps in a row and counts **the longest round each person cleared**: five columns, NONE, 4, 6, 8, 10, the same numbers the player has just played. This is the interim read until the Stroop game (part E) takes the read's place, if he picks that. Known cost, already in ruling 162: Repeat's bank screens tell you some of these shares before the read asks. Draw, Select and Adjust all work on five columns; Adjust's slide range shrinks to fit.

**Part D. Clicks and vibration, card-wide** (his: "add the clicks and stuff now"). As the G-18 Log's clicks entry plans it: one module, `src/lib/click.ts`, Web Audio only (no sound files, no dependency): a lamp's click, a lever and curtain thud, a flap tick, a result's rising pair. `navigator.vibrate` beside each where the phone has it. Every sound fires on the touch itself, never at an animation's end. A mute lamp on Home, remembered on the device; sound starts on (my default, his to change). Every game's main gesture clicks (Stop's tap, Count's rail and lock, Repeat's lamps, Long jump's tap, Hide and Seek's pick and spot, Pair's pick, Sort's drag and drop, the read's draw, slide and pick, Find's needle), and the lever, the curtains, the signs and every result. Durations and levels live in `design/tokens.css`. Tests with a stand-in audio context: the right sound by name, silent when muted, no throw where audio or vibration is missing. How it sounds is his ear on his phone. Known limit: an iPhone has no web vibration, so on his phone it will be sound only.

**Part E. A Stroop game, drawn, not built** (his: "We could add a stroop effect game and guess people's reaction times/changes due to colour thing"). One page, `design/directions/stroop-g19.html`, options with ids side by side, by screen, in the studio look. What it must answer:
1. **Where it sits.** At least: (E1) it takes the graph read's place in act III, game 8: you play it, then guess the crowd before your own result (as the read memory says, a read straight after your own play); (E2) a tenth game, which breaks three acts of three; (E3) it replaces another game. My leaning: E1, which keeps nine games, three acts, and moves the read off Repeat.
2. **The play.** A colour word in a clashing or matching ink; tap the ink's colour from the event colours' lamps; about a dozen words, under 20 seconds; your score is speed and accuracy against the simulated crowd.
3. **The guess.** One gut question that passes the read filters (doable, grounds, seconds, one question per reveal): for example "How much slower was everyone when the colour clashed?" on a dial, or the crowd's reaction times as a graph read.
4. **The crowd.** Simulated, said on every reveal; the page says what numbers it would draw on (a typical phone Stroop slow-down) and that they are made up until there are real players.

Then stop for his pick.

**Throughout.** Scoring from `src/lib/rules/` only; every reveal says SIMULATED CROWD; every colour, typeface, size, line, duration and sound level is a token.

## Named checks, fixed before work

1. A: `tests/count.test.ts` (the agreeing card by hand; 60 cards); `tests/browser/count.play.mjs` meets the crowd on a card where it agrees and on one where it does not, and recomputes the stored result.
2. B: `tests/day.test.ts` (`dared` for Sort by hand: right bank, right double, wrong bank 0, wrong double −P; other kinds unchanged); `tests/browser/sort.play.mjs` reads the four numbers on the lever and recomputes what was paid; `card.play.mjs` still passes.
3. C and C2: `tests/repeat.test.ts` (`roundLengths()` is `[4, 6, 8, 10]`; every simulated run is 0, 4, 6, 8 or 10); `tests/for-read.test.ts` (the five columns by hand from the crowd); `repeat.play.mjs` plays all four rounds; `read.play.mjs` on all three forms. The pinned fingerprint moves on purpose; say from what to what.
4. D: `tests/click.test.ts` as above; each play test still passes with sound on.
5. E: the page rendered in headless Chrome and read; the Log says what I saw.
6. After A to D: `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → `play-checks: 13 passed`. Each changed screen looked at, 390 by 720. One fresh-context review, graded against this file and his words, told to report everything, CI first. Taken and left in the Log.

Signed: 29 Nov 2026, on pull request #2: his play test of the whole game ("I have tsted teh game and is good") and his "merge all".
Merge: pull request #2 into `main`, 29 Nov 2026 (with G-02 to G-20).
User can now:

## Log

- 28 Nov. His words recorded on `g18-flow`; nothing built. The preview server on the home network serves `g18-flow`.
- 28 Nov. **Part A, Count always meets the crowd** (ruling 170), on `g19-final`. New rule `countOffer` in `for-count.ts`: Switch offers the crowd's answer, or, when that is yours, the peak of every answer but yours (countPeak's own tie rule). `countFinal` returns the offer; `countOutcome` pays Hunch by `meetHunch` against the offer; the stored play gains `offer` (the crowd's answer is still `crowd`). Nothing is offered only with an empty field or a field that all said your number (cannot happen on cards 1 to 60). The reveal keeps the rail met on when the truth and the crowd's answer are both on it.
  - **What it does to points:** a player who says the crowd's number now meets a choice. Card 45 (truth 12; 11 said by 73 of 400, 12 by 71): say 11, "The crowd says 11 too.", "Next most said: 12."; keep pays 66 and −1 Hunch (it was 66 and 0); switch pays 91 and 0 Hunch. Players who differ from the crowd: unchanged.
  - Tests: `count.test.ts` (countFinal by hand on a made-up field; card 45 by hand; over 60 cards every number offered something, the crowd's or the next most said; the 60-card loop through the offer); `count.play.mjs` five plays: card 45 agreed and switched, card 45 agreed and kept, as well as the three before; the offer recomputed in Node from the answers; the stored play and Hunch recomputed.
  - Looked at, 390 by 720, card 45: the meet screen ("THE CROWD SAYS 11 TOO.", 12 in teal on the rail, Keep 11 / Switch to 12) and the reveal. **Fixed after looking:** the reveal said "You and the crowd said 12" after switching away from 11; it says "You switched to 12. The crowd was 1 under." and the play test checks it.
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: 13 passed`.

- 28 Nov. **Part B, the double is worth the risk** (rulings 171, 174, 175). `config/screens.json` `dares.stake` is `{ "sort": "perfect" }`; `config/games.json` untouched (the signed `double` multipliers and `doubleOrBank` are as they were). New rules in `for-day.ts`: `stakeFor` (P on a staked step, the base on any other), `dared` and `paidFor` take the stake (default: the base, as signed), `leverOdds` and `oddsLine` (the four numbers, from `doubleOrBank`). In `for-sort.ts`: `sortStake(card, timeMs)` (P) and `sortOutcome`, so Sort's result is put together in the rules now, not in the screen (closes the G-18 review's item 18 for Sort). The simulated field still banks.
  - **P depends on your time** (ruling 174): Sort ranks on pairs out, then time, so all five in order scores more the faster it was. P is what all five in order would score at your own time. It says nothing about your order, and when you are right it is your score exactly, so bank pays P and double 2P as the spec says.
  - **P by weekday** (cards 1 to 70, ten of each; in 100): at 5 s Mon 95 · Tue 95 · Wed 96 · Thu 97 · Fri 98 · Sat 99 · Sun 99; at the simulated crowd's median time for a perfect order (about 7 s) Mon 80 · Tue 82 · Wed 85 · Thu 88 · Fri 91 · Sat 93 · Sun 95; slowest (the floor: every imperfect order beaten) Mon 60 · Tue 65 · Wed 70 · Thu 76 · Fri 83 · Sat 87 · Sun 91. So a wrong double now costs between 56 and 100.
  - **Old and new pay on the play test's cards** (the test sorts in under 3 s, so P is 100 on each): card 43 in order banked 100, was 100 · card 48 in order doubled 200, was 200 · card 44 one pair out (base 80) banked 0, was 0 · **card 46 backwards (base 0) doubled −100, was 0** · **card 47 three pairs out (base 21) doubled −100, was −21**. By hand at 6 s on card 47 (`sort.test.ts`): P 90; in order 90 or 180; one pair out (base 48) 0 or −90.
  - The lever: the lamps say the four numbers in place of ×1 and ×2 (76 / IF RIGHT / WRONG 0 and 152 / IF RIGHT / WRONG −76 on card 47 sorted in about 7.5 s: P is 82 at 7.0 s). A lost double's caption is "DOUBLE LOST" (ruling 175).
  - Tests: `day.test.ts` (`dared` for Sort by hand: right bank, right double, wrong bank 0, wrong double −P; other kinds stake their base; `leverOdds`, `oddsLine`; doubling is an even bet at P); `sort.test.ts` (card 47 by hand; over 60 cards `sortOutcome` against P worked out from `sortScore`); `sort.play.mjs` reads the four numbers off the lamps and checks them against P from the stored time, and the pay written out by hand; `card.play.mjs` passes.
  - Looked at, 390 by 720, card 47 sorted in about 7.5 s: the lever and the reveal of a lost double. **Fixed after looking:** "NOT ALL IN ORDER · DOUBLE LOST · SIMULATED CROWD" ran off the right edge; it is "DOUBLE LOST · SIMULATED CROWD".
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: 13 passed`.

- 28 Nov. **Part C, Repeat is rounds of 4, 6, 8 and 10** (ruling 172), **and C2, the read counts the longest round cleared** (ruling 173). One commit.
  - `config/games.json`, Repeat only, on his word: `startLength` 3 → 4, `maxLength` 9 → 10, `lengthStep` 3 → 2. Nothing else in the file changed.
  - **Three bank-or-go-on offers a day** (after 4, 6 and 8), so a day offers four dares; the simulated field's tallies count 4 chances (they counted 3); `dares.minChances` stays 2 (a player reaches it by banking after round 1). The 3 by 3 grid stays; Repeat's progress rail draws ten pips (looked at: round 4, seven of ten lit, fits).
  - **The simulated crowd's clears** (cards 1 to 70, ten of each weekday; in 100):

    | clear | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
    |---|---|---|---|---|---|---|---|
    | 4 lamps | 90 | 89 | 88 | 86 | 84 | 82 | 80 |
    | 6 lamps | 53 | 49 | 46 | 44 | 41 | 38 | 35 |
    | 8 lamps | 13 | 10 | 9 | 9 | 7 | 6 | 5 |
    | 10 lamps | 1 | 1 | 0 | 0 | 0 | 0 | 0 |

    Under G-18 the first round (3 lamps) was cleared by 93 to 97 and the last (9) by 1 to 4. Clearing 6 is unchanged. **Clearing 10 rounds to 0 in 100 from Wednesday on** (the lowest card has 0.3 in 100): the crowd model's wanted length (its numbers are in `config/games.json`, which I may not change) rarely reaches 10, so round 4's offer says "Fewer than 1 in 10 cleared it" and the read's 10 column is empty on the house. The lowest share clearing round 1 is card 46, 76.5 in 100.
  - **C2, the read:** `readRounds` puts each simulated player in the column of the longest round they cleared; five columns, NONE, 4, 6, 8, 10 (`readAxis`); the fact line is the share that cleared 6 or more ("42% cleared / 6 lamps or more."); the axis says LONGEST ROUND CLEARED IN REPEAT. Five columns stand 64 apart. Adjust's slide range is the signed 3 shrunk to fit five columns, 2 either way (`readAdjust`), so a column out costs 50 (it cost 33 of 100 at 3), and the field's Adjust is scored on the same range; Adjust's words say "rounds out". Select still finds a fake on all 23 Select cards of 1 to 70 (none falls back to Draw). Cards 43 to 46, the read's pile in 100 (NONE, 4, 6, 8, 10): 16 42 34 7 1 · 15 47 33 5 0 · 16 46 31 7 0 · 24 43 29 4 0. The crowd's `reach` is still stored and no longer read.
  - **Pinned fingerprint moved on purpose:** `88e95802` → `ba47a9f8`.
  - Tests: `repeat.test.ts` (`roundLengths()` is `[4, 6, 8, 10]`; offers after 1, 2 and 3; every simulated run 0, 4, 6, 8 or 10; fewer clear each longer round); `for-read.test.ts` (the axis; the five columns by hand from the crowd's longest runs over 60 cards; the fact line; agrees with Repeat's "in ten"; five-column geometry; Adjust on 2); `day.test.ts` (four chances); `rules.test.ts` (fingerprint); `repeat.play.mjs` plays all four rounds on card 45 and pays 10's top score; `read.play.mjs` on all three forms (axis words, fact line counted from the crowd, the Draw stroke a point a column, Adjust's range 2).
  - Looked at, 390 by 720: Repeat's bank after rounds 1 and 3, round 4's turn; Draw while drawing and revealed (card 43), Select (44), Adjust revealed (45). All draw whole; "OF 100 · BY ROUNDS OUT · SIMULATED CROWD" is the widest caption and ends inside the screen.
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: 13 passed`.

- 28 Nov. **Part D, clicks and vibration, card-wide.** One module, `src/lib/click.ts`, Web Audio only (no sound files, no dependency). Five sounds by name: **press** (a button sinks: a short bright noise click), **lamp** (a lamp clicks on: a noise burst through a band filter), **thud** (the lever, a curtain, a sign on its chains: a low note falling by half), **tick** (a flap turns, a slide or line steps a column: a soft high tick), **result** (a rising pair of notes). `navigator.vibrate` beside each. Every level, length, pitch and buzz is a token (`--snd-*`, `--buzz-*` in `design/tokens.css`, under G-19). Nothing can throw into a screen: no audio, no vibration (an iPhone), a locked store are all silent.
  - **Where each sounds, on the touch itself:** every button (`Button`, so Ready, Lock in, Keep, Switch, Bank, Go on, Done, Next, Play, Go on to act II...) **press**; Stop's start **press**, its stop **lamp**; Count's rail **tick** for each number the flap turns, Lock in **press**; Repeat's lamps **lamp**; Long jump's start **press**, take-off **lamp**; Hide and Seek's pick and spot **lamp**; Pair's pick **lamp**; Sort's pick-up **tick**, drop **lamp**, arrow key **tick**; the read's draw **tick** per column, slide **tick** per column, pick **lamp**; Find's needle **tick** per number (its flap); the lever **thud**; each game's sign dropping in **thud** (it shows on the Play, Next or Go on that brought it), so the interval's curtain too; the scorecard's curtain **thud**; **every result** the rising pair, played by `App` as the result is stored. **Repeat now stores its result on the press that decides it** (a wrong lamp, or the last lamp of round 4), not after the pause, so its result sound is on the touch; the end still shows after the pause. One exception: a Long jump nobody taps ends when the light runs out, so its result sounds then (there is no touch).
  - **The mute lamp on Home** (`SoundLamp`, on the left curtain under the pelmet): lit with SOUND while on, dark with MUTED; a tap switches it; kept on the device (`localStorage` `fieldcard-sound`); **sound starts on**. Looked at, 390 by 720, on and muted: clear of the sign and the curtain's edge.
  - Tests: `tests/click.test.ts` (11, a stand-in audio context: each sound by name makes its own nodes at its token's pitch and level, now, and buzzes its token's length; silent and buzz-free when muted; the choice kept and read back; no throw with no audio, a throwing one, no vibration, a throwing one, no store, a throwing one, or no window); `home.play.mjs` (the lamp on, muted, kept over a reload, silent while muted, back on; Play heard as a press and Stop's sign as a thud); `card.play.mjs` (two whole cards with sound on, over 50 sounds heard). Every play test runs with sound on (the default).
  - How it sounds is his ear on his phone: not checked here. On an iPhone it is sound only (no web vibration), and the iPhone's silent switch mutes web audio.
  - Not done: DESIGN.md has no row for the sounds or the mute lamp (it is at its 60-line limit).
  - Checks: `ci-checks: all passed` (381 unit tests) · `design-check: pass` · `play-checks: 13 passed`.

- 28 Nov. **K05 review of A to D, one round, fresh context, on `aa548bb`** (CI first, by the reviewer: `ci-checks: all passed`, `design-check: pass`, `play-checks: 13 passed`). Graded against this file, his words, `CLAUDE.md` and the design rules; told to report everything. **30 findings.** It recomputed card 45's pay, P at 5 s by weekday, the Sort play test's five pays, the Repeat clear table and the read piles of cards 43 to 46, and found them right; one Log time was wrong (24). No scoring bug; nothing in `config/games.json` but Repeat's three numbers; no dependency; `.method/` untouched.
  - **Taken:**
    - 1: the read's opening (sign and Ready) drew ten columns, then five after Ready. It draws the read's own five.
    - 2: Adjust's shrunk range had also changed its score (a column out cost 50, not 33). **Scores now stay on the signed range** (ruling 176): a column out costs a third, two out 33; only the slide and the puzzle's shift are kept to 2. The simulated field's Adjust is scored the same. Card 45, one column out, pays 67 (it paid 50 before this fix).
    - 4: Count's keep or switch now says SIMULATED CROWD under its title (it names the crowd every day now).
    - 5, 6: Adjust's arrows are labelled "One round left/right"; its rail runs from the first stop to the last.
    - 7: a sign or curtain sound as a screen opens now plays only within `--snd-touch-window` (1 s) of a touch, so a reload, a cold scorecard or a deep link is silent (`afterTouch`).
    - 8: an iPhone audio context left "interrupted" (after a call or Siri) is woken too, not only a "suspended" one.
    - 9: on a test link (`?card=`, `?at=`) the mute choice is kept in memory, as everything there is (`keepIn`); the real page keeps it on the device.
    - 10, 28: the noise length, the band filter's width and the thud's fall are tokens (`--snd-noise-len`, `--snd-band-q`, `--snd-thud-fall`); a test checks the noise is longer than every burst; token values are read once.
    - 11: `leverCaption`'s bare "DOUBLE LOST" is for a `perfect` stake only; `dares.stake._about` says only Sort's result passes a stake.
    - 12, 13: one minus-sign helper (`signedText`) for the lever and `oddsLine`; Bank and Double tell a screen reader what each pays ("Bank: 90 if right, 0 if wrong").
    - 15: a Sort drag the system takes back is silent (only a real lift sounds the drop).
    - 16: each game's main touch is now checked to sound (`heard` in `same.mjs`, a sound log on the page): Stop's stop (and the result on go 3), Count's slide, Repeat's deciding lamp, Long jump's take-off, Hide and Seek's pick and spot, Pair's pick, Sort's drag, Draw, Select, Adjust, Find's needle.
    - 17: Repeat's play test checks the result is stored, and heard, on the deciding press while the pause still shows. A reload in the pause cannot be played on a test link (memory only); that stays untested.
    - 18 to 21, 24 to 27: stale comments and test wording; the four-dare personality case added; the Log's lever time (card 47 was sorted in about 7.5 s, P 76; at 7.0 s P is 82).
    - Also tested: a cold scorecard makes no sound (`home.play.mjs`); `afterTouch`, the woken states and `keepIn` (`click.test.ts`, 14 tests).
  - **Left, for him (the first two matter):**
    - 3: **an Adjust shift of 2 on five columns pushes most of the crowd off the house** (card 9 shows 33 6 0 0 0, so 61 in 100 are off it); 57 of 133 Adjust days on cards 1 to 400 shift by 2. The fix is a choice: shift by 1 only (then left or right is a coin toss), or keep 2. Not changed.
    - 23: DESIGN.md has no row for the sounds or the mute lamp; it is at its 60-line limit.
    - 14: a press on a button that is deaf for a moment after a reveal (Next's double-tap guard) still clicks.
    - 22: the 60-card Count loop works the offer out with the function under test; only the by-hand cases are independent.
    - 29: the sound log is written on `<html>` in the real build too, like the other test hooks.
  - **Housekeeping:** 21 headless Chromes left running by earlier test runs (the harness's own `fieldcard-chrome-*` profiles, parent gone, some over a day old) were slowing the play tests to a timeout; they were ended. One Stop run failed while they ran (Chrome's profile cleanup), and passed once they were gone.
  - Checks after the fixes: `ci-checks: all passed` (384 unit tests) · `design-check: pass` · `play-checks: 13 passed`. Looked at, 390 by 720: Count's keep or switch with its new line, the read's opening (five columns), Adjust's rail. One round: the fixes are words, tests, a scoring range put back to the signed one, and guards.
- 28 Nov. **Part E, the Stroop page: `design/directions/stroop-g19.html`.** Nothing in the app changed for it. Drawn with the flow page's own drawing code, so the phones are in the studio look. The working name is **INK**; the four inks are four event colours (red, blue, green, orange), never your yellow. Ids:
  - **Where it sits:** **E1** takes the graph read's place, act III game 8 (nine games, three acts; the read moves off Repeat) · **E2** a tenth game, before the read (act III becomes four) · **E3** replaces Long jump, act II game 4 (the read stays on Repeat).
  - **The play:** **P1** four ink lamps under the thumb, tap the ink · **P2** two buttons, Same or Clash. About twelve words, under 20 s; score is time per right answer against the simulated crowd, "better than N in 100".
  - **The guess (before your own result):** **G1** "How much slower was everyone?" on a dial from SAME SPEED to 60 % SLOWER, revealed on the same dial with the crowd's needle, your guess and your own slow-down · **G2** draw the crowd's clash times (the read's Draw) · **G3** "How many got all twelve right?" on Find's dial.
  - **The crowd:** simulated, said on every reveal; the numbers it would draw on (0.75 s a matching word, +15 % when it clashes, 0 or 1 wrong) are my estimate, not measured and not checked against a source, and the page says so.
  - What I saw (rendered in headless Chrome at 1100 wide and read section by section): every phone draws whole; no page error. **Fixed after looking:** the intro promised a second shared screen that was not drawn; G1's dial ran to "twice as slow", which bunched every needle at its left end, so it runs to 60 % slower.
  - **My picks: E1, P1, G1.** E1 keeps nine games and three acts and puts the read straight after the game it asks about; P1 gives the biggest slow-down to guess; G1 asks his own question ("changes due to colour") as one number on one dial.

## Rulings

Mine, under K03. Numbering runs on from G-18 (160 to 169).

170. **Keep or switch every day; when the crowd agrees, the switch is to its next most-said answer.** His word: he wanted to be asked. To overrule: "show the crowd but no switch" (one button, Keep).
171. **A wrong double costs what a perfect order pays today (−P), not minus your own base.** So the double is an even bet, and the loss is big enough to matter. To overrule: "double pays 3x" (a bigger reward, same −P) or "keep the signed loss".
172. **Repeat is 4, 6, 8, 10.** To overrule: "rounds 5 6 7 8".
173. **The read on Repeat counts the longest round cleared (NONE, 4, 6, 8, 10) until the Stroop decision.** To overrule: "read on lamps in a row".
174. **P is what all five in order would score at your own time.** Sort ranks on pairs out and then time, so there is no single "perfect order pays" for a card. At your own time P is your score whenever you are right (so bank pays P, double 2P), and it gives nothing away about your order. To overrule: "P is the card's" (a fixed P, say at the crowd's median perfect time; then a right bank pays P, not your score).
175. **A lost double on Sort is captioned "DOUBLE LOST"** (it was the base and "DOUBLE LOST"). The base no longer explains the loss; the lever said "WRONG −P" and the reveal's line above says the base. To overrule: say the words.
176. **Adjust on five columns: the slide and the shift reach 2, the score stays on the signed 3** (review 2). Shrinking `maxShift` for the score as well would have made a column out cost 50 instead of the signed third, a scoring change the spec did not ask for. To overrule: "Adjust scores on 2".

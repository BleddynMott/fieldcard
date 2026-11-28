# G-20 Eight games: INK in place of Sort and the read, the lever on Pair, Stop in one go, Count and Pair harder, Hide and Seek's words agree, the seats, and sound as design language

## Restart point (update after every step)

- **Done:** his words recorded; spec and rulings. Part A (the lever on Pair, Pair harder), part B (Stop one go), part C (Count harder), part D (Hide and Seek's title), part E (the seats), on `g20-eight`. Part F is being built in a worktree alongside. Part G's page is being drawn alongside (not committed yet).
- **Next:** part F.
- **Rulings:** 177 to 189, at the bottom (188 is INK's Hunch, written with F). G-19's are 170 to 176.

Size: project, and why: it removes two games (Sort, the graph read on Repeat) and builds a new one (INK) with three guess forms, moves the one lever, changes three signed parts of `config/games.json` on his word (Stop's goes, Count's and Pair's difficulty), reshapes the acts to eight games, and redesigns the sound. The interview is his words below; my readings are marked as mine.

## His words, 28 Nov (as written)

> I like it rotating between the G options, starting with the G1 for the fist day. It can replace the sort game. I think it replaces the the read on the repeat game. And do P1.

> 8 games I think so it replaces both. Lever goes onto pair (which is judged by time and correctness), as count has the 'keep or switch' mechanic. Give me a prompt Also, feedback from the latest app push: the sound is just generic noises, and no background ambience. The sound is part of the design language that we discussed. Also, the seasts overlap slightly on the left hand side wihout that line filter over them which looks a bit weird as they are brighter than everything else. als, on the stop game we only need one round not 3. Also make count a bit harder. On hide and seek, it says 16 in 100 hid in oyour light, but also that 'the three drew the biggest crowd'. For me, that sounds slighlty opposite in statement which may not be true but feels slightly wrong. Pair game needs to be much harder I think it's really easy

## What that settles (my reading, for him to correct)

- **Eight games.** INK (the Stroop game, `design/directions/stroop-g19.html`) replaces both Sort and the graph read on Repeat. The card is: Stop, Count, Repeat, Long jump, Hide and Seek, Pair, INK, Find yourself.
- **INK is P1** (four ink lamps under the thumb) with its guess **rotating G1, G2, G3 by card, G1 on card 1** (card n asks G[(n − 1) mod 3]).
- **The one lever moves to Pair.** Count keeps keep or switch and no lever.

## Spec

**Part A. The lever on Pair, and Pair much harder** (rulings 177, 178, 179).
- `config/screens.json` `dares.doubleOn` becomes `["pair"]`. Pair's right stays G-06 ruling 11's "half" (the twin, and quicker than half the crowd: his "judged by time and correctness").
- The stake follows G-19 ruling 171 (a wrong double costs what a right answer pays today, not your own base): P on Pair is what finding the twin pays at your own time (`pairPickScore(twin, yourMs)`), so bank P or 0, double 2P or −P; the lever shows the four numbers. `dares.stake` names `pair`; Sort's entry goes with Sort. The signed `doubleOrBank` and multipliers are not changed.
- Order on Pair, as built before G-18: pick, then keep or switch against the four, then the lever, then the reveal. Pair's keep or switch stays.
- **Much harder** (his word): change only Pair's own `params` in `config/games.json` (more shapes, more near-twins, a shorter look, or whatever the rules support), and say what moved. Target (ruling 179): the simulated crowd finds the twin about a third less often than now on every weekday, and Monday is no longer near-certain. The Log gives, by weekday, before and after: the crowd's share finding the twin and their median time.

**Part B. Stop is one go** (ruling 180). Stop's `goes` 3 → 1 in `config/games.json` (his word). The peek stays. The score is the one go's (`openStopPoints` over one place). The simulated field plays one go too. The Log gives the field's Stop scores by weekday before and after, and what Stop pays on the play test's cards.

**Part C. Count a bit harder** (ruling 181). Change only Count's `params` (more figures, faster crossing, more lanes or a smaller lit share; say which and why). Target: the simulated crowd's share within 1 of the truth drops by about a fifth on every weekday. The Log gives that share and the crowd's middle error by weekday, before and after.

**Part D. Hide and Seek's words agree** (ruling 182). Today the reveal's plate says "16 IN 100 HID IN YOUR LIGHT" while the title says "The tree drew the biggest crowd." He reads them as opposite. The title stays a fact from the day's numbers (DESIGN.md Do 2) but says the same kind of thing as the plates, with its number: when your piece drew the biggest crowd, "Your tree drew the biggest crowd: 16 in 100."; otherwise "The tree drew the most: 31 in 100." Tests by hand on a card of each kind.

**Part E. The seats that overlap and skip the line filter** (ruling 183). He did not name the screen. My lead: the five-column house (the read's Draw, Select, Adjust and its opening since G-19) draws two seats overlapping at each end column, and they look brighter than the rest (the screen's line filter, the scanlines, may not cover them). Find it on every screen with a house at 390 by 720, fix it, and say where it was. If the read's house was the only place, Part F removes it anyway: then check G2's house.

**Part F. INK, built** (rulings 184, 185, 186). As the Stroop page draws it, P1 and the three guesses:
- **The card:** eight games; Sort and the graph read on Repeat leave the run (their rules and screens can stay in the code, off the card, as Count's lever did). The acts are I: Stop, Count, Repeat · II: Long jump, Hide and Seek, Pair · III: INK, Find yourself (ruling 184). Signs, footlights, the intervals, Home and the scorecard all show eight.
- **The play (P1):** twelve words a day, half clashing, in an order fixed for the card; four ink lamps (red, blue, green, orange: Long jump's, Count's, Repeat's and Pair's colours as paint, never your yellow); one tap a word; the next word on as the finger lands. Faster and more clashes through the week.
- **The guess, before your own result:** G1 "How much slower was everyone?" on a dial (same speed to 60 % slower); G2 draw the crowd's clash times (the read's Draw, reused); G3 "How many got all twelve right?" on Find's dial. Card n asks G[(n − 1) mod 3]; card 1 is G1.
- **The reveal:** on the guess's own picture, the crowd's answer (SIMULATED CROWD), your guess, your own number, and your result in H2's form.
- **Scoring (ruling 185):** INK pays Hands for your play (time per right answer, a wrong tap costing a fixed time, as a share of the simulated crowd beaten, ties half) and Hunch for the guess (G1 and G3 by how near, like Find; G2 by the read's own Draw rule). Rules in `src/lib/rules/`, tested by hand and over 60 cards. The simulated crowd uses the page's numbers (0.75 s a matching word, +15 % on a clash with spread 0 to 35 %, 0 or 1 wrong), marked made up.
- **Find yourself** asks where you finish on the seven games before it (G-18 ruling 165 with seven); the scorecard ranks the same.
- **Dares on a day:** the lever and Repeat's three go-ons, four, as now.
- New tokens for INK's light and inks; its mark and colour go in DESIGN.md (make room: it is at its 60-line limit).

**Part G. Sound as design language: a listening page, then stop** (ruling 186). His word: the sounds are generic noises, there is no background ambience, and the sound is part of the design language. The look is a lit theatre on sports day (DESIGN.md: "It behaves like a machine: lamps click on, flaps turn, a lamp slides on its rail, a lever throws"; the crowd is the house). So the sound is that theatre:
- **Ambience:** the house under every screen, quiet: room tone, a low murmur of the crowd, settling while you play and lifting on a reveal.
- **The machines:** each object its own sound: a brass lamp's relay click, a split flap's clatter, the lever's ratchet and thunk, the curtain's swish and the sign's chains, a needle's tick.
- **The crowd on a reveal:** a murmur that rises with how many you beat; a few claps when you beat most.
- Draw it as `design/directions/sound-g20.html`: options by object with ids (for example A1 to A3 for the ambience), each with a button that plays it in the browser, made with Web Audio (no sound files, no dependency unless he grants them; say what recorded sounds would add). Then **stop for his pick**; build nothing of the new sound before it.

**Throughout.** Scoring from `src/lib/rules/` only; anything that changes a score gets tests by hand and over 60 cards; every reveal says SIMULATED CROWD; every colour, typeface, size, line, duration and sound level is a token; every sound fires on the touch itself.

## Named checks, fixed before work

1. A: `tests/day.test.ts` (`doubles` is Pair only; Pair's stake by hand: right bank P, right double 2P, wrong bank 0, wrong double −P; other steps unchanged); `tests/pair.test.ts` (the harder params by hand; the crowd's twin share over 60 cards); `pair.play.mjs` reads the lever's four numbers and recomputes the pay.
2. B: `tests/stop.test.ts` and `stop.play.mjs` play one go; the stored result is the rules'.
3. C: `tests/count.test.ts` (the harder params by hand; the crowd's within-1 share over 60 cards); `count.play.mjs` passes.
4. D: `hideseek.play.mjs` reads the title and both plates and checks they agree with the rules on a card where your piece drew the biggest crowd and one where it did not.
5. E: the screen named in the Log, looked at before and after, 390 by 720.
6. F: new `tests/ink.test.ts` (the day's twelve words, the score by hand and over 60 cards, each guess's Hunch by hand, the rotation G1 on card 1, G2 on 2, G3 on 3, G1 on 4); new `tests/browser/ink.play.mjs` (plays P1 and each guess form, recomputes the stored result in Node); `card.play.mjs` walks eight games; `scorecard`, `home`, `find` play tests on eight. The pinned fingerprint moves on purpose; say from what to what.
7. G: the page rendered in headless Chrome and each sound played without a page error; the Log says what I saw and heard (by its nodes; the ear is his).
8. After A to F: `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → `play-checks: N passed` (say N: Sort's and the read's play tests leave, INK's comes). Each changed screen looked at, 390 by 720. One fresh-context review graded against this file and his words, told to report everything, CI first. Taken and left in the Log.

Signed:
Merge:
User can now:

## Log

- 28 Nov. His words recorded on `g19-final`; nothing built. `g19-final` is served on the home network for him to play.
- 28 Nov. **Part A, the lever on Pair, and Pair much harder** (rulings 177, 178, 179, 187), on `g20-eight`.
  - **The lever:** `config/screens.json` `dares.doubleOn` is `["pair"]`; `dares.stake` is `{ "pair": "perfect" }` (Sort's entry gone). New rules in `for-pair.ts`: `pairStake(card, ms)` (P: `pairPickScore(twin, yourMs)`) and `pairOutcome`, so Pair's result is put together in the rules, not the screen (as `sortOutcome` did for Sort). Order: pick, keep or switch against the four, the lever with its four numbers, the reveal. Right stays "half". The signed `doubleOrBank` and multipliers are not changed. `sortOutcome` takes the dares settings, so Sort's staked rule stays tested while Sort is off the lever.
  - **Much harder, what moved in Pair's `params`:** `shapes` 12 → 16 (the shadow screen hangs four rows of four), `nearShareMonday` 0.2 → 0.43, `nearShareStepPerDay` 0.1 → 0.07, `label` "12 shapes" → "16 shapes". Near-twins of the lit shape (shapes that differ from it in one feature): Monday 6, Tuesday 7, 8 from Wednesday (8 is every one there is with 4 forms, 4 kits and 3 styles). They were about 3 on Monday rising to 8 on Sunday.
  - **Found on measuring (ruling 187):** the simulated crowd's twin share did not depend on the board at all. A player misses Pair at the old crowd model's `crowd.pair.wrongChance` (0.25) whatever the board, so 74 to 76 in 100 found the twin **on every weekday**; Monday was not near-certain, and no change to Pair's params could move the share. So the field reads the board now: each near-twin on it is a 0.055 chance that a player the old model had right taps that near-twin instead (`sim.pairNearFool` in `config/screens.json`, made up, marked there). The crowd's time is the old model's: it rises with the near-twin share and knows nothing of the board's size.
  - **The crowd on Pair, cards 1 to 70, ten of each weekday:**

    | | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
    |---|---|---|---|---|---|---|---|
    | found the twin, before (in 100) | 75 | 74 | 76 | 76 | 75 | 75 | 76 |
    | found the twin, after | 53 | 50 | 48 | 48 | 48 | 48 | 49 |
    | drop | 30 % | 32 % | 37 % | 37 % | 36 % | 36 % | 35 % |
    | median time of those who found it, before (s) | 6.4 | 7.0 | 7.8 | 8.2 | 8.9 | 9.8 | 10.4 |
    | after | 7.9 | 8.3 | 8.7 | 9.2 | 9.6 | 10.3 | 10.7 |

  - **What it does to "right" and P:** about half the crowd now misses, and a miss is beaten by any twin, so finding the twin at any time beats about half: right is nearly "found it", and P runs from about 50 (the slowest twin) to 100. A player who finds it in 2 to 3 s has P 96 to 100.
  - **Old and new pay on the play test's cards** ("was": what the same play paid with no lever on Pair, its score as it is): card 20, the twin, the four agree, banked: P 96, pays 96, was 96 · card 21, a wrong shape, switched, doubled: P 100, pays −100, was 0 · card 22, a wrong shape, kept, banked: P 100, pays 0 (and −1 Hunch), was 0 · card 25, the twin, the four disagree, kept, doubled: P 100, pays 200 (and +2 Hunch), was 100.
  - Tests: `day.test.ts` (`doubles` is Pair only; Pair's stake by hand on a made-up field: P 63, right bank 63, right double 126, wrong bank 0, wrong double −63, a slow twin 25 doubled −25; Sort, Count, Hide and Seek stake their base); `pair.test.ts` (the params by hand; near-twins by weekday over 60 cards; the field by its rule; the twin share over 60 cards within 25 to 40 % under 75, Monday under 56; `pairStake` worked by hand on card 30; `pairOutcome` over 60 cards, twin and wrong, two times, bank, double and none, keep and switch); `scorecard.test.ts` (a lost double is Pair's); `pair.play.mjs` plays four cards through the lever, reads its four numbers, works P out by hand from the field and checks the pay; `sort.play.mjs` plays Sort with no lever.
  - **Pinned fingerprint moved on purpose:** `ba47a9f8` → `b1afde55`.
  - Looked at, 390 by 720, card 25: the sixteen shadows, the lever (100 / IF RIGHT / WRONG 0 and 200 / IF RIGHT / WRONG −100), the reveal of a lost double ("49 in 100 found it.", −100, DOUBLE LOST · SIMULATED CROWD). All draw whole; three beads on the bottom row end inside the screen.
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: FAIL (11 passed, 2 failed)` on the full run: `card.play.mjs` (it waited for twelve cut-outs and Sort's lever) and `scorecard.play.mjs` (its lost double was Sort's); both fixed in their own words, then `play-checks: 2 passed` (card, scorecard). The other eleven passed on the full run with the same code.
- 28 Nov. **Part B, Stop is one go** (rulings 180, 189). `config/games.json` Stop `goes` 3 → 1, nothing else in Stop's entry (its `how` still says "Three goes."; it is not shown anywhere, and I may change only `goes`). The peek stays. The score is `openStopPoints` over one place; the simulated open-track field is built per go, so it plays one go too. Stop's call says ONE GO (it said 3 GOES, then GO n OF 3).
  - **The field's Stop scores by weekday** (cards 1 to 70, ten of each; each player scored against the rest, so the average is 50 by construction and the spread is what moves):

    | | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
    |---|---|---|---|---|---|---|---|
    | middle half, before (25th to 75th) | 37–63 | 37–63 | 38–63 | 37–63 | 37–63 | 38–63 | 37–63 |
    | middle half, after | 25–75 | 25–75 | 24–75 | 25–75 | 26–75 | 25–75 | 25–75 |
    | 80 or more, before / after (in 100) | 5 / 21 | 5 / 20 | 5 / 20 | 5 / 20 | 4 / 21 | 5 / 20 | 5 / 20 |
    | 20 or less, before / after | 5 / 21 | 5 / 21 | 6 / 21 | 6 / 21 | 6 / 21 | 6 / 21 | 6 / 21 |

    One go is not averaged with two others, so a Stop pays more and less: a fifth of the crowd now scores 80 or more, a fifth 20 or less (it was one in twenty each).
  - **Knock-on, on purpose:** the old crowd model draws one random number a go for Stop, so with one go every later draw moves, and every game's simulated crowd changes a little (no number in `config/games.json`'s crowd moved). Worked examples that named crowd numbers were redone: Count card 43 (14 kept pays 93, was 94; 12 is 52, was 50), Count card 45 (the crowd now says 10, not 11: say 10, Switch offers 11, keep pays 40 and −1, switch 67 and 0), Sort card 47 (P at 6 s 88, was 90). Part C's "before" numbers are taken after this.
  - **Ruling 189:** with one go, Stop alone is one speed and one ease, and repeats within a year (card 18 repeated card 17 to the nearest 50 ms); the harness's "no two cards share Stop within 365 days" is now "Stop is one go", and the whole card, Stop included, is still checked unique over 365 days (`card.test.ts`).
  - Tests: `day.test.ts`, `layers.test.ts`, `pick.test.ts` (one field, one place); `harness.test.ts` (ruling 189); `stop.play.mjs` plays one go on cards 43 (peek), 44 (blind) and 1 (no offer), hears the stop and the result on the one tap, checks ONE GO and recomputes the stored points in Node; `card.play.mjs` one go.
  - **Pinned fingerprint moved on purpose:** `b1afde55` → `cc45aef9`.
  - Looked at, 390 by 720, card 44: the opening (ONE GO under Tap to start) and the reveal (one number over its bulb, 96).
  - **What Stop pays on the play test's cards:** card 43 (peeked) 19, card 44 (blind) 65, card 1 (no offer) 76; each recomputed in Node from the one stored place.
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: FAIL (12 passed, 1 failed)` on the full run: `count.play.mjs` said 11 on card 45 as the crowd's number, and the crowd now says 10; it now says whatever the crowd says that day, then `play-checks: 1 passed` (count).
- 28 Nov. **Part C, Count a bit harder** (ruling 181). `config/games.json`, Count's `params` only: `totalMonday` 14 → 18, `totalStepPerDay` 3 → 4, so 18 figures on a Monday rising to 42 on a Sunday (it was 14 to 32). **Why this one:** the simulated crowd's count error grows with how many lit ones there are (its guess is the truth times a spread), so more figures is the one change the crowd feels; a faster crossing, more lanes or a smaller lit share would make it harder for you and not for the crowd. The lit share (0.3 to 0.6), the look (4 s), the crossing and the four lanes are unchanged; every figure still enters and leaves inside the look, and a lane's figures stay at least 150 ms apart (`rules.test.ts`).
  - **The crowd on Count, cards 1 to 70, ten of each weekday** (before is the crowd as B left it):

    | | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
    |---|---|---|---|---|---|---|---|
    | within 1 of the truth, before (in 100) | 72 | 70 | 63 | 60 | 56 | 51 | 43 |
    | after | 61 | 58 | 52 | 48 | 45 | 41 | 33 |
    | drop | 16 % | 17 % | 18 % | 20 % | 20 % | 21 % | 23 % |
    | middle error, before | 1.0 | 1.0 | 1.2 | 1.2 | 1.3 | 1.5 | 1.9 |
    | after | 1.2 | 1.2 | 1.5 | 1.6 | 1.9 | 2.0 | 2.7 |
    | lit ones, on average, before / after | 6.7 / 8.6 | 7.6 / 10.0 | 8.5 / 10.9 | 10.0 / 13.0 | 10.7 / 14.1 | 11.7 / 15.3 | 15.1 / 20.0 |

    ("Middle error" is the median distance from the truth, averaged over the weekday's cards.) 19 x 4 cut a little deeper (18 to 25 %) and was not taken: "a bit".
  - Worked examples redone on the new numbers: card 43 (truth 18, crowd 15: 18 kept and doubled pays 190 and +2; 15 switched to pays 46, so a bank on it pays 0; 13 kept pays 19 and −1; say 15 and Switch offers 14), card 45 (truth 15, crowd 13: say 13, Switch offers 14; keep 49 and −1, switch 74 and 0).
  - Tests: `count.test.ts` (the params by hand: 18 + 4 a day, 42 on a Sunday, nothing else moved; the within-1 share over 60 cards 10 to 30 % under the before row; the worked examples); `count.play.mjs` five plays (card 43 now says the truth's 18 and keeps).
  - **Pinned fingerprint moved on purpose:** `cc45aef9` → `4d997364`.
  - Looked at, 390 by 720: card 46 (a Sunday, 42 figures) while they cross: dense, none on top of another.
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: 13 passed`.
- 28 Nov. **Part D, Hide and Seek's title and plates agree** (ruling 182). New rule `hideSeekTitle` in `for-hideseek.ts` (the screen only shows it): the piece that drew the most people, with how many in 100 hid behind it, and whose it was. **The words moved from the spec's on looking:** "Your tree drew the biggest crowd: 16 in 100." ran off the right edge at the title's size (about nineteen letters a line in Bungee), so the title is three short lines, and the same words whoever's piece it was: "Your hedge / drew the most: / 15 in 100." or "The bush / drew the most: / 14 in 100." ("tied for the most:" on a tie). The plates are unchanged ("15 IN 100 HID IN YOUR LIGHT", "84 IN 100 LOOKED ELSEWHERE"), so the title and the plates both speak in "N in 100". "Yours" is when your piece had as many as any. The reveal record carries each piece's kind (`kinds`).
  - Tests: `hideseek.test.ts` (by hand on a made-up reveal: yours the most, another the most, a tie with yours in it and not, nobody; over 60 cards the number is the biggest crowd in 100, "Your" only when yours had the most, every line nineteen letters or fewer); `hideseek.play.mjs` now plays four cards and reads the title and both plates against the crowd counted by hand in Node: card 43 (best play) "The bush / drew the most: / 14 in 100.", card 44 hidden behind the biggest crowd "Your hedge / drew the most: / 15 in 100.", card 46 (worst) "Your bush / drew the most: / 19 in 100." with "0 IN 100 HID IN YOUR LIGHT".
  - Looked at, 390 by 720: cards 43, 44 and 46's reveals; the title stands clear of the stage and inside the screen.
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: 13 passed`.
- 28 Nov. **Part E, the seats that overlap on the left without the line filter** (ruling 183). **Where they were:** on every screen with the house (Stop, Count's reveal, Repeat's bank, Pair's four, the read, the Bench), the outermost seat column on the left, outside the drawing. Each seat is drawn 8 px left of its column, so the extra seat past the first column stood at x −15 to 11 (the one past the last ended at 389, inside). On a phone whose screen is wider for its height than 390 by 720 (an iPhone in Safari, about 393 by 660 with its bars) the drawing is fitted to the height and the page shows a strip either side; in the left strip that seat column showed, overlapping the first column, with none of the scan lines, the vignette or the rows' darkening over it (they all start at x 0), so it was brighter than everything else. At exactly 390 by 720 there is no strip, which is why it was not seen in the looks so far. **And my lead:** on the five-column house (the read's, and INK's G2) the seat past each end stood 27 from the end column while the columns are 64 apart, so the end seats paired up and looked to overlap, on both sides.
  - **Fixed:** `Stage.svelte` cuts everything a screen draws at the drawing's frame (a clip path, `fc-frame`), so nothing shows beside it; `House.svelte` stands the seat past each end at the row's own pitch (27 on the thirteen-column house, as before; 36 on the ten; 64 on the five), cut by the frame.
  - Looked at, before and after: Stop's opening (card 44) at 393 by 660, where the left strip showed the bright seats and now shows the house's dark; the read's opening (card 43) at 390 by 720, where the end seats paired up and now stand a column's width out, half cut by the edge. Stop at 390 by 720 is unchanged.
  - Checks: `ci-checks: all passed` · `design-check: pass` · `play-checks: 13 passed`.

## Rulings

Mine, under K03. Numbering runs on from G-19 (170 to 176).

177. **Eight games: INK replaces Sort and the graph read on Repeat.** His word ("8 games ... it replaces both"). Sort and the read leave the run; their code may stay off the card.
178. **The lever on Pair stakes what finding the twin pays at your time** (G-19 ruling 171 carried over). His word put the lever on Pair "judged by time and correctness": right stays "half" (the twin, quicker than half the crowd). To overrule: "Pair right is the twin" (any time) or "keep the signed loss".
179. **Pair much harder: the crowd finds the twin about a third less often on every weekday.** My number for his "much harder". To overrule: give the share.
180. **Stop is one go.** His word. The peek stays.
181. **Count a bit harder: the crowd's within-1 share down about a fifth.** My number for his "a bit harder". To overrule: give the share.
182. **Hide and Seek's title carries its number and says whose piece it was.** So it cannot read as the opposite of the plates. To overrule: say the words.
183. **The overlapping seats are found by looking, not assumed.** My lead is the five-column house; the Log names where it was.
184. **The acts of eight are 3, 3, 2** (INK and Find yourself are act III). The two intervals stay. To overrule: "acts of 4 and 4" (one interval).
185. **INK pays Hands for the play and Hunch for the guess**, like Count's keep or switch. To overrule: "INK all Hunch".
186. **The sound is redesigned from a listening page first.** His words say the design language matters; a page he can hear beats a build he has to undo. No sound files or dependency without his word.
187. **Pair's simulated crowd reads the board** (found building A). The old crowd model misses Pair at one rate whatever the board, so 75 in 100 found the twin every day and no change to Pair's params could make the crowd find it less often. Each near-twin on today's board is now a 0.055 chance a player taps it (`sim.pairNearFool`, made up, in `config/screens.json`; `config/games.json`'s crowd numbers are untouched). To overrule: give the share, or "keep the old crowd" (then Pair is harder for you and not for the crowd).
189. **Stop alone may repeat; the card may not** (found building B). One go is one speed and ease, a few dozen days a weekday apart. The whole card is still unique over a year. To overrule: "Stop never repeats" (then a second number has to vary, a notch the open track does not show, or the speed finer than 50 ms).

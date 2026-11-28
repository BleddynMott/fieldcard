# G-20 Eight games: INK in place of Sort and the read, the lever on Pair, Stop in one go, Count and Pair harder, Hide and Seek's words agree, the seats, and sound as design language

## Restart point (update after every step)

- **Done:** his words recorded (below); spec, named checks and rulings 177 to 186 written. Nothing built. Branch to work on: `g20-eight`, made from `g19-final`.
- **Next:** part A.
- **Rulings:** from 177, at the bottom. G-19's are 170 to 176.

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

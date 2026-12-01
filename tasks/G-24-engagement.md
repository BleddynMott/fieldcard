# G-24 Easy to play and enjoy: a full user-engagement review, then the fixes

## Restart point (update after every step)

- **Done:** his words recorded (30 Nov, after other people played G-23 on a phone). **30 Nov: branch `g24-engagement` made from `g23-clear` (e6db3c2); the review planned below ("The plan"), with named checks and four questions. Nothing reviewed or built yet.**
- **30 Nov: his yes to the plan, and his four answers (rulings 252 to 255): no SIMULATED CROWD label anywhere, the crowd called "the test 100".**
- **30 Nov: R1 to R5 done.** The page is `design/directions/engage-g24.html` (60 phones; today's screenshots in `design/directions/engage-g24/`, rebuilt by `node design/directions/engage-g24/page.mjs`). Named check 1: `bash scripts/design-check.sh` → `design-check: pass`; loaded in headless Chrome: no page errors, no broken images. Findings are summarised under "The review" below.
- **30 Nov: his pick recorded ("His pick" under The review); rulings 258 to 262. Find yourself leaves the card.**
- **30 Nov: B1 built (rulings 263 to 268).** The curtain card is `src/components/understood/CurtainCard.svelte`, on Stop, Long jump and INK. Named check 2: `ci-checks: all passed`, `design-check: pass`, `play-checks: 11 passed` (Find's play check removed, ruling 266); word counts below. The built screens beside the sketches: `design/directions/engage-g24-built.html`. One fresh-context review is running.
- **30 Nov: three review rounds done (the limit); every fix made and checked.** Last run: `ci-checks: all passed`, `design-check: pass`, `play-checks: 11 passed`. Not committed. The built screens beside the sketches: `design/directions/engage-g24-built.html`.
- **30 Nov: he played B1 on his phone (his words under "His notes on B1"). Better; the hard games make more sense. His Pair answer: keep (ruling 270). B1 committed on `g24-engagement`. His words: "we should do this in a new chat".**
- **Next (a new chat):** B1b and B2 together, by rulings 271 to 277:
  - the curtain's motion redrawn as cloth (271);
  - the card on every game, with nothing to read once the curtains are open (272);
  - Stop's opening, sign, offer and result fixed (273 to 275);
  - Pair harder (276).
  Start by playing Stop on the preview at phone size to see his "seats and the line overlay", and draw the curtain's motion as two or three options on one page for his pick before building (277). R7 still stands: people who have not played, on his phone, once B2 is in.
- **30 Nov (new chat): Stop played at phone size with motion on; his "seats and the line overlay" found.** The old previews (ports 5400 and 5175) stopped; a fresh one on 5400 (`VITE_PREVIEW=1 npx vite --host --port 5400`). Frames every ~200 ms from Ready (scratchpad, not committed; the play-check browser forces reduced motion, `cdp.mjs`, so a copy without that flag was used). The cause: behind the curtains Stop draws its `card` phase (`Stop.svelte` 202 to 222): the seats bare and lit, no dark overlay, no Tag. Only when the curtains have gone does the `offer` phase draw the overlay (`rect` y 252, 82 %) and the STOP tag, so both snap in after the curtains. Long jump and INK also draw no Tag until open. The fix for 273: behind the curtains each game draws the screen it opens on (Stop: the offer's seats, overlay and tag; or the dark bar when no offer is made), so nothing changes when the curtains finish. Next: the options page for 271 (motion) and 275 (Stop's result), with 276 (Pair) as a question.
- **30 Nov: the options page is drawn (ruling 277): `design/directions/engage-g24b.html`** (images in `design/directions/engage-g24b/`). It has three parts: behind the curtains (273, the fix shown, not a choice); the curtains' motion, M0 (today) to M3, drawn live over Stop's real screen with Ready, Play all, Slow ×4 and the curtain's sound; Stop's result, today and S1 to S3. Rendered in headless Chrome with motion on: every motion draws mid-way, `errors []`. Three questions for him below ("Questions for him (asked 30 Nov, B1b)"). Nothing built in `src/`.
- **30 Nov: his answers (M1 improved, S1, Pair b): rulings 278 to 280. B1b built** (B2, the card on the other four games, not yet):
  - The cloth: `src/lib/cloth.ts` and `tests/cloth.test.ts`. `CurtainCard.svelte` draws it, and the game starts once the cloth has left the stage. M1′ is on the page beside M1.
  - Tokens: `--curtain-gather` .14 → .22; `--dur-curtain-stagger` 300ms and `--dur-curtain-trail` 500ms added.
  - 273: Stop draws its tag, and with a look to offer the offer's stand-in and overlay, behind the curtains. Long jump and INK draw their tag behind them too (`data-tag` on `Tag.svelte`, `tagBehind` in `same.mjs`).
  - 274: the offer reads "See where yesterday's test 100 stopped?".
  - 279: Stop's headline is gone.
  - 272, part: INK's "Colour, not word." is gone.
  - 280: built, then reverted (see the ruling); asked again as question 4.

  Checks: `ci-checks: all passed`, `design-check: pass`, `play-checks: 11 passed`, `npx vitest run`: 445 passed. Motion on, at phone size, frames from Ready on Stop (card 43), Long jump and INK: the cloth gathers and leaves, and the tag and Stop's overlay are there from the first open frame.
- **30 Nov: B1b's three review rounds done (the limit), every fix made and checked. Not committed.** Last run: `ci-checks: all passed` (452 unit tests), `design-check: pass`, `play-checks: 12 passed` (the new one is `curtain.play.mjs`, with motion on). From the curtain starting to open to the game starting: 1633 ms on Stop (cards 43 and 1), Long jump and INK, each time with the cloth off the stage on its own (`curtainEnded` = gone). B1's was 1.38 s.
- **30 Nov: he played B1b on his phone; his words and rulings 281 to 284 recorded; B1b committed.**
- **30 Nov: the sounds done (283), not committed.** `curtain.mp3` is now 1.7 s (was 3.6 s), low-passed and a little quieter. `house.mp3` is A6 rendered again with its timpani roll silenced and the chords at their old level. Both are logged in `design/sound/SOURCES.md`. Play checks that hear sounds (stop, ink, jump, curtain, card): 5 passed. His ear is the check.
- **30 Nov: Pair (f) corrected, not built.** A Pair shape's kit is beads on its rod (0 to 3; ruling 72), not a colour: the shapes are shadows. So (f) is 0 to 5 beads, which is not the "two more colours" he was shown. `config.kits` is also shared with Count. Moved into G-25 (`tasks/G-25-difficulty.md`), with the rest of his "too easy" (ruling 284). Ruling 281 is revised to say so.
- **30 Nov: his "sounds ok"; the sounds committed. G-25 approved, to run in a new chat. His words on B2: "the curtain thing only appears on a couple tasks still, i want it to be everywhere so there is no ready screen that you are looking at whilst you look at the game" (ruling 272, now).**
- **30 Nov: B2 built** (rulings 287 to 289). Every one of the seven games now opens on its card over the curtains, and no Ready screen is left. What changed:
  - Count: card 2a; 2b reworded; 2d's "Spot on.".
  - Repeat: card 3a; 3b "Stop here, or one more?"; 3c "You repeated N lamps.".
  - Hide and Seek: Hide's card 5b, then Seek's 5b′, which fades in (`CurtainCard` `arrive`); 5c's two lines.
  - Pair: card 6a; 6b was built in B1 (ruling 264).
  - On each: the tag from the first frame, no line to read once open, and a keyboard player's focus on the game's first control.

  Checks: `ci-checks: all passed` (452 unit tests, svelte-check 0 errors 0 warnings), `design-check: pass`, `play-checks: 12 passed`. Each game's check now opens through `cardInPlace` (its lines, Ready, the tag behind, no stray line). Seen at phone size with motion on: all four cards and their opening. Pair's picture was given its lit screen (the shadows were invisible on the dark card), and its ring was made smaller so the ringed star's bead shows. Title widths measured in the title type, against 342 px: "Your hide: 100 looked." 338; after review 1, a three-way tie on Count at the small size, 337 to 338 (cards 39 and 45). No four-way tie in cards 1 to 400. Word counts are in the log.
- **30 Nov: B2 review round 1 done, its fixes made; round 2 next.** One ruling was broken: Seek could be played by keyboard under its closed curtains. Fixed, with the rest (see the log). After the fixes: `ci-checks: all passed`, `design-check: pass`, `play-checks: 12 passed`. The motion-on check now opens all nine cards (every game, and Seek's): 1633 ms each from the curtain starting to open, the cloth off the stage on its own each time.
- **30 Nov: B2 review round 2 done, its fixes made; round 3 (the last) next.** After the fixes: `ci-checks: all passed` (456 tests), `design-check: pass`, `play-checks: 12 passed`.
- **30 Nov: B2's three review rounds done (the limit), every fix made and checked. Not committed.** Last run in the log.
- **30 Nov: his "commit b2"; B2 committed.** He looked at the preview and asked what was intended; told that B2 changed how four games open, and that difficulty is G-25.
- **1 Dec: signed by him, with G-21, G-22 and G-23** ("g24 is good for now"). Not merged.
- **1 Dec: his "yes": pull request #3 opened, `g24-engagement` into `main` (G-21 to G-24, 22 commits): https://github.com/BleddynMott/fieldcard/pull/3. GitHub reports it mergeable. Not merged.**
- **Next:** he merges #3 (or says to), then each task's Merge line is filled. R7 stays to be done. G-25 runs in a new chat.

Size: project, and why: it changes how every game is introduced (a new instruction overlay over the curtains on every game), the words on every screen, how a score is captioned, and at least one game's difficulty (INK's clash). Words and rules on every screen are never trivial (CLAUDE.md N01).

## His words, 30 Nov (as written)

> still, on almost every screen people don't undertsand how to play. E.g. people tried to click coloured buttons on INK instead of ready. The isntructions use jargon they don't understand, so should e.g. be tap the actual colour, not the word and really clearly with teh ready. Perhaps we need an overaly with just instructions and ready that fades once clicked. Actually have it over the curtains, then the curtains pull back. How much did a  "clash" slow everyone is jargon they don't know, and labels on the dial aren't clear either. For some reason our clash doesn't have full stroop effect is too easy not sure why. Then on stop, people didn't understand even after the reveal so needs more explanatino like. Maybe at the start we say. 100 people played these games. Your goal is to beat as many of them as you can, giving you a score out of 100 on each game. Then on STOP, it is. Try and stop the light in the location where the fewest other people did, if you want you can peek at yesterdays distribution if you think it will hlep? The 40 out of 100 stopped in the middle is useless. it should be cler that the crowd is ytersays 100. And the colour sohuld always have 'better than x in 100'. Jump as well people aren't ready for and don't undertsand. SHould be clearer. In a new chat, plan the full user engagement review of it on how to amke it as easy as possible for people to play and enjoy

**My reading (to confirm in the plan, not ruled yet):**

1. **Evidence:** other people played it, not only him. Almost every screen failed a first-timer.
2. **Every game opens on an instruction card over the closed curtains:** the instruction in plain words, and Ready. Ready fades the card and the curtains pull back on the game. In INK, people tapped the coloured lamps before pressing Ready.
3. **No jargon.** "Clash" is jargon, and so are "distribution" and "the crowd". INK's line should be like "tap the actual colour, not the word". INK's dial labels are unclear.
4. **INK is too easy:** the Stroop effect is weaker than it should be, and the cause is not known yet. Look at the board's words, their timing and the share of clashing words.
5. **Say who the crowd is, once, at the start:** "100 people played these games. Your goal is to beat as many of them as you can, giving you a score out of 100 on each game." Every game then says it against them: "the crowd is yesterday's 100".
6. **Stop's instruction:** like his "Try and stop the light in the location where the fewest other people did; if you want, you can peek at yesterday's distribution if you think it will help." Stop's reveal "40 in 100 stopped in the middle" is useless and must go or change. People did not understand Stop even after the reveal.
7. **Every score says "better than X in 100"**: his "the colour should always have 'better than x in 100'", which I read as the caption beside the number. G-23's D4 made it "IN 100".
8. **Long jump:** people were not ready for it and did not understand it.

These pull against two earlier rulings, and the plan should say how it squares them:
- "More text doesn't help" (G-23) and [[feedback-screens-minimal-text]] in memory. My reading: the words should be plainer and placed where they're read (the instruction card), not more of them on every screen.
- G-02's "simulated crowd". Telling people "100 people played" while the crowd is simulated needs his ruling on what to say.

## The plan (30 Nov, for his yes)

### What is reviewed

Every screen of today's card, in the order a first-timer meets it, each phase as its own screen (Sort and Read are off the card since G-20 and are not reviewed; ruling 248):

| # | screen | phases a first-timer sees |
|---|---|---|
| 0 | Home | first visit; coming back the same day |
| 1 | Stop | intro, offer to see yesterday's, ready, three goes, the reveal |
| 2 | Count | ready, the crossing, the answer rail, keep or switch, the reveal |
| 3 | Repeat | ready, watch, your turn, bank or go on, the end |
| — | Interval, act I | |
| 4 | Long jump | ready, the run, the reveal |
| 5 | Hide and Seek | hide, seek, the reveal |
| 6 | Pair | ready, the board, the four, double or bank, the reveal |
| — | Interval, act II | |
| 7 | INK | ready, the twelve words, the guess (each of its three forms: the slowdown dial, the drawing, "how many got all twelve"), the reveal |
| 8 | Find yourself | the guess, the reveal |
| 9 | Scorecard | the average, share, play again |
| x | On every screen | the score and its caption; the "you left it" notice; where you are in the day |

### How

- **R1. His notes first.** Each of his 30 Nov points is filed against the screen it is about, as the first evidence (the eight in "My reading" above).
- **R2. A cold walk, by me.** The preview build at phone size (390 × 844), card 1 and one Sunday card, every phase above screenshotted. For each screen, written down: where the eye lands first, what a first-timer thinks they should do, what they would try, where they get stuck, and every word on it, counted, with jargon marked (clash, distribution, crowd, peek, bank, lever, seek, act, and any other). The rule for the walk: the player knows nothing, does not read the top of the screen ([[feedback-understood-at-a-glance]]), and reads only what is by the finger.
- **R3. A second cold read, from the pictures only.** One fresh agent is given the screenshots in order and nothing else (no code, no task files, no rules) and asked, screen by screen: what would you tap, what do you think the game wants, what does each number mean. Its answers are kept beside mine. It is a stand-in for a first-timer, not one; the real test is R7. (Ruling 250.)
- **R4. INK: why the clash is weak.** Not known yet. What the code shows, to be checked against the Stroop literature before any fix is offered:
  - the answers are four colour patches in fixed places (`Lamps.svelte`: red, blue, green, orange, no words on them), so the task is "match this colour to that colour", which needs no reading at all; the classic effect is strongest when the answer is a *name*;
  - 6 of 12 words clash on a Monday, rising to 9 on a Sunday (`config/screens.json` `ink.clashMonday`, `clashStepPerDay`). When most words clash, players learn to ignore the word, so the effect is reported to *shrink*; the week may be getting easier on this axis, not harder;
  - a word stays up 3.0 s on a Monday (1.8 s at the floor), which leaves time to correct a wrong pull;
  - the lamps never move, so after a few taps the finger goes to a place, not a colour.
  Fixes to offer (for his pick on the page): words on the lamps, words on the lamps in a clashing paint, the lamps reordered each word, fewer clashes, less time. Whichever is picked, the simulated crowd's numbers (+15 % on a clash, `ink.sim`) move with it so the crowd stays honest.
- **R5. The page.** One page, `design/directions/engage-g24.html`, laid out by screen as before ([[feedback-compare-by-screen]]): today's screenshot, the problems found (P1, P2 … each saying where it came from: his note, my walk, the cold read), and two or three fixes drawn on the phone frame with ids. Pieces every game shares are drawn once at the top:
  - **X. The instruction card over the closed curtains:** the game's name, one plain line, Ready; Ready fades the card and the curtains pull back. Drawn on Stop, INK and Long jump.
  - **C. The crowd, named once, on Home:** his sentence, with the wording his answer to question 1 sets.
  - **N. The score caption:** "BETTER THAN 62 IN 100" on every reveal (his words), with the lever's word (BANKED, DOUBLED …) and Find's (SPOT ON …) where they go.
  Each screen's words are counted on the page, today's beside each fix's.

### How it squares the two earlier rulings

- **"More text doesn't help"** ([[feedback-screens-minimal-text]]). The card does not add a sentence to the game; it moves the instruction to the one moment it is read, before play, with nothing else on screen. Budgets, checked by count on the page: the card at most 12 words plus Ready; the game itself at most 4 drawn words while you play (today's opening line goes into the card); a reveal at most 8 words beside the number. A fix that raises a screen's count has to say why, on the page.
- **The simulated crowd** (G-02). "100 people played these games" is not true yet. Question 1 asks him what to say; nothing on the phone changes this until he answers.

### What is built after his pick

- **B1. The card and the caption, on three games first:** Stop, INK and Long jump (the three his notes name), plus Home's crowd sentence and every reveal's "better than X in 100". Then his phone check with people who have not played (R7) before the other five get the card ([[feedback-understood-at-a-glance]]: try a new explanation on two or three screens first; ruling 251).
- **B2. The rest:** the card on Count, Repeat, Hide and Seek, Pair and Find; each screen's picked fixes; INK's picked fix; Stop's reveal.
- Each build step: unit tests, play checks for the changed games (including one that a tap on the game under the card does nothing), CI, one fresh-context review.

## Named checks, fixed before work (proposed; fixed on his yes)

1. **The review:** `design/directions/engage-g24.html` covers every row of the table above, each with its problems, their source, two or three fixes with ids and the word counts; `bash scripts/design-check.sh` → `design-check: pass`; the page loads in Chrome with no console errors; his pick recorded here.
2. **Each build step:** `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → all passed, with the count stated; every changed screen's drawn words counted against its budget and pasted here; one fresh-context review, CI's lines first.
3. **R7, the real target:** his phone, the preview build, played by at least two people who have not played before, on B1's three games: each presses Ready and plays without being told what to do, and can say what their number means. His verdict, in his words, recorded here. G-24 is not done without it.

## Questions for him (asked 30 Nov)

1. The crowd is still simulated. What does Home say? (a) your sentence as written, "100 people played these games …", with the small SIMULATED CROWD label kept; (b) "100 players played these yesterday" with the label kept; (c) "Beat as many of yesterday's 100 as you can", with the label kept. (my pick: c, since it names who you beat in the same words every game then uses, and the label stays until a real crowd exists)
2. "Better than X in 100" on every reveal, replacing G-23's "IN 100" (ruling 246), with BANKED, DOUBLED or SPOT ON under it when there is one? (my pick: yes)
3. Stop's peek stays as an offer, reworded without "distribution" (e.g. "See where yesterday's 100 stopped?")? (my pick: yes)
4. Sign G-23 now on its own, or together with G-24's B1? (my pick: together, since B1 changes G-23's reveals and you have not yet played G-23 as it stands)

### Questions for him (asked 30 Nov, after B1)

1. **Pair after a wrong shape and a double.** The reveal reads BETTER THAN 0 IN 100 (you missed the twin, so you beat nobody), with DOUBLE LOST: −100 under it. The −100 is what finding the twin would have paid (100) doubled against you. The alternative is to show 100 (what you staked) over DOUBLE LOST: −100, which reads as the stake but not as your place. (my pick: keep 0, since every game's big number is your place and the line under it says what the lever cost)

### Questions for him (asked 30 Nov, B1b; the page is `design/directions/engage-g24b.html`)

1. **The curtains' motion (271):** M1 gathered to the wings, M2 drawn up in swags, M3 flown out, or M0 kept. (my pick: M1: it is what a theatre's draw curtain does, it keeps "draw back to the wings" from X1, and its trailing, swinging hem is what makes it read as cloth. M2 is grander but slower, at 1.5 s, on seven games a day.)
2. **Stop's result (275):** S1 nothing in the headline's place; S2 the test 100 in a row (31 lit, 6 half lit, you, 63 dim), plate kept; S3 the same row with the plate "YOU · 10 HERE" gone. (my pick: S3: the row draws "better than 34 in 100" exactly, by the score's own comparison, and the plate's 10 is the number that didn't match his 64.)
3. **Pair harder (276).** Pair has no time limit; its score is how fast you find the twin against the test 100. Today it has 20 shapes, and 44 % of them are near-twins on a Monday, plus 5 points a day. (a) 30 shapes; (b) near-twins from 70 % on a Monday; (c) both; (d) a fourth trait (size or turn), so a near-twin differs by one small thing. (my pick: c, since both are numbers in `config/games.json` with no new art, and the test 100's times, `crowd.pair`, move with them.)

4. **Pair harder, asked again (276, 280).** (b) did nothing on Wednesday to Sunday: a board holds at most 10 near-twins and already has them. What can work: (e) a bigger board that grows through the week, 20 shapes on a Monday to 32 on a Sunday, near-twins at the full 10 every day; (f) more near-twin kinds, the 4 kit colours (`--kit-1` to `--kit-4`) → 6, so up to 12 near-twins and the weekly rise runs to Sunday again; (g) both. (my pick: f: the board's size and layout stay as they are, it keeps the weekly rise, and it needs two new kit colours in `tokens.css` that read apart from the four on a phone; e changes the layout, which wants a sketch first.)

5. **Two things still appear as the curtains finish (review 1, findings 15 and 16; ruling 273 is met as worded).** On a card with no look to offer (card 1), Stop's dim "Tap to stop" comes in when the curtains have gone; INK's board changes from the dim example word to word 1. (a) Leave both: they are the game starting; (b) draw Stop's dim call behind the curtains too. (my pick: a: the call and the first word are the start of play, which is what the curtains opening announces.)

### His answers, 30 Nov, after playing B1b on his phone (as written)

> Curtain noise plays too long, bit too harsh. Timpani roll during the chords should be removed I think. Pair f. All round, games are still too easy. Perceptle has great balance of games hard enough that you want to return. I pick a for curtains fiish. the commit B1b

**My reading:**
1. The curtain's sound (`curtain.mp3`, 3.6 s) is too long and a bit harsh.
2. "The chords" are the house bed (`house.mp3`, round 2's A6: a held chord every 6 s and a far timpani roll). The timpani roll goes; the chords stay.
3. Pair (f): six kit colours.
4. Every game is still too easy. His benchmark is Perceptle: games hard enough that you want to come back. This is a new piece of work, planned separately (ruling 284).
5. Question 5: (a), leave both.
6. Commit B1b.

Rulings 281 to 284.

### His answers, 30 Nov, B1b (as written)

> m1 but improved to make fabric flow better and a bitter thicker almost. s1, b

**My reading:** M1, with the cloth flowing more and heavier ("thicker"); S1 (no headline, nothing in its place); Pair (b), more near-twins. Rulings 278 to 280.

### His notes on B1, 30 Nov, after playing it on his phone (as written)

> A few thoughts, but I forgot your questions. I think better and the difficult games are now make much more sense. The curtain animation should be improved though. I also think it should be a thing for all of the games. Before you start, you get a little curtain briefing, and then the screen, once the curtain is gone, is just straight into the game. So it doesn't need extra instructions. You're just ready to dive into it, like is with long jump, because then the game screen is really clear and there's no clutter or bloat. A few issues that when the curtain pulls back, it's clearly you've just stretched an image inwards. I think if we can get the dynamics on that looking good, it'd be really helpful for the game's style Additionally, on the first one where it explains the game, then pulls the curtains, there's a bit where there's just some seats and the line overlay doesn't cover it all, and there's no banner coming down from the top saying the game name. So that looks a bit weird, so fix that And on the count one, it says, see where the test 100 stops, where I think it should be, see where yesterday's test 100 stops, because otherwise it sounds like they're just revealing the answer Also, I don't understand the results on that one. More stopped somewhere busier sounds weird, and it kind of confuses it, so I don't really want that. I also think the banner on that one disappears when it's present on all the rest of them. Well, it doesn't disappear, it's never there I take your recommended for the pair one and then commit. This pair one is easy as well. Ooh, so I think we should do this in a new chat

**My reading:**
1. B1 works better, and the hard games now make sense.
2. The curtains' motion looks like a picture squashed sideways (it is: `scaleX` on a flat gradient, `CurtainCard.svelte`). It should move like heavy cloth.
3. The card goes on every game. Once the curtains are open the screen is the game alone, with no line to read, as Long jump is.
4. "The first one" is Stop: as its curtains open, the seats show with a dark overlay that does not cover them all, and no sign or name tag comes down. "The count one" and "that one" are also Stop, whose offer says "See where the test 100 stopped?". He wants "yesterday's" back in that one line, so it does not sound like today's answer. The name banner "is never there" on Stop when every other game has one.
5. Stop's result headline ("More stopped somewhere busier.") confuses him and should go.
6. Pair: my pick (keep 0). Pair is too easy.

### His answers, 30 Nov (as written)

> yeah i like that, remove simulated crowd as is visual clutter that stops people actually finding and reading releveant comment as they just skip it all. Yesterday's is confusing, call them the test 100 or something more like that. TI take your recommendations o plan yes

**My reading:** the plan is approved, named checks included (they are now fixed). Q1: neither (a), (b) nor (c) as asked; the SIMULATED CROWD label goes from every screen, and the crowd is named "the test 100" (or close to it), never "yesterday's". Q2, Q3, Q4: my picks. Q3's wording follows Q1: "See where the test 100 stopped?". Rulings 252 to 255.

## The review (30 Nov, R1 to R5)

**How it ran.** R2: `tests/browser/card.play.mjs` (cards 43 and 44, the whole card by finger) and `ink.play.mjs` (card 45, INK's third guess) run unchanged against the preview build, with a wrapper (scratchpad, not committed) that screenshot the screen before every tap and once a second: 392 shots, 161 different, read as contact sheets. R3: one fresh agent given 53 of them, renamed 01 to 53, and nothing else. R4: the code (`Lamps.svelte`, `config/screens.json` `ink`) and three sources (below).

**What was found, by screen** (ids as on the page; H his notes, W my walk, R the cold read):

- **Everywhere:**
  - No moment says what to do before the game is live (H W).
  - "Crowd", "everyone", "most", "nobody" are never named (H W R).
  - "IN 100" never says what it counts (H R).
  - Pair's doubled 200 breaks "out of 100". It also skews the interval's average, which shows three games but averages six (R).
  - The strip's small numbers are never introduced (R).
  - Each game has two to four names (JUMP / LONG JUMP; HIDE / SEEK / HIDE AND SEEK; FIND / FIND YOURSELF) (W R).
  - Reveal headlines talk about other people, not you (R).
- **Home:** the goal and the opponent are never said. CARD 43, DAY 1 and SIMULATED CROWD are noise (H R).
- **Stop (S1 to S7):**
  - "Fewest crowd members did" asks you to beat something you haven't seen.
  - The peek question interrupts Tap to start.
  - The peek's columns are hard to compare.
  - "42 in 100 stopped in the middle" is useless, and the 64 over your bulb reads as a count of people.
  - The three goes are not counted.
  - Start and Stop share one spot.
- **Count (K1 to K4):**
  - No cue that the answer is a drag.
  - "The crowd says 19" is unexplained.
  - An exactly right answer paid 96: ties count half, and 8 in 100 tied.
  - Figures pass half behind the curtains.
- **Repeat (R1 to R3):**
  - "Bank or go on" uses a money word and four numbers.
  - The end screen shows no mistake.
  - The start of round 2 was not caught in the shots; to be checked on the phone.
- **Long jump (J1 to J5):**
  - The first tap sets the run off.
  - "As late as you dare" never says that past the edge is no jump.
  - The runner and the edge are not read as a run-up and a line.
  - "Ahead of most" sits beside 55, and the stacks have no key.
- **Hide and Seek (HS1 to HS5):**
  - Three names.
  - The switch to seeking is one small line.
  - The reveal's "the bush drew the most: 14 in 100" sits beside "16 in 100 hid here" on the same bush (the look counts neighbouring pieces).
  - One number covers both halves.
- **Pair (P1 to P4):**
  - "Lit shadow" reads as a contradiction.
  - The lever is a surprise, in six terms.
  - The reveal never says "right".
- **INK (I1 to I6):**
  - People tapped the lamps before Ready.
  - "Ink" and "clash" are jargon.
  - The three guesses are jargon and sums.
  - The guess looks like all that's scored.
  - Too easy (R4).
- **Find yourself (F1 to F3):**
  - The question doesn't say which finish it means.
  - The reveal never prints where you finished.
  - The interval just before shows "average so far" over six of the seven games it asks about, so the answer is nearly given (W).
- **Breaks and scorecard (B1, B2):** found as listed under "Everywhere" and "Home". Also:
  - The scorecard's eight read in a zig-zag, not in play order.
  - PLAY AGAIN shows on a once-a-day game.

**R4, INK.** These are the likely causes of the weak clash. None is measured; the phone check is the measure.
- The answers are colour patches, and manual answers give much less interference than naming aloud (Augustinova, Parris & Ferrand 2019, PMC6709679).
- Most words clash, 6 then up to 9 of 12. Mostly-clashing lists are reported to shrink the effect (Logan & Zbrodoff 1979), though Bugg et al. 2011 dispute this for 50 % lists.
- 3 s a word.
- The lamps never move.

The page offers fixes D1 to D4. My pick is D2 with D3; D1 is the stronger one, kept for if the phone check says it is still too easy.

### His pick, 30 Nov (as written)

> X1, C2, N1, L1, A1, T2, 1b, (ensuring graphics will oviously be better? When it says 12 stopped where you did, how does that give better than 64 in 100? anyway 1d, 2a, 2b, 2d,3a, 3b, 3c, 4a, 4b, 4c, 5b and 5b' but then look for when you think they hid, 5c, 6a, 6b, 7a, d3, g1, 7c, find needs removing if it is just avereage as that has been shown9b

**My reading:**
- **Shared pieces:** X1 (the card with a picture), C2 (his sentence on Home), N1 ("BETTER THAN" over the number), L1 (Pair's lever kept, the doubling said in words), A1 (one name per game, "GAME N OF 7", the breaks as BREAK), T2 (the strip keeps its numbers).
- **Stop:** 1b and 1d. 1b′ (the offer reworded) comes with 1b, as ruling 254 already set.
- **Count:** 2a, 2b, 2d. Keep or switch stays, reworded.
- **Repeat and Long jump:** 3a to 3c, 4a to 4c.
- **Hide and Seek:** 5b and 5b′, with Seek's line changed to "where you think most of them hid".
- **The rest:** 5c, 6a, 6b, 7a, D3, G1, 7c, 9b.
- **Find yourself leaves the card,** since its answer is the average the break has just shown. The card becomes seven games.
- **Not picked, so left as they are:**
  - 1c: Stop's goes stay uncounted.
  - 2c, 8a to 8c, 9a, D1, D2, D4, G2.
  - B1: the second break's average covers six games and shows three. With T2 the strip shows all six numbers.
- **His two questions:**
  - Graphics: yes, the page's drawings are sketches; the build draws them in the game's own art (ruling 258).
  - "12 stopped where you did" does not explain 64 (ruling 259).

**What the review does not cover:**
- Sound.
- The "you left it" notice, which never fired in the walk.
- Count's lever and Hide and Seek's lever, which are off the card.
- A Sunday card. The walk used cards 43 to 45 (Thursday to Saturday), not the Sunday the plan said; Sunday's harder settings were not looked at.

Signed: 1 Dec 2026, on `g24-engagement` (with G-21 to G-23); his words: "the sounds are good. g22 is good. g24 is good for now. Then I will move to g25 in new chat". "For now": named check 3 (R7, people who have not played, on his phone) was not run before he signed; it stays to be done, and G-25 changes the games next.
Merge:
User can now: open every game on a card over the curtains that shows the move in a picture and says it in one line, then play with nothing else to read; see "better than N in 100" on every reveal; hear a shorter, softer curtain and the house without its timpani.

## Log

- 30 Nov. His words recorded after other people played G-23 on a phone. G-23 left unsigned on `g23-clear` (a61613d). Nothing planned or built.
- 30 Nov. Branch `g24-engagement` from `g23-clear` (e6db3c2). The review planned (above) from the code: the card's order (`STEPS` in `for-day.ts`), each screen's phases and drawn words, INK's lamps and config. Four questions asked. Not reviewed, not built.
- 30 Nov. His yes and answers (rulings 252 to 255). R1 to R5 run (see "The review"). The walk: `card.play.mjs` passed with screenshots on (two whole cards, "card: two whole cards from Home to the scorecard …"), and `ink.play.mjs` passed. The cold read took 53 frames and returned 10 worst problems, most of them matching my walk; it added Count's 96 for an exact answer, the interval's six-game average, Find's unprinted truth, INK's taps looking unscored, and the shared start and stop spot. The page has 60 phones. `bash scripts/design-check.sh` → pass; headless Chrome: `errors: []`, no broken images. Memory `feedback-screens-minimal-text` updated with his words on the label. Nothing built in `src/`; nothing committed.
- 30 Nov. His pick recorded; B1 built. In order:
  1. `CurtainCard.svelte` and its tokens (`--dur-card-out`, `--dur-curtain`, `--ease-curtain`, `--card-lift`, `--curtain-gather`, `--dur-countdown`).
  2. Find off `STEPS` (`OFF_CARD`); `NAME`; `signSub` GAME n OF 7; `ACT_SIZES` 3, 3, 1.
  3. `Score.svelte` with `better` and `sub` (N1); `Paid.svelte` (L1).
  4. INK on the card, D3 in `config/screens.json` (`clashMonday` 3, `clashStepPerDay` 0.34), G1 (`forms` all), 7c.
  5. Long jump on the card with the countdown, 4c.
  6. Stop on the card, the offer reworded, the light starting by itself, 1d.
  7. Home C2, the scorecard 9b, the breaks and footlights A1; SIMULATED CROWD and DAY n gone; the streak's code is no longer called from App.

  Seen in Chrome at phone size with motion on: the curtains part over about 1.1 s and the game starts once they are open. Found on the way and fixed:
  - Stop has been one go since G-20 (ruling 259 corrected).
  - HIDE AND SEEK overran its sign (set a size down).
  - Long jump's card was 14 words and its play 5 (trimmed to 12 and 4).

  Tests re-pinned by hand:
  - INK card 1: 4 clashes; words 1, 5, 7 and 8.
  - The day's worked example over seven games: 446 / 7 = 64.
  - The fingerprint: `cc686f15`, was `cf4f596b`.
  - The scorecard, share text, footlights and signs for seven games.

  G1 and G2 stay tested on G-20's settings, passed in. Play checks rewritten for the card flow: stop, jump, ink, home, scorecard, card. `npx vitest run`: 434 passed. Not committed.
- 30 Nov. Word counts on B1's screens, against the limits (card 12 words besides its name and READY; 4 words while you play; reveal headline 8):

  | screen | words | within? |
  |---|---|---|
  | Stop card | 10 | yes |
  | Stop offer | 6, and No, Show me | (a question; no limit set) |
  | Stop while it runs, not looked | 3 (Tap to stop) | yes |
  | Stop while it runs, having looked | 6 (Tap to stop, THE TEST 100) | **no, 2 over** |
  | Stop reveal | headline 4, plate 3 | yes |
  | Long jump card | 8 and 4 on the picture (PAST IT: NO JUMP) = 12 | yes |
  | Long jump while it runs | 4 (Tap to jump, EDGE) | yes |
  | Long jump reveal | headline 0 (a no-jump: 3) | yes |
  | INK card | 8 | yes |
  | INK while you play | 3 (Colour, not word.) | yes |
  | INK guess | 10 | (a question; no limit set) |
  | INK reveal | headline 8 | yes, at the limit |
  | Home | 17 (his sentence, C2) | (no limit set) |

  The one over: the label over the seats after looking says THE TEST 100 (was YESTERDAY, one word). Left for his phone check; dropping the label is the fix if it is clutter.
- 30 Nov. **Review round 1** (fresh context, CI first: `ci-checks: all passed`, `design-check: pass`; its full play-check run failed once on a page-load race in `stop.play.mjs`, then passed twice on its own).
  - **Fixed:**
    - Pair's line under the score ran under Next after a lost double: "POINTS" dropped, and the play check measures the line.
    - Keyboard focus was lost after Ready: the card tells the game, and Stop (offer, then the play), Long jump (the jump) and INK (the first lamp) take the focus. Tested by keyboard in each play check.
    - Stop's headline could be false with ties: ruling 259 revised, `openStopSides` and `stopHeadline`, with unit tests by hand and over 60 cards.
    - A slow second tap after answering the offer could stop the light: guarded for `--dur-reveal` after the start; the check taps 650 ms apart.
    - Long jump's leftover 350 ms guard removed; its call no longer moves.
    - Ready made cream.
    - The card's fade uses an easing token.
    - Home's sentence shows in a browser that cannot save, with the warning under it.
    - INK's dial ends and the Stop and INK screen-reader labels say the test 100.
    - Tests restored or made real:
      - Find's simulated numbers in the day tests;
      - INK's G2 scoring over 60 cards on G-20's settings;
      - curtain taps checked with `elementFromPoint`, since the old tap-only checks would have passed with no curtain;
      - the EDGE plate checked exactly;
      - the load race (`?.`).
    - Stale comments in ten files; `ACT_NAME` removed.
  - **Left:**
    - A card finished on the G-23 build and reopened after the deploy shows its 8-game average under "AVERAGE OF YOUR 7 GAMES". This only affects a card played across the deploy; no version is stored to tell.
    - A half-played Find in a stored record is dropped silently (correct, untested).
    - Count, Pair and Hide and Seek still say "crowd" and "everyone" (B2).
    - Share text still says "Fieldcard 43" (the spec is silent).
    - Raw SVG geometry in the card, as in every component.
    - Unused code kept: `crowdedThird`, `goScores`, the streak.
    - Draw's unreachable SIMULATED CROWD.
    - Paid shows the base after a lever, which would be the raw score on Hide and Seek if its lever came back (latent).
    - No test for INK's reveal with no crowd.
    - Two sounds on Ready (press and curtain; meant).
- 30 Nov. **Review round 2** (round 1's fixes only; CI first: its first run hit the 5 s timeout while my timeout change was being saved; rerun `ci-checks: all passed`, `play-checks: 11 passed`).
  - **Fixed:**
    - Stop's 600 ms guard dropped real stops while the light visibly ran. After an answer the dark beat is now longer (840 ms), so a slow double tap lands while the bar is dark and the call dim; once running the guard is 120 ms. The check asserts the bar is still dark 650 ms after the answer.
    - INK's guess, for a screen reader, now says the test 100.
    - Long jump's countdown label reads 3, 2, 1.
    - A spliced comment in Stop.
    - By-hand headline cases: quieter, a 4/2/4 tie, 6/4/3 busier.
    - The card counts a screen reader's or switch's press as a keyboard's, and a later key no longer resets it.
    - The keyboard paths now play: Stop on cards 44 and 1, Long jump on card 43, INK's first word.
    - Home in a browser that cannot save, tested.
    - Pair's longest line measured on its own text.
    - The load-race guard in the jump, home and card checks.
  - **Left:**
    - `openStopSides` repeats `openStopScore`'s loop in the signed rules (`dare.ts`); a test over 60 cards holds them equal.
    - After a wrong Pair shape the big number is 0 (your place) over "DOUBLE LOST: −100" (the stake was what finding the twin would have paid). That is ruling 264 as written; it reads true.
- 30 Nov. **Review round 3** (round 2's fixes only, the last allowed; CI first: `ci-checks: all passed`, `play-checks: 11 passed`). No correctness regression found.
  - **Fixed:**
    - Ruling 265 now says the beats as built.
    - The 840 ms beat has its own token, `--dur-offer-beat`.
    - An early stop (200 ms after the light starts, card 44, by keyboard) is tested and counts.
    - The dark-beat check's margin widened (500 ms of 840).
    - Long jump's countdown label (3, then 1) and INK's guess labels (the test 100) are tested.
    - The load-race guard in the home, pair and scorecard checks.
    - A stale comment and a test message.
  - **Left:**
    - The keyboard tests put the focus on Ready by script, so they show Enter works where the focus is, not that Tab reaches it.
    - INK's words 2 to 12 on card 44 are tapped by finger.
    - A screen reader's press of Ready (`detail === 0`) is not tested.
    - `openStopSides` still repeats `openStopScore`'s loop.
    - Pair after a wrong shape: a question for him (B1 below).
  - Reviews stopped after round 3, as CLAUDE.md K05 says.
- 30 Nov. **B1b review round 1** (fresh context, CI first: `ci-checks: all passed`, `design-check: pass`, `play-checks: 11 passed`; svelte-check 0 errors 0 warnings). It found no ruling broken; 24 findings.
  - **Fixed:**
    - The motion path was untested (play checks force reduced motion): `launch({ motion })` and `curtain.play.mjs`.
    - Copied token values in CurtainCard (`|| 0.22`, `|| 1100`) and a constructor that threw on a bad token pair: no copies; `makeCloth` holds bad timings in range.
    - `easeFrom`'s silent fallback: it reads named easings too and returns null otherwise; CurtainCard warns.
    - Unbounded catch-up after a hidden page: `step` capped at travel + trail + one step.
    - The edge's shadow snapped away at the wings: it fades as the top draws back. A first fix (the cloth travelling past its shadow) added 0.15 s and was undone.
    - `byKey` could flip during the open: read only before Ready, in the capture phase (first tried in the bubble phase, which broke the keyboard path on three play checks).
    - Tests that passed with the feature broken: cloth's off-stage check unconditional, bounded loops; Stop's backdrop compared with the offer's by shared constants.
    - Shallower valleys than M1′: `--curtain-deep`.
    - The shadow's per-frame blur removed.
    - Comments and wording: Jump's tag comment, the Stop summary, rulings 278 and 269, the page's M1′ note, the token comments; `h` renamed `side`.
  - **Left:**
    - 11: `tagBehind` checks the tag exists, not that it is under the cloth (fine today).
    - 15, 16: question 5 for him.
    - 18: `stopHeadline` and `openStopSides` kept and tested, as ruling 279 says.
    - 21: stroke widths and opacities in SVG markup, as every screen has.
    - 23: `.claude/worktrees/agent-aeb93920752bdcb18/`, an old agent checkout, untracked; left for him.
- 30 Nov. **B1b review round 2** (round 1's fixes only; CI first: `ci-checks: all passed` with 447 tests, `design-check: pass`, `play-checks: 12 passed`). 3 problems and 12 small ones.
  - **Fixed:**
    - A: the shadow followed the edge's top, so it was gone at about 0.7 s with the hem mid-stage. It now follows the edge's furthest point.
    - B: the motion check timed from before its tap and could not tell a cloth that left from one cut at its cap. It now times from the page (`[data-curtain=opening]`) and checks `curtainEnded` = gone.
    - C: "starts once" is counted (`curtainsOpened`).
    - D: `easeFrom` turned malformed numbers into NaN. It is now strict as CSS, case-blind for names.
    - E: the gather was unclamped and parsed inline. Now `packFrom` and a clamp.
    - F and O: a zero timing went unsaid, and the warning fired with no stylesheet.
    - G: the cloth tests now read `tokens.css`.
    - H and I: a test name and more bad cases.
    - J: Stop's backdrop check read attributes. It now reads the drawing.
    - L: held keys.
    - M, N and P: wording.
  - **Left:** K, the reveal's shade keeps its own number (it lays out the score); a comment says so.
- 30 Nov. **B1b review round 3** (round 2's fixes only, the last allowed; CI first: `ci-checks: all passed` with 452 tests, `design-check: pass`, `play-checks: 12 passed`). No correctness regression; 12 small findings.
  - **Fixed:**
    - Three checks that would pass with their guard broken. The bad-value test now checks every x is finite, and the gathers end gone; an hour's catch-up stays under 50 ms. Stop's piles are read from House's own `data-counts`, and its overlay by computed opacity, with the shade required.
    - The warning now checks all four curtain durations by format (a unit-less "1100" read as seconds) and names the bad tokens.
    - `makeCloth`'s default gather is 0, not a copied 44.
    - The motion check's window comes from the tokens; it counts one open and no change back.
    - `easeFrom` allows a leading + and refuses "1." and Infinity; `packFrom` reads e+.
    - The shade docstring.
    - This log.
  - **Left:**
    - The page carries test marks (`curtainEnded`, `curtainsOpened` on `<html>`), as `click.ts` already does with its sound log.
    - The reduced-motion `still` end is not asserted.
    - The warning fires once per curtain, up to seven times a day if a token is bad.
  - Reviews stopped after round 3, as CLAUDE.md K05 says.
- 30 Nov. **B2's word counts** (limits: a card 12 words besides its name and READY; 4 while you play; a reveal's headline 8):

  | screen | words | within? |
  |---|---|---|
  | Count card | 4 | yes |
  | Count while you play | 3 (Lock in N) | yes |
  | Count keep or switch | 5 to 6 (a question; no limit set) | — |
  | Count reveal | 2 to 5 (Spot on. It was N.) | yes |
  | Repeat card | 10, and 2 1 3 on the picture | yes |
  | Repeat while you play | 1 to 2 (Watch. / Your turn.) | yes |
  | Repeat stop or more | 5, and the two buttons (a question) | — |
  | Repeat end | 4 to 5 | yes |
  | Hide card | 7 | yes |
  | Seek card | 9 | yes |
  | Hide and Seek while you play | 2 (Hide here / Look here) | yes |
  | Hide and Seek reveal | headline 8, plates 4 | yes, at the limit |
  | Pair card | 8 | yes |
  | Pair while you play | 2 (Lock in) | yes |
- 30 Nov. **B2 review round 1** (fresh context, CI first: `ci-checks: all passed` with 452 tests, `design-check: pass`, `play-checks: 12 passed`). One ruling broken; 20 findings.
  - **Fixed:**
    - 1: Seek could be played by keyboard under its closed curtains: `seekKey` and `lockSeek` had no card guard, and the slider kept `tabindex` 0. Guarded; the slider and Hide's twelve pieces are out of the tab order while a card is up (2). Tested by key under the Seek card.
    - 3: a double tap on Hide here could open Seek's card unread, since Ready sits where Hide here is. An arriving card now holds Ready for `--dur-card-out`; tested with a tap at once.
    - 4: a dead `{#key}`.
    - 5: a keyboard Ready putting the focus on the game's first control is now checked on all four (`readyByKey`), with the focus made one way in all four (`tick()`; 16). Repeat's lamp-0 and Stop's button take the focus on every turn after a keyboard Ready (15).
    - 6: the motion-on check covers every game and Seek's card.
    - 7: "nothing to read once open" is checked after the curtains open on all four (`nothingToRead`), and Repeat's two calls are checked present.
    - 8: the Hide card's tap test was replaced by real keyboard paths.
    - 9: leftovers in the Hide and Seek check.
    - 10: `cardInPlace` checks Ready's place again, and no large title.
    - 11: 2b could be false on a tie (6 of 60 cards tie). `meetTitle` and `mostSaid` in `for-count.ts`, unit-tested, name every tied answer: "said 17 and 19 most."; a line over 20 letters drops to the small title size (a three-way tie measured 381 of 342 px at the middle size).
    - 12: an empty field says "Nobody hid today." again.
    - 14: the Hide and Seek header and this restart point.
    - 19: Repeat's end check compares words, not letters.
    - 20: "1 lamp".
    - Also found: `{@const}` inside an SVG group stopped the app compiling (it broke the preview for a few minutes), and Count's own local `tick` shadowed Svelte's (a page error on a keyboard Ready). Both fixed.
  - **Left:**
    - 13: `hideSeekTitle` and Repeat's `inTen`, `nextRound` are tested but unread by the screens (ruling 289).
    - 17: Repeat's stop-or-more seats have no caption, as pick 3b drew it.
    - 18: the review page's note on 3c ("WRONG LAMP AT 7") was not part of the pick.
- 30 Nov. **B2 review round 2** (round 1's fixes only; CI first: `ci-checks: all passed` with 454 tests, `design-check: pass`, `play-checks: 12 passed`). No correctness break; one fix too narrow.
  - **Fixed:**
    - 1 and 2: the hold on Ready was only on Seek's card, and 280 ms. But the last game's Next overlaps every card's Ready, so a double tap on Count's Next could open Repeat's card unread. Every card now holds Ready for the project's double-tap time, the longer of `--dur-card-out` and `--dur-step` (400 ms, as `heldNext`). Tested by a real double tap on Hide here (3).
    - 4: a key swallowed by the hold no longer marks a later tap as a keyboard's.
    - 5: after a keyboard Hide here, Seek's Ready takes the focus.
    - 7: `readyByKey` demands the first control exactly.
    - 8: Repeat's focus search is inside its own screen.
    - 11: `meetTitle` lost its redundant argument.
    - 12: a check that proved nothing.
    - 13: the widths in the restart point.
    - 14: the reveal's lines are a rule (`hideSeekLines`), unit-tested with the nobody case.
    - 15: indentation, the Pair import's place, three messages, the token comment.
  - **Left:**
    - 6: the `lockSeek` and `lockHide` guards cannot be reached by a test: their buttons are disabled, or under the catch, while a card is up. They are kept as a second line.
    - 9 and 10: rulings 290 and 291.
- 30 Nov. **B2 review round 3** (round 2's fixes only, the last allowed; CI first: `ci-checks: all passed` with 456 tests, `design-check: pass`, `play-checks: 12 passed`). No correctness break; 10 small findings.
  - **Fixed:**
    - 2: `lockHide` took the focus on Hide here as "pressed by key", which a finger's tap also gives. It now reads the key itself (Enter or Space), or a press with no finger behind it, as CurtainCard reads Ready. Tested: Hide here by key puts the focus on Seek's Ready.
    - 3 and 4: every scripted keyed Ready now waits past the card's hold through one helper (`pastHold`, `keyReady` in `same.mjs`), worked out from `--dur-card-out` and `--dur-step`, not a copied 450 ms. Stop, INK and Long jump cleared it by about 20 ms before.
    - 5: the double-tap check confirms its second tap lands on Seek's Ready.
    - 6: a redundant wait.
    - 8 and 10: two comments.
  - **Left:**
    - 1: a Ready press swallowed by the hold still clicks, as `heldNext` does elsewhere.
    - 7: Pair looks for its first cut-out in the whole page. Harmless while one screen is up.
    - 9: the hold is timed when a tap is handled, not when it happened, as `heldNext` is. A very slow phone could let a queued second tap through.
  - Reviews stopped after round 3, as CLAUDE.md K05 says.
  - Last run: `ci-checks: all passed` (456 tests), `design-check: pass`, `play-checks: 12 passed`.
- 30 Nov. He played B1 on his phone from the preview served by this Mac (`VITE_PREVIEW=1 npx vite --host --port 5400`). His notes and rulings 270 to 277 recorded. B1 committed. Nothing more built.
- 30 Nov. The unit tests' timeout raised to 30 s (`vite.config.ts`). Two 60-card tests timed out at vitest's 5 s default while the reviewer's CI ran alongside (`TestTimeoutError: Test timed out in 5000ms`, `hideseek.test.ts` and `scorecard.test.ts`), as one did earlier on a markdown-only change. They had the right answers, just slowly. After: `task-checks: pass`, 436 passed.
- 30 Nov. A by-the-way note: `npx vitest run` failed 1 to 2 of 433 tests on two of four runs (a different test each time, each just over 5 s, e.g. `ink.test.ts` "over 60 cards …" at 5644 ms) and passed 433 on the other two. These look like the 5 s test timeout under load, not this task (only markdown had changed). Left for B1's CI run to watch.

## Rulings

Mine, under K03, numbering on from G-23 (up to 247).

- **248.** Sort and Read are not reviewed: both left the card in G-20 and no player meets them.
- **249.** The review's output is one page by screen with ids, as every round has been since G-00b; problems are named P1, P2 … and fixes by screen and letter (e.g. 1a, 1b for Stop).
- **250.** The second cold read is one fresh agent shown screenshots only. It reads the screens without my reasoning, which is the point; it does not stand in for R7.
- **251.** The instruction card is built on Stop, INK and Long jump first, and the other five wait for R7, by his own rule to test a new explanation on two or three screens before rolling it out.
- **252 (his Q1).** The SIMULATED CROWD label leaves Home and the scorecard (it left the reveals in ruling 246), so no screen carries it: his reason is that it is clutter that makes people skip the text that matters. The crowd is called "the test 100" on every screen, and "yesterday's" is not used on any screen. Home's sentence is drawn on the page in two or three wordings round "the test 100" for his pick. "Test" says these are not today's real players, which is what the label said; when a real crowd exists the name is changed, and that is a task of its own. The simulated crowd's code, config and `_about` notes keep saying it is simulated.
- **253 (his Q2, my pick).** Every reveal's caption is "BETTER THAN X IN 100", replacing "IN 100" (supersedes ruling 246's caption); BANKED, DOUBLED, MISSED, DOUBLE LOST or TOO PROUD, TOO MODEST, SPOT ON go under it.
- **254 (his Q3, my pick).** Stop's peek stays an offer, worded without "distribution" or "yesterday", like "See where the test 100 stopped?". Its exact words are on the page.
- **255 (his Q4, my pick).** G-23 is signed together with G-24's B1.
- **256.** The reveal's word limit in the plan ("at most 8 words beside the number") is read as the headline only. The caption "BETTER THAN X IN 100" (his words, ruling 253) is always there and is not counted against it. The card's limit is 12 words, not counting its name and READY. Options over a limit say so on the page (1a, 5a), and Hide and Seek's reveal (5c, 8 words) is at the limit.
- **257.** Fixes that change rules are offered on the page, not decided by me: L2 (Pair's lever gone), 2c (Count's keep or switch gone), G1 and G2 (INK's guess narrowed or gone), 8c (the second break hides the average), and INK's D1 to D4 (the board's difficulty). Each moves the test 100's simulated numbers with it, and each would get its own lines in the build steps.
- **258 (his "graphics will obviously be better?").** The page's drawings are sketches over screenshots. The build draws every card and picture in the stage's own art:
  - the card as a lit sign-board in the sign's brass and bulbs, over the real curtains;
  - each picture from the game's own pieces (INK's real board and lamps, Long jump's real runway and edge, Stop's real bulbs and seats);
  - the curtains' pull-back as a timed move with its sound (`curtain.mp3` is already in `src/assets/sound/`).
  The check: B1's phone screenshots beside the page's sketches, in this file, for him to look at before R7.
- **259 (his question on 1d).** Stop pays the share of the test 100 who stopped somewhere busier than you (half for the same busyness; `openStopScore` in `dare.ts`). So "12 stopped where you did" cannot explain 64. 1d's headline says the reason instead:
  - "MOST STOPPED SOMEWHERE BUSIER." at 50 or more;
  - "MOST STOPPED SOMEWHERE QUIETER." under 50.
  Your bulb carries a plate saying how many in 100 stopped at it ("YOU · 7 HERE", as 1e's tag). **Revised after review 1:** "most … at 50 or more" could be false, since a tie counts half in the score (30 busier, 40 at your bulb, 30 quieter scores 50 while only 30 were busier). The headline now compares the two sides by the score's own comparison (`openStopSides`, `stopHeadline`), with ties on neither side: "More stopped / somewhere busier.", "More stopped / somewhere quieter.", or "As many busier / as quieter.". The caption stays "BETTER THAN 64 IN 100". *(Corrected while building: Stop has been one go since G-20 ruling 180. The review's "three goes" (S6, 1c) and this ruling's first wording were wrong: the sign's "ACT I · 1 OF 3" meant game 1 of 3 in act I, which A1 now fixes.)*
- **260 (his "find needs removing").** Find yourself leaves the card, as Sort and Read did in G-20: off `STEPS`, its screen and rules kept in the code, not reachable. The day is the average of seven games. The breaks stay after game 3 and game 6 (`ACT_SIZES` 3, 3, 1), the smallest change, so INK follows the second break alone. The signs read GAME 1 OF 7 to GAME 7 OF 7 (A1). The peeking and personality records that used Find's truth are checked in the build.
- **261.** Seek's card (5b′): "Now look where you think most of them hid." (9 words, his "look for when you think they hid").
- **262. B1, what is built before the phone check:**
  - the card (X1) on Stop, INK and Long jump, with their picked fixes (1b, 1b′, 1d; 7a, D3, G1, 7c; 4a, 4b, 4c);
  - Home (C2);
  - N1 on every reveal;
  - A1 on every sign;
  - Find yourself off the card (ruling 260);
  - SIMULATED CROWD gone (ruling 252);
  - the scorecard cleared (9b).
  A1 and Find's removal go in B1 because they change every sign and the day's average, which the phone check sees. **B2, after R7:** the card on Count, Repeat, Hide and Seek and Pair, with their picked fixes (2a, 2b, 2d; 3a to 3c; 5b, 5b′, 5c; 6a, 6b). *(L1's wording turned out to be needed in B1, since N1 on Pair's reveal has to say what the lever did: ruling 264.)*
- **263 (A1, built).** One name per game (`NAME` in `for-scorecard.ts`) on its sign, its tag and in the breaks: STOP, COUNT, REPEAT, LONG JUMP, HIDE AND SEEK, PAIR, INK. The footlights keep the six-letter `SHORT` (JUMP, HIDE), since seven lamps in one row leave about 52 px each. Signs read GAME n OF 7. The breaks are signed BREAK, with "3 OF 7 DONE", "NEXT: LONG JUMP · HIDE AND SEEK · PAIR" and a Go on button. The act labels over Home's footlights are gone. The longest name (HIDE AND SEEK) is set a size down on its sign so it fits.
- **264 (N1 with L1).** On every game's reveal the big number is your place, with BETTER THAN over it and IN 100 beside it. After Pair's lever, the number is the place you staked (the base), and the line under it says what the lever did: BANKED, or "DOUBLED: 200", "MISSED: 0", "DOUBLE LOST: −40", the last in the loss paint. (The sketch said "DOUBLED: 200 POINTS"; "POINTS" was dropped after review 1, since "DOUBLE LOST: −100 POINTS" ran under Next.) What the day counts is still what the lever paid. The number rises 10 to make room for the line.
- **265 (Stop and Long jump start themselves).** After the card's Ready, nothing needs a second tap to start:
  - Stop: the look is offered once the curtains are open, then the light starts by itself after a dark beat with the call dim: `--dur-step` (400 ms) with no offer; `--dur-offer-beat` (840 ms) after the look is answered, so a slow double tap on No or Show me lands before the light runs (revised after review 2). Once it runs, only a tap within `--dur-tap` (120 ms) is ignored, as one already on its way.
  - Long jump: three lamps count down (`--dur-countdown`, 650 ms each), then the light runs by itself (4b).
  This removes "Tap to start", which shared its spot with Tap to stop and Tap to jump (problems S7 and J1). Taps during the card, the beat and the countdown do nothing.
- **266.** Find yourself's play check (`tests/browser/find.play.mjs`) is removed, as Sort's was when Sort left the card in G-20 (afbba02). Find can no longer be reached. Its rules keep their unit tests (`tests/find.test.ts`), and the file is in git history if Find comes back.
- **267 (INK's simulated crowd).** D3 (3 to 5 clashing words) changes only the board. The test 100's INK numbers are still made by the same made-up model (`ink.sim`: about 15 % slower on a clash, mostly none wrong). The one guess left, how many got all twelve right, depends on the wrong-answer rates, not the clash count. The phone check is the measure of whether INK is still too easy.
- **270 (his "I take your recommended for the pair one").** After a wrong shape and a double, Pair's big number stays your place (0), with DOUBLE LOST: −100 under it (ruling 264 as built).
- **271 (the curtain's motion).** The curtains are redrawn so they move as cloth: folds that bunch and gather toward the wings, not a flat gradient squashed by `scaleX`. Two or three motions are drawn first for his pick (277).
- **272 (the card on every game; nothing to read once open).** Every game opens on its card over the curtains (Count, Repeat, Hide and Seek with its two cards, Pair: B2's picks 2a, 3a, 5b, 5b′, 6a). Once the curtains are open no instruction line is drawn: INK's "Colour, not word." goes, and so does every game's opening line. The calls a gesture needs (Tap to stop, Tap to jump, Lock in) stay.
- **273 (Stop's opening).** As the curtains open, Stop shows the screen it plays on: the overlay covering all of the seats or none of them, and the game's name tag present from the first frame, as on every other game.
- **274 (Stop's offer, his words).** The offer reads "See where yesterday's test 100 stopped?". This is the one place "yesterday's" comes back, against ruling 252: there it says that the look is not today's answer.
- **275 (Stop's result).** The headline "More stopped somewhere busier / quieter / As many busier as quieter" goes (ruling 259's headline withdrawn). What replaces it, if anything, is drawn for his pick; the plate on your bulb and BETTER THAN N IN 100 stay.
- **276 (Pair harder, his "this pair one is easy as well").** By how much and how (more near-twins, more shapes, less time) is asked in the new chat; the simulated crowd moves with it.
- **277.** The curtain's motion (271) and Stop's result (275) are drawn as options on one page by id before they are built ([[feedback-compare-by-screen]]).
- **278 (his "m1 but improved").** The curtains gather to the wings (M1), and the cloth is made heavier and more fluid. Each fold edge is a chain of six points from top to hem, each following the one above it on a spring, so a fold bends in an S as it moves and a wave runs down it. There are fewer, wider folds with deeper valleys and a weighted hem, and the swing is slower and more damped. M1′ is drawn on the page beside M1 and built straight into `CurtainCard.svelte`, without waiting for a second pick: it is easy to undo, and his phone is the judge.
- **279 (his S1).** Stop's result has no headline and nothing in its place. Kept: the seats, the plate on your bulb and BETTER THAN N IN 100. `stopHeadline` and `openStopSides` are no longer drawn; the code stays tested until it is removed.
- **280 (his Pair b), built, then held back.** Built as asked (`nearShareMonday` 0.44 → 0.70), then reverted, because my option was wrong. A board can hold at most 10 near-twins (5 other forms + 3 other kits + 2 other styles; `generatePair`, `events/pair.ts` 39 clamps to that). On today's settings Wednesday to Sunday already hold all 10; counted over cards 36 to 49: 10 on every day but Monday (8) and Tuesday (9). So (b) changed only Monday and Tuesday, not the cards he played (43 to 45, Thursday to Saturday), and it broke the signed weekly rise: three unit tests failed ("Pair: more shapes one feature from the pair on Sunday", `rules.test.ts` 103: expected 10 to be greater than 10; its round-2 twin; R-22's trap-day decoy, `pick.test.ts`). The test 100's times already follow the near share (`crowd.ts` 73, 101). Asked again, with options that can work (question 4 below).
- **281 (his Pair f), revised before building.** As offered, (f) was "two more kit colours". But a Pair shape's kit is the beads on its rod (0 to 3, ruling 72), since a shadow has no colour, so (f) really means 0 to 5 beads. That is a different look from what he picked, and `config.kits` is shared with Count. Not built; moved into G-25's difficulty page, beside a bigger board, for his pick again.
- **282 (his "a" to question 5).** On card 1, Stop's dim "Tap to stop" and INK's first word come in as the curtains finish: they are the game starting.
- **283 (the curtain's sound and the house bed).** The curtain's sound is cut shorter and softened; the house bed loses its timpani roll and keeps its chords. Both are our own edits of logged files, and the log (`design/sound/SOURCES.md`) says so.
- **284 (his "games are still too easy").** Difficulty across every game is planned as a task of its own (G-25), against his benchmark of games hard enough that you want to return. It is not folded into G-24's B2, which is about being understood.
- **287 (Count's keep or switch, 2b, words changed while building).** The sketch said "MOST OF THE TEST 100 SAID 19." But `day.crowd` is the answer said most often, not one most of them said, so that line would be false whenever fewer than half said 19. It reads "The test 100 / said 19 most." (agreed: "said 23 most, too."), on two lines so it fits.
- **288 (Repeat's calls).** Ruling 272 leaves no line to read once the curtains are open, but keeps the calls a gesture needs. Repeat's "Watch." and "Your turn." are such calls: they say when to tap. They stay, marked `data-call`, not `data-line`.
- **289 (Hide and Seek's reveal, 5c).** The title says both halves, each with its one number: "Your hide: N looked." (how many of the test 100 looked where you hid) and "Your look: N hid." (how many hid where you looked), in the small title size. The plates on the picture name the halves (YOUR HIDE, YOUR LOOK) without repeating the numbers, so each number is said once (5c's "one count"). Ruling 182's "drew the most" title is gone; `hideSeekTitle` stays tested in the rules until it is removed.
- **290 (Repeat's keyboard focus).** After a keyboard Ready, the focus goes to the first lamp of the wall at the start of every turn: always the same lamp, whatever the pattern, so the ring carries no hint.
- **291 (Count's rail on a tie).** On a tie the title names every answer said most (287), and the rail rings the one Switch offers (`countPeak`, the tied answer nearest the middle). Switch may then offer an answer said as often as yours; that was so before B2, and is not changed here.
- **269 (words changed while building, against the page).**
  - Long jump's card says "Jump as near the / edge as you dare." (the page: "Tap to jump as near / the edge as you dare."). This keeps the card to 12 words with its picture's "PAST IT: NO JUMP". The plate on the edge while you play says EDGE (was THE EDGE), which keeps play to 4 words.
  - INK keeps a reminder under the lamps while you play, "Colour, not word." (3 words; it replaces G-23's "Tap the ink, not the word."). *Withdrawn by ruling 272: the line is gone.*
  - The date reads THU 7 JAN, as the board writes it (the page drew THURSDAY 7 JAN).
  - The all-twelve dial's ends say NONE and ALL 100 (were NOBODY and EVERYONE).
  - Ready on the card is cream, as every Ready is (the page drew it yellow, which is the player's colour).
- **268 (Home and the scorecard).** C2 and 9b, built: the date on the sign (no card number); his sentence under it before you play ("100 test players played these games. / Beat as many as you can: a score / out of 100 on each."); Play or Carry on. The day count (DAY n) is gone from Home and the scorecard, as 9b's note said; the streak is still worked out in `src/lib/streak.ts`, and nothing shows it. The scorecard's seven lamps stand in one row in play order. When the day is done, Home says "Today's games are done. New ones at midnight." (it named the card).

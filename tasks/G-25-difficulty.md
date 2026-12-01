# G-25 Hard enough to come back: a difficulty review of every game, then the fixes

Size: project, and why: it changes the rules of every game (how many, how fast, how alike) and the test 100's model that every score is ranked against. Scoring and rules are never trivial (CLAUDE.md N01).

## His words, 30 Nov (as written, after playing G-24 B1b)

> All round, games are still too easy. Perceptle has great balance of games hard enough that you want to return.

**My reading:** every game is too easy, not just one. The aim is a game hard enough that you come back to do better. His benchmark is Perceptle: a daily set of five perception tests, each scored 0 to 100 by how close you were to the truth, averaged into a grade from F to S. We take its balance as the aim, not its tests or look.

## What makes a Fieldcard game feel easy (from the code, not yet measured)

Every score is your place among the test 100 ("better than N in 100"). So two different things can make it feel easy, and they need different fixes:

1. **The task is easy.** A careful player gets it right or nearly right, so there is nothing left to do better tomorrow. Pair is the known case: a board holds at most 10 near-twins and already has them by Wednesday (ruling 280). The fix is in the game's rules: more items, less time, closer look-alikes.
2. **The test 100 is weak.** The test 100 is made up (`config/games.json` `crowd`, "used until 200 real finishers"). If its made-up players are worse than real ones, a real player beats most of them whatever the task is, and high places come easily. The fix is in the test 100's model: as good as real players. Making the task harder does not fix this on its own: a harder task slows the made-up players too, because their numbers follow the settings (Pair's times follow its near share, for example).

So the review measures both, game by game, before anything is changed.

## The plan (for his yes)

- **D1. What his scores were.** He reads me his places from one or two days on his phone, game by game. If most are 70 or more, the test 100 is weak (cause 2).
- **D2. How hard the task is, by measure.** For each game, the best possible play against a careful play, from the rules: how much room there is to do better. A game where careful play is near the best possible is too easy as a task (cause 1).
- **D3. One page, by game** ([[feedback-compare-by-screen]]): today's settings, D1 and D2, and two or three ways to make it harder, with ids. Each option says what it changes in the rules and in the test 100, and what Monday and Sunday become, so the weekly rise is kept.
- **Pair is in it:** (f) as it really is, 0 to 5 beads, so a near-twin differs by one bead; the shapes are shadows, so the kit is beads, not colours. Plus a bigger board (e), and Pair's own kit count so Count is left alone.

## Named checks (proposed; fixed on his yes)

1. The page covers all seven games, each with D1 (his places, or "not given"), D2 and two or three options with ids. `bash scripts/design-check.sh` → pass.
2. Each build step: `bash scripts/ci-checks.sh` → all passed (the weekly-rise tests kept or deliberately changed, with the change stated); `bash scripts/play-checks.sh` → all passed, with the count; one fresh-context review.
3. The real target: his phone, two days played. His places drop to a spread with room above them, and his verdict, in his words, is recorded here.

## Questions for him

1. Your places on one recent day, game by game (Stop, Count, Repeat, Long jump, Hide and Seek, Pair, INK)? If you don't have them, I measure from the rules alone.
2. How hard? (a) like Perceptle: a typical player gets about 50 to 70 on a game, a great day 90; (b) harder still: 90 is rare. (my pick: a)
3. Pair (f) is beads, not colours (0 to 5 beads on the rod). Is that still your pick, or wait for the page? (my pick: wait for the page, beside a bigger board)

### His answers, 30 Nov (as written)

> sounds ok. I end up doing very well, want an a difficulty. Actual tasks are easy including count, pair, the ink etc. Let's do G-25 review in new chat.

**My reading:**
- Q1: his places are high: the test 100 is weak (cause 2).
- Q2: (a), Perceptle-like: a typical player gets 50 to 70 on a game, a great day 90.
- The tasks themselves are easy too (cause 1), Count, Pair and INK by name.
- Both causes are fixed. Q3 (Pair's beads) is answered on the page.
- The review is run in a new chat.

Rulings 285 and 286.

## Restart point

- **1 Dec: G-21 to G-24 signed; G-25 is next, in a new chat, on top of them.**
- **Next (a new chat):** run D2 and D3 (D1 is answered: his places are high). Start from "What makes a Fieldcard game feel easy" and rulings 285 and 286. The named checks are fixed by his yes.

Signed:
Merge:
User can now:

## Log

- 30 Nov. Opened from his words after playing G-24 B1b. Planned, not built. Perceptle looked up: five fixed tests a day, each 0 to 100 by error, averaged into a grade from F to S (a guide at aiidelist.com; nothing found on how it sets difficulty).

## Rulings

Mine, under K03, numbering on from G-24 (up to 284).

- **285 (his Q2 and "I end up doing very well").** The aim is (a): a typical careful player places 50 to 70 on a game, a great day 90. Both causes are fixed: the test 100 made as good as real players, and the tasks made harder, Count, Pair and INK first by his words. The plan and its named checks are approved.
- **286.** The review runs in a new chat, after G-24's B2.

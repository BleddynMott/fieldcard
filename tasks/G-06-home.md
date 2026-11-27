# G-06 Home, the card's order, and how a day adds up

## Restart point (update after every step)

- **Done:** G-05 (the grounding) and G-06 (this file): Home in the look; the card's nine steps in order with a stub for each; the scoring every screen calls, with tests; the app shell; the play-test harness.
- **In flight (27 Nov):** G-07 to G-16 are each being built on its own branch in its own git worktree (`git worktree list` shows them; branches are named by the worktree). Each is merged into `g02-card` only after its checks pass and its review is taken. If this chat ended mid-way: a branch with a commit and a `tasks/G-NN-*.md` is a finished build awaiting review and merge; one without is unfinished and can be redone from the recipe below. The reviews of G-05 and G-06 were also still running.
- **Next:** one task file per screen, in card order: `G-07-stop.md`, `G-08-count.md`, `G-09-repeat.md`, `G-10-jump.md`, `G-11-hideseek.md`, `G-12-pair.md`, `G-13-sort.md`, `G-14-read.md`, `G-15-find.md`, `G-16-scorecard.md`. Each replaces its stub in `src/screens/` and nothing else of another screen's.
- **Rulings so far:** 1 to 7 in `G-05-grounding.md`, 8 to 19 below.
- **How to look at one screen:** `VITE_PREVIEW=1 npx vite`, then `/?card=43&at=count` (any step name, or `scorecard`). `bash scripts/play-checks.sh` plays the screens in headless Chrome.

Size: project, and why: it sets the card's order, the one-attempt rule for the new steps and how points add up (scoring is never trivial). No interview (he is away): G-04's picked page and Rulings, G-02b's Rules and his brief (quoted in G-05) are the spec.

## Spec

1. **Home** is picked screen 1 (1E): the lit sign with the card's number and date, your lamp on its podium in the spot, curtains, the house with a few cards up, one button (Play, or Carry on), and the day of your run.
2. **The card** is nine steps in his order: Stop, Count, Repeat, Long jump, Hide and Seek, Pair, Sort, the graph read, Find yourself; then the scorecard. `src/lib/run.ts` decides the next screen from what is stored, as `flow.ts` did for the old card: one attempt; a result is written once; a step left after it started counts as played and pays nothing, and the player is told.
3. **Every screen has one contract:** props `card`, `results` (what is stored so far), `onstart()` when play begins, `onresult(r)` once when the step's result is known, `onnext()` when the player moves on. `r` is a `StepResult`: `{ hands, hunch, dares?, play? }`.
4. **Scoring comes from `src/lib/rules/`, never from a screen.** Each step is 0 to 100 before its dare (R-20), by these functions:
   - Stop: `openStopPoints` (R-19: most to least, the average of three goes), the peek's field and line (`peekField`, `simPeekLine`), in `for-stop.ts`.
   - Count, Repeat, Sort, Long jump, Hide and Seek: `countScore`, `repeatScore`, `sortScore`, `jumpScore` (and the light's run, `jumpRun`, `lightAt`, `takeoffAt`), `hideSeekPoints`, in `for-events.ts`.
   - Pair as one pick: `pairPickCard`, `pairPickScore`, `pairField`, in `for-pair.ts`.
   - Double or bank on 0 to 100: `dared`, `rightFor`, `doubles`; the day: `stepResult`, `dayScore`, `dayRecord`, `betterThan`, `handsTruth`, `dayPersonality`, `readForm`, `selectScore`, `readPile`, and the simulated field's day, `fieldDay`, in `for-day.ts`.
   - The signed rules they sit on (`dare.ts`, `read.ts`, `hideseek.ts`, `layers.ts`, `fields.ts`) are not changed.
5. **The old card's screens are deleted** (the five events, Spot it, Pour, Claim, the old scorecard, their components, the Sports day tokens, Bowlby One). The old card's rules in `src/lib/` stay: the simulated crowd is built from them and their tests still run.
6. **Preview and dev builds** take `?card=N` (that card, in memory only) and `?at=<step>` (start there, earlier steps filled), so a screen can be played by a test and looked at beside its mock-up.

## How a screen task is built (the recipe for G-07 to G-16)

Read first: `CLAUDE.md`, `.claude/rules/design.md`, `design/DESIGN.md`, this file's Spec and Rulings, `tasks/G-05-grounding.md` Rulings, `tasks/G-04-look.md` (restart point, §1 principles, §5, Rulings 26 and 31 to 42), and your screens' drawing code in `design/directions/look-g04-picked.html`.

**What you may change:** your own screen file in `src/screens/` (replace the stub whole); new components under `src/components/<your-step>/`; your own rules file in `src/lib/rules/` (see below); your own tests `tests/<your-step>.test.ts` and `tests/browser/<your-step>.play.mjs`; your own task file `tasks/G-NN-<name>.md`; tokens **only under your own marker line** at the end of `design/tokens.css`.
**What you may not change:** `src/components/stage/*`, `src/lib/stage.ts`, `src/stage.css`, `src/App.svelte`, `src/lib/run.ts`, `src/lib/rules/for-day.ts`, `for-events.ts`, `for-screens.ts`, any signed rule (`dare.ts`, `read.ts`, `hideseek.ts`, `layers.ts`, `fields.ts`, `field.ts`, `params.ts`), `config/games.json`, `design/DESIGN.md`, another screen's files, `tests/day.test.ts`, anything under `.method/`, `../daily-game-rules`. If a shared piece lacks something, compose it in your own screen or component and say so in your task file under "For the shared pieces"; do not edit the shared file.

**The contract** (`src/App.svelte` passes these): `card: number`, `results: Partial<Record<StepId, StepResult>>`, `onstart()` once when play begins, `onresult(r: StepResult)` once when the result is known (before the reveal shows it), `onnext()` when the player presses Next on the reveal. Build `r` with `stepResult(step, points, { extraHunch, dares, play })` from `src/lib/rules/for-day.ts`. `points` is 0 to 100 before a dare; after a double it runs −100 to 200.

**Scoring** comes from `src/lib/rules/` only. A screen never computes a score, a share or a "right". If a function you need is missing, write the smallest pure, seeded, tested one in your own rules file, mark it in your task file as a numbered ruling with the reason, and change no existing rule's numbers. The crowd is `fieldsFor(card)` (`src/lib/rules/fields.ts`), `fieldDay(card)`, or `crowdFor(card)` for the old events' raw results; unwrap a field with `values()` from `field.ts`. **Every reveal that uses it says SIMULATED CROWD** (the `Score` piece does, by default).

**Drawing.** One `<Stage label="...">` per state, 390 by 720. Port your screens from the mock-up's own functions, using the shared pieces in `src/components/stage/` (each one's comment names what it is; `src/screens/Bench.svelte` and `src/screens/Home.svelte` show them used). Rules that bite:
- A colour is `style="fill:var(--token)"` or `style:fill={gel}`; never an attribute like `fill="#..."` or a named colour; gradients are `fill="url(#fc-you)"` (ids in `Defs.svelte`). A type size is a class from `src/stage.css` (`t-title title-m`, `t-body sub`, `t-dots dots-s cap`, `num`, `mid`). No raw colour, typeface or size anywhere; `bash scripts/design-check.sh` refuses them, in comments too (a comment that says "fill: the white ring" fails).
- An element id must not read as a hex colour after `#` (`#bed`, `#face`, `#eb6` fail the check): start ids with `fc-`.
- Styles for your screen go in its own `<style>` block, token values only (no `px`, `ms`, `deg` literals there). Geometry in markup is free.
- Pointer events: use `onpointerdown/move/up` and `setPointerCapture`; convert to the drawing with `new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())` (see `Lever.svelte`). The whole drawing already has `touch-action: none`.
- Something tappable that is not a `Button` is `<g class="hit" role="button" tabindex="0" aria-label=... data-btn="name" onclick=... onkeydown=...>`, so a test can press it with `b.press('name')` and a keyboard can use it.
- Game timings that set difficulty come from `config/games.json` (the old generators in `src/lib/events/` read them); look durations are tokens (`tokenMs('--dur-step')` in `src/lib/tokens.ts` reads one in code). Respect `prefers-reduced-motion` for decoration, never for the game's own clock.
- The old card's screens are in git history for their timing loops: `git show cca36f5:src/screens/Stop.svelte` (and Count, Repeat, Pair, Sort).

**Words.** At most 20 words on a play screen and 25 on a reveal, numbers and the game's name not counted. One question, one gesture, one reveal, one fact line built from the day's numbers. "Everyone" or "the crowd", never "readers". Every score has a sentence or caption saying what it is. You are yellow, the crowd is teal, the truth is white, and nothing else is.

**Named checks every screen task has** (write them, with your spec, at the top of your task file before you build):
1. Each state is rendered beside its mock-up at 390 by 720 and looked at: `node tests/browser/shot.mjs <mock id> "<url>" <out.png> [steps.mjs]` (start a server first: `VITE_PREVIEW=1 npx vite --port <your port> --strictPort &`; the url is `http://localhost:<port>/?card=43&at=<step>`; `steps.mjs` default-exports `async (b) => {...}` to play to the state). Read the PNG. The Log says, state by state, what matches and what differs and why.
2. `tests/browser/<step>.play.mjs` plays the step through by tap or drag from its first state to Next, on at least two cards, and checks the stored result (`BASE` is the server; see `home.play.mjs` and `cdp.mjs`: `press`, `tapStage`, `drag`, `stagePoint`, `waitFor`, `text`, `eval`). Expose what the test needs as `data-` attributes on your markup (for example `data-state="reveal"`, `data-points="62"`), not as globals.
3. `tests/<step>.test.ts` (vitest) covers any rule function you add: worked examples by hand, and over 60 cards the same output twice and in range.
4. The result your screen stores equals what the rules functions return for the same play (assert this in the play test by recomputing in Node from the `play` record, or in vitest).
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=<your port> bash scripts/play-checks.sh` pass; cite the last line of each. If one did not run, say "not run" and why.

**The task file** (`tasks/TEMPLATE.md` plus): a restart point at the top (what is done, what is next, what you ruled), `Size: project`, a short spec, the named checks, the lines `Signed:` and `Merge:` left empty, `User can now:` one line, a Log, and Rulings numbered from the block you were given. A ruling says what you decided and why, in one or two sentences, so he can overrule it by number.

**Commit** on your branch when the checks pass: stage files by name (`git add -A`, `.`, `*` and `-f` are refused by a hook); small commits; end the message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Do not push, open a pull request, merge, or switch the main working tree's branch.

## Named checks, fixed before work

1. `tests/day.test.ts`: worked examples by hand for every scoring function in spec 4, and over 60 cards: the same output twice, scores in range, the field's day one row a player.
2. `tests/day.test.ts`: the run walks nine steps then the scorecard; a left step pays nothing and is told; a stored result cannot be replaced.
3. Home beside its mock-up at 390 by 720, looked at; the Log says what differed.
4. `tests/browser/home.play.mjs`: Play reaches the first step; a filled card reaches the scorecard and adds up.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `bash scripts/play-checks.sh` pass; last lines cited.
6. One fresh-context review, graded against this spec, the picked page and `DESIGN.md`; told to report everything; CI first.

Signed:
Merge:
User can now: open the game on the lit sign, press Play, and go through the card's nine steps in order to a scorecard that adds up; only Home has the look so far, the rest are one-button stand-ins until their own tasks.

## Log

- 27 Nov. Wrote the spec and checks above, then: `config/screens.json` (the stand-ins' own numbers, kept out of `games.json`), `src/lib/rules/for-screens.ts`, `for-stop.ts`, `for-events.ts`, `for-pair.ts`, `for-day.ts`, `src/lib/run.ts`, `tests/day.test.ts` (30 tests).
- 27 Nov. `src/App.svelte` rewritten on the run; Home ported from the picked page's 1E; a stub for each of the nine steps and the scorecard, each under the contract in spec 3. Old screens, components, tokens and Bowlby One removed.
- 27 Nov. **Named check 3:** Home beside 1E (mock-up left, app right). The sign, bulbs, back-wall rings, podium and lamp, curtains, pelmet, house and button match. Differences: the date is the card's real date (card 43 is Thu 7 Jan with the launch on 26 Nov; the mock-up's "Fri 27 Nov" is its own example); a first-time player gets one line above the button ("Nine quick games against everyone."); DAY is your run, 1 on a fresh device.
- 27 Nov. **The lever** (`src/components/stage/Lever.svelte`, bench board `e`): double or bank is shared by Count, Pair, Sort and Hide and Seek, so it is built once, from picked screen 6. Looked at beside the mock-up: the lamps, lever, slot, arrows and words match; the numbers read ×1 YOUR SCORE · SAFE and ×2 IF RIGHT · WRONG −×1 where the mock-up reads +10 and +20, because scores are hidden until the reveal and run 0 to 100 (ruling 11). Found while testing its throw: a browser ignores `touch-action` on a shape inside an svg, so a drag was cancelled as a scroll; it is now set on the whole drawing (`stage.css`).
- 27 Nov. Checks after the lever: `ci-checks: all passed` · `design-check: pass` · `play-checks: 2 passed`.
- 27 Nov. Checks at the first commit: `ci-checks: all passed` (vitest: 30 new tests in `tests/day.test.ts` with the old suites) · `design-check: pass` · `play-checks: 2 passed`.

## Rulings

Mine, under K03, because he is away. Numbering runs on from G-05 (1 to 7).

8. **The card is all nine steps, every day, in the order of his list.** G-00c's card rotates two events; nothing generates a rotation yet, and his brief lists the screens "in card order". A card of nine is long (each is quick); cutting it to a rotation is one change to `STEPS` in `for-day.ts`.
9. **Home does not choose Dare or Read.** The picked set mixes them on one card (the rules session's R-18), so there is nothing to choose. Home has one button.
10. **Hands and Hunch.** Hands is what your hands did: Count, Repeat, Long jump, Pair, Sort. Hunch is how well you read everyone else: Stop on the open track, Hide and Seek, the graph read, Find yourself, and keep-or-switch's Hunch (R-7) wherever it is offered. The day's points are Hands plus Hunch (R-20: "the day's Points are the sum").
11. **Double or bank on the 0-to-100 scale.** The signed rule pays the base if right and 0 if wrong when you bank. On R-20's scale the base already says how right you were (a Count that is 2 off beats most of the field), so paying 0 for anything short of perfect would empty Count on most days. So: **banking keeps the base whole; doubling is the signed rule,** 2 × base if right, − base if wrong. "Right" is: Count, your final number is exactly the truth; Pair, your pick is the twin; Sort, nothing out of order; Hide and Seek, you beat at least half the field (base 50 or more). His to overrule; the words are in `config/screens.json` "dares".
12. **A step you leave pays nothing** (0 Hands, 0 Hunch) and is told on the next screen, as the old card did.
13. **The graph read** takes one form a day, in turn by card number: Draw, Select, Adjust. It reads plain Stop's field (where everyone stopped against the notch), as the picked page draws it. Select scores 100 or 0.
14. **Find yourself's truth** is the share of the field your Hands so far beats, over the Hands steps you have played (G-00d Q4: "the truth is your Hands share beaten").
15. **The simulated field's day** (`fieldDay`) scores every simulated player on every step by the same functions as you, so "better than N in 100 today" has something to stand against. Where the old crowd model has no record (how they do on Select and Adjust, how often they dare) the numbers are made up in `config/screens.json` "sim". They take no doubles.
16. **`config/games.json` is not touched.** The stand-ins' numbers are in `config/screens.json`, because the rules session is editing `games.json` and I may not touch a signed rule's numbers. They move across when its work is merged.
17. **Count keeps keep-or-switch and double or bank,** as his brief and the picked page say. The rules session's R-23 (a look at five others' answers on half the days, replacing keep-or-switch on Count) has no drawn screen and is not on this branch; it is left for him.
18. **DAY n on Home is your run:** the streak so far, counting today. The mock-up's "DAY 12" has no other source.
19. **The peekers line on a simulated field is two random groups.** The rules session models peekers who follow yesterday's gaps; that is not on this branch. Here a share of simulated players are flagged as peekers and play the same, so the line is true to its numbers but the gap between the groups is chance. It says "simulated crowd".

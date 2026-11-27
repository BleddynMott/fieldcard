# G-12 Pair as one pick

## Restart point (update after every step)

- **Done:** Pair is built in the look: Ready, play (tap the twin of the lit shadow, Lock in), the four with keep or switch, double or bank on the shared lever, and a reveal on the same shadow screen. Rules helpers, their tests and the play test are in. Checks are in the Log.
- **Next:** his rulings on 79 (a double on Pair cannot lose) and 72 (the kit as beads). Nothing else is open in this task.
- **Rulings:** 70 to 79, below. The one to read first is 79.
- **How to look at it:** `VITE_PREVIEW=1 npx vite --port 5312 --strictPort`, then `http://localhost:5312/?card=43&at=pair`.

Size: project, and why: it is a screen with scoring (never trivial), a rule on what makes two shapes the same, and a stored result. No interview (he is away): the recipe in `tasks/G-06-home.md`, picked screens 10, 11 and 6, G-06 spec 4 and rulings 7, 10, 11, and R-22, R-7 and R-11 as coded are the spec.

## Spec

1. **Play.** A shadow screen of twelve cut-outs on rods (picked screen 10). One is lit by the game, in cream. You tap its twin: your pick lights yellow. Lock in makes it your blind answer. No wrong-tap penalty, no second try. The time from the shapes showing to Lock in is part of the score.
2. **Only the true twin looks like the lit shape.** The signed board has three features (form, kit, style); all three show in shadow.
3. **The four** (picked screen 11): four of the crowd, seeded by card and your own key, hold their cards up in a small house; their picks are teal rings on the screen with one small card a person; the title is a fact from those four. If their majority is not your pick: Keep mine, or Switch.
4. **Double or bank** on the shared lever (picked screen 6), with Pair's tag and a title.
5. **A reveal** on the same screen: the twin in the truth's white ring, your pick yellow, one fact line from the day's field, the big number with its caption, SIMULATED CROWD, Next.
6. **Scoring comes from the rules only.** base = `pairPickScore(blindRight, ms, pairField(card).ms)`; right = `rightFor('pair', { twin: blindRight })`; points = `dared(base, right, choice)`; Hunch from keep or switch = `meetHunch(blind, crowd, kept or switched, twin, pickDistance)`; stored with `stepResult('pair', points, { extraHunch, dares, play: { blind, ms, four, crowd, kept, choice } })`. Switching cannot buy the score.

## Named checks, fixed before work

1. Play beside `t10`, the four beside `t11`, and the lever with Pair's tag and title beside `t6`, at 390 by 720, looked at. The Log says what matches and what differs and why. Ready and the reveal have no mock-up; they are looked at beside `t10` and `t11`.
2. `tests/browser/pair.play.mjs` plays from Ready to Next on at least three cards: the twin on one and a wrong shape on another, keep on one and switch on another where offered, bank on one and double on another.
3. `tests/pair.test.ts`: worked examples by hand for every rule function added; over 60 cards the same output twice and in range; over 60 cards every shape's drawn look (form, beads, style) is unique except for the pair.
4. In the play test the stored result equals `stepResult` of `pairPickScore`, `rightFor`, `dared` and `meetHunch` recomputed in Node from the stored `play` record; the four in the record equal `pairMeet` for the same key.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5312 bash scripts/play-checks.sh` pass; last lines cited.
6. One fresh-context review (CLAUDE.md line 4), graded against this spec, the recipe, the picked page and `DESIGN.md`; told to report everything; CI first.

Signed:
Merge:
User can now: play Pair in the studio look: press Ready, tap the twin of the lit shadow and lock it in, see what four of the crowd tapped and keep or switch, throw the lever to bank or double, and see the twin ringed with the score.

## Log

- 27 Nov. Worktree was at `e0891e4`; fast-forwarded to `g02-card` `48d19a3` as the brief said. `npm ci`. Read the recipe, G-05, `DESIGN.md`, G-04, the shared pieces and the picked page's `shape10` and `pair10`. Wrote the spec and checks above before any code.
- 27 Nov. **Rules** (`src/lib/rules/for-pair.ts`, added below what was there; nothing existing changed): `pairLook`, `lookKey`, `lookName`, `pairMeet`, `fourTally`, `pairFound`. **Tests** `tests/pair.test.ts`, 11 tests. `tests/day.test.ts` still passes (30).
- 27 Nov. **Screen.** `src/screens/Pair.svelte` (the stub replaced whole); `src/components/pair/Scrim.svelte` (the shadow screen, from `pair10`), `Cutout.svelte` (one cut-out, from `shape10`, with its beads), `key.ts` (your key for the four). No token added: the scrim's paints were already tokens.
- 27 Nov. **Named check 1, looked at side by side** (mock-up left, app right, card 43):
  - **Play against `t10`.** Matches: the scrim and its folds, the orange wash, the top shade and sill, the frame, the cut-outs' forms and styles and their soft edge, the rods (top row from above, the rest from below), your pick lit yellow from behind, the curtains, the apron and its glow, the heads with the orange rim, the tag, the title's place and size, Lock in. Differs: the words ("Find the twin." / "One shadow is lit. Tap its twin.", R-22 and ruling 70); one shape is lit in cream with a cream ring (the game's question; the mock-up predates R-22); beads on the rods (ruling 72); the board is the day's real one, so shapes repeat with one feature changed, where the mock-up's twelve are a hand-picked set; the title is 28 where the mock-up is 29 (the nearest token).
  - **The four against `t11`.** Matches: the teal rings with small teal cards above them, the two-line title in its place, the small house of ten columns with four cards up in the front row, Keep mine in yellow and Switch in cream. Differs: the crowd's answer is the bright ring with a glow and the four's other picks are dimmer rings (ruling 75; the mock-up draws both alike); the numbers are the day's (card 43 for a fresh key showed "All four chose another one."); the people in the seats are seeded differently, so their tops and hair differ.
  - **The lever against `t6`.** Matches: everything the shared lever draws. Differs: Pair's tag and orange light; the title is two lines, "Sure your tap was the twin?" (ruling 76); ×1 and ×2 where the mock-up says +10 and +20 (the shared piece, G-06 ruling 11).
  - **Ready** (no mock-up): the same screen with no cut-outs up and one button. **The reveal** (no mock-up): the play screen with the white ring on the twin, a one-line title of 25, the score at the left and Next at the right as on the other reveals. First pass found the sub line running to the curtain when it said "Doubled." as well; "Doubled" moved into the caption. The game's lamp behind the lit shape was near white; it is now the warm bulb colour so white stays the truth's.
- 27 Nov. **Named checks 2 and 4.** `tests/browser/pair.play.mjs` plays four cards by tap (cards 20, 21, 22, 27 for the test's key): the twin with the four agreeing, banked (98 Hands); a wrong shape, switched, doubled (0 Hands, 0 Hunch); a wrong shape, kept, banked (0 Hands, −1 Hunch); the twin with the four disagreeing, kept, doubled (200 Hands, +2 Hunch). It loads the rules in Node through Vite (no new dependency), works out the twin, the four and the score there, and compares the whole stored result.
- 27 Nov. **Named check 5.**
  - `bash scripts/ci-checks.sh`: **fails in this worktree at "pre-commit is switched on"**, before the task's checks, with `FAIL pre-commit is off`. The repository's hooks path is set to the main checkout's `.githooks` by its full path, and the script wants the text `.githooks`. The hook is on (it refused two of my commands). I did not change the setting: it is shared with the main checkout and the secrets hook refuses any command that names it.
  - `CI=1 bash scripts/ci-checks.sh` (what CI runs; it skips that local-only line and the home copy of the method lines): `ci-checks: all passed` (vitest: 187 tests in 8 files; svelte-check 0 errors; build; lockfile audit).
  - `bash scripts/design-check.sh`: `design-check: pass`.
  - `PLAY_PORT=5312 bash scripts/play-checks.sh`: `play-checks: 3 passed`.

## For the shared pieces

Nothing shared was edited. What I composed round, for whoever owns them:

1. **`Title`**: under a two-line title the sub line sits at about y 142. Pair's screen starts at y 128, so the reveal uses a one-line title of 25 to keep its sub line clear.
2. **`Score`**: always yellow. A loss should be `--lose` with its number (`DESIGN.md`); Pair can never go below 0 (ruling 79), so it did not bite here. Sort, Count and Hide and Seek will need it.
3. **`Lever`**: says "WRONG −×1". On Pair that is always nothing lost (ruling 79).
4. **`App.svelte` passes no player key.** R-11 needs one. Mine is `src/components/pair/key.ts` (ruling 73); Count's look at five (R-23) will want the same key, so it should move to `src/lib/` when someone owns it.
5. **No shared way for a play test to load the rules in Node.** Mine uses Vite's `ssrLoadModule` inside the test; if other play tests do the same it belongs in `tests/browser/cdp.mjs`.
6. **`scripts/ci-checks.sh` cannot pass in a worktree** while the hooks path is the main checkout's full path (Log, check 5).

## Rulings

Mine, under K03, because he is away. All reversible; his to overrule by number.

70. **Words, and a tap does not lock.** "Find the twin." and "One shadow is lit. Tap its twin." (12 words with Lock in). A tap lights your pick yellow and you may move it; Lock in makes it your blind answer and stops the clock. Why: the mock-up has the button, the targets are small, and with no second try a slip of the finger would cost the whole game. Nothing is shown before you lock, so moving the pick is not a second try. The lit shape is the game's, in cream with a cream ring; yellow is only you.
71. **Ready first.** The cut-outs are not up until you press Ready, and the clock runs from then (`onstart` fires there). Why: time is the score, so reading the instructions must not cost points; the old Pair did the same. It is one state the mock-ups do not draw.
72. **The kit is beads on the rod: none, one, two or three,** threaded next to the cut-out. Why: a shadow has no colour; the form and the style already use the shape's outline and its inside, so the kit has to be outside the shape; beads are counted at a glance, sit on something the mock-up already draws, and belong to a rod puppet. Rejected: size (four sizes do not read apart), more rods (they cross the rows below), a notch (lost on an outline). `pairLook` throws for a form, style or kit with no drawing, and the test checks all 48 looks differ and that over 60 cards only the twin looks like the lit shape.
73. **Your key for the four is a random name made once on the device** and kept in its storage as `fieldcard:player-key`; where storage is refused it lasts as long as the page. Why: there are no accounts, and R-11 only needs the four to be yours and the same on a reload. It names nobody and is sent nowhere.
74. **When the four's majority is your pick the step is still shown, without the choice:** the rings, the cards, the title ("All four chose yours.") and one button, Carry on. Why: seeing the crowd is the point of the step and it bears on double or bank; skipping it would tell you less on the days you agree. Hunch is 0, as `meetHunch` says.
75. **The crowd's answer is the bright ring; the four's other picks are dimmer rings.** Why: Switch must have one target, and a split four (the tie goes to the first drawn, `majority`) would otherwise show two equal rings.
76. **The lever asks "Sure your tap was the twin?"**, not "Sure it's the twin?". Why: the double is judged on your blind tap (spec 6), so after a switch "it" would point at the wrong shape.
77. **The reveal, minimal, on the same screen.** The twin gets the white ring; the lit shape keeps its cream ring; your final pick is yellow; if you switched, your first tap is a dashed ghost marked SAID. No teal on the reveal: the crowd is the fact line, "N in 100 found it." (`pairFound`: the share of the field whose blind tap was the twin). The line under it says "Found in 4.2 s." or "Your tap missed.", and "Kept: Hunch +2." or "Switched: Hunch 0." when keep or switch was offered. The big number is your Hands for Pair after the lever, captioned OF 100, or DOUBLED · OF 200. At most 15 words.
78. **Six small functions added to `for-pair.ts`,** all pure, seeded and tested, none changing an existing number: `pairLook`, `lookKey`, `lookName` (what a cut-out shows and how it is read out), `pairMeet` (the four for a key, their taps, their majority, from `fourFor` and `majority`), `fourTally` (the title's counts), `pairFound` (the reveal's fact). Why: a screen may not compute a share or decide what looks the same.
79. **Left for him: on Pair a double cannot lose.** A wrong tap scores 0, and a wrong double takes away the base, which is 0. So doubling is never worse than banking and the lever is not a real choice here. I changed nothing: it follows from G-06 ruling 11 with R-22, and `for-day.ts` is not mine. Two ways out: a wrong double on Pair costs a fixed stake, or Pair has no lever. Also his: keep or switch pays +2, −1 or 0 Hunch (the signed `rules.meet`) beside a Hands of up to 200, so it barely moves the day.

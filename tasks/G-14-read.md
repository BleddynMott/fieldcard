# G-14 The graph read: Draw and its reveal, Select, Adjust

## Restart point (update after every step)

- **Done:** all three forms and their reveals, in `src/screens/Read.svelte` and `src/components/read/`; the read's own rules in `src/lib/rules/for-read.ts`; 21 unit tests; the play test. Named checks 1 to 5 run (Log); the review is in the Log when it lands.
- **Next:** his rulings on 90 to 99, most of all 94 (which way the drawn line runs) and 95 (the line under the fact line).
- **Rulings:** 90 to 99, at the bottom. No token was added: the look's tokens already held the drawn line's two widths and the balcony's paint.
- **How to look at it:** `VITE_PREVIEW=1 npx vite --port 5314 --strictPort`, then `/?card=43&at=read` (Draw), `/?card=44&at=read` (Select), `/?card=45&at=read` (Adjust). The form follows the card number (`readForm`).

Size: project, and why: it scores a step of the card (scoring is never trivial) and draws four picked screens and two reveals that were never drawn. No interview (he is away): the picked page (16a, 16b, 17, 18), G-06's spec 4 and rulings 7, 10 and 13, G-04 ruling 35 and G-02b's Q3 rules are the spec.

## Spec

1. **One form a day,** `readForm(card)`: Draw, Select or Adjust. All three are about one pile: where everyone stopped on plain Stop against its notch, `readPile(card)`, 12 bins from 12% of the track early (left) to 12% late (right), the notch in the middle.
2. **The house is the graph** (G-04 ruling 35): a bin's share is cards up in its column, scaled so the tallest column fills the rows. The bulb bar above is the track, with the notch's ring.
3. **Draw** (16a): the seats are dark; you drag across the house to draw where the cards will be; Done is off until there is a drawing. Score: `drawResult(strokeToBins(stroke), real, everyone)`, with everyone as `fieldDay` builds them. **Reveal** (16b): the cards go up, everyone's average drawing is a faint teal line, yours is dashed yellow, a fact line from the pile, the score, Next.
4. **Select** (17): two crowds, upstairs and downstairs, from `selectPiles`; one is made up. Tap one, confirm. Score: `selectScore`. A minimal reveal on the same picture.
5. **Adjust** (18): the crowd is shown `adjustShift(card)` bins out of place; the lamp on the rail slides it, a bin a step, up to `maxShift` either way; Done. Score: `adjustScore(shift, slide)`. A minimal reveal on the same picture.
6. **Every form stores** `stepResult('read', points, { play: { form, ... } })`; points are Hunch. No score, share or "right" is computed in a screen or a component.

## Named checks, fixed before work

1. Each state beside its mock-up at 390 by 720, looked at: t16a (Draw, with a stroke drawn), t16b (Draw's reveal), t17 (Select), t18 (Adjust); and the two reveals that have no mock-up (Select, Adjust) looked at on their own. The Log says, state by state, what matches and what differs and why.
2. `tests/browser/read.play.mjs` plays all three forms (cards 43 Draw, 44 Select, 45 Adjust, and 46 as a second Draw): draws a stroke by drag and presses Done; taps a crowd and confirms; slides the lamp by drag and presses Done; reaches Next on each and the next step after it.
3. `tests/for-read.test.ts` (vitest) covers every function added in `src/lib/rules/for-read.ts` and `src/components/read/geometry.ts`: worked examples by hand (bins to columns and cards, the stroke's screen-to-rule units), and over 60 cards the same output twice and in range.
4. The play test recomputes each stored score in Node from the `play` record with the signed rules alone (`strokeToBins` + `drawResult` + `simulatedDrawings`; `selectPiles` + `selectScore`; `adjustShift` + `adjustScore`) and it equals what the screen stored.
5. `bash scripts/ci-checks.sh`, `bash scripts/design-check.sh` and `PLAY_PORT=5314 bash scripts/play-checks.sh` pass; last lines cited.
6. One fresh-context review, graded against this spec, the picked page and `DESIGN.md`; told to report everything; CI first.

Signed:
Merge:
User can now: play the day's graph read in the look: draw the crowd across the dark seats, or pick the real crowd of two, or slide the crowd into place; then see the truth go up in the house with a score that says what it is.

## Log

- 27 Nov. Spec and named checks written first. Then `for-read.ts` (the day's setup, share to cards, the painted line and its stroke, the fact line's number, the three scores as the signed rules give them), `geometry.ts` (12 bins in the house, screen to rule units, the picked page's `line10`), one component a form, `Read.svelte`.
- 27 Nov. **Named check 1, looked at side by side** (mock-up left, app right, 390 by 720; cards 43, 44, 45):
  - **t16a Draw.** Matches: tag, title and line under it, the top stage, the dark bulb bar and the notch's ring, the dark house, the thick yellow line with its glow and pen tip, Done. Differs: 12 bulbs and 12 columns, centred, where the mock-up has 13 (ruling 90), so the ring is round the two middle bulbs, not three off-centre; a faint yellow light lies between the stage and the line (ruling 94); the line is the one the test drew, not the mock-up's.
  - **t16b Draw's reveal.** Matches: the fact line as the title, cards up, the faint teal line, your line thinner and dashed with its glow, the score and its caption, SIMULATED CROWD, Next. Differs: the line under the title is "Everyone's guess matched 82." in teal, not the mock-up's why line (ruling 95); card 43's crowd stopped early, so the title reads "79% stopped early."; everyone's line sits a row or so off the seats at the edges because the simulated drawings never go to nothing there; a line taller than the house stops at its last row.
  - **t17 Select.** Matches: title, the strip of stage with the smaller bulb bar and ring, upstairs of four rows, the balcony front with its brass and dim bulbs, downstairs of four rows, ONE IS MADE UP. Differs: 12 columns (ruling 90); the piles are card 44's. Not in the mock-up: once a crowd is tapped it gets a yellow frame and light, the other dims, and the caption gives way to a button, "Downstairs is real" (ruling 92).
  - **t18 Adjust.** Matches: the two-line title, bulb bar and ring, the house of seven rows with the crowd off to one side, the rail, the knob lamp and its glow, the arrows, Done. Differs: the rail has seven bulbs, one a stop, where the mock-up has fifteen for show (ruling 98); 12 columns.
  - **Select's reveal and Adjust's reveal** have no mock-up; looked at on their own. Select: the real crowd in a white frame, the made-up one in the dark, your yellow frame where you picked, "88% stopped late." and "Downstairs was the real crowd.", 100, Next. Adjust: the cards in their true place, your dashed line where you left them marked SAID, "77% stopped late." and "You were 3 seats out.", 0, Next. First pass had the captions run to the screen's edge and the score over the lower frame; both shortened.
- 27 Nov. **Named checks 2 and 4:** `tests/browser/read.play.mjs` plays Draw on cards 43 and 46 (a drag left to right and one right to left), Select on 44 (once each crowd, changing its mind first), Adjust on 45 (dragging the lamp into place, and two seats past it; the arrows to the rail's end). Each stored score is worked out again in Node from the `play` record with `read.ts` and `fields.ts` loaded through Vite, and equals it: draw 78 and 66, select 0 and 100, adjust 100 and 33.
- 27 Nov. **Named check 3:** `tests/for-read.test.ts`, 21 tests.
- 27 Nov. **Named check 5:** `design-check: pass` · `play-checks: 3 passed` · `ci-checks.sh` as CI runs it (`CI=1`): `ci-checks: all passed` (197 tests). **Run plainly in this worktree it stops at "pre-commit is switched on"**: the repo's `core.hooksPath` is the main checkout's `.githooks` as a full path, and the script wants the literal `.githooks`. The hook is on (it is what refused my look at the setting); the line is wrong for a worktree, and changing git's settings is not mine to do.

## Rulings

Mine, under K03, because he is away. All reversible; his to overrule by number.

90. **Twelve bins sit in twelve columns, centred,** with a bulb bar of twelve; the house keeps one dark seat at each side. The notch is the join of the two middle bins, so its ring goes round the two middle bulbs and stands in the middle of the stage. The rule's 12 is not changed; the mock-up's 13 columns and three-bulb ring were for the look.
91. **A share becomes cards to the nearest card, the tallest column filling the rows.** A column with too few people for half a card shows none (the Stop reveal's `columns` shows at least one; here an honest shape matters more, because the shape is the question). Select's two crowds share one scale, since both are the same number of people.
92. **Select: the rule's left pile is upstairs, its right downstairs. A tap picks, a button confirms** ("Upstairs is real"), and you can change your mind until you press it: a slip of the thumb should not cost a once-a-day step.
93. **Your line is kept as one height a column: where the line last passed over it.** Drawing over a column replaces it, so a line can be mended. The stroke stored and scored is those points, and the line on screen is the rule's own reading of them (gaps filled, nothing outside), so what you see is what is scored.
94. **The line runs down the house, not up: further from the stage is more people.** The brief said "a higher line means more people"; the picked page draws it the other way, and it has to be that way for the house to be the graph (cards fill from the front row back). So that nobody draws a hill upside down, a faint yellow light lies between the stage and your line while you draw. If he wants the hill to point up, it is one line in `geometry.ts` (`toRule`) and the reveal would no longer sit on the cards.
95. **On the reveal every line is on the cards' scale** (a share as rows), so your line is redrawn there: the score compares shapes, and a line drawn shallow or deep scores the same. **The mock-up's why line is left out; nothing generates one.** In its place, in teal, "Everyone's guess matched N." (what the average drawing scores), which names the teal line. The badge (`drawResult().badge`) is stored nowhere and not shown.
96. **Play begins at your first touch,** not when the screen opens: the screens give nothing away that a reload could use (the piles are the same every time), so opening and leaving does not spend the step.
97. **Select's reveal:** a white frame on the real crowd (the truth), the made-up crowd in the dark, your yellow frame where you picked, the fact line, the score. **If `selectPiles` cannot make a fake that day** (it throws by design; none of cards 1 to 400 does) the form is Draw. `fieldDay` would still score the field on Select that day; left as it is, since `for-day.ts` is not mine. With no field at all the screen says so and pays 0.
98. **Adjust: the rail has seven stops, one a seat, and the lamp moves 45 for a seat** so the stops are a thumb apart. The arrows can be tapped, the lamp dragged, and the arrow keys work. Done is on from the start (leaving the crowd where it stands is an answer). **Its reveal:** the cards settle in their true place and your dashed line shows where you left them, marked SAID (`DESIGN.md` state marks), with "You were 2 seats out."
99. **Words.** The tag is STOP, as drawn (the game it reads). Every reveal's title is the fact line from the pile ("61% stopped late."; "Half stopped late." at 50). Captions: IN 100 MATCHED · OF 100 · ALL OR NONE · OF 100 · BY SEATS OUT, each followed by SIMULATED CROWD. Counted: 9 to 12 words on the play screens, 11 to 13 on the reveals.

## Left open

- **The read is about plain Stop and its notch, but today's player played the open track, which has no notch** (G-06 ruling 13). The question "where did everyone stop?" is about a game he did not see today. His to rule; nothing here depends on it.
- **Drawing has no keyboard way.** Select and Adjust can be played by key.

## For the shared pieces

- **`Title`** has a line under it in cream or yellow only; Draw's reveal needs it in teal, so that one line is written in `Draw.svelte`.
- **`Score`'s caption** has room for about 22 letters before SIMULATED CROWD reaches the edge; nothing says so.
- **`scripts/ci-checks.sh`** fails in any worktree at "pre-commit is switched on" (see the Log).
- **A reveal's marks in order** (`Mark.svelte` here: a fade a step apart) would be better shared; every screen's reveal needs it.

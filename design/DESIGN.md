# Fieldcard design

**Pick:** the studio, an old mechanical theatre (27 Nov 2026, `PICK.md`). Picked screens: `directions/look-g04-picked.html` (27 screens). Every value lives in `tokens.css`; build code uses `var(--…)` only. Shared pieces: `src/components/stage/`.

**The look in one line:** dark first, and light is the picture. One big thing you touch on each screen, and it moves like a machine. You are yellow. The crowd is teal cards, one a person. Each game has its own stage light.

## The design language (G-04 ruling 26 and "the aim")

1. You are in the house and the stage is ahead. The crowd is there in the dark, between you and it.
2. Every new thing is a machine that stands on the stage floor, hangs in it or is set into the stage front. Never a flat panel.
3. It casts a shadow, and its light falls on the floor, the back cloth and its neighbours. It behaves like a machine: lamps click on, flaps turn, a lamp slides on its rail, a lever throws.
4. Nothing is on screen that is not used. Aim for the same thing as the screens he liked; do not copy their parts.

## Names, marks, stage lights

| game or step | its mark (the machine) | stage light |
|---|---|---|
| Fieldcard · Home | the lit sign; your lamp on a podium in the spot | `--beam`, `--wall-ring` |
| Stop (the open track) | one lit bulb running along the bulb bar; its beam down the seats | `--stop` rose |
| The peek (on Stop) | yesterday's cards up, dimmed, and the word YESTERDAY | `--stop`, `--crowd` |
| Count | your lamp on a rail of bulbs, and the flap number | `--count` blue |
| Keep or switch (Count, Pair) | the crowd's ring on the rail or the screen; two buttons, keep is yellow | the game's |
| Double or bank (Pair only: one lever a day, G-20 ruling 178) | one lever; its lamps say what bank and double pay, right and wrong | the game's |
| Repeat · bank or go on | a wall of nine lamps; one big flap number over the crowd | `--repeat` green |
| Long jump | a light running down the stage to its lit edge | `--jump` red |
| Hide · Seek | painted scenery on a dark stage; your light behind a piece; the follow spot | `--hide` indigo |
| Pair · the four | a shadow screen of cut-outs on rods; your pick lit from behind | `--pair` orange |
| INK (G-20) | a colour word painted on a pale board; four ink lamps under the thumb (`--ink-red`, `--ink-blue`, `--ink-green`, `--ink-orange`: four games' colours as paint, never a state); the guess on Find's dial or the house as the graph | `--ink` pale lilac |
| Off the card since G-20: Sort · the graph read | five pools on a grey curtain; the house is the graph (Draw, Select, Adjust) | `--sort` violet; the game it reads |
| Find yourself | the meter: a dial of bulbs and your needle, LAST to BEST | `--find` cool white |
| Scorecard | the curtain down, the sign's number, one footlight a game in its light | each game's |
| G-18 marks (S1, H2, J2, FL1, FL3) | every game opens on its sign on chains (its footlight's name, ACT II · 2 OF 3) with its rule one line by the thumb; a small footlight a game in acts of 3, 3 and 2 on every stage edge (eight since G-20), Home and the interval too, this game ringed white, played ones with what they paid; an interval curtain after acts I and II (INTERVAL, the act's games as the scorecard's footlights, points so far); a result as points, a small dial LAST to BEST and one line (Hide and Seek, Long jump); a small plate on the thing a number is about | `--amber`, `--you`, `--crowd`, each game's |

## State marks

- You: `--you` yellow, always, and what you have won: your bulb, lamp, card, line, number. Nothing else is yellow.
- Everyone else: `--crowd` teal cards, one a person; their answer is a teal ring. Never a number in a caption only.
- The truth: `--truth`, a white ring or a white beam. A loss: `--lose`, always with its number ("WRONG −10"). A game's stage light is its wash, its tag and its footlight, never a state or a person.
- Where you said and where you came: a dashed ghost marked SAID, and the needle where it rests.
- Every reveal that uses the simulated field says SIMULATED CROWD under its score. Share text is words and numbers only.

## Do

1. One job per screen: one question, one gesture, one reveal, one fact line.
2. Build every fact line from the day's numbers ("61% stopped late"). One line of why may follow it.
3. Call other players "everyone" or "the crowd".
4. Show the stake as a thing (lamps that would light, a flap number that would go), and reveal on the picture the player answered on.
5. Keep to the word budget: 20 words on a play screen, 25 on a reveal, 50 on the scorecard. Numbers and the game's name do not count.

## Don't

1. Don't use the word "readers", or show any score without a sentence saying what it means.
2. Don't show more than four marks in one reveal: the truth, everyone's play, everyone's guesses, and you (your guess and your result). Build them in that order.
3. Don't use a stage light for a state or a person, or `--you`, `--crowd`, `--truth` and `--lose` for anything but their meaning.
4. Don't add a colour, typeface, size, line or duration outside `tokens.css`.
5. Don't add props (stands, wires, cabinets) or a panel inside a panel. Don't restyle a screen outside the task that owns it.

## Notes

- A screen is one drawing, 390 by 720, scaled to the phone. Where a lamp stands in it is geometry and lives in its component; type sizes round to the nearest token, halfway up. Bungee (titles, buttons), Outfit 600 and 800 (sentences) and Doto 900 (numbers, tags) are self-hosted. Motion tokens were set by the agent, not taken from the still mock-ups. Everything is inline SVG; no image files.

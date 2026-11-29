# G-21 Sound, bold: the listening page again, in Krillion's way, then build his pick

## Restart point (update after every step)

- **Done:** his words of 29 Nov recorded; Krillion's sound read from its own code (below); round 2 of the listening page drawn as `design/directions/sound-g21.html`.
- **Next:** **stopped for his pick** (ruling 186 carried over), and his word on sound files (ruling 196). Nothing of the new sound is built in the app.

Size: project, and why: it replaces every sound on the card, adds a bed under every screen and a crowd on every reveal, and may add the card's first sound files. It takes G-20's Part G over (ruling 194), so G-20 A to F can be signed and merged without it.

## His words, 29 Nov (as written)

> I have tsted teh game and is good, remind me what decisions we need to make. First of all and importnatly, the sounds aren't great. THe tactile sounds aren't quite there in terms of how the design is there and the design language. Also especially the ambience is pretty poor, the crowd and applause sounds like white noise. Get some bolder sounds like krillion does to really add to the game

## What Krillion does (read from krillion.io's own script, 29 Nov)

Fetched its page and scripts; the sound is one small class in one chunk (`14_ryj267zgto.js`). What it is:

- **No sound files and no library.** Web Audio, two makers only: `tone` (one oscillator, sine or triangle, an optional pitch sweep `f0 → f1`, a 3 to 10 ms attack and an exponential fall, an optional low-pass) and `noise` (a white noise burst through a low-pass, optionally swept, and a high-pass). One master gain at 0.75. No compressor, no reverb.
- **Fourteen events**, each two or three layers: `submit` a 1150 Hz sine ping (0.16 s, peak 0.16) · `reject` a 150 → 62 Hz drop with a dull noise thump · `tierline` a triangle chirp 780 → 1560 Hz in 70 ms · `land_small` 140 → 70 Hz and a noise thud · `land_big` 80 → 45 Hz at 0.38, a noise wash falling 900 → 200 Hz, a C5 after 0.15 s · `spare` two notes, C5 G5 · `category` a noise riser and B5 then E6 · `krillion` (the best result) a 60 → 40 Hz boom and the arpeggio G5 B5 D6 G6 · `miss` 220 → 52 Hz · `tick` a double 880 Hz blip · `surface` noise rising 300 → 3000 Hz with a tone 80 → 600 Hz · `blub` a pitched-random bubble 260 → 720 Hz · `descend` noise falling, 110 → 48 Hz, then G5 and C5.
- **No ambience and no crowd.** Silence between events.

**So "bold" there is:** pitched, musical notes in one key (G and C major), big pitch sweeps that say up is good and down is bad, loud and clean (peaks 0.1 to 0.38, against our clicks' 0.01 to 0.02 out), short, and the theme in the sound (sink, surface, bubble). It is not realistic foley. Round 1 (`sound-g20.html`) went the other way: realistic relays, flaps and cloth, and a crowd made of shaped noise. That noise is what he heard as white noise.

## Spec

**Part A. The listening page, round 2** (`design/directions/sound-g21.html`), on Krillion's lessons and our theatre:
- **The machines as instruments:** each machine keeps its object (lamp, flap, lever, sign on chains, curtain, needle, button) but is played as a pitched, punchy toy: a body (a tuned knock, wood or brass), a click on top so a phone speaker carries it, and a note in the card's key. Two or three options each.
- **Meaning in pitch:** right climbs, wrong falls, a bigger result is more notes and a lower boom.
- **The house, three ways, none of them noise:** silence between bold sounds (Krillion's way), a soft band-organ bed in the key that drops out while you play, or the pit band warming up (a held chord and a slow timpani roll).
- **The crowd, three ways:** a brass sting that grows with how many you beat (one note at 20, a fanfare at 95), crisp claps made one by one with a body, not a noise wash, and both together. Say that a cheering crowd with voices needs recordings.
- Section 0 plays today's five and round 1's picks, to compare.
- Each sound fires on a button press; levels in a table; my pick; what he types.

**Part B. Build his pick** (after he picks): `src/lib/click.ts` gains the picked sounds by object, every level, pitch and duration a `--snd-*` token; each screen's touch fires its object's sound; the bed starts on the first touch, drops while you play, and follows the mute lamp.

## Named checks, fixed before work

1. A: the page rendered in headless Chrome at 1100 wide; every button pressed with no page error; each sound makes audio nodes; one offline render of each machine sound measured for its peak, and the table says what came out. The ear is his.
2. B: `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → `play-checks: N passed`, with a play test that hears each object's sound on its touch. One fresh-context review, CI first.

Signed:
Merge:
User can now:

## Log

- 29 Nov. His words recorded. Krillion's sound read from its code (above).
- 29 Nov. **Part A, round 2 of the listening page: `design/directions/sound-g21.html`.** Nothing in the app changed; the built sound is still G-19's five. Every sound made live with Web Audio in D major (no files, no dependency), fired on `pointerdown`. **Ids:** button **P4** a chunky key · **P5** a woodblock · **P6** a brass push. Lamp **L4** a bell lamp · **L5** a woodblock lamp · **L6** snap and glow (a run climbs D E F♯ A B). Right and wrong **W1** up and down (Krillion's) · **W2** the band: ta-da and a trombone wah-wah · **W3** bell and buzzer. Flap **F4** marimba count · **F5** a clacker board · **F6** slot reels. Lever (Bank and Double) **V4** ratchet and boom · **V5** the comic slide · **V6** signal lever and bell. Sign and curtain (game 1, 4, 8, interval; the sign's note climbs a step a game) **C4** chains and a ta-DA · **C5** a swoop and a timpani · **C6** a drum roll. Needle **N4** up the scale and a boing · **N5** a meter whirr and a ping · **N6** clockwork and a chime. Crowd (slider N) **R4** the pit band: one note under 30 up to a fanfare from 90 · **R5** claps made one person at a time (one from 20, sixteen at 100) and a whistle from 85 · **R6** both. House **A4** silence · **A5** a soft band organ in D that never quite repeats · **A6** the pit band waiting (a held chord every 6 s, a far timpani roll). Section 10 plays one game mixed from chosen ids.
  - **What I saw and heard, by its nodes** (the ear is his): rendered in headless Chrome at 1100 by 900 and looked at; all 61 buttons pressed; **no page error**; every sound button made audio nodes (P4 10, L6 Five 105, W2 24, F4 97, V4 Double 108, C4 72, N4 105, R4 92, R5 about 2,400 at 80, A6 48); the two beds' Settle and Lift read back on a running context: gain 1 → 0.09 settled, → 2.18 lifted, for both A5 and A6; the mixed game ends with the bed lifted (2.20).
  - **Levels, one offline render each, the loudest 50 ms (RMS):** today's press, lamp and tick **0.001 to 0.003** (today's thud 0.096): that is why they sound thin. New single touches 0.026 to 0.060 (about 20 to 30 dB louder), right and wrong 0.07 to 0.10, levers 0.11 to 0.20, the sign 0.07 to 0.15, the interval 0.17 to 0.23, the crowd at 95 0.17 (R4) to 0.19 (R6); claps alone 0.03 to 0.05 (they are short: their loudest sample is 0.32 to 0.37, as loud as a lever). The beds: RMS 0.009 (A5) and 0.012 (A6) over 8 s. Two tuning passes were made on these numbers (runs and stingers were up to 0.95 at their loudest sample; claps were 0.08).
  - Served at `http://192.168.1.78:5173/design/directions/sound-g21.html` (vite on the home network) for his phone. Nothing played on a phone by me.
  - Checks: `ci-checks: all passed` · `design-check: pass`. No review: a design page, as round 1 (check 1 is the page check above).

## Rulings

Mine, under K03. Numbering runs on from G-20 (177 to 193).

194. **G-20's Part G moves here.** G-20 A to F stand on their own; the sound is its own task, so G-20 can be signed and merged while the sound is picked.
195. **Bold means musical and pitched, as Krillion does, not realistic.** Round 1's realistic relays, cloth and noise crowd are dropped as the direction; the objects stay (DESIGN.md: "lamps click on, flaps turn, a lever throws"), played as tuned toys in one key. To overrule: "realistic, but louder".
196. **No sound files yet** (ruling 186 stands until he says). A crowd that cheers with voices cannot be made from noise; round 2 replaces the voices with the pit band and real-sounding claps. To grant: "recordings for the crowd" (then a CC0 crowd and applause, a few hundred kilobytes, with its source and licence in `design/sound/SOURCES.md`).
197. **The house is not noise.** His word: the ambience is the worst of it. Round 2 offers silence, a band-organ bed and the pit band; no room tone or murmur. To overrule: "keep a murmur" (then it needs recordings, ruling 196).

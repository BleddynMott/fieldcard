# G-21 Sound, bold: the listening page again, in Krillion's way, then build his pick

## Restart point (update after every step)

- **Done:** rounds 2 and 3 of the made sounds heard by him. **Round 3 rejected** ("old were better ... very uncanny ... quite harsh"); round 2 (`sound-g21.html`) is the better of the made ones. **Sound files granted** (ruling 200).
- **Next (a new chat, with `G-22-ink-look.md` in the same slice):** Part C below: find recorded sounds in free public libraries for each object, check each licence, and draw a round 4 listening page of real recordings, then stop for his pick. Nothing of the new sound is built in the app.
- **What he has liked so far, to carry into round 4:** A6 (a soft held chord of the pit band under every screen), C6 (a drum roll as the sign comes down, a bell for the game), V6's bell, W3's idea (a bell for right, a buzzer for wrong), F4's idea (the flap number climbing), N6's idea (clockwork and a chime). The look and feel: an old mechanical theatre, grungy, big clunky vintage lamps, flaps that are really tactile, mechanical lever teeth. No claps unless they are real recordings.

Size: project, and why: it replaces every sound on the card, adds a bed under every screen and a crowd on every reveal, and may add the card's first sound files. It takes G-20's Part G over (ruling 194), so G-20 A to F can be signed and merged without it.

## His words, 29 Nov (as written)

> I have tsted teh game and is good, remind me what decisions we need to make. First of all and importnatly, the sounds aren't great. THe tactile sounds aren't quite there in terms of how the design is there and the design language. Also especially the ambience is pretty poor, the crowd and applause sounds like white noise. Get some bolder sounds like krillion does to really add to the game

## His words on round 2, 29 Nov (as written)

> Lamp I want something more like an old railway lam kind of vibe those big clunky vintage lamp. Railway lamp is wrong more like old theatre grungy. W3 is closeset but not quite. Think4 can be more mechanical the flaps are really tactile. Eg v6 is closest but not quite again the bell is good, teeth need to be less electronic more mechanical. C6 is good unless you can get something a bit more matching to the theatre curtains. Again N6 is best o fthe three but still too electronic. Cancel claps as you can't make them well. Think of a good otion. A6 is cool. Overall, I think needs to go closer to the theme and vibe we are aiming for

**My reading:** "Think4" is F4. Kept as he liked them: **A6**, **C6**, **V6's bell**. To move: the lamp to a big clunky old theatre lamp, grungy; W3, F4, V6's teeth and N6 to mechanical; the curtain nearer real theatre curtains; the claps out, with a crowd that is not claps. What made them electronic (mine): round 2's knocks were single oscillators (a triangle wave with a pitch drop), which is a beep with a fast decay. Round 3 makes every impact the way a struck object sounds: a tap into a bank of tuned resonators at the object's own uneven frequencies (iron, steel, brass, card, wood), several impacts per action (contact, bounce, settle), each press a little different, and the new sounds through a little grit (soft saturation, the top above 6.5 kHz rolled off), as old equipment.

## His words on round 3, 29 Nov (as written)

> no let's go into a new chat a s old were better, is trying to create sounds however you are attempting through weird means. Because is very uncanny and really isn't sounds like the proper descriptions you are giving them they are all quite harsh. Ideally we can pull from public free sound libraries or something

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

**Part C. Recorded sounds from free libraries, round 4** (ruling 200). For each object (the button, the lamp, right and wrong, the flap number, the lever, the sign and the curtain, the needle, the crowd on a reveal, the house), two or three real recordings, trimmed short and level-matched, on `design/directions/sound-g21-r4.html` with a Play button each, the round 2 picks he liked beside them to compare. Every file's source page, author and licence go in `design/sound/SOURCES.md`; only licences that allow use in a free and a paid game with no permission asked (CC0 first; otherwise a licence that allows commercial use, its attribution written down). Files kept small (compressed, mono where it does not matter, a few hundred kilobytes for the card in all). Then stop for his pick.

**Part B. Build his pick** (after he picks): `src/lib/click.ts` gains the picked sounds by object, every level, pitch and duration a `--snd-*` token; each screen's touch fires its object's sound; the bed starts on the first touch, drops while you play, and follows the mute lamp.

## Named checks, fixed before work

1. A: the page rendered in headless Chrome at 1100 wide; every button pressed with no page error; each sound makes audio nodes; one offline render of each machine sound measured for its peak, and the table says what came out. The ear is his.
2. C: every file in `SOURCES.md` with its page, author and licence, each licence read on its page that day; the page rendered in headless Chrome, every button played without a page error, each file decoded; the card's total sound weight stated. The ear is his.
3. B: `bash scripts/ci-checks.sh` → `ci-checks: all passed`; `bash scripts/design-check.sh` → `design-check: pass`; `bash scripts/play-checks.sh` → `play-checks: N passed`, with a play test that hears each object's sound on its touch. One fresh-context review, CI first.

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
- 29 Nov. **Round 3 of the listening page: `design/directions/sound-g21-r3.html`** (rulings 198, 199), on his words about round 2. Every new impact is a resonator bank: one-sample taps into band-passes tuned to a material's modes (cast iron, steel, brass, Bakelite, card, tin, wood), Q = π f τ, the tap scaled so a mode rings at its set level; modes detuned 1.5 to 8 % each press. Actions are several impacts (a switch's contact and bounce, a pawl's lift and drop). Creaks are stick-slip tap trains; the arc lamp's crackle is random pops; the buzz is 100 taps a second into a box. New sounds pass a grit bus (70 Hz high-pass, tanh saturation, 6.5 kHz low-pass); the kept A6, C6 and V6's bell go round it, as heard. **Ids:** button **P7** Bakelite push · **P8** a brass key · **P9** a stage-board toggle. Lamp **L7** knife switch and buzz · **L8** rotary switch and the hood ringing · **L9** an arc lamp (crackle, buzz). Right and wrong **W4** the call bell and an armature buzzer · **W5** a desk bell and an iron clank · **W6** bell up, cracked bell down. Flap **F7** station flaps with the motor · **F8** F4's climb on tuned wooden slats, landing on a bell · **F9** tin flaps. Lever **V7** pawl over iron teeth, the thunk, the latch, V6's bell · **V8** V7 with the handle creaking · **V9** heavy frame and its spring. Sign and curtain **C6** kept · **C7** chains and the board; the interval's fly rope creaking, the rings on the rail, the hem landing, a soft roll · **C8** C6 with the chains and the rail. Needle **N7** brass escapement and N6's chime · **N8** a meter's gear train and its pin · **N9** a grandfather clock. Crowd (no claps) **R7** the band alone · **R8** feet stamping on the boards (2 people from 20 to 26 at 100, faster from 60), a wooden rattle from 75, the seats banging up from 90 · **R9** the band and the feet from 40. House **A6** kept · **A7** A6 and far creaks of the building.
  - **What I saw and heard, by its nodes:** headless Chrome at 1100 by 900, looked at; all 56 buttons pressed after a real tap (context running); **no page error**; every sound button made audio nodes (P7 35, L8 78, W4 13, F8 284, V7 114, C7 interval 326, N7 244, R9 372); A6 and A7 settle to 0.09 and lift to 2.18; the mixed game ends lifted (2.20).
  - **Levels, the loudest 50 ms (RMS), after one trim pass** (the first render had lamps at 0.17 to 0.29, levers 0.31 to 0.42, the feet 0.22 to 0.45; each option now carries a trim): buttons 0.045 to 0.054 · lamps 0.079 to 0.086 (runs 0.066 to 0.096) · right and wrong 0.078 to 0.105 · flaps once 0.046 to 0.053, runs 0.065 to 0.111 · levers 0.16 to 0.18 bank, 0.24 to 0.25 double · the sign 0.125 to 0.156, the interval 0.17 to 0.22 · the needle 0.10 · the crowd at 20 / 50 / 75 / 95: R7 0.06 / 0.04 / 0.11 / 0.20, R8 0.06 / 0.11 / 0.21 / 0.25, R9 0.06 / 0.09 / 0.17 / 0.22 · beds RMS 0.011 (A6) and 0.012 (A7). The doubles sit about 0.07 over round 2's V6 (0.18): his bell is the same, the thunk is heavier.
  - Served at `http://192.168.1.78:5173/design/directions/sound-g21-r3.html`. Nothing played on a phone by me.

## Rulings

Mine, under K03. Numbering runs on from G-20 (177 to 193).

194. **G-20's Part G moves here.** G-20 A to F stand on their own; the sound is its own task, so G-20 can be signed and merged while the sound is picked.
195. **Bold means musical and pitched, as Krillion does, not realistic.** Round 1's realistic relays, cloth and noise crowd are dropped as the direction; the objects stay (DESIGN.md: "lamps click on, flaps turn, a lever throws"), played as tuned toys in one key. To overrule: "realistic, but louder".
196. **No sound files yet** (ruling 186 stands until he says). A crowd that cheers with voices cannot be made from noise; round 2 replaces the voices with the pit band and real-sounding claps. To grant: "recordings for the crowd" (then a CC0 crowd and applause, a few hundred kilobytes, with its source and licence in `design/sound/SOURCES.md`).
197. **The house is not noise.** His word: the ambience is the worst of it. Round 2 offers silence, a band-organ bed and the pit band; no room tone or murmur. To overrule: "keep a murmur" (then it needs recordings, ruling 196).
198. **Round 3 (`sound-g21-r3.html`) keeps A6, C6 and V6's bell as he heard them** and redraws only what he named, plus the button (he did not name it; "overall, closer to the theme" covers it). To overrule: name it.
199. **The crowd without claps is the house's own noise that can be made: feet stamping on the wooden floor, the seats banging up for a standing ovation, and a sports-day wooden rattle**, with the pit band or without it. Floors, seats and rattles are struck wood, which resonators make well; claps and voices are not. To overrule: "band only" (R7).
200. **Recorded sound files are granted** (his words of 29 Nov on round 3: "Ideally we can pull from public free sound libraries"). Ruling 196 is replaced. The made sounds (rounds 1 to 3) stop as the way forward; round 2 stays on the page as what to beat. Sources and licences are checked one by one and written down (Part C).

# G-18 Understood at a glance: what each screen is, what a result means, where you are in the card

## Restart point (update after every step)

- **Done:** his words after playing on his phone are recorded below, with my reading of them. Nothing is built.
- **Next:** his answers to the questions at the end of "My reading"; then a short spec and named checks here before any build.
- **Rulings:** none yet (from 160).

Size: project, and why: it changes how every screen explains itself, what a result says, which steps carry the lever, and two games' difficulty numbers in `config/games.json`. The interview is his words below and his answers to my questions.

## His words, 27 Nov, after playing the card on his phone (as written)

> 1)Want a bit more tactility as all the machines and stuff are good, but would be good to have the clicks and stuff; also for the graph drawing one don't undetsand the scale whether up or down is good. Also, the double it says 50 on each of them which I don't really get. Also I think all round results need to be cleraer on what it means. The final score thing doesn't make sense i guessed, it said i was beter tahn 95 but overall said I was only better than 28 so not exactly sure first of all what i was voting on and the result. Overall need a bit of that as each new screne not exactly sure what relates to what, and the overall structure as you progress through should be cleraer. Same as all the numbers everywhere, just need a bit of work related to giving context as making it understoof intuitively. So instructions are immediately obvious and the game is easilty understood. Evenf ro example i opened it up and it immediately said the peek questions, but I didn't know what game it was referring to , and in the game I feel like i naturally ignored the text at the top and coudln't fgiure out what I was meant to be doing. We need to a thorough review of like interaction design and engaging with the app to think most seamelss way to use it, and to get across the structure of sense of spacing. Also the lights game is too easy, should be like 3 lights then 6 lights then 9 lights etc otherwise +1 every time is really borign.

> Then game where the lamp comes forward, slighltly took me by surprise as to what is going on and not sure why i can see everyone along the side. Also doesn't it just mean see how late you can clik without it running or something, is there any other game mechanic. If so I don't really understand it. For example, hide and seek is really interesting, but again the result for it are slightly confusing and don't immediately get that feeling as a result. Also. not sure double or nothing scren needs to be on every one, don't need that. The in order game is too easy. The share card comes up but I can't get rid of it. Stop server to move on

## My reading (mine, not his words; for him to correct)

**What is good and stays:** the machines; Hide and Seek ("really interesting").

**Plain faults, to fix without asking:**
1. The share text on the scorecard cannot be closed.
2. Repeat is too easy: +1 lamp a round is boring. He wants rounds of 3, then 6, then 9. This changes `config/games.json` (Repeat's lengths) on his word.
3. Sort is too easy. Its gap between pool sizes is a number in `config/games.json`.
4. The lever is not wanted on every game. It is on four now.

**The main thing, which needs a design pass before code:**
5. **You open a screen and do not know which game it is or what to do.** The peek question came before he knew what Stop was. He ignored the words at the top. So the instruction has to be where the eye already is (on the machine, by the finger), and each game needs a moment that says "this is the game" before it asks anything of you.
6. **You do not know where you are in the card** or how one screen relates to the next ("the overall structure as you progress through should be clearer", "sense of spacing").
7. **A result does not say what it means.** Every number needs its meaning with it, in the same form on every reveal. Hide and Seek's result "doesn't immediately get that feeling".
8. **The numbers disagree with each other.** Find yourself told him he was better than 95; the scorecard said better than 28. Both are true (the first is Hands only, the second is the whole day against a crowd that never doubles), but nothing says so, so it reads as broken. "Not exactly sure what I was voting on."
9. **Double or bank:** "Sure of 50?" is not understood.
10. **Draw:** he cannot tell whether up or down means more.
11. **Long jump:** it surprised him; he does not know why the crowd stands along the side; and he asks whether there is anything to it beyond "tap as late as you can". There is not: that is the whole game, and the cards are where everyone else took off.
12. **Tactility:** the machines should click. No sound or vibration is built.

## Log

- 27 Nov. Server stopped on his word. His words recorded; nothing built.

## Rulings

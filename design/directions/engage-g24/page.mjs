// Builds design/directions/engage-g24.html: today's screens (screenshots) with each fix drawn over them.
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = '/Users/BleddynM/Developer/daily-game';
const today = JSON.parse(readFileSync(new URL('./today-words.json', import.meta.url)));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- drawing helpers (390 x 720, the app's own frame) ----------
const C = { cream: '#f4ead2', amber: '#ffc531', dark: '#140c12', ink: '#22201c', cyan: '#7fe3ef', red: '#d94a3a', blue: '#4f7fe0', green: '#3fae6c', orange: '#ef8a2e' };
const cover = (x, y, w, h, fill = C.dark, op = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" opacity="${op}"/>`;
// t: counted words (class w); n: not counted (numbers, labels in the picture)
const t = (x, y, s, o = {}) => `<text class="${o.nc ? '' : 'w'}" x="${x}" y="${y}" text-anchor="${o.a ?? 'middle'}" style="font:${o.wt ?? 800} ${o.sz ?? 17}px ${o.f ?? 'Outfit'},sans-serif;fill:${o.fill ?? C.cream};letter-spacing:${o.ls ?? 0}px">${esc(s)}</text>`;
const head = (lines, y = 82) => cover(0, 38, 390, Math.max(112, lines.length * 30 + 30)) + lines.map((l, i) => t(24, y + i * 30, l, { a: 'start', f: 'Bungee', wt: 400, sz: 23 })).join('');
const pill = (x, y, w, label, gold = false, h = 48) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${gold ? C.amber : C.cream}" stroke="#0006" stroke-width="2"/>` + t(x + w / 2, y + h / 2 + 6, label, { f: 'Bungee', wt: 400, sz: 15, fill: C.ink });
const bottom = () => cover(0, 572, 390, 148);
const score = (n, cap, sub = '') => cover(0, 600, 270, 100) + t(24, 662, String(n), { a: 'start', f: 'Doto', wt: 900, sz: 54, fill: C.amber, nc: 1 }) + cap.map((c, i) => t(24 + String(n).length * 34 + 8, 630 + i * 17 + (cap.length === 1 ? 20 : 8), c, { a: 'start', f: 'Doto', wt: 900, sz: 13, fill: C.amber, ls: 1 })).join('') + (sub ? t(24, 690, sub, { a: 'start', sz: 13, fill: C.cream }) : '');
const scoreAbove = (n, after = 'IN 100', extra = '') => cover(0, 590, 272, 110) + t(26, 614, 'BETTER THAN', { a: 'start', f: 'Doto', wt: 900, sz: 14, fill: C.amber, ls: 1 }) + t(24, 668, String(n), { a: 'start', f: 'Doto', wt: 900, sz: 56, fill: C.amber, nc: 1 }) + t(26 + String(n).length * 35 + 8, 668, after, { a: 'start', f: 'Doto', wt: 900, sz: 14, fill: C.amber, ls: 1 }) + (extra ? t(26, 692, extra, { a: 'start', f: 'Doto', wt: 900, sz: 13, fill: C.cream, ls: 1 }) : '');
const next = () => cover(262, 596, 128, 110) + pill(280, 630, 98, 'NEXT', false, 52);
const curtains = () => {
  let s = `<defs><linearGradient id="fold" x1="0" x2="1"><stop offset="0" stop-color="#5a0d14"/><stop offset=".45" stop-color="#b3212c"/><stop offset=".6" stop-color="#c9353c"/><stop offset="1" stop-color="#5a0d14"/></linearGradient></defs>`;
  for (let x = 0; x < 390; x += 39) s += `<rect x="${x}" y="0" width="40" height="720" fill="url(#fold)"/>`;
  return s + `<rect x="0" y="0" width="390" height="26" fill="#6e1219"/><path d="M0 26 Q 32 54 65 26 Q 97 54 130 26 Q 162 54 195 26 Q 227 54 260 26 Q 292 54 325 26 Q 357 54 390 26 Z" fill="#8f1a22"/>`;
};
// the instruction card over closed curtains: name, picture, line(s), Ready (and an optional second button)
const card = (name, lines, pic = '', second = '') => curtains() +
  `<rect x="28" y="96" width="334" height="456" rx="14" fill="#1a1016" stroke="#c9a45c" stroke-width="3"/>` +
  Array.from({ length: 16 }, (_, i) => `<circle cx="${44 + i * 20.1}" cy="110" r="3" fill="${C.amber}"/><circle cx="${44 + i * 20.1}" cy="538" r="3" fill="${C.amber}"/>`).join('') +
  t(195, 166, name, { f: 'Bungee', wt: 400, sz: name.length > 9 ? 30 : 40 }) + pic +
  lines.map((l, i) => t(195, 474 + i * 27 - (lines.length - 1) * 13, l, { sz: 21 })).join('') +
  (second ? pill(45, 576, 300, second, false, 40) + pill(45, 628, 300, 'READY', true) : pill(45, 620, 300, 'READY', true));
const lamp = (x, y, fill, r = 24) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#8a6a2e"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 3.5}" fill="#fff6"/>`;
const tick = (x, y, ok) => ok ? `<path d="M${x - 9} ${y} l7 8 l13 -16" stroke="${C.green}" stroke-width="5" fill="none"/>` : `<path d="M${x - 8} ${y - 8} l16 16 M${x + 8} ${y - 8} l-16 16" stroke="${C.red}" stroke-width="5"/>`;
const finger = (x, y) => `<path d="M${x} ${y} q-4 -26 4 -30 q8 0 6 18 l14 -4 q10 0 8 12 l-6 24 h-28 z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`;
const PIC = {
  stop: (() => { const h = [5, 7, 4, 6, 1, 5, 8, 6, 3]; let s = ''; h.forEach((n, i) => { const x = 75 + i * 30; s += `<circle cx="${x}" cy="222" r="9" fill="${i === 4 ? C.amber : '#5a4a3a'}"/>`; for (let k = 0; k < n; k++) s += `<rect x="${x - 5}" y="${244 + k * 14}" width="10" height="10" rx="2" fill="${C.cyan}"/>`; }); return s + `<path d="M195 232 l-18 140 h36 z" fill="${C.amber}" opacity=".35"/>` + finger(255, 380); })(),
  count: `<g transform="translate(140 220)"><circle cx="0" cy="0" r="16" fill="#fff" /><rect x="-16" y="18" width="32" height="70" rx="14" fill="#fff"/><circle cx="0" cy="0" r="30" fill="#fff" opacity=".18"/></g><g transform="translate(250 220)"><circle cx="0" cy="0" r="16" fill="#3a3040"/><rect x="-16" y="18" width="32" height="70" rx="14" fill="#3a3040"/></g>` + t(140, 350, '1', { f: 'Bungee', wt: 400, sz: 34, fill: C.amber, nc: 1 }) + tick(250, 340, false),
  repeat: [0, 1, 2].map((i) => lamp(105 + i * 90, 270, i === 1 ? '#e8f7c0' : '#1f4a3a', 30) + t(105 + i * 90, 340, String([2, 1, 3][i]), { f: 'Bungee', wt: 400, sz: 26, fill: C.amber, nc: 1 })).join(''),
  jump: `<path d="M150 200 L240 200 L300 390 L90 390 Z" fill="#2a1a20" stroke="#e8c070" stroke-dasharray="3 7" stroke-width="3"/><rect x="84" y="384" width="222" height="7" fill="${C.red}"/>` + t(195, 406, 'EDGE', { f: 'Doto', wt: 900, sz: 14, fill: C.red, nc: 1 }) + t(195, 424, 'PAST IT: NO JUMP', { f: 'Doto', wt: 900, sz: 13, fill: C.red, nc: 1 }) + `<ellipse cx="195" cy="352" rx="22" ry="10" fill="${C.amber}"/><path d="M195 330 v-60" stroke="${C.amber}" stroke-width="3" stroke-dasharray="4 5"/>`,
  hide: `<ellipse cx="150" cy="320" rx="58" ry="40" fill="#2e5a3a"/><circle cx="196" cy="300" r="12" fill="${C.cream}"/><rect x="186" y="312" width="20" height="40" rx="8" fill="${C.cream}"/><circle cx="265" cy="250" r="44" fill="${C.amber}" opacity=".35"/><path d="M265 206 l60 -40" stroke="${C.amber}" stroke-width="2"/>`,
  pair: `<g fill="none" stroke="${C.ink}" stroke-width="5"><rect x="0" y="0" width="0" height="0"/></g><rect x="60" y="190" width="270" height="200" rx="8" fill="#e9a35a"/>` + [[110, 'M0 -30 L26 0 L0 30 L-26 0 Z', 1], [195, 'M0 -30 L26 0 L0 30 L-26 0 Z', 0], [280, 'M-24 -24 h48 v48 h-48 z', 0]].map(([x, d, ring]) => `<path transform="translate(${x} 290)" d="${d}" fill="none" stroke="${C.ink}" stroke-width="6"/>` + (ring ? `<circle cx="${x}" cy="290" r="44" fill="none" stroke="#fff" stroke-width="4"/>` : '')).join('') + finger(205, 332),
  ink: `<rect x="95" y="196" width="200" height="84" rx="6" fill="#efe8d8" stroke="#8a6a2e" stroke-width="5"/>` + t(195, 252, 'GREEN', { f: 'Bungee', wt: 400, sz: 34, fill: C.red, nc: 1 }) + lamp(140, 340, C.red, 26) + lamp(250, 340, C.green, 26) + tick(140, 400, true) + tick(250, 400, false) + finger(150, 352),
  find: `<path d="M95 360 A100 100 0 0 1 295 360" fill="none" stroke="${C.amber}" stroke-width="8" stroke-dasharray="2 10"/><path d="M195 360 L262 290" stroke="#c9a45c" stroke-width="6"/><circle cx="195" cy="360" r="14" fill="#c9a45c"/>` + t(95, 392, '0', { f: 'Doto', wt: 900, sz: 18, fill: C.cream, nc: 1 }) + t(295, 392, '100', { f: 'Doto', wt: 900, sz: 18, fill: C.cream, nc: 1 }),
};

// ---------- a phone: today's screenshot with a drawing over it ----------
const phone = (id, title, img, svg = '', note = '', now = false) => `<div class="opt${now ? ' now' : ''}"><b><i>${id}</i>${esc(title)}</b><div class="ph" data-id="${id}"><img src="engage-g24/${img}.jpg" alt=""><svg viewBox="0 0 390 720">${svg}</svg></div><div class="wc"></div>${note ? `<div class="note">${note}</div>` : ''}</div>`;
const nowPh = (img, title = 'today') => `<div class="opt now"><b><i>now</i>${esc(title)}</b><div class="ph"><img src="engage-g24/${img}.jpg" alt=""></div><div class="wc">${today[img] ? today[img].words + ' words on screen' : ''}</div></div>`;
const row = (...cells) => `<div class="scroll"><div class="row">${cells.join('')}</div></div>`;
const probs = (rows) => `<table><tr><th>id</th><th>problem</th><th>found by</th></tr>${rows.map(([id, p, by]) => `<tr><td class="id">${id}</td><td>${p}</td><td class="by">${by}</td></tr>`).join('')}</table>`;
const textOpt = (id, title, body) => `<div class="opt txt"><b><i>${id}</i>${esc(title)}</b><div class="tbox">${body}</div></div>`;

let html = '';
const H = (s) => (html += s);

// ---------- content ----------
const full = (svg) => `<g data-full="1">${svg}</g>`;
H(`<h1>G-24 · Easy to play: every screen, what goes wrong, and fixes to pick</h1>
<p>Your notes after other people played G-23, my walk through every screen at phone size, and a cold read by an agent that saw only the screenshots. Each screen has its problems (with ids and who found them) and two or three fixes, drawn over today's screen. Reply by id, like <code>X1 C1 N1 L2 1a 1c …</code>. The crowd is “the test 100” everywhere and SIMULATED CROWD is gone (your answer). Numbers in the drawings are made up for the drawing.</p>
<p class="legend">Found by: <b>H</b> your notes, 30 Nov · <b>W</b> my walk · <b>R</b> the cold read (an agent shown only the screenshots: a stand-in for a first-timer, not one). Word counts: “on screen” is every word you'd see; “new words” counts only what the drawing adds. Limits: a card at most 12 words plus its name and READY; a game at most 4 words while you play; a reveal’s headline at most 8 words, plus the caption under the number (your words, always there).</p>`);

H(`<h2>Pieces every game shares</h2><h3>X · The instruction card over the closed curtains</h3>
<p>Every game opens on its card over closed curtains: the name, a picture of the move, the line, READY. Ready fades the card, the curtains pull back, the game starts. Nothing behind the card can be tapped. It replaces today's line under the game.</p>`);
H(row(
  phone('X1', 'card with a picture', 'ink-ready', full(card('INK', ['Tap the colour you see,', 'not the word.'], PIC.ink))),
  phone('X2', 'card, words only', 'ink-ready', full(card('INK', ['Tap the colour you see,', 'not the word.'], t(195, 300, 'GREEN', { f: 'Bungee', wt: 400, sz: 44, fill: C.red, nc: 1 })))),
  phone('X3', 'no card: the line on the game, Ready only', 'ink-ready', cover(0, 572, 390, 40) + t(195, 600, 'Tap the colour you see, not the word.', { sz: 16 }) + `<rect x="0" y="420" width="390" height="140" fill="${C.dark}" opacity=".6"/>`, 'Today’s screen with the lamps dimmed until Ready. The weakest: your notes say people tap before reading.'),
));
H(`<h3>C · Home: the test 100, named once</h3>`);
const homeBase = cover(60, 190, 270, 24) + t(195, 207, 'THURSDAY 7 JAN', { f: 'Doto', wt: 900, sz: 13, ls: 2, nc: 1 }) + cover(0, 455, 390, 30, C.dark, 0.0) + cover(0, 560, 390, 160);
H(row(
  nowPh('home'),
  phone('C1', 'short', 'home', full(homeBase + t(195, 590, 'The test 100 played these 8 games.', { sz: 18 }) + t(195, 616, 'Beat as many as you can.', { sz: 18 }) + pill(45, 640, 300, 'PLAY'))),
  phone('C2', 'your sentence', 'home', full(homeBase + t(195, 584, '100 test players played these games.', { sz: 17 }) + t(195, 607, 'Beat as many as you can: a score', { sz: 17 }) + t(195, 630, 'out of 100 on each.', { sz: 17 }) + pill(45, 650, 300, 'PLAY', false, 44))),
  phone('C3', 'the goal first', 'home', full(homeBase + t(195, 590, 'Beat as many of the test 100', { sz: 19 }) + t(195, 616, 'as you can, in 8 games.', { sz: 19 }) + pill(45, 640, 300, 'PLAY'))),
));
H(`<p class="note">All three: SIMULATED CROWD, DAY 1 and CARD 43 go (a card number and a day count mean nothing to a first-timer; the date stays). The ACT labels over the crowd stay unless A1 is picked.</p>`);

H(`<h3>N · The score: “better than X in 100” on every reveal</h3>`);
const stopRevealHead = head(['12 STOPPED', 'WHERE YOU DID.']) + cover(209, 155, 26, 18, '#2a1620');
H(row(
  nowPh('stop-reveal'),
  phone('N1', 'one phrase, number big', 'stop-reveal', scoreAbove(64) + next()),
  phone('N2', 'named: of the test 100', 'stop-reveal', cover(0, 590, 272, 110) + t(24, 662, '64', { a: 'start', f: 'Doto', wt: 900, sz: 56, fill: C.amber, nc: 1 }) + t(26, 614, 'BETTER THAN', { a: 'start', f: 'Doto', wt: 900, sz: 14, fill: C.amber, ls: 1 }) + t(26, 688, 'OF THE TEST 100', { a: 'start', f: 'Doto', wt: 900, sz: 14, fill: C.amber, ls: 1 }) + next()),
));
H(`<h3>L · Scores over 100 (Pair's lever)</h3><p>Pair doubled pays 200, which breaks “out of 100”: “better than 200 in 100” is nonsense, the interval's “average so far 98” doesn't match the three scores it shows, and the day's 83 would be about 66 without it (R).</p>`);
H(row(
  nowPh('pair-reveal'),
  phone('L1', 'keep the lever, say it', 'pair-reveal', head(['RIGHT, IN 1.4 S.']) + cover(0, 108, 390, 24) + scoreAbove(100, 'IN 100', 'DOUBLED: 200 POINTS') + next(), 'The lever stays; the doubling is said in words under the number.'),
  phone('L2', 'no lever: Pair like the rest', 'pair-reveal', head(['RIGHT, IN 1.4 S.']) + cover(0, 108, 390, 24) + scoreAbove(80) + next(), 'Every game is out of 100 and the day is a plain average. Pair loses its lever screen (6 words, four numbers).'),
));
H(`<h3>T, A · The small numbers and the names</h3>`);
H(row(
  textOpt('T1', 'the strip: lamps only', 'During a game the strip of lamps shows which games are played, not their numbers (64 96 73 …). The numbers stay on the intervals and the scorecard. <i>R: “never introduced; I only worked it out by game 3.”</i>'),
  textOpt('T2', 'the strip as now', 'Small numbers under each played lamp, unlabelled.'),
  textOpt('A1', 'one name, game N of 8', 'One name per game on every screen: STOP, COUNT, REPEAT, LONG JUMP, HIDE AND SEEK, PAIR, INK, YOUR AVERAGE (was FIND / FIND YOURSELF). The sign says GAME 4 OF 8, not ACT II · 1 OF 3 (on Stop “1 of 3” reads as go 1 of 3). The intervals stay, as BREAK.'),
  textOpt('A2', 'one name, acts kept', 'One name per game as in A1; the signs keep ACT II · 1 OF 3 and the intervals keep their names.'),
));

// ---------- per screen ----------
H(`<h2>1 · Stop</h2>`);
H(probs([
  ['S1', 'No one understood the game, even after the reveal.', 'H'],
  ['S2', '“Fewest crowd members did”: did what, when? The seats are empty; you are asked to beat something you haven’t seen.', 'H R'],
  ['S3', 'Tap to start brings a question, not the start. PLAY BLIND, PEEK, YESTERDAY, EVERYONE: jargon; is peeking cheating?', 'H W R'],
  ['S4', 'The peek: columns of dots under the bulbs are hard to compare; nothing says the shortest is the target.', 'W R'],
  ['S5', '“42 in 100 stopped in the middle” is useless and about other people; 64 over your bulb looks like a count of people.', 'H W R'],
  ['S6', 'Three goes, but nothing says “go 1 of 3”; the sign’s “1 OF 3” means game 1 of 3.', 'W'],
  ['S7', 'Tap to start and Tap to stop are the same spot: a double tap stops at once.', 'R'],
]));
H(row(
  nowPh('stop-intro'),
  phone('1a', 'card, the peek on it', 'stop-intro', full(card('STOP', ['Stop the light where the', 'fewest of the test 100 stopped.'], PIC.stop, 'SEE WHERE THEY STOPPED')), 'The peek button adds 4 words: 14, over the limit.'),
  phone('1b', 'card, the peek after', 'stop-intro', full(card('STOP', ['Stop the light where the', 'fewest of the test 100 stopped.'], PIC.stop))),
  phone('1b′', 'then the offer, reworded', 'stop-offer', cover(0, 540, 390, 180) + t(195, 568, 'See where the test 100 stopped?', { sz: 18 }) + pill(30, 610, 150, 'NO') + pill(210, 610, 150, 'SHOW ME')),
  phone('1c', 'goes counted', 'stop-peek', cover(0, 560, 390, 160) + t(195, 600, 'GO 1 OF 3', { f: 'Doto', wt: 900, sz: 18, fill: C.amber, ls: 2 }) + t(195, 660, 'TAP TO STOP', { f: 'Bungee', wt: 400, sz: 26 })),
));
H(row(
  nowPh('stop-reveal'),
  phone('1d', 'reveal: how many stopped where you did', 'stop-reveal', stopRevealHead + scoreAbove(64) + next()),
  phone('1e', 'reveal: a tag on your bulb only', 'stop-reveal', cover(0, 38, 390, 112) + cover(209, 155, 26, 18, '#2a1620') + `<rect x="232" y="196" width="118" height="26" rx="4" fill="${C.dark}" stroke="${C.amber}"/>` + t(291, 214, 'YOU · 12 HERE', { f: 'Doto', wt: 900, sz: 13, fill: C.amber }) + scoreAbove(64) + next()),
));

H(`<h2>2 · Count</h2>`);
H(probs([
  ['K1', 'Nothing shows the answer is a drag on the arc; people try the digits.', 'R'],
  ['K2', '“THE CROWD SAYS 19.”: which crowd, their average or their most common? Why am I offered it? Gold KEEP looks like advice.', 'W R'],
  ['K3', 'Exactly right scored 96, so “in 100” cannot be points (ties count half: 8 in 100 also said 23).', 'R'],
  ['K4', 'Figures half behind the curtains: count them or not?', 'R'],
]));
H(row(
  nowPh('count-ready'),
  phone('2a', 'card', 'count-ready', full(card('COUNT', ['Count the lit ones.'], PIC.count))),
  phone('2b', 'keep or switch, reworded', 'count-meet', head(['MOST OF THE TEST 100', 'SAID 19.']) + cover(0, 600, 390, 120) + pill(24, 636, 160, 'KEEP 23') + pill(206, 636, 160, 'SWITCH TO 19')),
  textOpt('2c', 'no keep or switch', 'Count goes from your answer straight to the reveal (one screen fewer). Since G-23 switching pays nothing extra on Count.'),
  phone('2d', 'reveal: spot on', 'count-reveal', head(['SPOT ON.', 'IT WAS 23.']) + scoreAbove(96) + next(), 'The caption explains the 96: you beat 96 and tied the rest. The arc gets a small DRAG hint by the knob before your first touch (K1). Figures stop short of the curtains (K4).'),
));

H(`<h2>3 · Repeat</h2>`);
H(probs([
  ['R1', '“BANK OR GO ON?”, “Bank 36”, “Go on: 73 or 0”, “4 in 10 cleared round 2”: a money word and four numbers.', 'W'],
  ['R2', '“BANKED. 73” shows no mistake, no sequence, how far you got; “banked” reads as if you chose to stop.', 'R'],
  ['R3', 'Round 2 may start with no “Watch.” (the shots did not catch one; to check on the phone).', 'R'],
]));
H(row(
  nowPh('repeat-bank'),
  phone('3a', 'card', 'repeat-ready', full(card('REPEAT', ['Watch the lamps light up,', 'then tap them in order.'], PIC.repeat))),
  phone('3b', 'stop or one more, plain', 'repeat-bank', head(['STOP HERE,', 'OR ONE MORE?']) + cover(0, 342, 390, 34) + cover(0, 600, 390, 120) + pill(20, 636, 165, 'STOP: 36', true) + pill(205, 636, 165, 'MORE: 73 OR 0')),
  phone('3c', 'reveal: what you did', 'repeat-end', head(['YOU REPEATED 6.']) + scoreAbove(73) + next(), 'After a miss: “WRONG LAMP AT 7.” with the right lamp lit.'),
));

H(`<h2>4 · Long jump</h2>`);
H(probs([
  ['J1', 'People were not ready for it: the first tap sets the runner off, and Tap to jump is on the same spot.', 'H R'],
  ['J2', '“As late as you dare.” is small and under the button; it never says that past the edge is no jump.', 'H R'],
  ['J3', 'The runner is a lamp, the edge a small tag: not read as a run-up and a line.', 'W'],
  ['J4', '“AHEAD OF MOST.” beside 55; stacks of cards on both sides of the runway with no key.', 'R'],
  ['J5', 'Called JUMP on the sign, LONG JUMP on the game.', 'W R'],
]));
H(row(
  nowPh('jump-ready'),
  phone('4a', 'card', 'jump-ready', full(card('LONG JUMP', ['Tap to jump as near', 'the edge as you dare.'], PIC.jump))),
  phone('4b', 'after Ready: 3, 2, 1', 'jump-ready', cover(0, 560, 390, 160) + [0, 1, 2].map((i) => lamp(135 + i * 60, 610, i === 0 ? C.amber : '#3a2a20', 16)).join('') + t(195, 680, 'TAP TO JUMP', { f: 'Bungee', wt: 400, sz: 26, fill: '#f4ead266' }), 'Three lamps count down, then the runner goes and TAP TO JUMP lights. No Tap to start.'),
  phone('4c', 'reveal: you and them', 'jump-reveal', cover(0, 44, 390, 50) + cover(52, 236, 124, 30, '#2a1418') + `<rect x="52" y="240" width="118" height="22" rx="4" fill="${C.dark}" stroke="${C.cyan}"/>` + t(111, 256, 'THE TEST 100', { f: 'Doto', wt: 900, sz: 12, fill: C.cyan }) + scoreAbove(55) + next()),
));

H(`<h2>5 · Hide and Seek</h2>`);
H(probs([
  ['HS1', 'Three names in one game: HIDE, SEEK, HIDE AND SEEK.', 'W R'],
  ['HS2', 'The switch from hiding to seeking is one small line; easy to miss.', 'R'],
  ['HS3', '“Nobody will look”, “most hid”: who?', 'W'],
  ['HS4', 'The reveal has four numbers, and two disagree: “the bush drew the most: 14 in 100” and “16 in 100 hid here” on the bush (the look counts neighbours too).', 'W R'],
  ['HS5', 'One number for two halves; which earned what?', 'R'],
]));
const seekPic = `<ellipse cx="150" cy="320" rx="58" ry="40" fill="#2e5a3a"/>` + [0, 1, 2, 3, 4].map((i) => `<rect x="${118 + i * 14}" y="262" width="10" height="10" rx="2" fill="${C.cyan}"/>`).join('') + `<circle cx="150" cy="310" r="62" fill="${C.amber}" opacity=".3"/>` + finger(190, 360);
H(row(
  nowPh('hide-hide'),
  phone('5a', 'one card', 'hide-hide', full(card('HIDE AND SEEK', ['Hide where the test 100', 'won’t look. Then look', 'where most of them hid.'], PIC.hide)), '14 words: over the limit of 12, so 5b.'),
  phone('5b', 'two cards: hide…', 'hide-hide', full(card('HIDE', ['Hide where the test 100', 'won’t look.'], PIC.hide))),
  phone('5b′', '…then seek', 'hide-seek', full(card('SEEK', ['Now look where most', 'of the test 100 hid.'], seekPic))),
  phone('5c', 'reveal: two lines, one count', 'hide-reveal', head(['YOUR HIDE: 4 LOOKED.', 'YOUR LOOK: 16 HID.']) + cover(200, 296, 172, 30) + cover(214, 502, 162, 28) + scoreAbove(98) + next(), 'Both counted the same way (by piece), so the numbers can’t disagree.'),
));

H(`<h2>6 · Pair</h2>`);
H(probs([
  ['P1', '“Tap the lit shadow’s twin.”: “lit shadow” reads as a contradiction; the board is hidden while you read it.', 'W R'],
  ['P2', 'Do the strings and beads matter, or only the shape?', 'R'],
  ['P3', 'The lever comes as a surprise: “FOUND IT, AND QUICK?”, BANK, DOUBLE, IF RIGHT, WRONG −100: six terms; “right” (found it, at 50 or more) is never said.', 'W R'],
  ['P4', 'The reveal never says “right”; 200 breaks the scale (see L).', 'R'],
]));
H(row(
  nowPh('pair-ready'),
  phone('6a', 'card', 'pair-ready', full(card('PAIR', ['Find the twin of', 'the ringed shape. Fast.'], PIC.pair))),
  phone('6b', 'the lever, if kept (L1)', 'pair-lever', head(['DOUBLE IT?']) + cover(0, 112, 390, 30), 'Only if L1. The stakes stay as numbers on the lever.'),
  nowPh('pair-lever', 'now: the lever'),
));

H(`<h2>7 · INK</h2>`);
H(probs([
  ['I1', 'People tapped the coloured lamps instead of Ready.', 'H'],
  ['I2', '“Tap the ink, not the word.”: “ink” is jargon; yours: tap the actual colour, not the word.', 'H R'],
  ['I3', 'Too easy: the clash is weak (see 7D).', 'H'],
  ['I4', '“How much did a clash slow everyone?”, SAME SPEED / 60% SLOWER: jargon, unclear labels, and a sum.', 'H R'],
  ['I5', '“Draw everyone’s time a clash. Quick on the left. Deeper is more people.”, “SECONDS A CLASHING WORD”, “32% took under 0.8 s a clash. Everyone’s guess matched 94.”', 'W'],
  ['I6', 'The guess comes as a surprise and seems to be all that’s scored; the twelve taps look as if they count for nothing.', 'R'],
]));
H(row(
  nowPh('ink-ready'),
  phone('7a', 'card: the colour you see', 'ink-ready', full(card('INK', ['Tap the colour you see,', 'not the word.'], PIC.ink))),
  phone('7b', 'card: the colour of the letters', 'ink-ready', full(card('INK', ['Tap the colour of', 'the letters, not the word.'], PIC.ink))),
));
H(`<h3>7D · Why the clash is weak, and fixes</h3>
<p>What the code shows, against the literature:</p><ul>
<li><b>The answers are colour patches.</b> Matching a colour to a colour needs no reading. Stroop interference is much larger when people <i>name</i> the colour aloud than when they press keys (Augustinova, Parris &amp; Ferrand 2019); some models predict almost none for manual answers.</li>
<li><b>Most words clash.</b> 6 of 12 on a Monday, 9 on a Sunday. When most words clash, people learn to ignore the word and the effect shrinks (Logan &amp; Zbrodoff 1979, the proportion-congruent effect; contested for 50 % lists by Bugg et al. 2011). So the week may get easier as it adds clashes.</li>
<li><b>3 s a word</b> on a Monday (1.8 s at the floor): time to catch a wrong pull.</li>
<li><b>The lamps never move:</b> after a few taps the finger goes to a place.</li></ul>`);
const wordLamps = cover(0, 492, 390, 92) + ['RED', 'BLUE', 'GREEN', 'ORANGE'].map((w, i) => `<circle cx="${60 + i * 90}" cy="536" r="40" fill="#8a6a2e"/><circle cx="${60 + i * 90}" cy="536" r="34" fill="#2a2024"/>` + t(60 + i * 90, 542, w, { f: 'Bungee', wt: 400, sz: w.length > 4 ? 12 : 15, nc: 1 })).join('');
const swapLamps = cover(0, 492, 390, 92) + [C.orange, C.red, C.blue, C.green].map((c, i) => lamp(60 + i * 90, 536, c, 32)).join('');
H(row(
  nowPh('ink-play'),
  phone('D1', 'the lamps carry words', 'ink-play', wordLamps, 'You must read a lamp to answer, so the board’s word fights you. The strongest; the lamps lose their colour.'),
  phone('D2', 'the lamps change places', 'ink-play', swapLamps, 'Coloured lamps in a new order every word: no answering by place.'),
  textOpt('D3', 'fewer clashes', 'Mostly matching words (e.g. 3 of 12 on a Monday, 5 on a Sunday), so you read and trust the word, and the clash catches you.'),
  textOpt('D4', 'less time', 'A word stays up 1.5 s on a Monday, 1.0 s on a Sunday (today 3.0 to 1.8).'),
));
H(`<p class="note">They combine (my pick below). Whichever is picked, the test 100’s INK numbers move with it so they stay believable.</p><h3>7G · INK’s guess</h3>`);
H(row(
  nowPh('ink-dial', 'now: G1, the slowdown dial'),
  nowPh('ink-draw', 'now: G2, the drawing'),
  nowPh('ink-all', 'now: G3, all twelve'),
  phone('G1', 'one guess every day: all twelve', 'ink-all', head(['HOW MANY OF THE TEST 100', 'GOT ALL 12 RIGHT?'].map((s) => s))),
  textOpt('G2', 'no guess', 'INK is scored on your taps only, ranked against the test 100. The reveal: “11 OF 12 RIGHT.” and the score. Today’s taps already count (INK pays play plus guess); G2 makes that visible.'),
));
H(row(
  nowPh('ink-all-reveal', 'now: the G3 reveal'),
  phone('7c', 'reveal: taps and guess, apart', 'ink-all-reveal', head(['11 OF 12 RIGHT.', 'SAID 60, WAS 61.']) + scoreAbove(21) + next()),
));

H(`<h2>8 · Find yourself</h2>`);
H(probs([
  ['F1', '“FIND” finds nothing; “Where will you finish today?” on LAST to BEST: finish among whom, as a place or a score?', 'R'],
  ['F2', 'The reveal never prints where you finished; the headline (“60% said they beat most”) is about others; 15 · TOO MODEST reads as your place.', 'W R'],
  ['F3', 'The answer is nearly given: the interval before it shows “average so far” over six of the seven games it asks about.', 'W'],
]));
H(row(
  nowPh('find-guess'),
  phone('8a', 'card', 'find-guess', full(card('YOUR AVERAGE', ['Guess your average', 'score so far.'], PIC.find))),
  phone('8b', 'reveal: what you said, what it was', 'find-reveal', head(['YOU SAID 70.', 'IT WAS 88.']) + scoreAbove(15, 'IN 100', 'TOO MODEST') + next()),
  textOpt('8c', 'the second break hides the average', 'The break before INK shows the six lamps lit but no average, so the guess is a guess. (Or keep it, and Find tests memory.)'),
));

H(`<h2>9 · The breaks and the scorecard</h2>`);
H(probs([
  ['B1', 'The second break’s “average so far 98” is over six games but shows only three (55, 98, 200).', 'R'],
  ['B2', 'Scorecard: CARD 43 · DAY 1, SIMULATED CROWD; the eight read in a zig-zag, not the order played; PLAY AGAIN on a once-a-day game.', 'W R'],
]));
H(row(
  nowPh('interval'),
  textOpt('9a', 'breaks show every game so far', 'The break shows all the lamps played so far with their numbers, so the average adds up on screen.'),
  nowPh('scorecard'),
  phone('9b', 'scorecard, cleared', 'scorecard', cover(40, 46, 310, 26, '#6e1a24', 0.92) + t(195, 66, 'THURSDAY 7 JAN', { f: 'Doto', wt: 900, sz: 13, ls: 2, nc: 1 }) + cover(40, 266, 310, 26, '#6e1a24', 0.92), 'The eight in one row of two lines read left to right in play order; PLAY AGAIN only in preview builds.'),
));

H(`<div class="rec"><h3>My picks</h3><p><code>X1 C1 N1 L2 T1 A1</code> · Stop <code>1b 1b′ 1c 1d</code> · Count <code>2a 2c 2d</code> · Repeat <code>3a 3b 3c</code> · Long jump <code>4a 4b 4c</code> · Hide and Seek <code>5b 5c</code> · Pair <code>6a</code> · INK <code>7a D2 D3 G1 7c</code> · Find <code>8a 8b 8c</code> · <code>9a 9b</code></p>
<p>Why: the card with a picture (X1) shows the move instead of describing it; one name and “game N of 8” (A1) answer “not sure what relates to what”; the lever (L2) is six terms and the only score over 100. INK: D2 and D3 keep the coloured lamps and remove the two easiest ways round the clash; D1 is the stronger fix if those are not enough after the phone check. 1b keeps the peek a choice made after you know the game.</p>
<p>Built first, then played on your phone by people who have not played: the card on Stop, INK and Long jump, Home, and N on every reveal. The rest follows.</p></div>
<p class="src">Sources for 7D: <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6709679/">Augustinova, Parris &amp; Ferrand 2019, manual and vocal Stroop</a> · <a href="https://link.springer.com/content/pdf/10.3758/BF03196526.pdf">proportion congruence (Logan &amp; Zbrodoff line of work)</a> · <a href="https://sites.wustl.edu/ccalab/files/2020/03/bugg_etal_2011_jephpp_listlevelcontrol.pdf">Bugg et al. 2011, list-level control</a></p>`);

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fieldcard · Easy to play: every screen, problems and fixes (G-24)</title>
<link rel="stylesheet" href="../../node_modules/@fontsource/bungee/400.css">
<link rel="stylesheet" href="../../node_modules/@fontsource/outfit/600.css">
<link rel="stylesheet" href="../../node_modules/@fontsource/outfit/800.css">
<link rel="stylesheet" href="../../node_modules/@fontsource/doto/900.css">
<style>
/* Mock-up page: values are written literally here (design/directions/ is exempt). */
*{box-sizing:border-box}
body{margin:0;background:#e9e6df;color:#22201c;font:400 16px/1.45 Outfit,system-ui,sans-serif;padding:28px 28px 80px}
h1{font:800 28px/1.1 Outfit,sans-serif;margin:0 0 8px} h2{font:800 24px/1.15 Outfit,sans-serif;margin:54px 0 6px;border-top:3px solid #22201c;padding-top:14px} h3{font:800 18px/1.2 Outfit,sans-serif;margin:26px 0 4px}
p,ul{max-width:960px;margin:6px 0} code{background:#22201c;color:#fff;border-radius:5px;padding:1px 7px;font-size:14px}
.scroll{overflow-x:auto;padding-bottom:18px} .row{display:flex;gap:26px;margin-top:14px;align-items:flex-start}
.opt{flex:none;width:390px} .opt.txt{width:300px} .opt>b{display:block;font:800 17px Outfit,sans-serif;margin:0 0 6px}
.opt>b i{font-style:normal;background:#22201c;color:#fff;border-radius:6px;padding:1px 8px;margin-right:6px} .opt.now>b i{background:#8a857c}
.ph{width:390px;height:720px;border-radius:30px;overflow:hidden;position:relative;box-shadow:0 10px 30px #0002;background:#000}
.ph img,.ph svg{display:block;width:390px;height:720px;position:absolute;inset:0}
.tbox{background:#fff;border:2px solid #22201c;border-radius:14px;padding:14px 16px;font-size:15px}
.wc{font-size:13px;font-weight:800;color:#6a6358;margin-top:6px} .note{font-size:14px;color:#4a443c;margin-top:6px}
.rec{background:#fff8e6;border:2px solid #22201c;border-radius:12px;padding:14px 18px;max-width:960px;margin-top:46px}
table{border-collapse:collapse;margin:8px 0;font-size:14px;max-width:1100px} td,th{border:1px solid #b8b2a6;padding:5px 10px;text-align:left;vertical-align:top} th{background:#f3efe6}
td.id{font-weight:800;white-space:nowrap} td.by{white-space:nowrap;font-weight:800} .legend,.src{font-size:14px;color:#4a443c}
</style></head><body>
${html}
<script>
// word counts: every counted word in the drawing; a full-screen card is the whole screen
for (const ph of document.querySelectorAll('.ph[data-id]')) {
  const n = [...ph.querySelectorAll('text.w')].map((e) => e.textContent.trim().split(/\\s+/).filter(Boolean).length).reduce((a, b) => a + b, 0);
  const full = ph.querySelector('[data-full]');
  ph.parentElement.querySelector('.wc').textContent = full ? n + ' words on screen' : n + ' new words';
}
</script>
</body></html>`;
writeFileSync(ROOT + '/design/directions/engage-g24.html', page);
console.log('written', page.length);

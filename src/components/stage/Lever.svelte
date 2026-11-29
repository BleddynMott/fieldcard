<svelte:options namespace="svg" />

<script lang="ts">
  // Double or bank: one lever set into the stage front, and above it the lamps it would light
  // (picked screen 6). Throw it left to bank one lamp, right to play for two. The stake is a
  // thing: one lamp or two (G-04 P1). Scores are 0 to 100 and hidden until the reveal, so the
  // lamps say x1 and x2 of your score, not points (the signed rule: bank pays your score if
  // right and 0 if wrong; a double pays twice it if right and takes it away if wrong).
  // odds (G-19 ruling 171): on a step that stakes a known number (Sort stakes what all in order
  // pays today), the lamps say the four numbers themselves, from the rules' leverOdds: what each
  // side pays if right, and if wrong.
  // Fill the whole screen with this: it draws its own stage. The screen adds its Tag and Title.
  import Bulb from './Bulb.svelte';
  import Heads from './Heads.svelte';
  import Knob from './Knob.svelte';
  import Shade from './Shade.svelte';
  import { click } from '../../lib/click';
  import type { DareChoice } from '../../lib/rules/dare';
  import { signedText, type leverOdds } from '../../lib/rules/for-day';

  type Odds = ReturnType<typeof leverOdds>;
  let { gel, onchoose, seed = 182, odds = null }: { gel: string; onchoose: (c: DareChoice) => void; seed?: number; odds?: Odds | null } = $props();
  const minus = signedText;
  // a reader is told what each side pays where the lamps show it (G-19 review 13)
  const say = (c: 'bank' | 'double') => (odds ? `${c === 'bank' ? 'Bank' : 'Double'}: ${minus(c === 'bank' ? odds.bankRight : odds.doubleRight)} if right, ${minus(c === 'bank' ? odds.bankWrong : odds.doubleWrong)} if wrong` : c === 'bank' ? 'Bank' : 'Double');
  const big = (c: string) => (odds ? `${c === 'bank' ? odds.bankRight : odds.doubleRight}` : c === 'bank' ? '×1' : '×2');
  const lost = (c: string) => (odds ? `WRONG ${minus(c === 'bank' ? odds.bankWrong : odds.doubleWrong)}` : c === 'bank' ? 'WRONG 0' : 'WRONG −×1');

  const py = 566;
  const pr = 92;
  const rings = [5, 4, 3, 2, 1];
  let angle = $state(0); // degrees from upright; -90 is Bank, +90 is Double
  let chosen: DareChoice | null = $state(null);
  let dragging = $state(false);
  let svg: SVGGElement;

  const rad = $derived((angle * Math.PI) / 180);
  const kx = $derived(195 + pr * Math.sin(rad));
  const ky = $derived(py - pr * Math.cos(rad));
  const lean = $derived(angle / 90); // -1 to 1

  // G-21 V10: the lever is a heavy steel one, so it moves like one. Dragged past its catch (35
  // degrees either way) it clicks, as a detent does under the hand; let go past it, it slams to its
  // stop at once (--lever-throw), the steel lever sounds on that throw, and it kicks back off the
  // stop and settles (--lever-recoil). Double rings its bell over the stake.
  let caught: -1 | 0 | 1 = 0; // which catch the dragged lever is past
  function choose(c: DareChoice) {
    if (chosen) return;
    chosen = c;
    click(c === 'bank' ? 'lever' : 'double'); // on the throw itself
    angle = c === 'bank' ? -90 : 90;
    onchoose(c);
  }

  function toStage(e: PointerEvent): [number, number] {
    const root = svg.ownerSVGElement!;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }

  function down(e: PointerEvent) {
    if (chosen) return;
    dragging = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    move(e);
  }
  function move(e: PointerEvent) {
    if (!dragging || chosen) return;
    const [x, y] = toStage(e);
    const a = (Math.atan2(x - 195, Math.max(1, py - y)) * 180) / Math.PI;
    angle = Math.max(-90, Math.min(90, a));
    const now = angle <= -35 ? -1 : angle >= 35 ? 1 : 0;
    if (now !== 0 && now !== caught) click('tick'); // the catch, felt as it is passed
    caught = now;
  }
  function up() {
    if (!dragging || chosen) return;
    dragging = false;
    caught = 0;
    if (angle <= -35) choose('bank');
    else if (angle >= 35) choose('double');
    else angle = 0;
  }
  function cancel() {
    // a gesture the system took back is not a choice
    dragging = false;
    caught = 0;
    if (!chosen) angle = 0;
  }
  function key(c: DareChoice) {
    return (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choose(c);
      }
    };
  }
</script>

<g bind:this={svg}>
  <rect width="390" height="720" style="fill:var(--stage-dark)" />
  <ellipse cx="195" cy="250" rx="260" ry="230" opacity=".22" filter="url(#fc-blur14)" style:fill={gel} />
  {#each rings as i (i)}
    <circle cx="195" cy="250" r={i * 56} fill="none" stroke-width="14" opacity={0.04 + 0.014 * (5 - i)} style:stroke={gel} />
  {/each}

  <!-- what each side would light: one lamp, or two -->
  {#each [{ c: 'bank', cx: 98, xs: [98], lit: lean < -0.3 }, { c: 'double', cx: 286, xs: [244, 328], lit: lean > 0.3 }] as side (side.c)}
    {#each side.xs as x (x)}
      <circle cx={x + 6} cy="242" r="44" opacity=".6" filter="url(#fc-blur6)" style="fill:var(--black)" />
      <circle cx={x} cy="232" r="78" opacity={side.lit ? 0.5 : 0.3} filter="url(#fc-blur14)" style="fill:var(--you)" />
      <circle cx={x} cy="232" r="41" stroke="url(#fc-brass)" stroke-width="2" style="fill:var(--socket)" />
      <g opacity={side.lit ? 1 : 0.62}>
        <circle cx={x} cy="232" r="39.5" stroke="url(#fc-brass)" stroke-width="1.6" style="fill:var(--socket)" />
        <circle cx={x} cy="232" r="65" opacity=".35" filter="url(#fc-blur14)" style="fill:var(--you)" />
        <circle cx={x} cy="232" r="36" fill="url(#fc-you)" />
        <ellipse cx={x - 12.2} cy={217.6} rx="10.8" ry="6.5" opacity=".7" transform="rotate(-30 {x - 12.2} 217.6)" style="fill:var(--white)" />
      </g>
    {/each}
    <text x={side.cx} y="338" class="t-dots dots-2xl num mid" filter="url(#fc-blur6)" opacity=".8">{big(side.c)}</text>
    <text x={side.cx} y="338" class="t-dots dots-2xl num mid" data-odds-right={side.c}>{big(side.c)}</text>
    <text x={side.cx} y="362" class="t-dots dots-s cap mid" style="fill:var(--you-dim)">IF RIGHT</text>
    <text x={side.cx} y="392" class="t-dots dots-m mid" style:fill={side.c === 'bank' ? 'var(--mute)' : 'var(--lose)'} style="letter-spacing:var(--track-tight)" data-odds-wrong={side.c}>{lost(side.c)}</text>
  {/each}

  <!-- the lever, set in the stage front -->
  <rect x="0" y="446" width="390" height="274" fill="url(#fc-apron)" />
  <rect x="0" y="446" width="390" height="2.4" fill="url(#fc-brass)" />
  <path d="M{195 - pr} {py} A{pr} {pr} 0 0 1 {195 + pr} {py}" fill="none" stroke-width="27" stroke-linecap="round" style="stroke:var(--rail-edge)" />
  <path d="M{195 - pr} {py} A{pr} {pr} 0 0 1 {195 + pr} {py}" fill="none" stroke-width="24" stroke-linecap="round" style="stroke:var(--pit)" />
  <Bulb x={195 - pr} y={py} r={6} kind={chosen === 'bank' ? 'you' : 'off'} />
  <Bulb x={195 + pr} y={py} r={6} kind={chosen === 'double' ? 'you' : 'off'} />
  <g class="recoil" class:kick={!!chosen} style="--dir: {chosen === 'bank' ? 1 : -1}; transform-origin: 195px {py}px">
    <!-- the shaft turns by style, so the slam animates in every browser; the knob rides its tip and
         turns back on itself as it goes, so its light stays where the lamp is -->
    <g style="transform: rotate({angle}deg); transform-origin: 195px {py}px" class:slide={!dragging && !chosen} class:throw={!!chosen}>
      <path d="M190 {py + 4} L191.5 {py - pr + 8} H198.5 L200 {py + 4}Z" fill="url(#fc-brass)" />
      <path d="M190 {py + 4} L191.5 {py - pr + 8} H194 L193 {py + 4}Z" opacity=".3" style="fill:var(--white)" />
    </g>
    <circle cx="195" cy={py + 2} r="15" fill="url(#fc-brass)" />
    <circle cx="195" cy={py + 2} r="6" style="fill:var(--brass-dark)" />
    <g style="transform: rotate({angle}deg); transform-origin: 195px {py}px" class:slide={!dragging && !chosen} class:throw={!!chosen}>
      <g style="transform: rotate({-angle}deg); transform-origin: 195px {py - pr}px" class:slide={!dragging && !chosen} class:throw={!!chosen}>
        <Knob x={195} y={py - pr} r={22} />
      </g>
    </g>
  </g>
  {#if !chosen && Math.abs(angle) < 5}
    <path d="M{195 - 34} {py - pr + 6} q-18 4 -30 20 m0 0 l2 -11 m-2 11 l11 -1 M{195 + 34} {py - pr + 6} q18 4 30 20 m0 0 l-2 -11 m2 11 l-11 -1" fill="none" stroke-width="2.4" stroke-linecap="round" opacity=".6" style="stroke:var(--cream)" />
  {/if}
  <Heads rows={[[672, 2, 11], [712, 2.8, 8]]} rim={gel} {seed} />
  <Shade y={640} />

  <!-- the knob is dragged; either word can be tapped -->
  <circle cx={kx} cy={ky} r="44" fill="transparent" class="hit grab" data-lever="knob" aria-hidden="true" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={cancel} />
  <g class="hit" role="button" tabindex="0" aria-label={say('bank')} data-btn="bank" onclick={() => choose('bank')} onkeydown={key('bank')}>
    <rect x={195 - pr - 60} y={py + 14} width="120" height="44" fill="transparent" />
    <text x={195 - pr} y={py + 42} class="t-title lever mid">Bank</text>
  </g>
  <g class="hit" role="button" tabindex="0" aria-label={say('double')} data-btn="double" onclick={() => choose('double')} onkeydown={key('double')}>
    <rect x={195 + pr - 60} y={py + 14} width="120" height="44" fill="transparent" />
    <text x={195 + pr} y={py + 42} class="t-title lever mid">Double</text>
  </g>
</g>

<script lang="ts">
  // Long jump (picked screens 13a and 13b, "jump10"): a light runs down the stage to its lit edge,
  // slow at the back and fast at the edge. One tap takes off; past the edge is a no-jump. The
  // crowd's cards stand beside the runway where they took off; those who went over lie in the pit.
  // The reveal plants your card where you jumped, on the same picture. One go (G-10 ruling 50).
  // G-18 J2: while you play the runway is empty, the edge is marked and the rule is by your thumb;
  // the crowd's cards come with the result, marked, in H2's form; a footlight a game on the edge.
  import { click as sound } from '../lib/click';
  import { onDestroy } from 'svelte';
  import Apron from '../components/stage/Apron.svelte';
  import Boards from '../components/stage/Boards.svelte';
  import Bulb from '../components/stage/Bulb.svelte';
  import Call from '../components/stage/Call.svelte';
  import Card from '../components/stage/Card.svelte';
  import Curtains from '../components/stage/Curtains.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import Plate from '../components/understood/Plate.svelte';
  import StepSign from '../components/understood/StepSign.svelte';
  import { SHORT, signSub } from '../lib/rules/for-scorecard';
  import Result from '../components/understood/Result.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import { VP } from '../lib/stage';
  import { tokenMs } from '../lib/tokens';
  import { values } from '../lib/rules/field';
  import { fieldsFor } from '../lib/rules/fields';
  import { stepBetter, stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { jumpRun, jumpScore, lightAt, lightOf, takeoffAt } from '../lib/rules/for-events';
  import { JUMP_ARM_MS, jumpCrowd, jumpFact, type JumpFact } from '../lib/rules/for-jump';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const gel = 'var(--jump)';
  const HZ = 168;
  const FRONT = 500;
  const N = 16;

  // The runway in perspective, as the mock-up's P(k): 100 is the back of the stage, 0 the last
  // pair of bulbs at the edge. y is the floor there, w half the runway's width, s the scale.
  function place(light: number) {
    const t = Math.pow(Math.min(1, Math.max(0, 1 - light / 100)), 1.35);
    return { y: HZ + 10 + (FRONT - HZ - 14) * t, w: 18 + 94 * t, s: 0.3 + 0.7 * t };
  }
  const stations = Array.from({ length: N }, (_, k) => {
    const light = 100 - (k / (N - 1)) * 100;
    const t = Math.pow(k / (N - 1), 1.35);
    return { light, r: 2 + 5 * t, ...place(light) };
  });
  const far = stations[0];
  const near = stations[N - 1];

  const run = $derived(jumpRun(card));
  const field = $derived(values(fieldsFor(card).longJump.takeoffs));
  const crowd = $derived(jumpCrowd(field.map((t) => Math.min(100, lightOf(t))))); // ranks along the runway

  // each teal card: where it stands. Half a rank on each side of the runway, outwards from the bulbs.
  const standing = $derived(
    crowd.ranks.flatMap((rank) => {
      const p = place(rank.at);
      const w = 8.5 * p.s + 2;
      const h = 11.5 * p.s + 2.5;
      const out: { x: number; y: number; w: number; h: number }[] = [];
      for (const side of [-1, 1]) {
        const n = side < 0 ? Math.ceil(rank.cards / 2) : Math.floor(rank.cards / 2);
        for (let j = 0; j < n; j++) out.push({ x: VP + side * (p.w + 8 * p.s + 4 + j * (w + 2.2)), y: p.y, w, h });
      }
      return out;
    }),
  );
  // those who went over: cards lying in the pit under the edge, either side of the runway
  const fallen = $derived(
    Array.from({ length: crowd.over.cards }, (_, j) => {
      const side = j % 2 ? 1 : -1;
      const k = Math.floor(j / 2);
      return { x: VP + side * (126 + k * 17), y: FRONT + 17 + (k % 2) * 3, turn: side * (74 + k * 5) };
    }),
  );

  type State = 'ready' | 'run' | 'reveal';
  let phase: State = $state('ready');
  let light = $state(100);
  let fact = $state<JumpFact | null>(null);
  let stored = $state<StepResult | null>(null);
  let canNext = $state(false);
  let t0 = 0;
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  // your lamp: on the runway, or dropping behind the stage front and going out
  const lamp = $derived.by(() => {
    const p = place(light);
    const fall = light < 0 ? Math.min(1, -light / run.overrun) : 0;
    const s = p.s * 1.7;
    // its beam trails four stations behind it; over the edge it drops its own height and more,
    // out of sight behind the stage front
    const tail = place(Math.min(100, light + 400 / (N - 1)));
    return { y: p.y + fall * 70, s, lit: 1 - fall, tailY: tail.y };
  });
  const planted = $derived(place(Math.max(0, light)));

  /** The time of a tap: the event's own stamp where the browser gives one on the page's clock. */
  function stamp(e: Event): number {
    const now = performance.now();
    return e.timeStamp > 0 && Math.abs(now - e.timeStamp) < 1000 ? e.timeStamp : now;
  }

  function tick() {
    const t = performance.now() - t0;
    if (t >= run.runMs) return finish(run.runMs);
    light = lightAt(t, run);
    frame = requestAnimationFrame(tick);
  }

  function finish(t: number) {
    cancelAnimationFrame(frame);
    const takeoff = takeoffAt(t, run);
    const r = stepResult('jump', jumpScore(takeoff, field), { play: { takeoff, noJump: takeoff < 0 } });
    // Next comes a beat later, so the tap that jumped cannot press it
    timer = setTimeout(() => (canNext = true), tokenMs('--dur-step'));
    // stored first, then shown
    try {
      onresult(r);
    } finally {
      light = lightOf(takeoff);
      fact = jumpFact(takeoff, field);
      stored = r;
      phase = 'reveal';
    }
  }

  function act(at: number) {
    if (phase === 'ready') {
      sound('press');
      t0 = at;
      phase = 'run';
      onstart();
      frame = requestAnimationFrame(tick);
    } else if (phase === 'run' && at - t0 >= JUMP_ARM_MS) {
      // a second tap straight after the start is the start's own double tap, not a jump
      sound('lamp'); // the take-off, on the tap itself (G-19 part D)
      finish(Math.min(run.runMs, Math.max(0, at - t0)));
    }
  }

  function down(e: PointerEvent) {
    if (e.isPrimary && e.button === 0) act(stamp(e));
  }
  // a press with no finger or mouse behind it (a screen reader's, a switch's). A finger's own click
  // is not one: its finger-down has already acted, however long it was held.
  function click(e: MouseEvent) {
    if (e.detail === 0) act(stamp(e));
  }
  function key(e: KeyboardEvent) {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    act(stamp(e));
  }

  onDestroy(() => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  });

  const title = $derived(!fact ? '' : { over: 'Over the edge.', late: 'Later than most.', ahead: 'Ahead of most.', early: 'Most went later.' }[fact.band]);
  // J2: the reveal's place in the crowd is the dial's alone, so no second "N in 100" beside it;
  // a no-jump still says why it paid nothing
  const sub = $derived(fact?.noJump ? 'A no-jump scores nothing.' : '');
  const better = $derived(stored ? stepBetter(card, 'jump', stored.hands) : 0);
  // J2: a plate on one of the crowd's cards (the card left of the runway nearest the middle of
  // the stage, so its plate clears the title), and one on your planted card
  const crowdMark = $derived.by(() => {
    const left = standing.filter((c) => c.x < VP);
    if (left.length === 0) return null;
    const c = left.reduce((a, b) => (Math.abs(b.y - 330) < Math.abs(a.y - 330) ? b : a));
    const y = Math.max(178, c.y - c.h - 70);
    return { x: Math.max(70, c.x - 4), y, lead: [Math.max(70, c.x - 4), y + 7, c.x, c.y - c.h - 2] as [number, number, number, number] };
  });
  const youMark = $derived({ x: VP + 92, y: Math.max(178, planted.y - 40 * planted.s - 12), lead: [VP + 70, Math.max(178, planted.y - 40 * planted.s - 12) + 7, VP + 12 * planted.s, planted.y - 20 * planted.s] as [number, number, number, number] });
</script>

<Stage label="Long jump">
  <g data-state={phase} data-light={light.toFixed(1)} data-result={stored ? JSON.stringify(stored) : undefined}>
    <Boards {gel} hz={HZ} front={FRONT} />
    <Shade top={150} />

    <!-- the runway, its bulbs (lit once the light has passed), and the crowd beside it -->
    <path d="M{VP - far.w} {far.y} L{VP - near.w - 6} {FRONT} H{VP + near.w + 6} L{VP + far.w} {far.y}Z" opacity=".6" style="fill:var(--dark)" />
    {#each stations as s, k (k)}
      <Bulb x={VP - s.w} y={s.y} r={s.r} kind={phase !== 'ready' && s.light >= light ? 'on' : 'off'} />
      <Bulb x={VP + s.w} y={s.y} r={s.r} kind={phase !== 'ready' && s.light >= light ? 'on' : 'off'} />
    {/each}
    <!-- nothing of the day shows before the reveal (G-17 ruling 130; J2: the runway is empty while you play) -->
    {#if phase === 'reveal'}
      {#each standing as c, i (i)}
        <!-- a dark edge round each card, so one rank reads apart from the rank behind it -->
        <rect x={c.x - c.w / 2 - 1.2} y={c.y - c.h - 1.2} width={c.w + 2.4} height={c.h + 2.4} rx="2.4" style="fill:var(--dark)" data-crowd-card />
        <Card x={c.x} y={c.y} w={c.w} h={c.h} />
      {/each}
    {/if}

    {#if phase !== 'reveal'}
      <!-- you: the running light, its beam behind it and its pool on the boards -->
      <g opacity={lamp.lit}>
        <path d="M{VP - 5} {lamp.tailY} L{VP - 11 * lamp.s} {lamp.y} H{VP + 11 * lamp.s} L{VP + 5} {lamp.tailY}Z" opacity=".5" filter="url(#fc-blur6)" style="fill:var(--you)" />
        <ellipse cx={VP} cy={lamp.y + 3} rx={50 * lamp.s} ry={12 * lamp.s} opacity=".4" filter="url(#fc-blur6)" style="fill:var(--you)" />
        <circle cx={VP} cy={lamp.y - 10 * lamp.s} r={34 * lamp.s} opacity=".4" filter="url(#fc-blur14)" style="fill:var(--you)" />
        <ellipse cx={VP} cy={lamp.y + 1} rx={25 * lamp.s} ry={5 * lamp.s} style="fill:var(--pit)" />
        <path d="M{VP - 21 * lamp.s} {lamp.y} A{21 * lamp.s} {24 * lamp.s} 0 0 1 {VP + 21 * lamp.s} {lamp.y}Z" fill="url(#fc-you)" />
        <ellipse cx={VP - 7 * lamp.s} cy={lamp.y - 14 * lamp.s} rx={6 * lamp.s} ry={3.4 * lamp.s} opacity=".75" style="fill:var(--white)" />
      </g>
    {:else if fact && !fact.noJump}
      <!-- your card, planted where you took off -->
      <g class="rise">
        <ellipse cx={VP} cy={planted.y + 2} rx={46 * planted.s} ry={11.5 * planted.s} opacity=".5" filter="url(#fc-blur6)" style="fill:var(--you)" />
        <rect x={VP - 11.5 * planted.s} y={planted.y - 28.5 * planted.s} width={23 * planted.s} height={28.5 * planted.s} rx="3" opacity=".8" filter="url(#fc-blur6)" style="fill:var(--you)" />
        <rect x={VP - 11.5 * planted.s} y={planted.y - 28.5 * planted.s} width={23 * planted.s} height={28.5 * planted.s} rx="3" style="fill:var(--you-pale)" />
      </g>
    {/if}

    <!-- the edge of the stage, hot; then the pit and the house -->
    <Curtains w={34} y2={FRONT} />
    <Apron y={FRONT} lip={false} />
    <rect x="0" y={FRONT - 3} width="390" height="10" opacity=".9" filter="url(#fc-blur6)" style:fill={gel} />
    <rect x="0" y={FRONT} width="390" height="3" style="fill:var(--edge-hot)" />
    {#if phase === 'reveal'}
      {#each fallen as c, i (i)}
        <g transform="rotate({c.turn} {c.x} {c.y})" opacity=".8" data-crowd-card><Card x={c.x} y={c.y} w={11} h={14} /></g>
      {/each}
    {/if}
    {#if fact?.noJump}
      <!-- a no-jump: nothing planted, and your lamp out in the pit with the last of its light on it -->
      <g transform="rotate(24 {VP} {FRONT + 44})">
        <path d="M{VP - 30} {FRONT + 44} A30 34 0 0 1 {VP + 30} {FRONT + 44}Z" fill="url(#fc-off)" />
        <path d="M{VP - 30} {FRONT + 44} A30 34 0 0 1 {VP + 30} {FRONT + 44}Z" opacity=".3" style="fill:var(--you)" />
        <ellipse cx={VP - 10} cy={FRONT + 24} rx="8" ry="4.5" opacity=".2" style="fill:var(--white)" />
      </g>
    {/if}
    <Heads rows={[[612, 1.7, 13], [652, 2.2, 10], [700, 2.8, 8]]} rim={gel} seed={151} />

    <!-- G-18 FL1: it opens on its sign; once the light runs, the tag -->
    {#if phase === 'ready'}<StepSign y={34} h={98} name={SHORT.jump} sub={signSub('jump')} />{:else}<Tag label="LONG JUMP" {gel} />{/if}
    {#if phase === 'reveal'}
      <Title lines={[title]} {sub} />
      {#if crowdMark}<g data-mark="crowd"><Plate x={crowdMark.x} y={crowdMark.y} text="EVERYONE ELSE" paint="var(--crowd)" lead={crowdMark.lead} /></g>{/if}
      {#if fact && !fact.noJump}<g data-mark="you"><Plate x={youMark.x} y={youMark.y} text="YOU" lead={youMark.lead} /></g>{/if}
    {/if}
    <Footlights y={FRONT} {results} at="jump" />
    {#if phase !== 'reveal'}<Plate x={195} y={528} text="THE EDGE" paint="var(--edge-hot)" />{/if}
    <Shade y={560} />
    {#if phase === 'reveal' && stored}
      <Result points={stored.hands} {better} />
      {#if canNext}<NextButton onclick={onnext} />{/if}
    {:else}
      <!-- the call is inside the tap target, as on Stop, so a keyboard's focus turns it white; the
           rule sits under it, by the thumb (J2) -->
      <g class="hit" role="button" tabindex="0" aria-label={phase === 'ready' ? 'Start the light' : 'Jump'} data-btn="go" onpointerdown={down} onclick={click} onkeydown={key}>
        <rect width="390" height="720" fill="none" pointer-events="all" />
        <Call text={phase === 'ready' ? 'Tap to start' : 'Tap to jump'} y={640} />
        <text x="195" y="674" class="t-body sub cream mid" data-line>The later, the better.</text>
        <text x="195" y="696" class="t-body sub mid warn" data-line>Past the edge pays 0.</text>
      </g>
    {/if}
  </g>
</Stage>

<style>
  /* the edge's own hot light, as on its plate: a rule, not a loss */
  .warn {
    fill: var(--edge-hot);
  }
</style>

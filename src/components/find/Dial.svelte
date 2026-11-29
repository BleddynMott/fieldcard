<svelte:options namespace="svg" />

<script lang="ts">
  // The meter (picked screens m0 and m1, the mock-up's meter13): a half dial of bulbs lit up to
  // your needle, a brass needle with your knob lamp at its tip, and a brass hub. LAST is at the
  // left and BEST at the right. said: where you said, drawn as a dashed ghost marked SAID once the
  // needle has left it. rest: where the needle will come to rest, so the ghost's mark stands on
  // the side the needle is not. onpush: given, the needle is yours to push by finger or by key.
  // crowd: everyone's answer, a teal needle with its ring (INK's G1 and G3, G-20 F); own: your
  // own number, a small yellow mark outside the rim marked YOU.
  import Bulb from '../stage/Bulb.svelte';
  import Knob from '../stage/Knob.svelte';
  import { dialPoint } from '../../lib/stage';
  import { dialValue, needleKey } from '../../lib/rules/for-find';

  let {
    cx,
    cy,
    r,
    at,
    said = null,
    rest = null,
    onpush,
    label = '',
    valuetext = '',
    crowd = null,
    own = null,
  }: { cx: number; cy: number; r: number; at: number; said?: number | null; rest?: number | null; onpush?: (v: number) => void; label?: string; valuetext?: string; crowd?: number | null; own?: number | null } = $props();

  const channel = 28;
  const knobR = 15;
  const hubR = 22;
  const rod = 9;
  const marks = Array.from({ length: 26 }, (_, i) => i * 4);
  const shown = $derived(Math.min(100, Math.max(0, at)));
  const arc = $derived(`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`);
  const tip = $derived(r - 4);
  const knob = $derived(dialPoint(cx, cy, tip, shown));
  // the needle is a rod drawn from the hub to the right and turned: 100 is flat right, 50 upright
  const turn = $derived(-180 * (1 - shown / 100));
  const ghost = $derived(said === null ? null : dialPoint(cx, cy, tip, said));
  const crowdTip = $derived(crowd === null ? null : dialPoint(cx, cy, tip, Math.min(100, Math.max(0, crowd))));
  const ownAt = $derived(own === null ? null : { a: dialPoint(cx, cy, r + 12, own), b: dialPoint(cx, cy, r + 24, own), t: dialPoint(cx, cy, r + 38, own) });
  // SAID N stands inside the dial beside the ghost's line, on the side away from the needle
  const mark = $derived.by(() => {
    if (said === null) return null;
    const end = rest ?? at;
    const side = end < said ? 1 : end > said ? -1 : said < 50 ? 1 : -1;
    const a = Math.PI * (1 - said / 100);
    const [mx, my] = dialPoint(cx, cy, tip * 0.5, said);
    const px = side * Math.sin(a);
    const py = side * Math.cos(a);
    return { x: mx + px * 14, y: my + py * 14 + 4, anchor: px > 0.3 ? 'start' : px < -0.3 ? 'end' : 'middle' };
  });

  let hit: SVGPathElement | undefined = $state();
  // the one finger that has the needle, and how far off the knob's own line it took hold
  let finger: number | null = null;
  let grab = 0;

  function point(e: PointerEvent): [number, number] {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(hit!.ownerSVGElement!.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }
  function down(e: PointerEvent) {
    if (!hit || finger !== null || e.button > 0) return;
    const [x, y] = point(e);
    // at the hub itself a finger has no angle
    if (Math.hypot(x - cx, y - cy) < 10) return;
    finger = e.pointerId;
    hit.setPointerCapture(e.pointerId);
    // a finger on the knob takes hold of it where it stands; anywhere else, the needle goes to the finger
    const now = Math.round(shown);
    grab = Math.hypot(x - knob[0], y - knob[1]) <= knobR + 12 ? dialValue(cx, cy, x, y) - now : 0;
    onpush?.(grab === 0 ? dialValue(cx, cy, x, y) : now);
  }
  function move(e: PointerEvent) {
    if (!hit || e.pointerId !== finger) return;
    const [x, y] = point(e);
    if (Math.hypot(x - cx, y - cy) < 10) return;
    onpush?.(Math.min(100, Math.max(0, dialValue(cx, cy, x, y) - grab)));
  }
  function up(e: PointerEvent) {
    if (e.pointerId === finger) finger = null;
  }
  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const v = needleKey(Math.round(shown), e.key, e.shiftKey);
    if (v === null) return;
    e.preventDefault();
    onpush?.(v);
  }
</script>

<path d={arc} fill="none" stroke-width={channel + 3} stroke-linecap="round" style="stroke:var(--rail-edge)" />
<path d={arc} fill="none" stroke-width={channel} stroke-linecap="round" style="stroke:var(--rail)" />
{#each marks as v (v)}
  {@const [x, y] = dialPoint(cx, cy, r, v)}
  <Bulb {x} {y} r={4.2} kind={v <= shown ? 'you' : 'off'} />
{/each}

{#if ghost && mark}
  <g class="lamp-on">
    <path d="M{cx} {cy} L{ghost[0].toFixed(1)} {ghost[1].toFixed(1)}" stroke-width="2.5" stroke-dasharray="5 6" opacity=".75" style="stroke:var(--you)" />
    <circle cx={ghost[0]} cy={ghost[1]} r={knobR} opacity=".7" style="fill:var(--rail)" />
    <circle cx={ghost[0]} cy={ghost[1]} r={knobR} fill="none" stroke-width="2.5" stroke-dasharray="4 4" style="stroke:var(--you)" />
    <text x={mark.x.toFixed(1)} y={mark.y.toFixed(1)} text-anchor={mark.anchor} class="t-dots dots-xs said" data-said={said}>SAID {said}</text>
  </g>
{/if}

{#if crowdTip}
  <g class="lamp-on" data-crowd={crowd}>
    <path d="M{cx} {cy} L{crowdTip[0].toFixed(1)} {crowdTip[1].toFixed(1)}" stroke-width="7" opacity=".4" filter="url(#fc-blur3)" style="stroke:var(--crowd)" />
    <path d="M{cx} {cy} L{crowdTip[0].toFixed(1)} {crowdTip[1].toFixed(1)}" stroke-width="3" stroke-linecap="round" style="stroke:var(--crowd)" />
    <circle cx={crowdTip[0]} cy={crowdTip[1]} r={knobR} fill="none" class="ring-crowd" />
  </g>
{/if}
{#if ownAt}
  <g class="lamp-on" data-own={own}>
    <path d="M{ownAt.a[0].toFixed(1)} {ownAt.a[1].toFixed(1)} L{ownAt.b[0].toFixed(1)} {ownAt.b[1].toFixed(1)}" stroke-width="4" stroke-linecap="round" style="stroke:var(--you)" />
    <text x={ownAt.t[0].toFixed(1)} y={(ownAt.t[1] + 4).toFixed(1)} class="t-dots dots-xs mid said">YOU</text>
  </g>
{/if}

<g transform="translate(4 7) rotate({turn.toFixed(2)} {cx} {cy})">
  <rect x={cx} y={cy - rod / 2} width={tip} height={rod} rx={rod / 2} opacity=".5" filter="url(#fc-blur3)" style="fill:var(--black)" />
</g>
<g transform="rotate({turn.toFixed(2)} {cx} {cy})">
  <rect x={cx} y={cy - rod / 2} width={tip} height={rod} rx={rod / 2} style="fill:var(--brass)" />
  <rect x={cx} y={cy - 1.25} width={tip} height="2.5" rx="1.25" opacity=".7" style="fill:var(--brass-light)" />
</g>
<Knob x={knob[0]} y={knob[1]} r={knobR} />
<circle {cx} {cy} r={hubR} fill="url(#fc-brass)" />
<circle {cx} {cy} r={hubR * 0.38} style="fill:var(--brass-dark)" />

{#if onpush}
  <!-- the whole dial takes the finger; the needle follows its angle -->
  <path
    bind:this={hit}
    d="M{cx - r - 36} {cy + 30} V{cy} A{r + 36} {r + 36} 0 0 1 {cx + r + 36} {cy} V{cy + 30}Z"
    fill="transparent"
    class="hit grab"
    data-dial="needle"
    role="slider"
    tabindex="0"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(shown)}
    aria-valuetext={valuetext}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onlostpointercapture={up}
    onkeydown={key}
  />
  <circle cx={knob[0]} cy={knob[1]} r={knobR + 12} fill="none" class="focus" pointer-events="none" />
{/if}

<style>
  .said {
    fill: var(--you);
    letter-spacing: var(--track-tight);
  }
  .focus {
    stroke: var(--white);
    stroke-width: var(--line-ring);
    opacity: 0;
  }
  .hit:focus-visible + .focus {
    opacity: 1;
  }
</style>

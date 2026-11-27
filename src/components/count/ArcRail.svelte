<svelte:options namespace="svg" />

<script lang="ts">
  // Count's machine, set into the stage front (picked screen 4): an arc rail of bulbs from 0 to
  // max, and your lamp on it. Bulbs up to your number are lit. Drag the lamp, or put a finger
  // anywhere on the rail and slide; a tap on the rail beside the lamp moves it one step that
  // way; the arrow keys move it by one, Page Up and Page Down by ten, Home and End to the ends.
  import Bulb from '../stage/Bulb.svelte';
  import Knob from '../stage/Knob.svelte';

  let { value, max, active = true, onchange }: { value: number; max: number; active?: boolean; onchange: (n: number) => void } = $props();

  const cx = 195;
  const cy = 700;
  const R = 236;
  const A = 46; // degrees either side of upright
  const pt = (k: number, r = R): [number, number] => {
    const a = ((-A + (2 * A * k) / max) * Math.PI) / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  };
  const ks = $derived(Array.from({ length: max + 1 }, (_, k) => k));
  const tens = $derived(ks.filter((k) => k % 10 === 0));
  // the mock-up's rail is 41 bulbs of 3.4; more bulbs on the same arc are smaller, so they never touch
  const br = $derived(Math.min(3.4, ((R * 2 * A * Math.PI) / 180 / max) * 0.42));
  const over = $derived((1.2 * max) / 40);
  const arc = $derived.by(() => {
    const [x1, y1] = pt(-over);
    const [x2, y2] = pt(max + over);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  });
  const knob = $derived(pt(value));

  let g: SVGGElement;
  let drag: { id: number; x0: number; y0: number; onKnob: boolean; moved: boolean } | null = null;
  let focused = $state(false);

  const clamp = (n: number) => Math.max(0, Math.min(max, n));
  function toStage(e: PointerEvent): [number, number] {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.ownerSVGElement!.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }
  /** The number whose bulb is nearest a point of the drawing. */
  function numberAt(x: number, y: number): number {
    const a = (Math.atan2(x - cx, Math.max(1, cy - y)) * 180) / Math.PI;
    return clamp(Math.round(((a + A) / (2 * A)) * max));
  }
  function set(n: number) {
    const v = clamp(n);
    if (v !== value) onchange(v);
  }
  function down(e: PointerEvent) {
    if (!active || drag) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const [x, y] = toStage(e);
    drag = { id: e.pointerId, x0: x, y0: y, onKnob: Math.hypot(x - knob[0], y - knob[1]) <= 34, moved: false };
  }
  function move(e: PointerEvent) {
    if (!drag || !active || e.pointerId !== drag.id) return;
    const [x, y] = toStage(e);
    if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) > 5) drag.moved = true;
    if (drag.moved) set(numberAt(x, y));
  }
  function up(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    if (active && !drag.moved && !drag.onKnob) set(value + Math.sign(numberAt(drag.x0, drag.y0) - value));
    drag = null;
  }
  // a finger taken away by the system is not a tap
  function cancel(e: PointerEvent) {
    if (drag && e.pointerId === drag.id) drag = null;
  }
  function key(e: KeyboardEvent) {
    if (!active) return;
    const by: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10, Home: -max, End: max };
    if (!(e.key in by)) return;
    e.preventDefault();
    set(value + by[e.key]);
  }
</script>

<g bind:this={g}>
  <path d={arc} fill="none" stroke-width="27" stroke-linecap="round" style="stroke:var(--rail-edge)" />
  <path d={arc} fill="none" stroke-width="24" stroke-linecap="round" style="stroke:var(--rail)" />
  {#each ks as k (k)}
    {@const [x, y] = pt(k)}
    <Bulb x={+x.toFixed(1)} y={+y.toFixed(1)} r={br} kind={k <= value ? 'you' : 'off'} />
  {/each}
  {#each tens as k (k)}
    {@const [x, y] = pt(k, R - 27)}
    <text x={x.toFixed(1)} y={(y + 5).toFixed(1)} class="t-dots dots-s mid" style:fill={k <= value ? 'var(--you-dim)' : 'var(--num-off)'}>{k}</text>
  {/each}
  <Knob x={knob[0]} y={knob[1]} />
  {#if focused}<circle cx={knob[0]} cy={knob[1]} r="31" fill="none" class="ring-focus" data-focus-ring />{/if}
  <path
    d={arc}
    fill="none"
    stroke="transparent"
    stroke-width="76"
    pointer-events="stroke"
    stroke-linecap="round"
    class="hit grab"
    data-rail="count"
    role="slider"
    tabindex={active ? 0 : -1}
    aria-label="Your count"
    aria-valuemin={0}
    aria-valuemax={max}
    aria-valuenow={value}
    aria-disabled={!active}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={cancel}
    onfocus={(e) => (focused = (e.currentTarget as Element).matches(':focus-visible'))}
    onblur={() => (focused = false)}
    onkeydown={key}
  />
</g>

<style>
  /* a keyboard's place on the rail: a white ring round your lamp (G-17 ruling 127) */
  .ring-focus {
    stroke: var(--white);
    stroke-width: var(--line-ring);
  }
</style>

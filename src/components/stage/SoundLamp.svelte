<svelte:options namespace="svg" />

<script lang="ts">
  // The mute lamp (G-19 part D): one small lamp, lit while the card's clicks are on, dark when
  // muted. A tap switches it; the choice is kept on the device (lib/click.ts). Sound starts on.
  import Bulb from './Bulb.svelte';
  import { click, clicks } from '../../lib/click';

  let { x, y }: { x: number; y: number } = $props();
  let muted = $state(clicks.muted);

  function flip() {
    clicks.setMuted(!muted);
    muted = clicks.muted;
    if (!muted) click('lamp'); // heard as it comes back on
  }
  function key(e: KeyboardEvent) {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    flip();
  }
</script>

<g class="hit" role="switch" tabindex="0" aria-checked={!muted} aria-label="Sound" data-btn="sound" data-sound={muted ? 'off' : 'on'} onclick={flip} onkeydown={key}>
  <rect x={x - 26} y={y - 22} width="52" height="56" fill="transparent" />
  <Bulb {x} {y} r={7} kind={muted ? 'off' : 'on'} />
  <text {x} y={y + 24} class="t-dots dots-xs cap mid" style:fill={muted ? 'var(--num-dim)' : 'var(--amber)'}>{muted ? 'MUTED' : 'SOUND'}</text>
</g>

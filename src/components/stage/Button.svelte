<svelte:options namespace="svg" />

<script lang="ts">
  // A cream button with a hard shadow; it sinks when pressed. kind you: the yellow one of a
  // pair (the choice that keeps what is yours). A real button for a finger, a key or a reader.
  // It clicks as it is pressed (G-19 part D).
  import { click } from '../../lib/click';
  let {
    y,
    label,
    onclick,
    x = 45,
    w = 300,
    kind = 'cream' as 'cream' | 'you',
    small = false,
    disabled = false,
    id = undefined as string | undefined,
  }: { y: number; label: string; onclick?: () => void; x?: number; w?: number; kind?: 'cream' | 'you'; small?: boolean; disabled?: boolean; id?: string } = $props();

  function press() {
    if (disabled) return;
    click('press');
    onclick?.();
  }
  function key(e: KeyboardEvent) {
    if (disabled || e.repeat) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      press();
    }
  }
</script>

<g class="btn" class:disabled role="button" tabindex={disabled ? -1 : 0} aria-disabled={disabled} aria-label={label} data-btn={id ?? label} onclick={press} onkeydown={key}>
  <rect {x} y={y + 7} width={w} height="58" rx="29" style="fill:var(--hard)" />
  <g class="btn-face">
    <rect {x} {y} width={w} height="58" rx="29" fill={kind === 'you' ? 'url(#fc-you)' : undefined} style:fill={kind === 'you' ? undefined : 'var(--cream)'} />
    <rect x={x + 6} y={y + 5} width={w - 12} height={w > 200 ? 22 : 20} rx={w > 200 ? 11 : 10} opacity={kind === 'you' ? 0.4 : 0.45} style="fill:var(--white)" />
    <text x={x + w / 2} y={y + 38} class="t-btn mid" class:small>{label}</text>
  </g>
</g>

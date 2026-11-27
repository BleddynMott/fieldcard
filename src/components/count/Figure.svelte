<svelte:options namespace="svg" />

<script lang="ts">
  // One of Count's troupe, standing on the boards (the picked page's countStage). lit: one to
  // count, in the brightest troupe paint with its light on the floor. Not lit: a dark figure
  // with only the stage's rim light on it. x, y: its feet. s: its size, larger nearer the front.
  let { x, y, s = 1, lit = false }: { x: number; y: number; s?: number; lit?: boolean } = $props();
  const body = 'M-7 0 Q-9 -16 -4 -22 Q0 -25 4 -22 Q9 -16 7 0Z';
</script>

<g transform="translate({x.toFixed(1)} {y.toFixed(1)}) scale({s.toFixed(2)})" data-figure={lit ? 'lit' : 'dark'}>
  <path d="M-6 1 Q12 -3 34 -4 Q38 0 32 3 Q12 5 -5 4Z" opacity=".45" style="fill:var(--black)" />
  {#if lit}
    <ellipse cx="0" cy="1" rx="20" ry="6" opacity=".5" filter="url(#fc-blur3)" style="fill:var(--troupe-1)" />
    <circle cx="0" cy="-16" r="20" opacity=".28" filter="url(#fc-blur6)" style="fill:var(--troupe-1)" />
  {/if}
  <path d={body} style:fill={lit ? 'var(--troupe-1)' : 'var(--head)'} />
  <path d={body} fill="url(#fc-shade)" opacity={lit ? 0.3 : 0.5} />
  <circle cx="0" cy="-29" r="5.6" style:fill={lit ? 'var(--troupe-1)' : 'var(--head-2)'} />
  <path d="M-4.4 -32 A5.6 5.6 0 0 1 3 -34" fill="none" stroke-width="1.3" opacity={lit ? 0.75 : 0.28} style="stroke:var(--white)" />
  <path d="M-6.5 -8 Q-8 -17 -4 -21" fill="none" stroke-width="1.1" opacity={lit ? 0.5 : 0.18} style="stroke:var(--white)" />
</g>

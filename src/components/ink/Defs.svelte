<svelte:options namespace="svg" />

<script lang="ts">
  // INK's own paints (G-22, I1 and J2; design/directions/ink-g22.html): the brass seen edge-on,
  // the frame's wood and the plank back, the paper lit from above, the hood's iron, its light
  // falling, each ink's glass lit from inside and its light down the stage front, and the grain
  // over cloth, boards and paper. Drawn once, on INK's screens only. Ids start fc-ink-.
  const GLASS = [
    ['var(--ink-red-light)', 'var(--ink-red)', 'var(--ink-red-deep)'],
    ['var(--ink-blue-light)', 'var(--ink-blue)', 'var(--ink-blue-deep)'],
    ['var(--ink-green-light)', 'var(--ink-green)', 'var(--ink-green-deep)'],
    ['var(--ink-orange-light)', 'var(--ink-orange)', 'var(--ink-orange-deep)'],
  ];
</script>

<defs>
  <radialGradient id="fc-ink-bezel" cx=".42" cy=".3" r=".75">
    <stop offset="0" style="stop-color:var(--brass-light)" />
    <stop offset=".55" style="stop-color:var(--brass)" />
    <stop offset="1" style="stop-color:var(--brass-dark)" />
  </radialGradient>
  <linearGradient id="fc-ink-wood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--ink-wood-light)" />
    <stop offset=".5" style="stop-color:var(--ink-wood)" />
    <stop offset="1" style="stop-color:var(--ink-wood-deep)" />
  </linearGradient>
  <linearGradient id="fc-ink-back" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" style="stop-color:var(--ink-back-edge)" />
    <stop offset=".5" style="stop-color:var(--ink-back)" />
    <stop offset="1" style="stop-color:var(--ink-back-deep)" />
  </linearGradient>
  <radialGradient id="fc-ink-paper" cx=".5" cy=".12" r=".95">
    <stop offset="0" style="stop-color:var(--ink-paper-hot)" />
    <stop offset=".4" style="stop-color:var(--ink-board)" />
    <stop offset=".78" style="stop-color:var(--ink-paper-edge)" />
    <stop offset="1" style="stop-color:var(--ink-paper-deep)" />
  </radialGradient>
  <linearGradient id="fc-ink-iron" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--ink-hood-light)" />
    <stop offset=".5" style="stop-color:var(--ink-hood)" />
    <stop offset="1" style="stop-color:var(--ink-hood-deep)" />
  </linearGradient>
  <linearGradient id="fc-ink-cone" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-opacity=".55" style="stop-color:var(--ink)" />
    <stop offset=".7" stop-opacity=".12" style="stop-color:var(--ink)" />
    <stop offset="1" stop-opacity="0" style="stop-color:var(--ink)" />
  </linearGradient>
  {#each GLASS as [light, mid, deep], i (i)}
    <radialGradient id="fc-ink-glass-{i}" cx=".42" cy=".36" r=".72">
      <stop offset="0" style="stop-color:var(--ink-glass-hot)" />
      <stop offset=".2" style="stop-color:{light}" />
      <stop offset=".6" style="stop-color:{mid}" />
      <stop offset="1" style="stop-color:{deep}" />
    </radialGradient>
    <radialGradient id="fc-ink-glass-hot-{i}" cx=".45" cy=".4" r=".8">
      <stop offset="0" style="stop-color:var(--white)" />
      <stop offset=".16" style="stop-color:{light}" />
      <stop offset=".62" style="stop-color:{mid}" />
      <stop offset="1" style="stop-color:{deep}" />
    </radialGradient>
    <linearGradient id="fc-ink-spill-{i}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-opacity=".55" style="stop-color:{mid}" />
      <stop offset="1" stop-opacity="0" style="stop-color:{mid}" />
    </linearGradient>
  {/each}
  <!-- a fine speckle over paper and cloth; long streaks for the grain of boards and wood -->
  <filter id="fc-ink-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="7" result="n" />
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 1.6" />
    <feComposite in2="SourceGraphic" operator="in" />
  </filter>
  <filter id="fc-ink-streak" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9 .035" numOctaves="3" seed="4" result="n" />
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2 1.25" />
    <feComposite in2="SourceGraphic" operator="in" />
  </filter>
  <filter id="fc-ink-blur10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
  <filter id="fc-ink-blur1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1" /></filter>
</defs>

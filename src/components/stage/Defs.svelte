<svelte:options namespace="svg" />

<script lang="ts">
  // no props: the same paints on every screen
</script>

<!-- The gradients and blurs every piece shares. Ids start fc- so no id reads as a colour. -->
<defs>
  <radialGradient id="fc-glow" cx=".5" cy=".1" r=".9">
    <stop offset="0" style="stop-color:var(--house-glow)" />
    <stop offset=".5" style="stop-color:var(--house-glow-mid)" />
    <stop offset="1" style="stop-color:var(--house)" />
  </radialGradient>
  <radialGradient id="fc-bulb">
    <stop offset="0" style="stop-color:var(--bulb-hot)" />
    <stop offset=".55" style="stop-color:var(--bulb)" />
    <stop offset="1" style="stop-color:var(--bulb-edge)" />
  </radialGradient>
  <radialGradient id="fc-you">
    <stop offset="0" style="stop-color:var(--you-hot)" />
    <stop offset=".5" style="stop-color:var(--you)" />
    <stop offset="1" style="stop-color:var(--you-deep)" />
  </radialGradient>
  <radialGradient id="fc-off">
    <stop offset="0" style="stop-color:var(--bulb-off)" />
    <stop offset="1" style="stop-color:var(--bulb-off-edge)" />
  </radialGradient>
  <radialGradient id="fc-cool" cx=".4" cy=".35">
    <stop offset="0" style="stop-color:var(--white)" />
    <stop offset=".5" style="stop-color:var(--crowd-mid)" />
    <stop offset="1" style="stop-color:var(--crowd-deep)" />
  </radialGradient>
  <radialGradient id="fc-vig" cx=".5" cy=".5" r=".75">
    <stop offset=".55" stop-opacity="0" style="stop-color:var(--black)" />
    <stop offset="1" stop-opacity=".7" style="stop-color:var(--black)" />
  </radialGradient>
  <linearGradient id="fc-curt" x1="0" y1="0" x2="34" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat">
    <stop offset="0" style="stop-color:var(--curtain-dark)" />
    <stop offset=".3" style="stop-color:var(--curtain)" />
    <stop offset=".5" style="stop-color:var(--curtain-light)" />
    <stop offset=".75" style="stop-color:var(--curtain-shade)" />
    <stop offset="1" style="stop-color:var(--curtain-dark)" />
  </linearGradient>
  <linearGradient id="fc-drape" x1="0" y1="0" x2="46" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat">
    <stop offset="0" style="stop-color:var(--drape-dark)" />
    <stop offset=".3" style="stop-color:var(--drape)" />
    <stop offset=".5" style="stop-color:var(--drape-light)" />
    <stop offset=".75" style="stop-color:var(--drape-shade)" />
    <stop offset="1" style="stop-color:var(--drape-dark)" />
  </linearGradient>
  <linearGradient id="fc-shade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-opacity=".1" style="stop-color:var(--black)" />
    <stop offset="1" stop-opacity=".75" style="stop-color:var(--black)" />
  </linearGradient>
  <linearGradient id="fc-top" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-opacity=".85" style="stop-color:var(--dark)" />
    <stop offset="1" stop-opacity="0" style="stop-color:var(--dark)" />
  </linearGradient>
  <linearGradient id="fc-beam" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-opacity=".34" style="stop-color:var(--beam)" />
    <stop offset="1" stop-opacity="0" style="stop-color:var(--beam)" />
  </linearGradient>
  <linearGradient id="fc-floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--floor-near)" />
    <stop offset="1" style="stop-color:var(--floor-far)" />
  </linearGradient>
  <linearGradient id="fc-apron" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--apron)" />
    <stop offset="1" style="stop-color:var(--dark)" />
  </linearGradient>
  <linearGradient id="fc-brass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--brass-light)" />
    <stop offset=".5" style="stop-color:var(--brass)" />
    <stop offset="1" style="stop-color:var(--brass-deep)" />
  </linearGradient>
  <linearGradient id="fc-seat" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" style="stop-color:var(--seat)" />
    <stop offset="1" style="stop-color:var(--seat-deep)" />
  </linearGradient>
  <radialGradient id="fc-scrim" cx=".5" cy=".95" r="1">
    <stop offset="0" style="stop-color:var(--scrim-1)" />
    <stop offset=".35" style="stop-color:var(--scrim-2)" />
    <stop offset=".7" style="stop-color:var(--scrim-3)" />
    <stop offset="1" style="stop-color:var(--scrim-4)" />
  </radialGradient>
  <filter id="fc-blur3" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.5" /></filter>
  <filter id="fc-blur6" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6" /></filter>
  <filter id="fc-blur14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
  <filter id="fc-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3" /></filter>
  <pattern id="fc-scan" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="1" opacity=".22" style="fill:var(--black)" /></pattern>
</defs>

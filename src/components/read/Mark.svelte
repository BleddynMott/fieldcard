<svelte:options namespace="svg" />

<script lang="ts">
  // One mark of a reveal, shown in its turn: the truth first, then everyone, then you (DESIGN.md
  // Don't 2). n: its place in the order.
  import type { Snippet } from 'svelte';

  let { n, children }: { n: number; children?: Snippet } = $props();
</script>

<g class="mark" style="--n:{n}">{@render children?.()}</g>

<style>
  .mark {
    animation: mark-in var(--dur-step) both;
    animation-delay: calc(var(--n) * var(--dur-step));
  }
  @keyframes mark-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .mark {
      animation: none;
    }
  }
</style>

import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

// base './' so the built site works under any path (a GitHub Pages project URL included).
export default defineConfig({
  base: './',
  plugins: [svelte()],
  // testTimeout: the 60-card tests take 4 to 6 s on a busy machine and flaked at vitest's 5 s
  // default (G-24 log: a different one each time, never a wrong answer); 30 s keeps a real hang caught
  test: { include: ['tests/**/*.test.ts'], environment: 'node', testTimeout: 30_000 },
});

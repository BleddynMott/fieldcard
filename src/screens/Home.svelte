<script lang="ts">
  // Home (picked screen 1, "1E"): the lit sign on the back wall, your lamp on its podium in the
  // spot, the curtains, and the house in front of you with a few cards already up.
  import Button from '../components/stage/Button.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import Sign from '../components/stage/Sign.svelte';
  import SoundLamp from '../components/stage/SoundLamp.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import type { StepId, StepResult } from '../lib/rules/for-day';
  import { seeded } from '../lib/stage';

  let {
    card,
    date,
    started = false,
    closed = false,
    saving = true,
    opensOn,
    results = {},
    onplay,
  }: {
    card: number | null;
    date: string;
    started?: boolean;
    closed?: boolean;
    saving?: boolean;
    opensOn: string;
    /** what has been played today: the footlights light with it (G-18 FL1) */
    results?: Partial<Record<StepId, StepResult>>;
    onplay: () => void;
  } = $props();

  const rings = [5, 4, 3, 2, 1];
  const swags = [0, 1, 2, 3, 4];
  // the audience in front of you, seen from behind; about one in five holds a card up
  const rng = seeded(8);
  const members: { x: number; y: number; s: number; lit: boolean; tilt: number }[] = [];
  (
    [
      [520, 1.5, 15],
      [566, 2, 11],
      [624, 2.7, 8],
    ] as const
  ).forEach(([y, s, n], k) => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 + (k & 1 ? 0.25 : -0.1)) * (390 / n) + (rng() - 0.5) * 6;
      const yy = y + rng() * 5;
      const lit = rng() < 0.22;
      members.push({ x, y: yy, s, lit, tilt: lit ? (rng() - 0.5) * 14 : 0 });
    }
  });
  // G-24 C2 and 9b (his picks): the date alone on the sign; the test 100 named once, under it, in
  // his sentence, before you play; no card number, day count or SIMULATED CROWD (ruling 252)
  const line = $derived(card === null ? `CARD 1 OPENS ${opensOn}` : date);
  const note = $derived(card === null ? '' : closed ? 'Today’s games are done. New ones at midnight.' : !saving ? 'This browser is not saving, so a reload starts again.' : '');
  const INTRO = ['100 test players played these games.', 'Beat as many as you can: a score', 'out of 100 on each.'];
  // shown to anyone yet to start, a browser that cannot save included, with its warning under it (review 1)
  const intro = $derived(card !== null && !closed && !started);
</script>

<Stage label="Fieldcard">
  {#each rings as i (i)}
    <circle cx="195" cy="330" r={i * 52} fill="none" stroke-width="14" opacity={0.035 + 0.012 * (5 - i)} style="stroke:var(--wall-ring)" />
  {/each}
  <path d="M150 -10 L240 -10 L290 470 L100 470Z" fill="url(#fc-beam)" filter="url(#fc-blur14)" />
  <Sign y={124} h={100} every={3}>
    <text x="195" y="183" class="t-title word mid" filter="url(#fc-blur6)" opacity=".8">FIELDCARD</text>
    <text x="195" y="183" class="t-title word mid">FIELDCARD</text>
    <Dots x={195} y={208} text={line.toUpperCase()} size="s" />
  </Sign>

  <!-- the stage floor, and your lamp on its podium in the spot -->
  <path d="M0 470 H390 V720 H0Z" fill="url(#fc-floor)" />
  <ellipse cx="195" cy="492" rx="120" ry="20" opacity=".22" filter="url(#fc-blur6)" style="fill:var(--beam)" />
  <path d="M160 392 H230 L222 486 H168Z" stroke-width="2" style="fill:var(--podium);stroke:var(--floor-line)" />
  <rect x="152" y="382" width="86" height="14" rx="5" style="fill:var(--podium-top)" />
  <circle cx="195" cy="372" r="34" opacity=".5" filter="url(#fc-blur14)" style="fill:var(--you)" />
  <path d="M173 382 A22 22 0 0 1 217 382Z" fill="url(#fc-you)" />
  <ellipse cx="188" cy="369" rx="7" ry="4" opacity=".6" style="fill:var(--white)" />
  <path d="M176 420 H214" stroke-width="3" opacity=".8" style="stroke:var(--you)" />

  <!-- curtains and the pelmet -->
  <path d="M0 0 H96 Q70 260 104 520 L0 560Z" fill="url(#fc-curt)" />
  <path d="M390 0 H294 Q320 260 286 520 L390 560Z" fill="url(#fc-curt)" />
  <path d="M0 0 H96 Q70 260 104 520 L0 560Z" fill="url(#fc-shade)" />
  <path d="M390 0 H294 Q320 260 286 520 L390 560Z" fill="url(#fc-shade)" />
  {#each swags as i (i)}
    <path d="M{i * 78} 0 Q{i * 78 + 39} 66 {i * 78 + 78} 0Z" fill="url(#fc-curt)" />
    <path d="M{i * 78} 0 Q{i * 78 + 39} 66 {i * 78 + 78} 0" fill="none" stroke-width="2" opacity=".5" style="stroke:var(--amber)" />
  {/each}

  {#each members as m, i (i)}
    <g transform="translate({m.x.toFixed(1)} {m.y.toFixed(1)}) scale({m.s})">
      <path d="M-9 12 Q-9 1 0 0 Q9 1 9 12Z" style="fill:var(--head)" />
      <circle cx="0" cy="-5" r="5.4" style="fill:var(--head-2)" />
      <path d="M-4.6 -8 A5.4 5.4 0 0 1 4.6 -8" fill="none" stroke-width="1.1" opacity=".55" style="stroke:var(--rim-light-2)" />
      <path d="M-8 4 Q-6 1.2 -1 .6" fill="none" stroke-width=".9" opacity=".35" style="stroke:var(--rim-light-2)" />
      {#if m.lit}
        <g transform="rotate({m.tilt.toFixed(1)} 6 -8)">
          <path d="M6 2 V-9" stroke-width="2.2" style="stroke:var(--head)" />
          <rect x="1" y="-19" width="10" height="11" rx="1.5" opacity=".8" filter="url(#fc-blur3)" style="fill:var(--crowd)" />
          <rect x="1.5" y="-18.5" width="9" height="10" rx="1.5" style="fill:var(--crowd-pale)" />
          <rect x="1.5" y="-18.5" width="9" height="10" rx="1.5" opacity=".55" style="fill:var(--crowd)" />
        </g>
      {/if}
    </g>
  {/each}
  <!-- G-18 FL1: the day ahead, a footlight a game (seven since G-24) on the stage's edge; lit for games played -->
  {#if card !== null}<Footlights y={502} {results} at={null} />{/if}
  <rect y="560" width="390" height="160" fill="url(#fc-shade)" opacity=".7" />

  {#if intro}
    {#each INTRO as l, i (i)}<text x="195" y={(note ? 562 : 584) + i * 23} class="t-body line cream mid" data-intro>{l}</text>{/each}
    {#if note}<text x="195" y="634" class="t-body note mid">{note}</text>{/if}
  {:else if note}<text x="195" y="606" class="t-body note mid">{note}</text>{/if}
  {#if card !== null && !closed}
    <Button y={intro ? 648 : 624} label={started ? 'Carry on' : 'Play'} onclick={onplay} id="play" />
  {/if}
  <!-- G-19 part D: the mute lamp, on the left curtain under the pelmet -->
  <SoundLamp x={40} y={92} />
</Stage>

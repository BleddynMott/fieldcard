// The twenty kinds of painted scenery (config rules.hideSeek.kinds), each drawn standing on its
// foot at 0,0. The first twelve are the picked page's FLATS; the last eight (tyres to fence) are
// G-11's, in the same manner. d: its outline. h: its height. w: its width. lines: what is painted
// on it. Its paint is the token --flat-<kind>. h is the height of its body (the log's stub
// stands above it). Shapes are filled nonzero, not the picked page's evenodd: the fence's rails
// lie over its pickets and would cut holes in them.
export interface FlatShape {
  d: string;
  h: number;
  w: number;
  lines: string;
}

const pickets = [-30, -20, -10, 0, 10, 20, 30].map((x) => `M${x - 3.5} 0 V-30 L${x} -36 L${x + 3.5} -30 V0Z`).join(' ');

export const FLATS: Record<string, FlatShape> = {
  shed: { d: 'M-26 0 V-38 L0 -56 L26 -38 V0Z', h: 56, w: 52, lines: 'M-6 0 V-24 H8 V0 M-26 -38 H26' },
  tree: { d: 'M-5 0 V-30 Q-26 -30 -24 -50 Q-22 -70 0 -70 Q22 -70 24 -50 Q26 -30 5 -30 V0Z', h: 70, w: 48, lines: 'M0 -30 V-48 M0 -40 L-10 -52 M0 -44 L9 -56' },
  bench: { d: 'M-30 0 V-30 H30 V0 H24 V-12 H-24 V0Z', h: 30, w: 60, lines: 'M-30 -21 H30' },
  bin: { d: 'M-12 0 L-15 -30 H-17 V-35 H17 V-30 H15 L12 0Z', h: 35, w: 34, lines: 'M-6 -6 L-7 -26 M0 -6 V-26 M6 -6 L7 -26' },
  hedge: { d: 'M-36 0 V-22 Q-36 -34 -24 -32 Q-12 -42 0 -34 Q12 -42 24 -32 Q36 -34 36 -22 V0Z', h: 38, w: 72, lines: '' },
  goal: { d: 'M-32 0 V-46 H32 V0 H27 V-41 H-27 V0Z', h: 46, w: 64, lines: 'M-27 -30 H27 M-27 -18 H27 M-14 -41 V0 M0 -41 V0 M14 -41 V0' },
  slide: { d: 'M-30 0 V-50 H-16 L28 -6 L32 0 H22 L-16 -38 V0Z', h: 50, w: 62, lines: 'M-30 -12 H-16 M-30 -24 H-16 M-30 -36 H-16' },
  wall: { d: 'M-34 0 V-32 H34 V0Z', h: 32, w: 68, lines: 'M-34 -11 H34 M-34 -22 H34 M-12 -32 V-22 M12 -32 V-22 M0 -22 V-11 M-22 -22 V-11 M22 -22 V-11 M-12 -11 V0 M12 -11 V0' },
  bush: { d: 'M-22 0 Q-32 -22 -13 -25 Q-6 -38 9 -27 Q28 -27 22 0Z', h: 34, w: 50, lines: '' },
  cones: { d: 'M-28 0 L-20 -24 L-12 0Z M-8 0 L0 -24 L8 0Z M12 0 L20 -24 L28 0Z', h: 24, w: 56, lines: 'M-23 -9 H-17 M-3 -9 H3 M17 -9 H23' },
  van: { d: 'M-38 0 V-24 Q-38 -36 -26 -36 H12 L28 -22 H38 V0Z', h: 36, w: 76, lines: 'M10 -32 L24 -20 H-2 V-32Z M-30 -32 H-8 V-20 H-30Z' },
  steps: { d: 'M-30 0 V-14 H-11 V-28 H8 V-42 H30 V0Z', h: 42, w: 60, lines: '' },
  tyres: {
    d: 'M-20 0 Q-25 0 -25 -6 Q-25 -12 -20 -12 Q-25 -12 -25 -18 Q-25 -24 -20 -24 Q-25 -24 -25 -30 Q-25 -36 -20 -36 H20 Q25 -36 25 -30 Q25 -24 20 -24 Q25 -24 25 -18 Q25 -12 20 -12 Q25 -12 25 -6 Q25 0 20 0Z',
    h: 36,
    w: 50,
    lines: 'M-21 -12 H21 M-21 -24 H21 M-12 -3 V-9 M0 -3 V-9 M12 -3 V-9 M-6 -15 V-21 M6 -15 V-21 M-12 -27 V-33 M0 -27 V-33 M12 -27 V-33',
  },
  nets: { d: 'M-34 0 V-38 H-30 V-33 H30 V-38 H34 V0 H30 V-11 H-30 V0Z', h: 38, w: 68, lines: 'M-30 -26 H30 M-30 -18 H30 M-20 -33 V-11 M-10 -33 V-11 M0 -33 V-11 M10 -33 V-11 M20 -33 V-11' },
  hut: { d: 'M-20 0 V-26 H-29 Q-24 -52 0 -55 Q24 -52 29 -26 H20 V0Z', h: 55, w: 58, lines: 'M-6 0 V-14 Q0 -21 6 -14 V0 M-20 -26 H20 M-16 -36 Q0 -42 16 -36' },
  log: { d: 'M-32 0 Q-38 -10 -32 -20 H-10 L-6 -30 L2 -28 L1 -20 H26 Q36 -20 36 -10 Q36 0 26 0Z', h: 20, w: 72, lines: 'M26 -16 Q31 -10 26 -4 M-26 -13 H-10 M-2 -7 H14 M6 -14 H16' },
  trolley: {
    d: 'M-28 -44 H-20 L-17 -38 H26 L20 -17 H-12 L-10 -11 H20 V-4 H18 a4 4 0 1 1 -8 0 H-6 a4 4 0 1 1 -8 0 L-17 -16 L-23 -40 H-28Z',
    h: 44,
    w: 54,
    lines: 'M-14 -31 H24 M-12 -24 H22 M-6 -38 L-3 -17 M6 -38 L6 -17 M17 -38 L14 -17',
  },
  flowerbed: {
    d: 'M-34 0 V-10 H-32 Q-35 -20 -26 -18 Q-24 -27 -16 -20 Q-10 -29 -4 -20 Q2 -28 8 -20 Q14 -29 20 -20 Q28 -26 28 -17 Q36 -18 32 -10 H34 V0Z',
    h: 27,
    w: 68,
    lines: 'M-34 -10 H34 M-22 -10 V-15 M-8 -10 V-16 M6 -10 V-15 M20 -10 V-16',
  },
  sandpit: { d: 'M-36 0 V-10 H-29 Q-18 -25 -4 -23 Q4 -30 12 -22 Q24 -22 29 -10 H36 V0Z', h: 26, w: 72, lines: 'M-36 -10 H36 M-18 -10 V0 M0 -10 V0 M18 -10 V0' },
  fence: { d: `${pickets} M-34 -25 H34 V-20 H-34Z M-34 -11 H34 V-6 H-34Z`, h: 36, w: 68, lines: '' },
};

/** The paint a kind shows when the follow spot is on it. */
export const paintOf = (kind: string) => `var(--flat-${kind})`;

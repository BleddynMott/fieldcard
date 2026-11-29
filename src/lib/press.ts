// One activation per press, from any input (round-2 a8). Controls act on pointerdown for speed;
// the click that follows a pointer press is then ignored. A click that arrives with no pointer press
// before it (keyboard, VoiceOver, TalkBack, switch access) acts, whatever its `detail`.
export function pressOrClick() {
  let pressed = false;
  return {
    press(fn: () => void) {
      pressed = true;
      fn();
    },
    click(fn: () => void) {
      if (!pressed) fn();
      pressed = false;
    },
  };
}

/** Next on a reveal that follows a button at once (G-18: one lever a day). The second tap of a
 *  double tap lands where Next is drawn, so Next is deaf for --dur-step after the reveal shows,
 *  as Repeat's end is after Bank. Call open() as the reveal shows, next() from Next. */
export function heldNext(onnext: () => void, ms: () => number) {
  let at = Infinity;
  return {
    open() {
      at = performance.now();
    },
    next() {
      if (performance.now() - at >= ms()) onnext();
    },
  };
}

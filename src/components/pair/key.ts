// Who you are to the four (R-11: the four are seeded by card and the player's own key). There are
// no accounts, so the key is a random name made once on this device and kept in its storage
// (ruling 73). It names nobody: it only makes your four the same on a reload and different from
// another player's. Where storage is refused, the key lasts as long as the page.
const NAME = 'fieldcard:player-key';
let made = '';

export function playerKey(): string {
  try {
    const kept = localStorage.getItem(NAME);
    if (kept) return kept;
  } catch {
    /* storage refused: fall through to a key for this page */
  }
  if (!made) {
    const words = new Uint32Array(2);
    crypto.getRandomValues(words);
    made = `p${words[0].toString(36)}${words[1].toString(36)}`;
  }
  try {
    localStorage.setItem(NAME, made);
  } catch {
    /* not kept: the same key is used until the page goes */
  }
  return made;
}

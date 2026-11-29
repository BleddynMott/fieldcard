// The harness's own check (G-05): a finger tap reaches a stage button, and the pieces draw
// without a page error on all four boards.
import { expect, launch } from './cdp.mjs';

const b = await launch();
try {
  for (const board of ['a', 'b', 'c', 'd', 'e']) {
    await b.goto(`${process.env.BASE}/?bench=${board}`);
    await b.waitFor('document.querySelector("svg.stage")');
    expect((await b.eval('document.querySelectorAll("svg.stage *").length')) > 50, `board ${board} to draw`);
  }
  await b.goto(`${process.env.BASE}/?bench=b`);
  await b.press('a');
  await b.press('b');
  expect((await b.eval('document.querySelector("output").dataset.taps')) === '2', 'two taps to be counted');
  // the lever: a tap on a word, and a drag of the knob
  await b.goto(`${process.env.BASE}/?bench=e`);
  await b.press('bank');
  expect((await b.eval('document.querySelector("output").dataset.choice')) === 'bank', 'a tap on Bank to bank');
  await b.goto(`${process.env.BASE}/?bench=e`);
  const from = await b.stagePoint(195, 474);
  const to = await b.stagePoint(287, 566);
  await b.drag([from, [(from[0] + to[0]) / 2, from[1] + 20], to]);
  expect((await b.eval('document.querySelector("output").dataset.choice')) === 'double', 'a throw to the right to double');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('bench: five boards draw, taps counted, the lever throws');
} finally {
  await b.close();
}

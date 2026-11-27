// The harness's own check (G-05): a finger tap reaches a stage button, and the pieces draw
// without a page error on all four boards.
import { expect, launch } from './cdp.mjs';

const b = await launch();
try {
  for (const board of ['a', 'b', 'c', 'd']) {
    await b.goto(`${process.env.BASE}/?bench=${board}`);
    await b.waitFor('document.querySelector("svg.stage")');
    expect((await b.eval('document.querySelectorAll("svg.stage *").length')) > 50, `board ${board} to draw`);
  }
  await b.goto(`${process.env.BASE}/?bench=b`);
  await b.press('a');
  await b.press('b');
  expect((await b.eval('document.querySelector("output").dataset.taps')) === '2', 'two taps to be counted');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('bench: four boards draw, two taps counted');
} finally {
  await b.close();
}

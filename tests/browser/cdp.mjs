// A small driver for headless Chrome over its debugging port, with no dependency (G-05 spec 6):
// Node's own WebSocket and fetch. It opens one page at 390 by 720, taps, drags, reads the page
// and takes screenshots. Used by the play tests (tests/browser/*.play.mjs) and by shot.mjs.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// motion: true leaves motion on (G-24 review 1: the curtains' cloth runs only with motion, and every
// other check forces reduced motion so its timings are steady)
export async function launch({ width = 390, height = 720, scale = 1, mobile = true, motion = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'fieldcard-chrome-'));
  const flags = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', ...(motion ? [] : ['--force-prefers-reduced-motion']), 'about:blank'];
  const proc = spawn(CHROME, flags, { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await new Promise((resolve, reject) => {
    let err = '';
    const t = setTimeout(() => reject(new Error('Chrome did not start: ' + err.slice(-400))), 20000);
    proc.stderr.on('data', (d) => {
      err += d;
      const m = /DevTools listening on ws:\/\/[^:]+:(\d+)\//.exec(err);
      if (m) {
        clearTimeout(t);
        resolve(Number(m[1]));
      }
    });
    proc.on('exit', () => reject(new Error('Chrome exited: ' + err.slice(-400))));
  });
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  let id = 0;
  const waiting = new Map();
  let loaded = null; // resolves on the next Page.loadEventFired
  const errors = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) {
      const { resolve, reject } = waiting.get(msg.id);
      waiting.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method === 'Page.loadEventFired') {
      loaded?.();
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      const t = setTimeout(() => {
        waiting.delete(n);
        reject(new Error('Chrome did not answer ' + method + ' in 30 s'));
      }, 30000);
      waiting.set(n, { resolve: (v) => (clearTimeout(t), resolve(v)), reject: (e) => (clearTimeout(t), reject(e)) });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });

  const b = {
    errors,
    send,
    sleep,
    async goto(url) {
      // wait for this navigation's own load event, not the last page's readyState
      const done = new Promise((res) => (loaded = res));
      await send('Page.navigate', { url });
      await Promise.race([done, sleep(15000)]);
      loaded = null;
      await b.waitFor('document.readyState === "complete"');
      await b.eval('document.fonts.ready.then(() => true)');
      await sleep(150);
    },
    /** Runs an expression in the page and returns its value (promises are awaited). */
    async eval(expression) {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('in page: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async waitFor(expression, ms = 8000, what = expression) {
      const end = Date.now() + ms;
      for (;;) {
        if (await b.eval(`!!(${expression})`)) return;
        if (Date.now() > end) throw new Error('timed out waiting for: ' + what);
        await sleep(40);
      }
    },
    /** Where a selector's middle is on the screen. */
    async centre(selector) {
      const p = await b.eval(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      if (!p) throw new Error('nothing matches ' + selector);
      return p;
    },
    /** A finger tap at a point on the screen. */
    async tapAt(x, y) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(30);
    },
    async tap(selector) {
      const [x, y] = await b.centre(selector);
      await b.tapAt(x, y);
    },
    /** Taps the stage button with this label or id (Button.svelte's data-btn). */
    async press(name) {
      await b.waitFor(`document.querySelector('[data-btn=${JSON.stringify(name)}]')`, 8000, 'button ' + name);
      await sleep(450); // a person's beat: a fresh screen and the lever take no finger for --dur-step
      await b.tap(`[data-btn=${JSON.stringify(name)}]`);
    },
    /** A finger drag through the given points. */
    async drag(points, stepMs = 16) {
      const [first, ...rest] = points;
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: first[0], y: first[1] }] });
      for (const [x, y] of rest) {
        await sleep(stepMs);
        await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
      }
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(30);
    },
    /** A point in the 390 by 720 drawing, as a point on the screen. */
    async stagePoint(x, y) {
      return b.eval(`(() => { const s = document.querySelector('svg.stage'); const p = new DOMPoint(${x}, ${y}).matrixTransform(s.getScreenCTM()); return [p.x, p.y]; })()`);
    },
    async tapStage(x, y) {
      const [sx, sy] = await b.stagePoint(x, y);
      await b.tapAt(sx, sy);
    },
    async text() {
      return b.eval('document.body.innerText + " " + [...document.querySelectorAll("svg text")].map((t) => t.textContent).join(" | ")');
    },
    async screenshot(path, clip) {
      const r = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
      writeFileSync(path, Buffer.from(r.data, 'base64'));
      return path;
    },
    async resize(w, h) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false });
    },
    async close() {
      try {
        ws.close();
      } catch {
        /* already closed */
      }
      proc.stderr.destroy(); // or Node can wait on Chrome's pipe and the test never exits
      proc.kill();
      await sleep(100);
      rmSync(dir, { recursive: true, force: true });
    },
  };
  return b;
}

/** A tiny assert for play tests: throws with what was expected. */
export function expect(cond, what) {
  if (!cond) throw new Error('expected ' + what);
}

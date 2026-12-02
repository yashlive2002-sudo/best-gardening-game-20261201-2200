// Renders the game's screenshot scenes in a real headless browser (Edge or Chrome) over the
// DevTools protocol and saves each canvas frame as a JPEG under screenshots/, under the 256 KiB cap.
// It also loads the plain game, clicks Start and a few plots, and reports any page error.
//
//   node serve.ts   (in another terminal)   then   node tools/capture.mjs [--check-only] [--port 8080] [--browser <path>]
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const checkOnly = args.includes('--check-only');
const browserAt = args.indexOf('--browser');
const browser = browserAt >= 0 ? args[browserAt + 1] : 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const portAt = args.indexOf('--port');
const base = `http://localhost:${portAt >= 0 ? args[portAt + 1] : 8080}/`;
const port = 9333;
const MAX_BYTES = 250 * 1024;

const profile = mkdtempSync(join(tmpdir(), 'garden-shots-'));
const proc = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1280,800', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageSocket() {
  for (let i = 0; i < 50; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // not up yet
    }
    await sleep(200);
  }
  throw new Error('browser did not open a debugging port');
}

const ws = new WebSocket(await pageSocket());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let nextId = 1;
const pending = new Map();
const problems = [];
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') problems.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') problems.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
  else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') problems.push(`${msg.params.entry.text} ${msg.params.entry.url ?? ''}`);
});
const send = (method, params = {}) => new Promise((resolve) => {
  const id = nextId++;
  pending.set(id, resolve);
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

async function open(url, ready) {
  await send('Page.navigate', { url });
  for (let i = 0; i < 100; i += 1) {
    await sleep(100);
    if (await evaluate(ready)) return true;
  }
  return false;
}

/** Clicks at canvas coordinates (the page scales the canvas, so map through its rectangle). */
async function click(x, y) {
  const rect = await evaluate('(() => { const r = document.getElementById("game").getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()');
  const px = rect[0] + (x / 1280) * rect[2];
  const py = rect[1] + (y / 800) * rect[3];
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: px, y: py });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: px, y: py, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: px, y: py, button: 'left', clickCount: 1 });
  await sleep(60);
}

async function key(k, code) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: k.length === 1 ? k.toUpperCase().charCodeAt(0) : 13 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
  await sleep(60);
}

// 1. A plain game: start, then play a short morning with mouse and keys.
await open(base, 'document.readyState === "complete"');
await sleep(600);
await key('Enter', 'Enter');
await key('3', 'Digit3');
for (const [x, y] of [[94, 146], [174, 146], [254, 146], [524, 146]]) await click(x, y);
await key('2', 'Digit2');
await click(94, 466); // lawn: refused, till first
await key('1', 'Digit1');
await click(94, 466);
await key('2', 'Digit2');
await click(94, 466);
await key('Enter', 'Enter');
await sleep(300);
await key('Enter', 'Enter');
await sleep(300);
const state = await evaluate('document.title');
if (!checkOnly) await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }).then((r) => writeFileSync(join(tmpdir(), 'garden-live.jpg'), Buffer.from(r.result.data, 'base64')));
console.log(`live play: ${state}; page problems so far: ${problems.length}`);

// 2. The screenshot scenes.
if (!checkOnly) {
  const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
  mkdirSync(new URL('../screenshots/', import.meta.url), { recursive: true });
  for (const shot of shots) {
    const ok = await open(`${base}${shot.query}`, 'document.body.dataset.ready === "1"');
    if (!ok) {
      problems.push(`scene ${shot.query} never became ready`);
      continue;
    }
    let quality = 0.92;
    let bytes;
    do {
      const url = await evaluate(`document.getElementById('game').toDataURL('image/jpeg', ${quality})`);
      bytes = Buffer.from(url.split(',')[1], 'base64');
      quality -= 0.04;
    } while (bytes.length > MAX_BYTES && quality > 0.4);
    writeFileSync(new URL(`../screenshots/${shot.name}`, import.meta.url), bytes);
    console.log(`${shot.name}: ${bytes.length} bytes at quality ${(quality + 0.04).toFixed(2)}`);
  }
}

console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'no page errors');
ws.close();
proc.kill();
process.exit(problems.length ? 1 : 0);

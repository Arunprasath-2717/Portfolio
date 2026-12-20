// Screenshot and timing capture over the Chrome DevTools Protocol (no extra dependencies).
// Usage: node scripts/capture.mjs <baseUrl> <outDir>
// Needs a local Chromium; set CHROME to override the binary path.
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const base = process.argv[2] ?? 'http://localhost:4173';
const out = process.argv[3] ?? 'docs/v3/screens/after';
const chrome = process.env.CHROME ?? '/usr/bin/chromium';
const port = 9333;
const profile = await fs.mkdtemp(path.join(process.env.CAPTURE_TMP ?? os.tmpdir(), 'portfolio-capture-'));
await fs.mkdir(out, { recursive: true });

const proc = spawn(chrome, [
  '--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--hide-scrollbars',
  '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: process.env.DEBUG ? 'inherit' : 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  await sleep(200);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    wsUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  } catch {}
}
if (process.env.DEBUG) console.log('ws', wsUrl);
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const i = ++id;
    if (process.env.DEBUG) console.log('->', method);
    pending.set(i, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
async function done() {
  ws.close();
  const exited = new Promise((r) => proc.once('exit', r));
  proc.kill();
  await exited;
  await fs.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
await send('Page.enable');
await send('Runtime.enable');

async function shoot(name, url, { w, h, mobile = false, reduced = false, scrollTo = null, wait = 6500, reelAt = null }) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
  await send('Page.navigate', { url });
  await sleep(wait);
  if (reelAt !== null) {
    await evaluate(`(() => { const r = document.querySelector('.reel'); if (r) scrollTo(0, r.offsetTop + (r.offsetHeight - innerHeight) * ${reelAt}); return 1; })()`);
    await sleep(5000);
  }
  if (scrollTo) {
    await evaluate(`document.querySelector(${JSON.stringify(scrollTo)}).scrollIntoView(); 1`);
    await sleep(2500);
  }
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  await fs.writeFile(path.join(out, `${name}.png`), Buffer.from(data, 'base64'));
  console.log('captured', name);
}

const D = { w: 1440, h: 900 };
const M = { w: 390, h: 844, mobile: true };
const shots = [
  ['desktop_home', '/', D],
  ['desktop_home_verifai', '/', { ...D, scrollTo: '#project-verifai' }],
  ['desktop_home_atlox', '/', { ...D, scrollTo: '#project-atlox-ai' }],
  ['desktop_home_cadastra', '/', { ...D, scrollTo: '#project-cadastravision' }],
  ['desktop_home_about', '/', { ...D, scrollTo: '#about' }],
  ['desktop_home_experience', '/', { ...D, scrollTo: '#experience' }],
  ['desktop_home_contact', '/', { ...D, scrollTo: '#contact' }],
  ['desktop_work_verifai', '/work/verifai', D],
  ['desktop_work_atlox-ai', '/work/atlox-ai', D],
  ['desktop_work_cadastravision', '/work/cadastravision', D],
  ['desktop_nope', '/nope', D],
  ['desktop_home_reduced', '/', { ...D, reduced: true, wait: 3000 }],
  ['mobile_home', '/', M],
  ['mobile_home_verifai', '/', { ...M, scrollTo: '#project-verifai' }],
  ['mobile_home_about', '/', { ...M, scrollTo: '#about' }],
  ['mobile_home_contact', '/', { ...M, scrollTo: '#contact' }],
  ['mobile_work_verifai', '/work/verifai', M],
  ['mobile_work_atlox-ai', '/work/atlox-ai', M],
  ['mobile_work_cadastravision', '/work/cadastravision', M],
  ['mobile_nope', '/nope', M],
];
if (process.env.PERF) {
  // Field-style vitals from the production preview: LCP, CLS, FCP, long tasks, bytes and idle frame rate.
  const runs = [
    ['desktop', { w: 1440, h: 900, mobile: false, cpu: 1 }],
    ['mobile (4x CPU throttle)', { w: 390, h: 844, mobile: true, cpu: 4 }],
  ];
  const report = [];
  // warm-up: the first navigation out of about:blank reports timings against the browser's start, not the page's
  await send('Page.navigate', { url: base + '/robots.txt' });
  await sleep(1500);
  for (const [label, o] of runs) {
    await send('Emulation.setDeviceMetricsOverride', { width: o.w, height: o.h, deviceScaleFactor: 1, mobile: o.mobile });
    await send('Emulation.setCPUThrottlingRate', { rate: o.cpu });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
      window.__v = { lcp: 0, cls: 0, lt: 0, ltc: 0 };
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__v.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__v.lt += Math.max(0, e.duration - 50); window.__v.ltc++; } }).observe({ type: 'longtask', buffered: true });` });
    await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    await send('Page.navigate', { url: base + '/' });
    await sleep(9000);
    const v = await evaluate(`(async () => {
      const nav = performance.getEntriesByType('navigation')[0];
      const res = performance.getEntriesByType('resource');
      const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
      const kb = (f) => Math.round(res.filter(f).reduce((a, r) => a + r.transferSize, 0) / 1024);
      const frames = await new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : r(n / 2); }; requestAnimationFrame(f); });
      return { fcp: Math.round(fcp), lcp: Math.round(window.__v.lcp), cls: +window.__v.cls.toFixed(3), blockingMs: Math.round(window.__v.lt), longTasks: window.__v.ltc,
        domContentLoaded: Math.round(nav.domContentLoadedEventEnd), jsKB: kb(r => r.name.endsWith('.js')), cssKB: kb(r => r.name.endsWith('.css')), fontKB: kb(r => r.name.endsWith('.woff2')), imgKB: kb(r => /\.(webp|png|jpe?g)/.test(r.name)),
        fps: frames };
    })()`);
    report.push({ label, ...v });
    console.log(label, JSON.stringify(v));
  }
  await fs.writeFile(path.join(out, 'perf.json'), JSON.stringify(report, null, 2) + '\n');
  await done(); process.exit(0);
}
const only = process.env.ONLY;
for (const [name, route, opt] of shots) if (!only || name.includes(only)) await shoot(name, base + route, opt);

await done();

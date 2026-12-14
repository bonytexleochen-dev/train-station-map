// README 用的手機截圖（390×844，2 倍解析度）。用法：node scripts/shot-readme.mjs <輸出資料夾> [網址，預設線上版]
// 需要 Node 22 以上與 Chrome（路徑不同時設環境變數 CHROME）。
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
const out = process.argv[2], base = (process.argv[3] ?? 'https://twtrain.pages.dev/').replace(/\/?$/, '/');
if (!out) { console.error('用法：node scripts/shot-readme.mjs <輸出資料夾> [網址]'); process.exit(1); }
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
/** 檔名、路由、往下捲幾 px */
const pages = [
  ['home', '#/', 0], ['pick', '#/pick/south', 0], ['map', '#/r/south', 0], ['station', '#/s/4220', 0],
  ['food', '#/s/4220/food/famous', 0], ['temple', '#/s/4220/temple', 0], ['train', '#/s/4220/train/1000', 0],
  ['trips', '#/trips/south', 0], ['trip', '#/trip/4080A', 0], ['stroll', '#/stroll/north', 0],
];
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const prof = fs.mkdtempSync(path.join(process.env.SHOT_TMP ?? os.tmpdir(), 'shot-'));
const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + prof, 'about:blank'], { stdio: 'ignore' });
try {
  const pf = path.join(prof, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(pf); i++) await sleep(100);
  await sleep(200);
  const port = fs.readFileSync(pf, 'utf8').split('\n')[0];
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let n = 0; const wait = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (wait.has(d.id)) { wait.get(d.id)(d.result); wait.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  for (const [name, hash, y] of pages) {
    await send('Page.navigate', { url: 'about:blank' });
    await send('Page.navigate', { url: base + hash }); await sleep(5000);
    if (y) await send('Runtime.evaluate', { expression: `document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+50&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTop=${y}});scrollTo(0,${y})` });
    await sleep(1200);
    const { data } = await send('Page.captureScreenshot', { format: 'webp', quality: 82 });
    fs.writeFileSync(path.join(out, name + '.webp'), Buffer.from(data, 'base64')); console.log(name);
  }
  await send('Browser.close');
} finally { proc.kill(); await sleep(800); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); }

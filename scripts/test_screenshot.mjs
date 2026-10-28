import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const userDataDir = 'C:\\Users\\Sayaji_Kapse_2006\\.gemini\\antigravity\\brain\\1d2e818f-a271-4c4a-affa-f79249be7216\\scratch\\edge_profile';

async function main() {
  console.log('1. Starting Next.js production server...');
  const nextBin = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
  const server = spawn(process.execPath, [nextBin, 'start', '-p', '3000'], {
    cwd: process.cwd(),
    stdio: 'ignore'
  });

  // Wait for server ready
  let ready = false;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch('http://localhost:3000/biology');
      if (res.status === 200) {
        ready = true;
        console.log('Next.js server is ready (200 OK)!');
        break;
      }
    } catch (e) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  if (!ready) {
    console.error('Server failed to start in time.');
    server.kill();
    process.exit(1);
  }

  console.log('2. Starting Edge headless...');
  const edge = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000/biology'
  ]);

  // Wait for edge port
  let targetTab = null;
  for (let i = 0; i < 20; i++) {
    try {
      const listRes = await fetch('http://127.0.0.1:9222/json/list');
      const tabs = await listRes.json();
      targetTab = tabs.find(t => t.url && t.url.includes('localhost:3000/biology'));
      if (targetTab && targetTab.webSocketDebuggerUrl) {
        console.log('Found target tab:', targetTab.title, targetTab.url);
        break;
      }
    } catch (e) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  if (!targetTab) {
    console.error('Could not find biology tab in Edge.');
    edge.kill();
    server.kill();
    process.exit(1);
  }

  console.log('3. Connecting to CDP via WebSocket...');
  const ws = new WebSocket(targetTab.webSocketDebuggerUrl);

  let msgId = 1;
  const pending = new Map();

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(data.error);
      else resolve(data.result);
    }
  };

  const send = (method, params = {}) => {
    const id = msgId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  };

  await new Promise(r => ws.onopen = r);
  console.log('CDP WebSocket connected!');

  // Enable Page, Runtime, Emulation
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  // Wait for 3D canvas and initial render
  console.log('Waiting 4s for Three.js canvas & simulation setup...');
  await new Promise(r => setTimeout(r, 4000));

  // Capture test screenshot
  console.log('Capturing test screenshot...');
  const screenshotRes = await send('Page.captureScreenshot', { format: 'png' });
  const outPath = path.join(process.cwd(), 'bio', 'MITOSIS-', 'screenshots', 'phase9', 'test_frame.png');
  fs.writeFileSync(outPath, Buffer.from(screenshotRes.data, 'base64'));
  console.log('Saved test screenshot to:', outPath);

  ws.close();
  edge.kill();
  server.kill();
  console.log('Clean shutdown.');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

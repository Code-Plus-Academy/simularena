const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const USER_DATA = path.resolve(__dirname, '../../temp-edge-profile-measure');

const proc = spawn(EDGE_PATH, [
  '--headless=new',
  '--disable-gpu',
  '--remote-debugging-port=9223',
  '--user-data-dir=' + USER_DATA,
  '--window-size=1440,900',
  'http://localhost:3000/biology'
], { stdio: 'ignore' });

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function run() {
  await sleep(3000);
  http.get('http://127.0.0.1:9223/json', (res) => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
      const targets = JSON.parse(d);
      const target = targets.find(t => t.url.includes('/biology')) || targets[0];
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      ws.onopen = async () => {
        let msgId = 1;
        const sendEval = (expr) => new Promise((resolve) => {
          const id = msgId++;
          const handler = (e) => {
            const data = JSON.parse(e.data);
            if (data.id === id) {
              ws.removeEventListener('message', handler);
              resolve(data.result?.result?.value);
            }
          };
          ws.addEventListener('message', handler);
          ws.send(JSON.stringify({
            id,
            method: 'Runtime.evaluate',
            params: { expression: expr, returnByValue: true, awaitPromise: true }
          }));
        });

        // Wait up to 15 seconds for hydration
        console.log('Waiting for elements to hydrate...');
        for (let i = 0; i < 30; i++) {
          const ready = await sendEval(`document.querySelector('footer') !== null || document.querySelector('header') !== null`);
          if (ready) break;
          await sleep(500);
        }

        const measurement = await sendEval(`(() => {
          const f = document.querySelector('footer');
          const m = document.querySelector('main');
          const c = document.querySelector('canvas');
          const nav = document.querySelector('nav');
          const header = document.querySelector('header');
          const aside = document.querySelector('aside');
          return {
            window: { w: window.innerWidth, h: window.innerHeight },
            nav: nav ? nav.getBoundingClientRect() : null,
            header: header ? header.getBoundingClientRect() : null,
            aside: aside ? aside.getBoundingClientRect() : null,
            main: m ? m.getBoundingClientRect() : null,
            canvas: c ? c.getBoundingClientRect() : null,
            footer: f ? f.getBoundingClientRect() : null
          };
        })()`);

        console.log('MEASUREMENT:', JSON.stringify(measurement, null, 2));
        ws.close();
        proc.kill();
        process.exit(0);
      };
    });
  }).on('error', (err) => {
    console.error('HTTP Error:', err.message);
    proc.kill();
    process.exit(1);
  });
}

run();

import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const userDataDir = 'C:\\Users\\Sayaji_Kapse_2006\\.gemini\\antigravity\\brain\\1d2e818f-a271-4c4a-affa-f79249be7216\\scratch\\edge_profile';

if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true });
}

console.log('Spawning Edge...');
const edge = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9222',
  `--user-data-dir=${userDataDir}`,
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  'http://localhost:3000/biology'
]);

edge.on('error', (err) => {
  console.error('Edge spawn error:', err);
});

// Wait 3 seconds for port to open
setTimeout(async () => {
  try {
    const listRes = await fetch('http://127.0.0.1:9222/json/list');
    const tabs = await listRes.json();
    console.log('Open tabs:', tabs.length, tabs.map(t => t.url));
    edge.kill();
    process.exit(0);
  } catch (e) {
    console.error('Fetch error:', e);
    edge.kill();
    process.exit(1);
  }
}, 3000);

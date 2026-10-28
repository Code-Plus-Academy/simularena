import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const userDataDir = 'C:\\Users\\Sayaji_Kapse_2006\\.gemini\\antigravity\\brain\\1d2e818f-a271-4c4a-affa-f79249be7216\\scratch\\edge_profile_landing_test';
const screenshotsDir = path.join(process.cwd(), 'bio', 'MITOSIS-', 'screenshots', 'landing');

if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true });
}
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

async function main() {
  console.log('================================================================');
  console.log('   LOCAL VERIFICATION & RENDERING AUDIT: simulArena LANDING      ');
  console.log('================================================================\n');

  console.log('1. Starting local Next.js production server on http://localhost:3000...');
  const nextBin = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
  const server = spawn(process.execPath, [nextBin, 'start', '-p', '3000'], {
    cwd: process.cwd(),
    stdio: 'ignore'
  });

  let ready = false;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch('http://localhost:3000/');
      if (res.status === 200) {
        ready = true;
        break;
      }
    } catch (e) {
      await new Promise(r => setTimeout(r, 400));
    }
  }

  if (!ready) {
    console.error('Failed to start Next.js local server.');
    server.kill();
    process.exit(1);
  }
  console.log('✓ Next.js local server is live on http://localhost:3000/ (200 OK)!\n');

  console.log('2. Starting Edge headless browser with remote debugging on port 9222...');
  const edge = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000/'
  ]);

  let targetTab = null;
  for (let i = 0; i < 30; i++) {
    try {
      const listRes = await fetch('http://127.0.0.1:9222/json/list');
      const tabs = await listRes.json();
      targetTab = tabs.find(t => t.url && t.url.includes('localhost:3000'));
      if (targetTab && targetTab.webSocketDebuggerUrl) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 400));
    }
  }

  if (!targetTab) {
    console.error('Target tab not found.');
    edge.kill();
    server.kill();
    process.exit(1);
  }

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

  const evalCode = async (expression) => {
    const res = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    return res?.result?.value;
  };

  const captureScreenshot = async (filename) => {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(shot.data, 'base64');
    const outPath = path.join(screenshotsDir, filename);
    fs.writeFileSync(outPath, buffer);
    console.log(`✓ Saved screenshot: ${filename} (${(buffer.length / 1024).toFixed(1)} KB)`);
  };

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('Runtime.enable');

  try {
    // -------------------------------------------------------------
    // AUDIT 1: DESKTOP RENDERING & BRAND VERIFICATION
    // -------------------------------------------------------------
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 2000));

    const pageStats = await evalCode(`
      (function() {
        const title = document.title;
        const brand = document.querySelector('header')?.textContent || '';
        const storyCount = document.querySelectorAll('button[title*="—"]').length;
        const articles = Array.from(document.querySelectorAll('article')).map(a => ({
          id: a.id,
          title: a.querySelector('h3')?.textContent?.trim(),
          badge: a.querySelector('div[class*="absolute top-3 right-3"]')?.textContent?.trim()
        }));
        return { title, brandHasSA: brand.includes('simulArena'), storyCount, articleCount: articles.length, articles };
      })()
    `);

    console.log('Platform Title:', pageStats.title);
    console.log('Brand verified:', pageStats.brandHasSA);
    console.log('Active Instagram Stories:', pageStats.storyCount);
    console.log('Total Simulations in Catalog:', pageStats.articleCount);

    await captureScreenshot('01_simulArena_desktop_hero.png');

    // -------------------------------------------------------------
    // AUDIT 2: SCROLL TO CATALOG & CAPTURE UNDER DEV (MITOSIS & MEIOSIS)
    // -------------------------------------------------------------
    await evalCode(`
      const el = document.getElementById('mitosis-3d');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    `);
    await new Promise(r => setTimeout(r, 600));
    await captureScreenshot('02_simulArena_mitosis_meiosis_under_dev.png');

    // -------------------------------------------------------------
    // AUDIT 3: SCROLL TO COMING SOON MODULES (SOLAR CELL, NUCLEAR, FLOWER)
    // -------------------------------------------------------------
    await evalCode(`
      const el = document.getElementById('solar-cell-photovoltaic-3d');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    `);
    await new Promise(r => setTimeout(r, 600));
    await captureScreenshot('03_simulArena_solar_nuclear_coming_soon.png');

    // -------------------------------------------------------------
    // AUDIT 4: SCROLL TO BIOLOGY COMING SOON (PARTS OF FLOWER, DOUBLE FERT)
    // -------------------------------------------------------------
    await evalCode(`
      const el = document.getElementById('parts-of-flower-3d');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    `);
    await new Promise(r => setTimeout(r, 600));
    await captureScreenshot('04_simulArena_botany_fission_coming_soon.png');

    // -------------------------------------------------------------
    // AUDIT 5: TEST INTERACTIVE CURRICULUM SPEC MODAL
    // -------------------------------------------------------------
    await evalCode(`
      const btn = document.querySelector('button[title*="Curriculum Syllabus Specification"]');
      if (btn) btn.click();
    `);
    await new Promise(r => setTimeout(r, 600));
    await captureScreenshot('05_simulArena_curriculum_spec_modal.png');

    // Close modal
    await evalCode(`
      const closeBtn = document.querySelector('button[title="Close dialog"]');
      if (closeBtn) closeBtn.click();
    `);
    await new Promise(r => setTimeout(r, 400));

    // -------------------------------------------------------------
    // AUDIT 6: TEST SUBJECT CATEGORY FILTER CHIPS
    // -------------------------------------------------------------
    await evalCode(`
      const buttons = Array.from(document.querySelectorAll('button'));
      const bioBtn = buttons.find(b => b.textContent.includes('Cellular & Plant'));
      if (bioBtn) bioBtn.click();
    `);
    await new Promise(r => setTimeout(r, 600));
    await captureScreenshot('06_simulArena_filtered_biology_chips.png');

    // -------------------------------------------------------------
    // AUDIT 7: MOBILE RESPONSIVE AUDIT (375x812 iPhone / Android)
    // -------------------------------------------------------------
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await evalCode(`
      window.scrollTo(0, 0);
    `);
    await new Promise(r => setTimeout(r, 800));
    await captureScreenshot('07_simulArena_mobile_viewport.png');

    console.log('\n================================================================');
    console.log('LOCAL VERIFICATION & RENDERING AUDIT COMPLETED SUCCESSFULLY!');
    console.log('================================================================\n');

  } catch (err) {
    console.error('Audit execution error:', err);
  } finally {
    edge.kill();
    server.kill();
  }
}

main().catch(console.error);

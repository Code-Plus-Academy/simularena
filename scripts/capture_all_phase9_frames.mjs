import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const userDataDir = 'C:\\Users\\Sayaji_Kapse_2006\\.gemini\\antigravity\\brain\\1d2e818f-a271-4c4a-affa-f79249be7216\\scratch\\edge_profile_phase9';
const outDir = path.join(process.cwd(), 'bio', 'MITOSIS-', 'screenshots', 'phase9');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}
if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true });
}

// 12 Mitosis frames to capture
const MITOSIS_FRAMES = [
  { id: 'mitosis_01_g2_growth', phaseId: 'INTERPHASE_G2', label: 'Interphase G2', progress: 0.1, title: 'Cell Growth & Cyclin B Synthesis' },
  { id: 'mitosis_02_g2_centrosome', phaseId: 'INTERPHASE_G2', label: 'Interphase G2', progress: 0.5, title: 'Centrosome Duplication & PCM Maturation' },
  { id: 'mitosis_03_prophase_early', phaseId: 'PROPHASE', label: 'Prophase', progress: 0.25, title: 'Chromatin Condensation & Aster Formation' },
  { id: 'mitosis_04_prophase_late', phaseId: 'PROPHASE', label: 'Prophase', progress: 0.85, title: 'Centrosome Pole Migration' },
  { id: 'mitosis_05_prometaphase_envelope', phaseId: 'PROMETAPHASE', label: 'Prometaphase', progress: 0.2, title: 'Nuclear Envelope Breakdown' },
  { id: 'mitosis_06_prometaphase_capture', phaseId: 'PROMETAPHASE', label: 'Prometaphase', progress: 0.7, title: 'Spindle Search-and-Capture' },
  { id: 'mitosis_07_metaphase_plate', phaseId: 'METAPHASE', label: 'Metaphase', progress: 0.5, title: 'Equatorial Congression & SAC Depletion' },
  { id: 'mitosis_08_anaphase_a_cleavage', phaseId: 'ANAPHASE_A', label: 'Anaphase A', progress: 0.2, title: 'Synchronous Cohesin Cleavage' },
  { id: 'mitosis_09_anaphase_a_transit', phaseId: 'ANAPHASE_A', label: 'Anaphase A', progress: 0.85, title: 'Poleward Chromatid Transit' },
  { id: 'mitosis_10_anaphase_b_elongation', phaseId: 'ANAPHASE_B', label: 'Anaphase B', progress: 0.65, title: 'Spindle Pole Elongation & Furrow Initiation' },
  { id: 'mitosis_11_telophase_reformation', phaseId: 'TELOPHASE', label: 'Telophase', progress: 0.5, title: 'Nuclear Envelope Reformation' },
  { id: 'mitosis_12_cytokinesis_daughter_g1', phaseId: 'CYTOKINESIS', label: 'Cytokinesis', progress: 0.8, title: 'Contractile Furrow Completion & Midbody Abscission' }
];

// 16 Meiosis frames to capture
const MEIOSIS_FRAMES = [
  { id: 'meiosis_01_premeiotic_g1', phaseId: 'PREMEIOTIC_G1', label: 'Premeiotic G1', progress: 0.5, title: 'Premeiotic G1' },
  { id: 'meiosis_02_premeiotic_s', phaseId: 'PREMEIOTIC_S', label: 'Premeiotic S', progress: 0.5, title: 'Premeiotic S-Phase DNA Replication' },
  { id: 'meiosis_03_leptotene', phaseId: 'LEPTOTENE', label: 'Leptotene', progress: 0.5, title: 'Chromosome Condensation' },
  { id: 'meiosis_04_zygotene_zippering', phaseId: 'ZYGOTENE', label: 'Zygotene', progress: 0.5, title: 'Synaptonemal Complex Zippering' },
  { id: 'meiosis_05_pachytene_crossover', phaseId: 'PACHYTENE', label: 'Pachytene', progress: 0.5, title: 'Recombinant Bivalents & Crossover Resolution' },
  { id: 'meiosis_06_diplotene_chiasmata', phaseId: 'DIPLOTENE', label: 'Diplotene', progress: 0.5, title: 'Desynapsis & Chiasmata Retention' },
  { id: 'meiosis_07_diakinesis', phaseId: 'DIAKINESIS', label: 'Diakinesis', progress: 0.5, title: 'Chiasma Terminalization' },
  { id: 'meiosis_08_metaphase_i_plate', phaseId: 'METAPHASE_I', label: 'Metaphase I', progress: 0.5, title: 'Bivalent Alignment at Spindle Equator' },
  { id: 'meiosis_09_anaphase_i_disjunction', phaseId: 'ANAPHASE_I', label: 'Anaphase I', progress: 0.5, title: 'Homolog Disjunction with Shugoshin Sgo1-PP2A Protection' },
  { id: 'meiosis_10_telophase_i_cytokinesis_i', phaseId: 'TELOPHASE_I_CYTOKINESIS_I', label: 'Telo/Cyto I', progress: 0.5, title: 'Reductional Partition' },
  { id: 'meiosis_11_interkinesis', phaseId: 'INTERKINESIS', label: 'Interkinesis', progress: 0.5, title: 'Strict DNA Replication Lock' },
  { id: 'meiosis_12_prophase_ii', phaseId: 'PROPHASE_II', label: 'Prophase II', progress: 0.5, title: 'Spindle Reorganization' },
  { id: 'meiosis_13_metaphase_ii', phaseId: 'METAPHASE_II', label: 'Metaphase II', progress: 0.5, title: 'Amphitelic Sister Kinetochore Alignment' },
  { id: 'meiosis_14_anaphase_ii', phaseId: 'ANAPHASE_II', label: 'Anaphase II', progress: 0.5, title: 'Centromeric Cohesin Cleavage & Sister Separation' },
  { id: 'meiosis_15_telophase_ii_cytokinesis_ii', phaseId: 'TELOPHASE_II_CYTOKINESIS_II', label: 'Telo/Cyto II', progress: 0.5, title: 'Cytokinesis II Abscission' },
  { id: 'meiosis_16_four_haploid_gametes', phaseId: 'FOUR_HAPLOID_PRODUCTS', label: '4 Gametes', progress: 0.5, title: 'Four Haploid Gamete Products' }
];

async function main() {
  console.log('=== PHASE 9 VALIDATION SCREENSHOT CAPTURE HARNESS (UNOBSCURED) ===');

  console.log('1. Starting Next.js server...');
  const nextBin = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
  const server = spawn(process.execPath, [nextBin, 'start', '-p', '3000'], {
    cwd: process.cwd(),
    stdio: 'ignore'
  });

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
    console.error('Failed to start Next.js server.');
    server.kill();
    process.exit(1);
  }

  console.log('2. Starting Edge headless with CDP on port 9222...');
  const edge = spawn(edgePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000/biology'
  ]);

  let targetTab = null;
  for (let i = 0; i < 20; i++) {
    try {
      const listRes = await fetch('http://127.0.0.1:9222/json/list');
      const tabs = await listRes.json();
      targetTab = tabs.find(t => t.url && t.url.includes('localhost:3000/biology'));
      if (targetTab && targetTab.webSocketDebuggerUrl) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 500));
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

  await new Promise(r => ws.onopen = r);
  console.log('Connected to CDP!');

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  console.log('Waiting for initial page load...');
  await new Promise(r => setTimeout(r, 4000));

  // Set localStorage and dismiss modal
  await evalCode(`
    (function() {
      localStorage.setItem('bio_explorer_onboarded', 'true');
      const cards = Array.from(document.querySelectorAll('h3'));
      const mitosisCard = cards.find(c => c.textContent.includes('Mitosis'))?.closest('.cursor-pointer');
      if (mitosisCard) mitosisCard.click();
    })()
  `);

  await new Promise(r => setTimeout(r, 2000));

  // Dismiss onboarding modal if it appeared
  await evalCode(`
    (function() {
      const dismissBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes("Got It, Let's Explore!"));
      if (dismissBtn) dismissBtn.click();
      const closeBtn = document.querySelector('button[aria-label="Close dialog"]');
      if (closeBtn) closeBtn.click();
    })()
  `);

  await new Promise(r => setTimeout(r, 1000));

  // Pause simulation if running
  await evalCode(`
    (function() {
      const playBtn = document.querySelector('button[title*="Pause Simulation"]');
      if (playBtn) playBtn.click();
    })()
  `);

  // Ensure Delta Card is open for rich verification
  await evalCode(`
    (function() {
      const detailsBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Details'));
      if (detailsBtn) detailsBtn.click();
    })()
  `);

  await new Promise(r => setTimeout(r, 1000));

  const captureFrame = async (filename, label) => {
    console.log(`Capturing [${filename}]: ${label}...`);
    const screenshotRes = await send('Page.captureScreenshot', { format: 'png' });
    const fullPath = path.join(outDir, `${filename}.png`);
    fs.writeFileSync(fullPath, Buffer.from(screenshotRes.data, 'base64'));
    console.log(`  -> Saved ${fullPath} (${(fs.statSync(fullPath).size / 1024).toFixed(1)} KB)`);
  };

  // CAPTURE MITOSIS FRAMES
  console.log('\n--- CAPTURING 12 MITOSIS FRAMES (UNOBSCURED) ---');
  for (const frame of MITOSIS_FRAMES) {
    await evalCode(`
      (function() {
        // Find phase jump button by title or label
        const buttons = Array.from(document.querySelectorAll('button'));
        const phaseBtn = buttons.find(b => {
          const title = b.getAttribute('title') || '';
          return title.includes('${frame.label}') || title.includes('${frame.phaseId}');
        });
        if (phaseBtn) phaseBtn.click();

        const range = document.querySelector('input[type="range"]');
        if (range) {
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          // Calculate overall progress across 9 mitotic phases
          const phaseIndices = ['INTERPHASE_G2', 'PROPHASE', 'PROMETAPHASE', 'METAPHASE', 'ANAPHASE_A', 'ANAPHASE_B', 'TELOPHASE', 'CYTOKINESIS', 'DAUGHTER_G1'];
          const pIdx = phaseIndices.indexOf('${frame.phaseId}');
          const overallPct = ((pIdx + ${frame.progress}) / 9) * 100;
          nativeInputValueSetter.call(range, overallPct);
          range.dispatchEvent(new Event('input', { bubbles: true }));
          range.dispatchEvent(new Event('change', { bubbles: true }));
        }
      })()
    `);

    await new Promise(r => setTimeout(r, 1200));
    await captureFrame(frame.id, `${frame.label} - ${frame.title}`);
  }

  // SWITCH TO MEIOSIS
  console.log('\n--- SWITCHING TO MEIOSIS ---');
  await evalCode(`
    (function() {
      const buttons = Array.from(document.querySelectorAll('button'));
      const meiosisBtn = buttons.find(b => b.textContent?.trim() === 'MEIOSIS');
      if (meiosisBtn) meiosisBtn.click();
    })()
  `);

  await new Promise(r => setTimeout(r, 2000));

  // Dismiss modal if reappeared and ensure paused
  await evalCode(`
    (function() {
      const dismissBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes("Got It, Let's Explore!"));
      if (dismissBtn) dismissBtn.click();
      const playBtn = document.querySelector('button[title*="Pause Simulation"]');
      if (playBtn) playBtn.click();
      const detailsBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Details'));
      if (detailsBtn) detailsBtn.click();
    })()
  `);

  await new Promise(r => setTimeout(r, 1000));

  // CAPTURE MEIOSIS FRAMES
  console.log('\n--- CAPTURING 16 MEIOSIS FRAMES (UNOBSCURED) ---');
  for (const frame of MEIOSIS_FRAMES) {
    await evalCode(`
      (function() {
        const buttons = Array.from(document.querySelectorAll('button'));
        const phaseBtn = buttons.find(b => {
          const title = b.getAttribute('title') || '';
          return title.includes('${frame.label}') || title.includes('${frame.phaseId}');
        });
        if (phaseBtn) phaseBtn.click();

        const range = document.querySelector('input[type="range"]');
        if (range) {
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          const meioticPhases = [
            'PREMEIOTIC_G1', 'PREMEIOTIC_S', 'LEPTOTENE', 'ZYGOTENE', 'PACHYTENE',
            'DIPLOTENE', 'DIAKINESIS', 'METAPHASE_I', 'ANAPHASE_I',
            'TELOPHASE_I_CYTOKINESIS_I', 'INTERKINESIS', 'PROPHASE_II',
            'METAPHASE_II', 'ANAPHASE_II', 'TELOPHASE_II_CYTOKINESIS_II',
            'FOUR_HAPLOID_PRODUCTS'
          ];
          const pIdx = meioticPhases.indexOf('${frame.phaseId}');
          const overallPct = ((pIdx + ${frame.progress}) / 16) * 100;
          nativeInputValueSetter.call(range, overallPct);
          range.dispatchEvent(new Event('input', { bubbles: true }));
          range.dispatchEvent(new Event('change', { bubbles: true }));
        }
      })()
    `);

    await new Promise(r => setTimeout(r, 1200));
    await captureFrame(frame.id, `${frame.label} - ${frame.title}`);
  }

  console.log('\n=== ALL 28 UNOBSCURED FRAMES CAPTURED SUCCESSFULLY ===');
  ws.close();
  edge.kill();
  server.kill();
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error in capture script:', err);
  process.exit(1);
});

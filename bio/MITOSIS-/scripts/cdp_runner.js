/**
 * Browser Visual Acceptance Automation via Chrome/Edge DevTools Protocol (CDP)
 * Tests actual rendered application at http://localhost:3000/biology and http://localhost:3000/
 */

const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const USER_DATA_DIR = path.resolve(__dirname, "../../temp-edge-profile-cdp");
const SCREENSHOTS_DIR = path.resolve(__dirname, "../screenshots");

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function httpGet(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.msgId = 1;
    this.callbacks = new Map();

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) {
          reject(msg.error);
        } else {
          resolve(msg.result);
        }
      }
    };
  }

  ready() {
    return new Promise((resolve, reject) => {
      if (this.ws.readyState === WebSocket.OPEN) return resolve();
      this.ws.onopen = () => resolve();
      this.ws.onerror = (e) => reject(e);
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.msgId++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval failed: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result ? res.result.value : undefined;
  }

  async setViewport(width, height, isMobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: isMobile
    });
  }

  async captureScreenshot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.data, 'base64');
    const filePath = path.join(SCREENSHOTS_DIR, filename);
    fs.writeFileSync(filePath, buffer);
    console.log(`[Screenshot Captured] ${filename} (${buffer.length} bytes)`);
    return filePath;
  }

  close() {
    try {
      this.ws.close();
    } catch (_) {}
  }
}

async function runAcceptancePass() {
  console.log("=== STARTING PHASE 8 RENDERED-BROWSER VISUAL ACCEPTANCE ===");

  // 1. Launch Edge in headless mode with remote debugging port 9222
  console.log("Launching Edge with remote debugging on port 9222...");
  const edgeProc = spawn(EDGE_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--remote-debugging-port=9222',
    `--user-data-dir=${USER_DATA_DIR}`,
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000/biology'
  ], { stdio: 'ignore' });

  // Give Edge 3 seconds to spin up port 9222
  await sleep(3000);

  let targets;
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      targets = await httpGet('http://127.0.0.1:9222/json');
      if (targets && targets.length > 0) break;
    } catch (e) {
      await sleep(1000);
    }
  }

  if (!targets || targets.length === 0) {
    edgeProc.kill();
    throw new Error("Could not connect to Edge DevTools Protocol on port 9222");
  }

  console.log(`Found ${targets.length} targets. Connecting to biology page...`);
  const pageTarget = targets.find(t => t.url.includes('/biology')) || targets[0];
  const cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
  await cdp.ready();
  console.log("CDP Connected successfully!");

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  // Wait for React hydration and 3D simulation initialization
  console.log("Waiting for client-side hydration...");
  await sleep(4000);

  // 2. Initial Onboarding Modal Verification
  await cdp.setViewport(1440, 900);
  await cdp.captureScreenshot('01_initial_onboarding_desktop.png');

  // Dismiss onboarding modal
  console.log("Dismissing onboarding modal...");
  await cdp.eval(`
    (() => {
      localStorage.setItem('bio_explorer_onboarded', 'true');
      const btns = Array.from(document.querySelectorAll('button'));
      const gotItBtn = btns.find(b => b.textContent.includes("Got It") || b.textContent.includes("✕"));
      if (gotItBtn) gotItBtn.click();
    })()
  `);
  await sleep(1000);

  // 3. Desktop Viewport Hero Verification
  console.log("Capturing Desktop 1440x900 Hero View...");
  await cdp.captureScreenshot('02_desktop_mitosis_hero.png');

  // Query and verify key HUD elements
  const hudCheck = await cdp.eval(`
    (() => {
      const text = document.body.innerText;
      return {
        hasProcessBadge: text.includes('MITOSIS') || text.includes('Process'),
        hasStatus: text.includes('PLAYING') || text.includes('PAUSED'),
        hasPhase: text.includes('PROMETAPHASE') || text.includes('METAPHASE') || text.includes('INTERPHASE') || text.includes('PROPHASE'),
        hasDeltaCard: text.includes('What Changed') || text.includes('BEFORE') || text.includes('NOW'),
        hasTimeline: document.querySelector('input[type="range"]') !== null,
        hasCommentary: text.includes('Log') || text.includes('Transition'),
        hasControlsBtn: text.includes('Bio Controls') || text.includes('Customization')
      };
    })()
  `);
  console.log("HUD Verification:", hudCheck);

  // 4. Playback Verification: Pause -> Play -> Step
  console.log("Testing Playback Controls (Pause)...");
  await cdp.eval(`
    (() => {
      const playBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('PLAY') || b.textContent.includes('PAUSE') || b.title?.includes('Play') || b.title?.includes('Pause'));
      if (playBtn) playBtn.click();
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('03_playback_paused.png');

  // Step forward
  console.log("Testing Step Forward (⏭)...");
  await cdp.eval(`
    (() => {
      const stepForwardBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('⏭') || b.title?.includes('Forward'));
      if (stepForwardBtn) stepForwardBtn.click();
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('04_playback_stepped_forward.png');

  // Step backward
  console.log("Testing Step Backward (⏮)...");
  await cdp.eval(`
    (() => {
      const stepBackBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('⏮') || b.title?.includes('Back'));
      if (stepBackBtn) stepBackBtn.click();
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('05_playback_stepped_backward.png');

  // 5. Phase Fast-Jump Verification
  console.log("Testing Phase Fast-Jump to Metaphase / Anaphase...");
  await cdp.eval(`
    (() => {
      const chips = Array.from(document.querySelectorAll('button'));
      const metaphaseChip = chips.find(b => b.textContent.includes('Metaphase') || b.textContent.includes('META'));
      if (metaphaseChip) metaphaseChip.click();
    })()
  `);
  await sleep(1500);
  // 5b. Continuous Scrubber Drag Verification
  console.log("Testing continuous scrubber drag...");
  await cdp.eval(`
    (() => {
      const slider = document.querySelector('input[type="range"]');
      if (slider) {
        slider.value = 55;
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('06b_scrubber_dragged.png');

  // 6. Simulation Customization Drawer Verification
  console.log("Opening Simulation Customization Drawer...");
  await cdp.eval(`
    (() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const configBtn = btns.find(b => b.textContent.includes('Bio Controls') || b.textContent.includes('Config') || b.title?.includes('Customization'));
      if (configBtn) configBtn.click();
    })()
  `);
  await sleep(1500);
  await cdp.captureScreenshot('07_customization_drawer_tab1.png');

  // Click Tab 2: Simulation Parameters
  await cdp.eval(`
    (() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const tab2 = tabs.find(b => b.textContent.trim() === 'Simulation');
      if (tab2) tab2.click();
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('08_customization_drawer_tab2_parameters.png');

  // Click Tab 3: Visualization Layers
  await cdp.eval(`
    (() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const tab3 = tabs.find(b => b.textContent.includes('Visuals'));
      if (tab3) tab3.click();
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('09_customization_drawer_tab3_layers.png');

  // Click Tab 4: Camera & Inspection
  await cdp.eval(`
    (() => {
      const tabs = Array.from(document.querySelectorAll('button'));
      const tab4 = tabs.find(b => b.textContent.trim() === 'Camera');
      if (tab4) tab4.click();
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('09b_customization_drawer_tab4_camera.png');

  // Close Customization Drawer
  await cdp.eval(`
    (() => {
      const closeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent === '✕');
      if (closeBtn) closeBtn.click();
    })()
  `);
  await sleep(1000);

  // 7. Event Commentary Log Modal Verification
  console.log("Opening Event Commentary Log Modal...");
  await cdp.eval(`
    (() => {
      const logBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Log'));
      if (logBtn) logBtn.click();
    })()
  `);
  await sleep(1000);
  await cdp.captureScreenshot('10_commentary_event_log.png');

  // Close Log Modal
  await cdp.eval(`
    (() => {
      const closeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent === '✕');
      if (closeBtn) closeBtn.click();
    })()
  `);
  await sleep(1000);

  // 8. Light Theme Verification
  console.log("Testing Light Theme Toggle...");
  await cdp.eval(`
    (() => {
      const themeBtn = Array.from(document.querySelectorAll('button')).find(b => b.title?.includes('Light') || b.title?.includes('Dark') || b.textContent.includes('☀️') || b.textContent.includes('🌙'));
      if (themeBtn) themeBtn.click();
    })()
  `);
  await sleep(1500);
  await cdp.captureScreenshot('11_theme_light_mode.png');

  // Toggle back to Dark Theme
  await cdp.eval(`
    (() => {
      const themeBtn = Array.from(document.querySelectorAll('button')).find(b => b.title?.includes('Light') || b.title?.includes('Dark') || b.textContent.includes('☀️') || b.textContent.includes('🌙'));
      if (themeBtn) themeBtn.click();
    })()
  `);
  await sleep(1000);

  // 9. Focus Mode Verification
  console.log("Testing Focus Mode (F)...");
  await cdp.eval(`
    (() => {
      const focusBtn = Array.from(document.querySelectorAll('button')).find(b => b.title?.includes('Focus') || b.textContent.includes('Focus'));
      if (focusBtn) focusBtn.click();
    })()
  `);
  await sleep(1500);
  await cdp.captureScreenshot('12_focus_mode_fullscreen.png');

  // Exit Focus Mode
  await cdp.eval(`
    (() => {
      const exitFocusBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Exit Focus') || b.textContent.includes('Focus'));
      if (exitFocusBtn) exitFocusBtn.click();
    })()
  `);
  await sleep(1000);

  // 10. Responsive Viewport Verification: Tablet (820 x 1180)
  console.log("Testing Tablet Viewport (820 x 1180)...");
  await cdp.setViewport(820, 1180);
  await sleep(1500);
  await cdp.captureScreenshot('13_tablet_viewport_820x1180.png');

  // 11. Responsive Viewport Verification: Mobile (375 x 812)
  console.log("Testing Mobile Viewport (375 x 812)...");
  await cdp.setViewport(375, 812, true);
  await sleep(1500);
  await cdp.captureScreenshot('14_mobile_viewport_375x812.png');

  // Reset to Desktop
  await cdp.setViewport(1440, 900);

  // 12. AC Generator Regression Verification (http://localhost:3000/)
  console.log("Testing AC Generator Regression at http://localhost:3000/ ...");
  await cdp.send('Page.navigate', { url: 'http://localhost:3000/' });
  await sleep(3000);
  await cdp.captureScreenshot('15_ac_generator_home_regression.png');

  const acCheck = await cdp.eval(`
    (() => {
      const text = document.body.innerText;
      return {
        hasACGenerator: text.includes('AC Generator') || text.includes('Alternating Current'),
        hasCanvas: document.querySelector('canvas') !== null,
        hasBioLink: Array.from(document.querySelectorAll('a')).some(a => a.href.includes('/biology'))
      };
    })()
  `);
  console.log("AC Generator Regression Verification:", acCheck);

  cdp.close();
  edgeProc.kill();
  console.log("=== PHASE 8 BROWSER VISUAL ACCEPTANCE COMPLETE ===");
}

runAcceptancePass().catch((err) => {
  console.error("FATAL ERROR in runAcceptancePass:", err);
  process.exit(1);
});

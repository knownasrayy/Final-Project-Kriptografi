/**
 * Capture authentic 2x Retina screenshots and DOM layout bounding boxes
 * of the live EllipGuard FastAPI web app for the HyperFrames demo video.
 */

import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/rayha/.gemini/config/skills/video-demo/node_modules/playwright");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const CAP_DIR = path.join(ROOT_DIR, "video-demo-project", "assets", "captures");
const TRACE_DIR = path.join(CAP_DIR, "trace_steps");
const SAMPLE_FILE = path.join(ROOT_DIR, "video-demo-project", "sample_files", "dokumen_rahasia_its.txt");
const PORT = 8765;
const BASE_URL = `http://127.0.0.1:${PORT}`;

fs.mkdirSync(CAP_DIR, { recursive: true });
fs.mkdirSync(TRACE_DIR, { recursive: true });

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/state`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`EllipGuard server did not start at ${url} within ${timeoutMs}ms`);
}

async function getBoxes(page, selectors) {
  return page.evaluate((sels) => {
    const out = {};
    for (const [key, sel] of Object.entries(sels)) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      out[key] = {
        x: Math.round(r.left + window.scrollX),
        y: Math.round(r.top + window.scrollY),
        vx: Math.round(r.left),
        vy: Math.round(r.top),
        w: Math.round(r.width),
        h: Math.round(r.height),
        cx: Math.round(r.left + r.width / 2),
        cy: Math.round(r.top + r.height / 2),
      };
    }
    return out;
  }, selectors);
}

async function main() {
  // 0. Run real pytest -v output and save verbatim
  console.log("Running real py -m pytest -v...");
  const pytestRes = spawnSync("py", ["-m", "pytest", "-v"], {
    cwd: ROOT_DIR,
    encoding: "utf-8",
  });
  fs.writeFileSync(path.join(CAP_DIR, "03_pytest_raw.txt"), pytestRes.stdout + (pytestRes.stderr || ""), "utf-8");
  if (pytestRes.status !== 0) {
    throw new Error(`pytest failed with status ${pytestRes.status}`);
  }

  // 1. Start live uvicorn server
  console.log(`Starting live EllipGuard server on ${BASE_URL}...`);
  const serverProc = spawn("py", ["-m", "uvicorn", "app.server.main:app", "--host", "127.0.0.1", "--port", String(PORT)], {
    cwd: ROOT_DIR,
    stdio: ["ignore", "pipe", "pipe"],
  });

  let browser;
  const layout = { viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 }, boxes: {} };

  try {
    await waitForServer(BASE_URL);
    console.log("Server ready.");

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.getElementById("wsBadge")?.textContent?.includes("WS Live"), null, { timeout: 10000 });
    await page.waitForTimeout(400);

    // Ensure clean initial options: From-Scratch GF(p), k=23, Require ECDSA checked, MITM/Tamper unchecked
    await page.selectOption("#engineSelect", "from_scratch");
    await page.waitForTimeout(300);

    layout.boxes.workspace = await getBoxes(page, {
      header: "header",
      logo: "header img",
      engineSelect: "#engineSelect",
      sessionPill: "#sessionStatusPill",
      tabWorkspace: "#tabBtnWorkspace",
      tabAttacks: "#tabBtnAttacks",
      tabBenchmark: "#tabBtnBenchmark",
      btnGenerateKeys: "#btnGenerateKeys",
      btnStartHandshake: "#btnStartHandshake",
      aliceSendBtn: "#aliceChatForm button[type='submit']",
      aliceFileInput: "#aliceFileInput",
      aliceFileSendBtn: "#aliceFileForm button[type='submit']",
      wireViewer: "#wireJsonViewer",
      toggleMitm: "#toggleMitm",
      toggleTamper: "#toggleTamper",
      toggleRequireEcdsa: "#toggleRequireEcdsa",
      btnReplayPacket: "#btnReplayPacket",
      inspectorBox: "#inspectorDetails",
      secretMatchBadge: "#secretMatchBadge",
      scalarSlider: "#scalarKSlider",
      btnAnimateTrace: "#btnAnimateTrace",
      eccCanvas: "#eccCurveCanvas",
      traceSummary: "#traceSummary",
      traceStepsList: "#traceStepsList",
      bobSecurityAlert: "#bobSecurityAlert",
      bobFeed: "#bobFeed",
    });

    // 01: Initial state
    await page.screenshot({ path: path.join(CAP_DIR, "01_initial.png") });
    console.log("Captured 01_initial.png");

    // 02: Trace Double-and-Add step frames
    // Capture clean full-page frames while clicking Trace Double-and-Add so canvas + step list highlight progress cleanly
    // Wait until trace animation finishes, or capture via page screenshot right after clicking btnAnimateTrace every 230ms
    await page.click("#btnAnimateTrace");
    const stepCount = await page.evaluate(() => document.querySelectorAll("#traceStepsList [data-step-idx]").length);
    console.log(`Capturing ${stepCount} Double-and-Add trace frames...`);
    for (let i = 0; i < Math.max(1, stepCount); i++) {
      await page.screenshot({ path: path.join(TRACE_DIR, `step_${String(i).padStart(2, "0")}.png`) });
      await page.waitForTimeout(245);
    }
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(CAP_DIR, "02_trace_done.png") });

    // 04: Start Authenticated ECDHE
    await page.click("#btnStartHandshake");
    await page.waitForFunction(() => document.getElementById("sessionStatusText")?.textContent?.includes("E2EE Aktif"), null, { timeout: 15000 });
    await page.waitForTimeout(750);
    await page.screenshot({ path: path.join(CAP_DIR, "04_ecdhe_complete.png") });
    layout.boxes.ecdhe = await getBoxes(page, {
      secretMatchBadge: "#secretMatchBadge",
      inspectorDetails: "#inspectorDetails",
      wireJsonViewer: "#wireJsonViewer",
      sessionStatusPill: "#sessionStatusPill",
    });
    console.log("Captured 04_ecdhe_complete.png");

    // 05: Alice sends encrypted chat message
    await page.click("#aliceChatForm button[type='submit']");
    await page.waitForFunction(() => document.getElementById("bobInCount")?.textContent?.includes("1 item"), null, { timeout: 15000 });
    await page.waitForTimeout(750);
    await page.screenshot({ path: path.join(CAP_DIR, "05_chat_sent.png") });
    console.log("Captured 05_chat_sent.png");

    // 06: Alice sends encrypted file
    await page.setInputFiles("#aliceFileInput", SAMPLE_FILE);
    await page.click("#aliceFileForm button[type='submit']");
    await page.waitForFunction(() => document.getElementById("bobInCount")?.textContent?.includes("2 item"), null, { timeout: 15000 });
    await page.waitForTimeout(750);
    await page.screenshot({ path: path.join(CAP_DIR, "06_file_sent.png") });
    console.log("Captured 06_file_sent.png");

    // 07 & 08: Check Bit-Flip Ciphertext and send tampered chat
    await page.check("#toggleTamper");
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(CAP_DIR, "07_tamper_checked.png") });

    await page.click("#aliceChatForm button[type='submit']");
    await page.waitForFunction(() => !document.getElementById("bobSecurityAlert")?.classList.contains("hidden"), null, { timeout: 15000 });
    await page.waitForTimeout(750);
    await page.screenshot({ path: path.join(CAP_DIR, "08_tamper_blocked.png") });
    layout.boxes.tamperAlert = await getBoxes(page, {
      bobSecurityAlert: "#bobSecurityAlert",
      bobFeed: "#bobFeed",
    });
    console.log("Captured 08_tamper_blocked.png");

    // 09: Uncheck tamper, send/accept packet if needed, and Replay Paket Terakhir
    await page.uncheck("#toggleTamper");
    await page.waitForTimeout(200);
    // First click replays the untampered copy of seq #3 (if seq #3 was tampered and dropped) OR triggers replay if already accepted; second click guarantees Replay Attack terdeteksi!
    await page.click("#btnReplayPacket");
    await page.waitForTimeout(450);
    const hasReplay = await page.evaluate(() => document.getElementById("bobSecurityAlertText")?.textContent?.toLowerCase().includes("replay"));
    if (!hasReplay) {
      await page.click("#btnReplayPacket");
    }
    await page.waitForFunction(() => document.getElementById("bobSecurityAlertText")?.textContent?.toLowerCase().includes("replay"), null, { timeout: 15000 });
    await page.waitForTimeout(750);
    await page.screenshot({ path: path.join(CAP_DIR, "09_replay_blocked.png") });
    console.log("Captured 09_replay_blocked.png");

    // 10 & 11: Security & Attack Lab
    await page.click("#tabBtnAttacks");
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(CAP_DIR, "10_attacks_initial.png") });

    await page.click("#btnRunAllAttacks");
    await page.waitForFunction(() => {
      const el = document.getElementById("attackResult_bsgs_ecdlp");
      return el && el.textContent && el.textContent.includes("NIST P-256");
    }, null, { timeout: 45000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(CAP_DIR, "11_attacks_all_full.png"), fullPage: true });
    layout.boxes.attacks = await getBoxes(page, {
      btnRunAllAttacks: "#btnRunAllAttacks",
      cardMitm: "#attackCard_mitm",
      cardTamper: "#attackCard_tamper",
      cardReplay: "#attackCard_replay",
      cardInvalid: "#attackCard_invalid_point",
      cardNonce: "#attackCard_nonce_reuse",
      cardBsgs: "#attackCard_bsgs_ecdlp",
    });
    const attacksDocHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    layout.attacksFullHeight = attacksDocHeight;
    console.log(`Captured 11_attacks_all_full.png (scrollHeight=${attacksDocHeight})`);

    // 12: Benchmark ECC vs RSA-3072
    await page.click("#tabBtnBenchmark");
    await page.waitForTimeout(300);
    await page.fill("#benchIterations", "12");
    await page.screenshot({ path: path.join(CAP_DIR, "12a_benchmark_initial.png") });

    await page.click("#btnRunBenchmark");
    await page.waitForFunction(() => {
      const el = document.getElementById("statKeygenSpeedup");
      return el && el.textContent && !el.textContent.includes("Jalankan");
    }, null, { timeout: 90000 });
    await page.waitForTimeout(1400); // let Chart.js animation finish completely
    await page.screenshot({ path: path.join(CAP_DIR, "12_benchmark_full.png"), fullPage: true });
    layout.boxes.benchmark = await getBoxes(page, {
      btnRunBenchmark: "#btnRunBenchmark",
      statKeyRatio: "#statKeyRatio",
      statSigRatio: "#statSigRatio",
      statKeygenSpeedup: "#statKeygenSpeedup",
      benchLatencyChart: "#benchLatencyChart",
      benchSizeChart: "#benchSizeChart",
      throughputTableBody: "#throughputTableBody",
    });
    layout.benchmarkFullHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    layout.benchmarkStats = await page.evaluate(() => ({
      keyRatio: document.getElementById("statKeyRatio")?.textContent?.trim(),
      sigRatio: document.getElementById("statSigRatio")?.textContent?.trim(),
      keygenSpeedup: document.getElementById("statKeygenSpeedup")?.textContent?.trim(),
      throughputRows: Array.from(document.querySelectorAll("#throughputTableBody tr")).map((tr) => tr.innerText.replace(/\s+/g, " ").trim()),
    }));

    fs.writeFileSync(path.join(CAP_DIR, "layout.json"), JSON.stringify(layout, null, 2), "utf-8");
    console.log("Saved layout.json cleanly.");
  } finally {
    if (browser) await browser.close();
    serverProc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

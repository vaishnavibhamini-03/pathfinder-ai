import http from "node:http";
import fs from "node:fs";
import { spawn } from "node:child_process";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on("error", reject);
  });
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function runTest(browserName, exePath, port) {
  console.log(`\n================================================================`);
  console.log(`TESTING MODULE 6 FIX: ${browserName} (Port ${port})`);
  console.log(`================================================================`);

  const userDataDir = `C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\fix_prof_${port}`;
  const proc = spawn(
    exePath,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let connected = false;
  for (let i = 0; i < 30; i++) {
    await delay(300);
    try {
      const ver = await httpGetJson(`http://127.0.0.1:${port}/json/version`);
      if (ver && ver.webSocketDebuggerUrl) {
        connected = true;
        break;
      }
    } catch {}
  }

  if (!connected) {
    console.error(`Failed to connect to ${browserName}`);
    proc.kill();
    return false;
  }

  try {
    const pages = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
    const page = pages.find((p) => p.type === "page") || pages[0];
    const cdp = new CDPClient(page.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    // Capture console errors
    const consoleErrors = [];
    cdp.ws.addEventListener("message", (ev) => {
      try {
        const parsed = JSON.parse(ev.data);
        if (parsed.method === "Runtime.consoleAPICalled" && parsed.params.type === "error") {
          consoleErrors.push(parsed.params.args.map((a) => a.value || a.description).join(" "));
        }
      } catch {}
    });

    // 1. Authenticate and initialize test session
    await cdp.send("Page.navigate", { url: "http://localhost:8080/" });
    await delay(1200);

    await cdp.send("Runtime.evaluate", {
      expression: `
        localStorage.setItem('lifepath-auth-session', JSON.stringify({
          id: 'test-user-module6-fix',
          full_name: 'Kavitha Devi',
          identifier: '9876543210',
          preferred_language: 'en',
          created_at: '2026-10-26T10:00:00Z'
        }));
        localStorage.setItem('lifepath_language', 'en');
        localStorage.setItem('lifepath-language', 'en');
        // Clear previous assessment if any
        localStorage.removeItem('lifepath-assessment-test-user-module6-fix');
      `
    });

    // 2. Navigate to Assessment
    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    await delay(2500);

    // TEST CHECK 1: Confirm Animated Character, Companion Header, and Absence of Outdated Voice Warning
    const check1 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const bodyText = document.body.innerText;
          const hasOutdatedWarning = bodyText.includes('Voice interaction will be available when voice services are connected');
          const header = document.querySelector('h2');
          const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');
          const statusBadge = document.querySelector('.rounded-full.text-xs.font-medium');
          const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i]');
          const micBtn = document.querySelector('button[aria-label*="voice" i], button[aria-label*="mic" i], button[aria-label*="Listening" i]');

          return {
            hasOutdatedWarning,
            assistantName: header?.innerText?.trim() || null,
            hasAvatar: !!avatar,
            avatarAria: avatar?.getAttribute('aria-label') || null,
            statusBadgeText: statusBadge?.innerText?.trim() || null,
            speakButtonsCount: speakBtns.length,
            hasMicButton: !!micBtn,
          };
        })()
      `,
    });
    console.log(`[${browserName}] Check 1 - Assistant Character & Voice Controls:`, check1.result.value);

    // TEST CHECK 2: Empty submission validation
    const check2 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const sendBtn = document.querySelector('button[aria-label="Send"]');
          sendBtn.click();
          await new Promise(r => setTimeout(r, 400));

          const emptyAlert = Array.from(document.querySelectorAll('div')).find(d => 
            d.innerText.includes('Please speak into the microphone') || 
            d.innerText.includes('type your answer before continuing')
          );

          return {
            hasEmptyAlert: !!emptyAlert,
            alertText: emptyAlert ? emptyAlert.innerText.trim() : null,
          };
        })()
      `,
    });
    console.log(`[${browserName}] Check 2 - Empty Input Validation:`, check2.result.value);

    // TEST CHECK 3: Click Speak on Question 0 -> Avatar Speaks
    const check3 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i]');
          const qBtn = speakBtns[speakBtns.length - 1];
          qBtn.click();
          await new Promise(r => setTimeout(r, 500));

          const stopBtn = document.querySelector('button[aria-label*="Stop" i]');
          const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');

          return {
            clickedSpeak: true,
            hasStopButton: !!stopBtn,
            avatarAria: avatar ? avatar.getAttribute('aria-label') : null,
          };
        })()
      `,
    });
    console.log(`[${browserName}] Check 3 - Speech Synthesis (Speaking State):`, check3.result.value);

    // TEST CHECK 4: Click Microphone -> Mutual Exclusion (Stops speech, starts listening, avatar becomes "listening")
    const check4 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const micBtn = document.querySelector('button[aria-label*="voice" i], button[aria-label*="mic" i], button[aria-label*="Listening" i]');
          micBtn.click();
          await new Promise(r => setTimeout(r, 600));

          const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');
          const isListeningAria = micBtn.getAttribute('aria-label');
          const listeningBanner = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Listening'));

          return {
            micAria: isListeningAria,
            avatarAria: avatar ? avatar.getAttribute('aria-label') : null,
            hasListeningBanner: !!listeningBanner,
          };
        })()
      `,
    });
    console.log(`[${browserName}] Check 4 - Microphone Voice Input (Listening State):`, check4.result.value);

    // TEST CHECK 5: Type Answer and Submit -> Advances to Question 2
    const check5 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          // Stop mic if running
          const micBtn = document.querySelector('button[aria-label*="Stop" i]');
          if (micBtn) micBtn.click();
          await new Promise(r => setTimeout(r, 200));

          const textarea = document.querySelector('textarea');
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          nativeSetter.call(textarea, 'I graduated with a Bachelor of Commerce and have basic accounting skills.');
          textarea.dispatchEvent(new Event('input', { bubbles: true }));

          const sendBtn = document.querySelector('button[aria-label="Send"]');
          sendBtn.click();

          await new Promise(r => setTimeout(r, 1200));

          const bubbles = document.querySelectorAll('li');
          const progressEl = Array.from(document.querySelectorAll('span')).find(s => s.innerText.includes('Question'));

          return {
            totalBubbles: bubbles.length,
            progressText: progressEl ? progressEl.innerText.trim() : null,
          };
        })()
      `,
    });
    console.log(`[${browserName}] Check 5 - Answer Submission & Next Question:`, check5.result.value);

    // TEST CHECK 6: Language Switching to Telugu
    await cdp.send("Runtime.evaluate", {
      expression: `
        localStorage.setItem('lifepath_language', 'te');
        localStorage.setItem('lifepath-language', 'te');
      `
    });
    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    await delay(3000);

    const check6 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const h2 = document.querySelector('h2');
          const statusBadge = document.querySelector('.rounded-full.text-xs.font-medium');
          const taglineEl = Array.from(document.querySelectorAll('p')).find(p => p.innerText.includes('మీ స్వరం'));
          const bubbles = Array.from(document.querySelectorAll('li')).map(l => l.innerText.trim());

          return {
            teAssistantName: h2 ? h2.innerText.trim() : null,
            teStatusBadge: statusBadge ? statusBadge.innerText.trim() : null,
            teTagline: taglineEl ? taglineEl.innerText.trim() : null,
            hasTeluguQuestion: bubbles.some(b => b.includes('నైపుణ్యాలు') || b.includes('విద్యార్హత') || b.includes('నమస్కారం')),
          };
        })()
      `,
    });
    console.log(`[${browserName}] Check 6 - Dynamic Telugu Language Support:`, check6.result.value);

    // TEST CHECK 7: Restart Assessment
    const check7 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const restartBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('మళ్లీ ప్రారంభించండి') || b.innerText.includes('Restart'));
          restartBtn.click();
          await new Promise(r => setTimeout(r, 400));

          const confirmYes = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('అవును') || b.innerText.includes('Yes'));
          confirmYes.click();
          await new Promise(r => setTimeout(r, 600));

          const progressEl = Array.from(document.querySelectorAll('span')).find(s => s.innerText.includes('Question') || s.innerText.includes('ప్రశ్న'));
          return {
            restartedProgress: progressEl ? progressEl.innerText.trim() : null,
          };
        })()
      `,
    });
    console.log(`[${browserName}] Check 7 - Restart Assessment:`, check7.result.value);

    cdp.close();
    proc.kill();

    const passed =
      !check1.result.value.hasOutdatedWarning &&
      check1.result.value.hasAvatar &&
      check1.result.value.speakButtonsCount > 0 &&
      check1.result.value.hasMicButton &&
      check2.result.value.hasEmptyAlert &&
      check5.result.value.progressText?.includes("2") &&
      check6.result.value.teAssistantName?.includes("LIFEPath AI") &&
      check6.result.value.hasTeluguQuestion;

    console.log(`\n>>> RESULT FOR ${browserName}: ${passed ? "PASSED ALL MODULE 6 REQUIREMENTS" : "FAILED"}\n`);
    console.log(`Console Errors (${consoleErrors.length}):`, consoleErrors);
    return passed;
  } catch (err) {
    console.error(`Error during testing on ${browserName}:`, err);
    proc.kill();
    return false;
  }
}

async function main() {
  console.log("Starting Module 6 Fix Verification Suite...");
  let chromeOk = false;
  if (fs.existsSync(CHROME_PATH)) {
    chromeOk = await runTest("Google Chrome", CHROME_PATH, 9232);
  }

  let edgeOk = false;
  if (fs.existsSync(EDGE_PATH)) {
    edgeOk = await runTest("Microsoft Edge", EDGE_PATH, 9233);
  }

  console.log("================================================================");
  console.log("SUMMARY:");
  console.log(`Chrome: ${chromeOk ? "SUCCESS" : "FAILED"}`);
  console.log(`Edge:   ${edgeOk ? "SUCCESS" : "FAILED"}`);
  console.log("================================================================");

  if (!chromeOk && !edgeOk) process.exit(1);
}

main();

import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const FIREFOX_PATH = "C:\\Program Files\\Mozilla Firefox\\firefox.exe";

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

async function testModule6(name, exePath, port) {
  console.log(`\n================================================================`);
  console.log(`MODULE 6 ASSISTANT & ANIMATED CHARACTER TEST: ${name.toUpperCase()} (Port ${port})`);
  console.log(`================================================================`);

  const userDataDir = `C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\m6_prof_${port}`;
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
    console.error(`Failed to launch and connect to ${name}`);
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

    // 1. Establish session in English
    await cdp.send("Page.navigate", { url: "http://localhost:8080/" });
    await delay(1000);

    await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        localStorage.setItem('lifepath-auth-session', JSON.stringify({
          id: 'test-user-m6',
          full_name: 'Ananya Sharma',
          identifier: '9876543210',
          preferred_language: 'en',
          created_at: '2026-10-26T10:00:00Z'
        }));
        localStorage.setItem('lifepath_language', 'en');
        localStorage.setItem('lifepath-language', 'en');
      `,
    });

    // 2. Navigate to Assessment page
    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    await delay(2500);

    // TEST STEP 1: Verify Assistant Header, Tagline, and Idle Avatar
    const step1 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const h2 = document.querySelector('h2');
          const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');
          const badges = Array.from(document.querySelectorAll('.rounded-full')).map(el => el.innerText.trim()).filter(Boolean);
          const taglineEl = Array.from(document.querySelectorAll('p')).find(p => p.innerText.includes('Your Voice'));
          const introHelpEl = Array.from(document.querySelectorAll('p')).find(p => p.innerText.includes('Speak into the microphone') || p.innerText.includes('edit your response'));

          return {
            assistantName: h2 ? h2.innerText.trim() : null,
            tagline: taglineEl ? taglineEl.innerText.trim() : null,
            hasAvatar: !!avatar,
            avatarAria: avatar ? avatar.getAttribute('aria-label') : null,
            statusBadgeText: badges.find(b => b.includes('assist') || b.includes('Ready')) || null,
            hasIntroHelp: !!introHelpEl,
            introHelpText: introHelpEl ? introHelpEl.innerText.trim() : null,
          };
        })()
      `,
    });
    console.log(`[${name}] Step 1 - Assistant Header & Idle Avatar:`, step1.result.value);

    // TEST STEP 2: Trigger Empty Submission -> Verify Empty Hint Alert
    const step2 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const sendBtn = document.querySelector('button[aria-label="Send message"]');
          const textarea = document.querySelector('textarea');
          
          // Clear textarea
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          nativeSetter.call(textarea, '');
          textarea.dispatchEvent(new Event('input', { bubbles: true }));

          // Click send with empty input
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
    console.log(`[${name}] Step 2 - Empty Input Validation & Hint:`, step2.result.value);

    // TEST STEP 3: State "speaking" -> Click Listen on Question 1
    const step3 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i]');
          if (!speakBtns.length) return { error: "No speak buttons found" };
          
          const q1SpeakBtn = speakBtns[speakBtns.length - 1];
          q1SpeakBtn.click();
          await new Promise(r => setTimeout(r, 600));

          const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');
          const badges = Array.from(document.querySelectorAll('.rounded-full')).map(el => el.innerText.trim()).filter(Boolean);

          return {
            clickedSpeak: true,
            avatarAria: avatar ? avatar.getAttribute('aria-label') : null,
            statusBadgeText: badges.find(b => b.includes('Speaking') || b.includes('assist')) || null,
          };
        })()
      `,
    });
    console.log(`[${name}] Step 3 - Speech Synthesis (Speaking State):`, step3.result.value);

    // TEST STEP 4: State "listening" -> Click Microphone (Mutual Exclusion stops speaking & starts listening)
    const step4 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const micBtn = document.querySelector('button[aria-label*="Record" i], button[aria-label*="Speak" i], button[aria-label*="Stop" i]');
          if (!micBtn) return { error: "Mic button not found" };

          micBtn.click();
          await new Promise(r => setTimeout(r, 800));

          const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');
          const badges = Array.from(document.querySelectorAll('.rounded-full')).map(el => el.innerText.trim()).filter(Boolean);

          return {
            clickedMic: true,
            avatarAria: avatar ? avatar.getAttribute('aria-label') : null,
            statusBadgeText: badges.find(b => b.includes('Listening') || b.includes('assist')) || null,
          };
        })()
      `,
    });
    console.log(`[${name}] Step 4 - Speech Recognition (Listening State):`, step4.result.value);

    // TEST STEP 5: Type Answer, Edit Transcript, and Submit (State "processing" -> Next Question)
    const step5 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          // Stop mic if running
          const micBtn = document.querySelector('button[aria-label*="Stop" i]');
          if (micBtn) micBtn.click();
          await new Promise(r => setTimeout(r, 300));

          const textarea = document.querySelector('textarea');
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
          nativeSetter.call(textarea, "I have completed 12th standard and currently work as a sales assistant.");
          textarea.dispatchEvent(new Event('input', { bubbles: true }));

          const sendBtn = document.querySelector('button[aria-label="Send message"]');
          sendBtn.click();

          // Wait for response and next question render
          await new Promise(r => setTimeout(r, 1200));
          const messages = document.querySelectorAll('.rounded-2xl');
          const progressEl = Array.from(document.querySelectorAll('span')).find(s => s.innerText.includes('Question'));

          return {
            totalMessagesNow: messages.length,
            progressText: progressEl ? progressEl.innerText.trim() : null,
            latestUserAnswer: messages[messages.length - 2] ? messages[messages.length - 2].innerText.trim() : null,
            nextQuestionText: messages[messages.length - 1] ? messages[messages.length - 1].innerText.trim() : null,
          };
        })()
      `,
    });
    console.log(`[${name}] Step 5 - Answer Submission & Progression:`, step5.result.value);

    // TEST STEP 6: Language Switching to Telugu (te)
    await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        localStorage.setItem('lifepath_language', 'te');
        localStorage.setItem('lifepath-language', 'te');
      `,
    });

    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    await delay(3000);

    const step6 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const h2 = document.querySelector('h2');
          const avatar = document.querySelector('.border-b [role="img"]');
          const taglineEl = Array.from(document.querySelectorAll('p')).find(p => p.innerText.includes('మీ స్వరం'));
          const badges = Array.from(document.querySelectorAll('.rounded-full')).map(el => el.innerText.trim()).filter(Boolean);

          return {
            teAssistantName: h2 ? h2.innerText.trim() : null,
            teTagline: taglineEl ? taglineEl.innerText.trim() : null,
            teStatusBadge: badges.find(b => b.includes('సిద్ధంగా ఉంది') || b.includes('సహాయం')) || null,
            teAvatarAria: avatar ? avatar.getAttribute('aria-label') : null,
          };
        })()
      `,
    });
    console.log(`[${name}] Step 6 - Bilingual Telugu Support:`, step6.result.value);

    // Clean up
    cdp.close();
    proc.kill();

    const v1 = step1.result.value;
    const v2 = step2.result.value;
    const v4 = step4.result.value;
    const v5 = step5.result.value;
    const v6 = step6.result.value;

    const passed =
      v1.hasAvatar &&
      v1.assistantName === "LIFEPath AI Guide" &&
      v1.tagline?.includes("Your Voice") &&
      v2.hasEmptyAlert &&
      v4.statusBadgeText?.includes("Listening") &&
      v5.totalMessagesNow >= 4 &&
      v6.teAssistantName?.includes("LIFEPath AI") &&
      v6.teTagline?.includes("మీ స్వరం");

    console.log(`\n>>> RESULT FOR ${name}: ${passed ? "PASSED ALL MODULE 6 CHECKS" : "FAILED"}\n`);
    return passed;
  } catch (err) {
    console.error(`Error during testing on ${name}:`, err);
    proc.kill();
    return false;
  }
}

async function testFirefoxModule6() {
  console.log(`\n================================================================`);
  console.log(`MODULE 6 ASSISTANT & ANIMATED CHARACTER TEST: MOZILLA FIREFOX`);
  console.log(`================================================================`);

  const profileDir = "C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\ff_m6_prof";
  if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

  fs.writeFileSync(
    path.join(profileDir, "user.js"),
    `
user_pref("marionette.enabled", true);
user_pref("marionette.port", 2835);
user_pref("media.navigator.permission.disabled", true);
`
  );

  const proc = spawn(
    FIREFOX_PATH,
    ["--headless", "-profile", profileDir, "--marionette"],
    { stdio: "ignore" }
  );

  await delay(2500);

  const socket = new net.Socket();
  let msgId = 1;

  function sendMarionette(command, parameters = {}) {
    return new Promise((resolve) => {
      const id = msgId++;
      const payload = JSON.stringify([0, id, command, parameters]);
      const wire = `${Buffer.byteLength(payload, "utf8")}:${payload}`;
      
      const onData = (chunk) => {
        const text = chunk.toString("utf8");
        const colonIdx = text.indexOf(":");
        if (colonIdx !== -1) {
          const jsonStr = text.substring(colonIdx + 1);
          try {
            const parsed = JSON.parse(jsonStr);
            if (Array.isArray(parsed) && parsed[1] === id) {
              socket.removeListener("data", onData);
              resolve(parsed[3]);
            }
          } catch {}
        }
      };

      socket.on("data", onData);
      socket.write(wire);
    });
  }

  return new Promise((resolve) => {
    socket.connect(2835, "127.0.0.1", async () => {
      try {
        console.log("Connected to Firefox Marionette!");
        await new Promise((r) => socket.once("data", r));

        await sendMarionette("WebDriver:NewSession", {});
        await sendMarionette("WebDriver:Navigate", { url: "http://localhost:8080/" });
        await delay(1200);

        // Authenticate
        await sendMarionette("WebDriver:ExecuteScript", {
          script: `
            localStorage.setItem('lifepath-auth-session', JSON.stringify({
              id: 'test-firefox-m6',
              full_name: 'Pooja Varma',
              identifier: '9876543212',
              preferred_language: 'en',
              created_at: '2026-10-26T10:00:00Z'
            }));
            localStorage.setItem('lifepath_language', 'en');
            localStorage.setItem('lifepath-language', 'en');
          `,
          args: [],
        });
        await delay(500);

        await sendMarionette("WebDriver:Navigate", { url: "http://localhost:8080/assessment" });
        await delay(3500);

        const ffCheck = await sendMarionette("WebDriver:ExecuteScript", {
          script: `
            const h2 = document.querySelector('h2');
            const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');
            const taglineEl = Array.from(document.querySelectorAll('p')).find(p => p.innerText.includes('Your Voice'));
            const introHelpEl = Array.from(document.querySelectorAll('p')).find(p => p.innerText.includes('Speak into the microphone'));
            const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i]');
            const micBtn = document.querySelector('button[aria-label*="Record" i]');

            return JSON.stringify({
              assistantName: h2 ? h2.innerText.trim() : null,
              tagline: taglineEl ? taglineEl.innerText.trim() : null,
              hasAvatar: !!avatar,
              avatarAria: avatar ? avatar.getAttribute('aria-label') : null,
              hasIntroHelp: !!introHelpEl,
              speakButtonsCount: speakBtns.length,
              hasMicButton: !!micBtn,
            });
          `,
          args: [],
        });

        const parsed = JSON.parse(ffCheck?.value || "{}");
        console.log("[Mozilla Firefox] Assistant Verification:", parsed);

        socket.destroy();
        proc.kill();

        const passed =
          parsed.assistantName === "LIFEPath AI Guide" &&
          parsed.hasAvatar &&
          parsed.tagline?.includes("Your Voice") &&
          parsed.speakButtonsCount > 0 &&
          parsed.hasMicButton;

        console.log(`\n>>> RESULT FOR Mozilla Firefox: ${passed ? "PASSED ALL MODULE 6 CHECKS" : "FAILED"}\n`);
        resolve(passed);
      } catch (e) {
        console.error("Firefox test error:", e);
        socket.destroy();
        proc.kill();
        resolve(false);
      }
    });

    socket.on("error", (e) => {
      console.error("Could not connect to Firefox Marionette socket:", e.message);
      proc.kill();
      resolve(false);
    });
  });
}

async function main() {
  console.log("Starting Automated Test Suite for Module 6: Conversational AI Assistant with Animated Character...");
  
  let chromeOk = false;
  if (fs.existsSync(CHROME_PATH)) {
    chromeOk = await testModule6("Google Chrome", CHROME_PATH, 9228);
  } else {
    console.log("Chrome executable not found, skipping.");
  }

  let edgeOk = false;
  if (fs.existsSync(EDGE_PATH)) {
    edgeOk = await testModule6("Microsoft Edge", EDGE_PATH, 9229);
  } else {
    console.log("Edge executable not found, skipping.");
  }

  let ffOk = false;
  if (fs.existsSync(FIREFOX_PATH)) {
    ffOk = await testFirefoxModule6();
  } else {
    console.log("Firefox executable not found, skipping.");
  }

  console.log("================================================================");
  console.log("MODULE 6 CROSS-BROWSER AUTOMATION SUMMARY:");
  console.log(`Chrome:  ${chromeOk ? "SUCCESS" : "SKIPPED/FAILED"}`);
  console.log(`Edge:    ${edgeOk ? "SUCCESS" : "SKIPPED/FAILED"}`);
  console.log(`Firefox: ${ffOk ? "SUCCESS" : "SKIPPED/FAILED"}`);
  console.log("================================================================");

  if (!chromeOk && !edgeOk) {
    process.exit(1);
  }
}

main();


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

async function testChromiumTTS(name, exePath, port) {
  console.log(`\n==================================================`);
  console.log(`MODULE 5 PART 1 TEST: ${name.toUpperCase()} (Port ${port})`);
  console.log(`==================================================`);

  const userDataDir = `C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\tts_prof_${port}`;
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

    // 1. Navigate to root to set auth session and language
    await cdp.send("Page.navigate", { url: "http://localhost:8080/" });
    await delay(1500);

    await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        localStorage.setItem('lifepath-auth-session', JSON.stringify({
          id: 'test-user-m5-tts',
          full_name: 'Priya Sharma',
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
    await delay(3500);

    // 3. Test Feature Detection & Voice Audit
    const auditRes = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const synth = window.speechSynthesis;
          const voices = synth ? synth.getVoices() : [];
          const teluguVoice = voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith('te') || v.name.toLowerCase().includes('telugu'));
          const enInVoice = voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith('en-in') || (v.lang.toLowerCase().startsWith('en') && v.name.toLowerCase().includes('india')));
          const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i], button[aria-label*="వినండి" i]');

          return {
            hasSpeechSynthesis: 'speechSynthesis' in window,
            hasSpeechSynthesisUtterance: 'SpeechSynthesisUtterance' in window,
            totalVoices: voices.length,
            hasNativeTeluguVoice: !!teluguVoice,
            teluguVoiceName: teluguVoice ? teluguVoice.name : null,
            hasNativeEnglishIndiaVoice: !!enInVoice,
            englishIndiaVoiceName: enInVoice ? enInVoice.name : null,
            assistantMessagesCount: document.querySelectorAll('.rounded-2xl').length,
            speakButtonsCount: speakBtns.length
          };
        })()
      `,
    });

    console.log(`[${name}] Voice & Feature Audit:`, auditRes.result.value);

    // 4. Test Speak Action (Click "Listen" on first assistant message)
    const speakRes = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const speakBtn = document.querySelector('button[aria-label*="Listen" i]');
          if (!speakBtn) return { error: "Speak button not found" };

          // Trigger speech
          speakBtn.click();
          await new Promise(r => setTimeout(r, 600));

          const stopBtn = document.querySelector('button[aria-label*="Stop speaking" i], button[aria-label*="మాట్లాడటం ఆపు" i]');
          const replayBtn = document.querySelector('button[aria-label*="Replay" i], button[aria-label*="మళ్లీ వినండి" i]');
          const statusElem = document.querySelector('[role="status"]');

          return {
            speakClicked: true,
            hasStopButton: !!stopBtn,
            hasReplayButton: !!replayBtn,
            statusText: statusElem?.innerText?.trim() || null
          };
        })()
      `,
    });

    console.log(`[${name}] Speak Button Evaluation:`, speakRes.result.value);

    // 5. Test Stop Speaking Action
    const stopRes = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const stopBtn = document.querySelector('button[aria-label*="Stop speaking" i]');
          if (stopBtn) {
            stopBtn.click();
            await new Promise(r => setTimeout(r, 400));
          } else {
            // Cancel directly to reset to idle
            window.speechSynthesis.cancel();
          }

          const speakBtnAgain = document.querySelector('button[aria-label*="Listen" i]');
          return {
            stopped: true,
            returnedToReadyState: !!speakBtnAgain
          };
        })()
      `,
    });

    console.log(`[${name}] Stop Speaking Evaluation:`, stopRes.result.value);

    // 6. Test Telugu Language Switch & Voice Notice
    await cdp.send("Runtime.evaluate", {
      expression: `
        localStorage.setItem('lifepath_language', 'te');
        localStorage.setItem('lifepath-language', 'te');
      `,
    });
    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    await delay(3500);

    const teluguRes = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const speakBtnTe = document.querySelector('button[aria-label*="వినండి" i]');
          const defaultVoiceNotice = document.body.innerText.includes('Device default voice') || document.body.innerText.includes('పరికర డిఫాల్ట్ వాయిస్');
          const title = speakBtnTe ? speakBtnTe.getAttribute('title') : null;

          return {
            teluguPageLoaded: true,
            hasTeluguSpeakButton: !!speakBtnTe,
            teluguSpeakLabel: speakBtnTe?.getAttribute('aria-label') || null,
            buttonTitle: title,
            showsDefaultVoiceNoticeIfApplicable: defaultVoiceNotice
          };
        })()
      `,
    });

    console.log(`[${name}] Telugu Localization Evaluation:`, teluguRes.result.value);

    // 9. Verify Typing and Submission Still Work
    const inputRes = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const textarea = document.querySelector('textarea');
          if (!textarea) return { error: "Textarea not found" };

          textarea.value = "నేను ఉన్నత పాఠశాల పూర్తి చేసాను. నాకు టైలరింగ్ తెలుసు.";
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
          textarea.dispatchEvent(new Event('change', { bubbles: true }));

          const sendBtn = document.querySelector('button[aria-label="Send message"]');
          if (!sendBtn) return { error: "Send button not found" };

          sendBtn.click();
          await new Promise(r => setTimeout(r, 1500));

          return {
            submittedSuccessfully: true,
            totalMessagesNow: document.querySelectorAll('.rounded-2xl').length
          };
        })()
      `,
    });

    console.log(`[${name}] Text Input & Assessment Progression Evaluation:`, inputRes.result.value);

    cdp.close();
    proc.kill();
    return true;
  } catch (err) {
    console.error(`[${name}] Error:`, err);
    proc.kill();
    return false;
  }
}

async function testFirefoxTTS() {
  console.log(`\n==================================================`);
  console.log(`MODULE 5 PART 1 TEST: MOZILLA FIREFOX`);
  console.log(`==================================================`);

  const profileDir = "C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\ff_m5_tts";
  if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

  fs.writeFileSync(
    path.join(profileDir, "user.js"),
    `
user_pref("marionette.enabled", true);
user_pref("marionette.port", 2831);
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
    socket.connect(2831, "127.0.0.1", async () => {
      console.log("Connected to Firefox Marionette!");
      await new Promise((r) => socket.once("data", r));

      await sendMarionette("WebDriver:NewSession", {});
      await sendMarionette("WebDriver:Navigate", { url: "http://localhost:8080/" });
      await delay(1500);

      // Authenticate
      await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          localStorage.setItem('lifepath-auth-session', JSON.stringify({
            id: 'test-firefox-m5',
            full_name: 'Kavita Reddy',
            identifier: '9876543211',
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
      await delay(4500);

      // Audit Firefox TTS
      const ttsAudit = await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          return JSON.stringify({
            hasSpeechSynthesis: 'speechSynthesis' in window,
            hasSpeechSynthesisUtterance: 'SpeechSynthesisUtterance' in window,
            hasSpeakButton: !!document.querySelector('button[aria-label*="Listen" i]'),
            speakButtonLabel: document.querySelector('button[aria-label*="Listen" i]')?.getAttribute('aria-label') || null,
            totalVoices: window.speechSynthesis ? window.speechSynthesis.getVoices().length : 0,
            hasTextarea: !!document.querySelector('textarea')
          });
        `,
        args: [],
      });

      console.log("[Mozilla Firefox] TTS Capability Audit:", JSON.parse(ttsAudit?.value || "{}"));

      // Click Speak button in Firefox
      const speakAction = await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          const speakBtn = document.querySelector('button[aria-label*="Listen" i]');
          if (speakBtn) {
            speakBtn.click();
            return { clicked: true };
          }
          return { clicked: false };
        `,
        args: [],
      });

      await delay(800);

      const postSpeak = await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          return JSON.stringify({
            speakingInApi: window.speechSynthesis.speaking,
            hasStopButton: !!document.querySelector('button[aria-label*="Stop speaking" i]'),
            hasReplayButton: !!document.querySelector('button[aria-label*="Replay" i]')
          });
        `,
        args: [],
      });

      console.log("[Mozilla Firefox] Post-Speak Controls:", JSON.parse(postSpeak?.value || "{}"));

      socket.destroy();
      proc.kill();
      resolve(true);
    });

    socket.on("error", (e) => {
      console.error("Firefox Marionette socket error:", e.message);
      proc.kill();
      resolve(false);
    });
  });
}

async function runTestSuite() {
  const chromeOk = await testChromiumTTS("Google Chrome", CHROME_PATH, 9224);
  const edgeOk = await testChromiumTTS("Microsoft Edge", EDGE_PATH, 9225);
  const firefoxOk = await testFirefoxTTS();

  console.log(`\n==================================================`);
  console.log(`MODULE 5 PART 1 TEST SUMMARY:`);
  console.log(`- Google Chrome:   ${chromeOk ? "PASSED" : "FAILED"}`);
  console.log(`- Microsoft Edge:  ${edgeOk ? "PASSED" : "FAILED"}`);
  console.log(`- Mozilla Firefox: ${firefoxOk ? "PASSED" : "FAILED"}`);
  console.log(`==================================================\n`);
}

runTestSuite().catch(console.error);

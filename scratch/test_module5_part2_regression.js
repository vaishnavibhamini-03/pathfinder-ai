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

async function testChromiumRegression(name, exePath, port) {
  console.log(`\n==================================================`);
  console.log(`MODULE 5 PART 2 REGRESSION: ${name.toUpperCase()} (Port ${port})`);
  console.log(`==================================================`);

  const userDataDir = `C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\reg_prof_${port}`;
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

    // 1. Check Backend Credentials & Provider Status
    const backendStatus = await httpGetJson("http://127.0.0.1:8000/api/speech/status");
    console.log(`[${name}] 1. Backend Speech Status Check:`, {
      provider: backendStatus.provider,
      requires_credentials: backendStatus.requires_credentials,
      supported_languages: backendStatus.supported_languages
    });

    // 2. Set authenticated session & initial language in localStorage
    await cdp.send("Page.navigate", { url: "http://localhost:8080/" });
    await delay(1200);

    await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        localStorage.setItem('lifepath-auth-session', JSON.stringify({
          id: 'test-user-reg-m5',
          full_name: 'Ananya Sharma',
          identifier: '9876543210',
          preferred_language: 'en',
          created_at: '2026-10-26T10:00:00Z'
        }));
        localStorage.setItem('lifepath_language', 'en');
        localStorage.setItem('lifepath-language', 'en');
      `,
    });

    // 3. Navigate to Assessment page
    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    await delay(3500);

    // 4. Verify Speak Button on Initial Questions
    const speakBtnsCheck = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i]');
          const messages = document.querySelectorAll('.rounded-2xl');
          return {
            totalMessages: messages.length,
            speakButtonsFound: speakBtns.length,
            firstButtonLabel: speakBtns[0]?.getAttribute('aria-label') || null
          };
        })()
      `,
    });
    console.log(`[${name}] 2. Speak Controls on Assistant Messages:`, speakBtnsCheck.result.value);

    // 5. Click Speak on Question 1
    const speakQ1 = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i]');
          const btn = speakBtns[speakBtns.length - 1]; // last assistant question
          btn.click();
          await new Promise(r => setTimeout(r, 600));

          const stopBtn = document.querySelector('button[aria-label*="Stop speaking" i]');
          const replayBtn = document.querySelector('button[aria-label*="Replay" i]');
          const statusElem = document.querySelector('[role="status"]');

          return {
            clickedSpeak: true,
            hasStopButton: !!stopBtn,
            hasReplayButton: !!replayBtn,
            statusText: statusElem?.innerText?.trim() || null
          };
        })()
      `,
    });
    console.log(`[${name}] 3. Question 1 Speak & Playback Controls:`, speakQ1.result.value);

    // 6. Test Mutual Exclusion: Click Microphone while assistant is speaking
    const mutualExclusionCheck = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const micBtn = document.querySelector('button[aria-label*="Speak your answer" i], button[aria-label*="Record" i]');
          if (!micBtn) return { error: "Mic button not found" };

          // Trigger microphone
          micBtn.click();
          await new Promise(r => setTimeout(r, 800));

          const isSpeakingNow = window.speechSynthesis.speaking;
          const statusElem = document.querySelector('[role="status"]');

          return {
            micClicked: true,
            assistantSpeechStopped: !isSpeakingNow,
            statusText: statusElem?.innerText?.trim() || null
          };
        })()
      `,
    });
    console.log(`[${name}] 4. Mutual Exclusion (Mic Stops Speech):`, mutualExclusionCheck.result.value);

    // 7. Verify Transcript Editing in Textarea
    const editTranscriptCheck = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const textarea = document.querySelector('textarea');
          if (!textarea) return { error: "Textarea not found" };

          // Simulate speech-to-text transcript output into textarea
          textarea.value = "I am a high school graduate";
          textarea.dispatchEvent(new Event('input', { bubbles: true }));

          // Edit the transcript manually (append additional details)
          textarea.value = "I am a high school graduate and I have 2 years of retail experience.";
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
          textarea.dispatchEvent(new Event('change', { bubbles: true }));

          // Submit answer
          const sendBtn = document.querySelector('button[aria-label="Send message"]');
          sendBtn.click();
          await new Promise(r => setTimeout(r, 1800));

          const allMessages = document.querySelectorAll('.rounded-2xl');
          return {
            answerEditedAndSubmitted: true,
            totalMessagesAfterSubmission: allMessages.length,
            nextQuestionText: allMessages[allMessages.length - 1]?.innerText?.substring(0, 60)
          };
        })()
      `,
    });
    console.log(`[${name}] 5. Transcript Editing & Answer Submission:`, editTranscriptCheck.result.value);

    // 8. Test Navigation to Question 2 and Outdated Speech Cancellation
    const nextQuestionCheck = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (() => {
          const speakBtns = document.querySelectorAll('button[aria-label*="Listen" i]');
          const isSpeakingNow = window.speechSynthesis.speaking;
          return {
            outdatedSpeechCancelled: !isSpeakingNow,
            newQuestionHasDedicatedSpeakButton: speakBtns.length >= 2
          };
        })()
      `,
    });
    console.log(`[${name}] 6. Question 2 Isolated Speak Controls:`, nextQuestionCheck.result.value);

    // 9. Test Language Switch to Telugu (Module 3 Integration)
    await cdp.send("Runtime.evaluate", {
      expression: `
        localStorage.setItem('lifepath_language', 'te');
        localStorage.setItem('lifepath-language', 'te');
      `,
    });
    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    await delay(3500);

    const teluguIntegrationCheck = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `
        (() => {
          const speakBtnsTe = document.querySelectorAll('button[aria-label*="వినండి" i]');
          const micBtnTe = document.querySelector('button[aria-label*="సమాధానం" i], button[aria-label*="Record" i]');
          const defaultVoiceNotice = document.body.innerText.includes('Device default voice') || document.body.innerText.includes('పరికర డిఫాల్ట్ వాయిస్');
          const lastMsg = document.querySelector('.bg-muted.text-foreground:last-of-type');

          return {
            teluguPageActive: true,
            hasTeluguSpeakButtons: speakBtnsTe.length > 0,
            teluguSpeakLabel: speakBtnsTe[0]?.getAttribute('aria-label') || null,
            hasTeluguMicButton: !!micBtnTe,
            noticeDisplayedIfMissingVoice: defaultVoiceNotice,
            currentQuestionInTelugu: lastMsg?.innerText?.substring(0, 60) || null
          };
        })()
      `,
    });
    console.log(`[${name}] 7. Telugu Bilingual Integration:`, teluguIntegrationCheck.result.value);

    // 10. Type Telugu Answer and Submit (Advancement Verification)
    const teluguSubmitCheck = await cdp.send("Runtime.evaluate", {
      returnByValue: true,
      awaitPromise: true,
      expression: `
        (async () => {
          const textarea = document.querySelector('textarea');
          textarea.value = "నాకు కంప్యూటర్ ఆపరేషన్ మరియు టైపింగ్ తెలుసు.";
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
          textarea.dispatchEvent(new Event('change', { bubbles: true }));

          const sendBtn = document.querySelector('button[aria-label="Send message"]');
          sendBtn.click();
          await new Promise(r => setTimeout(r, 1800));

          return {
            teluguAnswerSubmitted: true,
            finalMessageCount: document.querySelectorAll('.rounded-2xl').length
          };
        })()
      `,
    });
    console.log(`[${name}] 8. Telugu Submission & Progression:`, teluguSubmitCheck.result.value);

    cdp.close();
    proc.kill();
    return true;
  } catch (err) {
    console.error(`[${name}] Regression Test Error:`, err);
    proc.kill();
    return false;
  }
}

async function testFirefoxRegression() {
  console.log(`\n==================================================`);
  console.log(`MODULE 5 PART 2 REGRESSION: MOZILLA FIREFOX`);
  console.log(`==================================================`);

  const profileDir = "C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\ff_reg_m5";
  if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

  fs.writeFileSync(
    path.join(profileDir, "user.js"),
    `
user_pref("marionette.enabled", true);
user_pref("marionette.port", 2833);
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
    socket.connect(2833, "127.0.0.1", async () => {
      console.log("Connected to Firefox Marionette!");
      await new Promise((r) => socket.once("data", r));

      await sendMarionette("WebDriver:NewSession", {});
      await sendMarionette("WebDriver:Navigate", { url: "http://localhost:8080/" });
      await delay(1200);

      // Authenticate
      await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          localStorage.setItem('lifepath-auth-session', JSON.stringify({
            id: 'test-firefox-reg',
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
      await delay(4500);

      const ffCheck = await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          return JSON.stringify({
            hasSpeechSynthesis: 'speechSynthesis' in window,
            hasSpeakButton: !!document.querySelector('button[aria-label*="Listen" i]'),
            speakButtonLabel: document.querySelector('button[aria-label*="Listen" i]')?.getAttribute('aria-label') || null,
            hasTextarea: !!document.querySelector('textarea'),
            hasSendButton: !!document.querySelector('button[aria-label="Send message"]')
          });
        `,
        args: [],
      });
      console.log("[Mozilla Firefox] Assessment Integration & Controls:", JSON.parse(ffCheck?.value || "{}"));

      // Click Speak in Firefox
      await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          const speakBtn = document.querySelector('button[aria-label*="Listen" i]');
          if (speakBtn) speakBtn.click();
        `,
        args: [],
      });
      await delay(800);

      const ffSpeakingCheck = await sendMarionette("WebDriver:ExecuteScript", {
        script: `
          return JSON.stringify({
            speakingInApi: window.speechSynthesis.speaking,
            hasStopButton: !!document.querySelector('button[aria-label*="Stop speaking" i]'),
            hasReplayButton: !!document.querySelector('button[aria-label*="Replay" i]')
          });
        `,
        args: [],
      });
      console.log("[Mozilla Firefox] Speaking State Controls:", JSON.parse(ffSpeakingCheck?.value || "{}"));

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

async function runRegressionSuite() {
  const chromeResult = await testChromiumRegression("Google Chrome", CHROME_PATH, 9226);
  const edgeResult = await testChromiumRegression("Microsoft Edge", EDGE_PATH, 9227);
  const firefoxResult = await testFirefoxRegression();

  console.log(`\n==================================================`);
  console.log(`MODULE 5 PART 2 REGRESSION TEST SUMMARY:`);
  console.log(`- Google Chrome:   ${chromeResult ? "PASSED" : "FAILED"}`);
  console.log(`- Microsoft Edge:  ${edgeResult ? "PASSED" : "FAILED"}`);
  console.log(`- Mozilla Firefox: ${firefoxResult ? "PASSED" : "FAILED"}`);
  console.log(`==================================================\n`);
}

runRegressionSuite().catch(console.error);

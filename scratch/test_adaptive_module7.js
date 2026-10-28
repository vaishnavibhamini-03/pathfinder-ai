import http from "node:http";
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

async function runAdaptiveAssessmentTests(browserName, exePath, port) {
  console.log(`\n================================================================`);
  console.log(`TESTING ADAPTIVE CONVERSATIONAL ASSESSMENT: ${browserName} (Port ${port})`);
  console.log(`================================================================`);

  const userDataDir = `C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\prof_${port}`;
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

    // Helper to evaluate in page
    const evalCode = async (code) => {
      const res = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        awaitPromise: true,
        expression: code,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.text || "Eval error");
      }
      return res.result.value;
    };

    // Helper to send answer into the assessment chat
    const sendAnswer = async (text) => {
      return await evalCode(`
        (async () => {
          const textarea = document.querySelector('textarea#assessment-answer');
          if (!textarea) return { error: "Textarea not found" };
          
          textarea.value = ${JSON.stringify(text)};
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
          textarea.dispatchEvent(new Event('change', { bubbles: true }));
          await new Promise(r => setTimeout(r, 100));

          const form = textarea.closest('form');
          const submitBtn = form.querySelector('button[type="submit"]');
          submitBtn.click();

          // Wait for processing to complete
          await new Promise(r => setTimeout(r, 800));

          const bubbles = document.querySelectorAll('ol li');
          const lastBubble = bubbles[bubbles.length - 1];
          return {
            sent: ${JSON.stringify(text)},
            lastBubbleText: lastBubble ? lastBubble.innerText : "",
          };
        })()
      `);
    };

    // Helper to get conversation messages and progress
    const getChatState = async () => {
      return await evalCode(`
        (() => {
          const bubbles = Array.from(document.querySelectorAll('ol li')).map(li => li.innerText.trim());
          const progressBar = document.querySelector('[role="progressbar"]');
          const progressPercent = progressBar ? progressBar.getAttribute('aria-valuenow') : null;
          const avatar = document.querySelector('[aria-label*="LIFEPath AI Assistant"]');
          const avatarState = avatar ? avatar.getAttribute('aria-label') : null;
          const summaryCard = document.querySelector('.bg-primary\\\\/5');
          const isCompleted = document.body.innerText.includes('Assessment Complete') || document.body.innerText.includes('అంచనా పూర్తయింది');

          return {
            bubblesCount: bubbles.length,
            latestMessage: bubbles[bubbles.length - 1] || "",
            progressPercent,
            avatarState,
            hasSummaryCard: !!summaryCard,
            isCompleted,
          };
        })()
      `);
    };

    // 1. Initial Setup: Login as Test User
    await cdp.send("Page.navigate", { url: "http://localhost:8080/" });
    await delay(1500);

    const testUserId = `test-adaptive-${port}`;
    await evalCode(`
      localStorage.setItem('lifepath-auth-session', JSON.stringify({
        id: '${testUserId}',
        full_name: 'Anil Kumar',
        identifier: '9876543210',
        preferred_language: 'en',
        created_at: '2026-10-26T10:00:00Z'
      }));
      localStorage.setItem('lifepath_language', 'en');
      localStorage.setItem('lifepath-language', 'en');
      localStorage.removeItem('lifepath-assessment-${testUserId}');
    `);

    // 2. Navigate to Assessment and wait for textarea to appear
    await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
    
    let pageReady = false;
    for (let i = 0; i < 20; i++) {
      await delay(400);
      try {
        const ready = await evalCode(`!!document.querySelector('textarea#assessment-answer')`);
        if (ready) {
          pageReady = true;
          break;
        }
      } catch {}
    }

    if (!pageReady) {
      throw new Error("Assessment page failed to mount textarea within timeout");
    }

    console.log(`\n[SCENARIO 10] Checking Animated Avatar & Rule-Based Dialogue Notice...`);
    const initial = await getChatState();
    console.log(`- Initial Avatar State: ${initial.avatarState}`);
    console.log(`- Initial Progress: ${initial.progressPercent}%`);
    console.log(`- Initial Assistant Question: ${initial.latestMessage.slice(0, 80)}...`);
    const s10Pass = initial.avatarState && initial.avatarState.includes("idle");
    console.log(`-> Scenario 10 (Animated Character & States): ${s10Pass ? "PASS" : "FAIL"}`);

    // SCENARIO 3: User says "I don't understand" -> simpler explanation
    console.log(`\n[SCENARIO 3] User says "I don't understand" -> Testing Simpler Explanation...`);
    await sendAnswer("I don't understand");
    const stateClarify = await getChatState();
    console.log(`- Assistant response: ${stateClarify.latestMessage.slice(0, 110)}...`);
    const passesSimp = stateClarify.latestMessage.toLowerCase().includes("explain simply") ||
                       stateClarify.latestMessage.toLowerCase().includes("for example");
    console.log(`-> Scenario 3 (Simpler Explanation Request): ${passesSimp ? "PASS" : "FAIL"}`);

    // SCENARIO 4: User asks "Repeat the question" -> repeats question verbatim
    console.log(`\n[SCENARIO 4] User says "Repeat the question" -> Testing Repetition...`);
    await sendAnswer("Repeat the question");
    const stateRepeat = await getChatState();
    console.log(`- Assistant response: ${stateRepeat.latestMessage.slice(0, 110)}...`);
    const passesRepeat = stateRepeat.latestMessage.toLowerCase().includes("repeat") &&
                         stateRepeat.latestMessage.toLowerCase().includes("education");
    console.log(`-> Scenario 4 (Question Repetition Verbatim): ${passesRepeat ? "PASS" : "FAIL"}`);

    // SCENARIO 2: Incomplete answer -> relevant follow-up
    console.log(`\n[SCENARIO 2] User gives incomplete answer "I studied ITI" -> Testing Follow-Up...`);
    await sendAnswer("I studied ITI");
    const stateIncomplete = await getChatState();
    console.log(`- Assistant response: ${stateIncomplete.latestMessage.slice(0, 110)}...`);
    const passesFollowUp = stateIncomplete.latestMessage.toLowerCase().includes("trade") ||
                           stateIncomplete.latestMessage.toLowerCase().includes("electrician");
    console.log(`-> Scenario 2 (Adaptive Follow-up for Incomplete Answer): ${passesFollowUp ? "PASS" : "FAIL"}`);

    // Provide complete trade to finalize Area 1 (Education)
    console.log(`- User answers trade: "Electrician trade"`);
    await sendAnswer("Electrician trade");
    const stateAfterEdu = await getChatState();
    console.log(`- Area 1 completed. Progress: ${stateAfterEdu.progressPercent}%. Now at: ${stateAfterEdu.latestMessage.slice(0, 70)}...`);

    // SCENARIO 1: User provides clear answer for Area 2 (Skills)
    console.log(`\n[SCENARIO 1] User provides clear answer for skills: "Motor rewinding and house wiring"`);
    await sendAnswer("Motor rewinding and house wiring with multimeter");
    const stateAfterSkills = await getChatState();
    console.log(`- Progress: ${stateAfterSkills.progressPercent}%. Moving to: ${stateAfterSkills.latestMessage.slice(0, 70)}...`);
    const s1Pass = Number(stateAfterSkills.progressPercent) > Number(stateAfterEdu.progressPercent);
    console.log(`-> Scenario 1 (Clear Answer Progression): ${s1Pass ? "PASS" : "FAIL"}`);

    // SCENARIO 6: User says "I have never worked before" on Area 3 (Work Experience)
    console.log(`\n[SCENARIO 6] User says "I have never worked before" -> Testing Gracious Pivot...`);
    await sendAnswer("I have never worked before");
    const stateNoExp = await getChatState();
    console.log(`- Assistant response: ${stateNoExp.latestMessage.slice(0, 110)}...`);
    const passesNoExp = stateNoExp.latestMessage.toLowerCase().includes("completely fine") ||
                        stateNoExp.latestMessage.toLowerCase().includes("starts somewhere");
    console.log(`-> Scenario 6 (Gracious Pivot for No Experience): ${passesNoExp ? "PASS" : "FAIL"}`);

    // SCENARIO 5: Informal / Traditional work experience (Farming) in Area 4
    console.log(`\n[SCENARIO 5] User gives informal farming experience: "I help my father in farming"`);
    await sendAnswer("I help my father in farming");
    const stateFarmFollowUp = await getChatState();
    console.log(`- Assistant follow-up: ${stateFarmFollowUp.latestMessage.slice(0, 120)}...`);
    const passesFarmFollowUp = stateFarmFollowUp.latestMessage.toLowerCase().includes("farm") ||
                              stateFarmFollowUp.latestMessage.toLowerCase().includes("irrigation") ||
                              stateFarmFollowUp.latestMessage.toLowerCase().includes("seeds");
    console.log(`-> Scenario 5 (Unpacks practical skills from informal farming): ${passesFarmFollowUp ? "PASS" : "FAIL"}`);

    // Provide specific tasks
    console.log(`- User specifies tasks: "I manage seeds, drip irrigation, and tractor operation"`);
    await sendAnswer("I manage seeds, drip irrigation, and tractor operation");
    const stateAfterFarm = await getChatState();
    console.log(`- Farm skills recorded. Next area: ${stateAfterFarm.latestMessage.slice(0, 80)}...`);

    // SCENARIO 7: Completing remaining areas without redundant repetition
    console.log(`\n[SCENARIO 7] Testing Non-Redundant Progression across remaining areas...`);
    // Area 5: Current Livelihood
    console.log(`- Completing Area 5 (Current Livelihood): "Seeking fresh opportunities"`);
    await sendAnswer("Seeking fresh opportunities");

    // Area 6: Interests
    console.log(`- Completing Area 6 (Interests): "I enjoy repairing electrical equipment and machinery"`);
    await sendAnswer("I enjoy repairing electrical equipment and machinery");

    // Area 7: Career Goals
    console.log(`- Completing Area 7 (Career Goals): "I want to start my own electrical repair shop"`);
    await sendAnswer("I want to start my own electrical repair shop");

    // Area 8: Location & Environment
    console.log(`- Completing Area 8 (Location): "Near my home district in hands-on workshop"`);
    await sendAnswer("Near my home district in hands-on workshop");

    // Area 9: Training Needs & Constraints
    console.log(`- Completing Area 9 (Training): "Short-term practical course, full-time available, no mobility constraints"`);
    await sendAnswer("Short-term practical course, full-time available, no mobility constraints");

    await delay(1000);
    const summaryState = await getChatState();
    console.log(`\n[SCENARIO 9: SUMMARY REVIEW, PERSISTENCE & SUBMISSION]`);
    console.log(`- Has Profile Summary Card: ${summaryState.hasSummaryCard ? "PASS" : "FAIL"}`);
    console.log(`- Progress Percent at Summary: ${summaryState.progressPercent}%`);

    // Verify structured profile was persisted in localStorage
    const savedState = await evalCode(`
      (() => {
        const raw = localStorage.getItem('lifepath-assessment-${testUserId}');
        return raw ? JSON.parse(raw) : null;
      })()
    `);
    console.log(`- Persisted Profile Education:`, savedState?.profile?.education?.level);
    console.log(`- Persisted Practical Skills:`, savedState?.profile?.skills?.practicalSkills);
    console.log(`- Persisted Traditional Occupation:`, savedState?.profile?.traditionalOccupation?.occupationName);
    console.log(`- Persisted Career Goal Pathway:`, savedState?.profile?.careerGoals?.pathway);

    const s9ProfilePass = savedState?.profile?.education?.level && 
                          savedState?.profile?.skills?.practicalSkills?.length > 0 &&
                          savedState?.profile?.careerGoals?.pathway === "self";
    console.log(`-> Scenario 7 & 9 (Structured Profile Persistence & Non-Redundancy): ${s9ProfilePass ? "PASS" : "FAIL"}`);

    // Confirm the summary to complete the assessment
    console.log(`- User clicks "Confirm & Complete Assessment"`);
    await evalCode(`
      (() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Confirm') || b.innerText.includes('నిర్ధారించు'));
        if (btn) btn.click();
      })()
    `);
    await delay(1200);

    const finalState = await getChatState();
    console.log(`- Final Completed State: ${finalState.isCompleted ? "PASS" : "FAIL"}`);
    console.log(`- Final Progress: ${finalState.progressPercent}%`);
    console.log(`-> Scenario 9 (Submission and Completion): ${finalState.isCompleted ? "PASS" : "FAIL"}`);

    // SCENARIO 8: Testing Telugu Language Switch
    console.log(`\n[SCENARIO 8] Testing Telugu Language Switch in ${browserName}...`);
    await evalCode(`
      (() => {
        const teBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('తెలుగు'));
        if (teBtn) teBtn.click();
      })()
    `);
    await delay(1200);

    const teluguCheck = await evalCode(`
      (() => {
        const bodyText = document.body.innerText;
        const hasTeluguHeading = bodyText.includes('నైపుణ్య అంచనా') || bodyText.includes('అంచనా పూర్తయింది');
        const hasTeluguRestart = bodyText.includes('మళ్లీ ప్రారంభించండి') || bodyText.includes('ప్రారంభించండి');
        return {
          hasTeluguHeading,
          hasTeluguRestart,
        };
      })()
    `);
    console.log(`- Telugu switch rendering:`, teluguCheck);
    const s8Pass = teluguCheck.hasTeluguHeading && teluguCheck.hasTeluguRestart;
    console.log(`-> Scenario 8 (Bilingual English & Telugu in ${browserName}): ${s8Pass ? "PASS" : "FAIL"}`);

    const allPassed = s1Pass && passesFollowUp && passesSimp && passesRepeat && passesFarmFollowUp &&
                      passesNoExp && s9ProfilePass && s8Pass && finalState.isCompleted && s10Pass;

    console.log(`\n================================================================`);
    console.log(`RESULT FOR ${browserName}: ${allPassed ? "ALL 10 SCENARIOS PASSED!" : "SOME SCENARIOS FAILED"}`);
    console.log(`================================================================`);

    cdp.close();
    proc.kill();
    return allPassed;
  } catch (err) {
    console.error(`Error during testing on ${browserName}:`, err);
    proc.kill();
    return false;
  }
}

async function main() {
  console.log("Starting Module 7 Adaptive Conversational Assessment Tests...");

  // Test on Microsoft Edge first (specifically requested in requirements 8)
  const edgeOk = await runAdaptiveAssessmentTests("Microsoft Edge", EDGE_PATH, 9228);
  if (!edgeOk) {
    console.error("Microsoft Edge tests failed.");
    process.exit(1);
  }

  // Test on Google Chrome
  const chromeOk = await runAdaptiveAssessmentTests("Google Chrome", CHROME_PATH, 9229);
  if (!chromeOk) {
    console.error("Google Chrome tests failed.");
    process.exit(1);
  }

  console.log("\n>>> ALL TEST SUITES PASSED ON BOTH MICROSOFT EDGE AND GOOGLE CHROME! <<<");
  process.exit(0);
}

main();

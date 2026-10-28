import http from "node:http";
import { spawn } from "node:child_process";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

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

async function debug() {
  const port = 9230;
  const proc = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=C:\\Users\\ADMIN\\.gemini\\antigravity\\brain\\d36fe87a-2097-4576-9ca7-dd779c774e85\\scratch\\debug_prof`,
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  await delay(1500);
  const ver = await httpGetJson(`http://127.0.0.1:${port}/json/version`);
  const pages = await httpGetJson(`http://127.0.0.1:${port}/json/list`);
  const page = pages.find((p) => p.type === "page") || pages[0];
  const cdp = new CDPClient(page.webSocketDebuggerUrl);
  await cdp.connect();

  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  await cdp.send("Page.navigate", { url: "http://localhost:8080/" });
  await delay(1000);

  await cdp.send("Runtime.evaluate", {
    expression: `
      localStorage.setItem('lifepath-auth-session', JSON.stringify({
        id: 'debug-user',
        full_name: 'Test Student',
        identifier: '9999999999',
        preferred_language: 'en',
        created_at: '2026-10-26T10:00:00Z'
      }));
      localStorage.setItem('lifepath_language', 'en');
      localStorage.setItem('lifepath-language', 'en');
    `
  });

  await cdp.send("Page.navigate", { url: "http://localhost:8080/assessment" });
  await delay(2500);

  const dump = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    expression: `
      (() => {
        return {
          title: document.title,
          url: window.location.href,
          h1: document.querySelector('h1')?.innerText,
          h2: document.querySelector('h2')?.innerText,
          allAriaLabels: Array.from(document.querySelectorAll('[aria-label]')).map(el => el.getAttribute('aria-label')),
          allButtons: Array.from(document.querySelectorAll('button')).map(b => b.innerText || b.getAttribute('aria-label')),
        };
      })()
    `
  });

  console.log("Dump:", JSON.stringify(dump.result.value, null, 2));

  cdp.close();
  proc.kill();
}

debug();

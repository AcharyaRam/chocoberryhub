// Drives a hidden, throwaway browser over its debugging port.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Outside the project: the dev server watches everything inside it, and breaks on files a browser holds. */
export const profileOf = (name) => join(tmpdir(), "chocoberry-studio", name);

const here = import.meta.dirname;
const URL_ = process.env.SITE ?? "http://localhost:3001/";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function open(name, port, { flags = [], width = 1440, height = 900, reduced = false, mobile = false } = {}) {
  const profile = profileOf(name);
  rmSync(profile, { recursive: true, force: true });
  mkdirSync(profile, { recursive: true });
  const child = spawn(EDGE, [
    "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--mute-audio", `--window-size=${width},${height}`,
    ...flags, "about:blank",
  ], { stdio: "ignore" });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await wait(150);
    target = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null);
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (socket.onopen = r));
  let id = 0;
  const waiting = new Map();
  const errors = [];
  const events = {};
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); }
    if (m.method) events[m.method]?.(m.params);
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) errors.push(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 200)}`);
  };
  const send = (method, params = {}) => new Promise((r) => { const n = ++id; waiting.set(n, r); socket.send(JSON.stringify({ id: n, method, params })); });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  if (reduced) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const run = async (expression) => {
    const r = await send("Runtime.evaluate", { expression: `(async()=>{${expression}})()`, awaitPromise: true, returnByValue: true });
    return r.result.exceptionDetails ? `THREW ${r.result.exceptionDetails.exception?.description}` : r.result.result.value;
  };
  const shot = async (file) => {
    const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
    writeFileSync(join(here, file), Buffer.from(r.result.data, "base64"));
  };
  const key = async (k, code = k, vk = 0, modifiers = 0, text) => {
    await send("Input.dispatchKeyEvent", { type: text ? "keyDown" : "rawKeyDown", key: k, code, windowsVirtualKeyCode: vk, modifiers, text });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk, modifiers });
  };
  const goto = (url = URL_) => send("Page.navigate", { url });
  const close = async () => { await send("Browser.close").catch(() => {}); socket.close(); await wait(200); child.kill(); };
  return { events, send, run, shot, key, goto, close, errors };
}

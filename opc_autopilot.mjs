// OPC自动化工坊 · 无人值守总入口（自愈式）
// 职责：
//   1) 确保本地AI引擎 Ollama qwen3:4b 在线（没开就自动拉起，最多等60s）
//   2) 运行「每日OPC内容自动生产」(auto_content.mjs)
//   3) 确保控制台面板 8099 在线（没开就拉起 python http.server）
// 自带自愈：任何环节断了都会自动恢复，不依赖人工。
// 部署：Windows 任务计划程序每日调用 → node opc_autopilot.mjs
//
// 这是「OPC自动化跑通」的第一个真实可演示闭环，可直接作为培训赋能案例。

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OLLAMA_TAGS = "http://localhost:11434/api/tags";
const OLLAMA_EXE = "C:\\Users\\hc114\\AppData\\Local\\Programs\\Ollama\\ollama.exe";
const PY_EXE = "C:\\Users\\hc114\\.workbuddy\\binaries\\python\\versions\\3.11.9\\python.exe";
const LOG = path.join(__dirname, "autopilot.log");

function log(s) {
  const line = `[${new Date().toISOString()}] ${s}`;
  try { fs.appendFileSync(LOG, line + "\n", "utf8"); } catch {}
  console.log(line);
}

async function portUp(port, path = "/") {
  try {
    const r = await fetch(`http://localhost:${port}${path}`, { signal: AbortSignal.timeout(2000) });
    return r.ok || r.status === 200;
  } catch { return false; }
}

async function ensureOllama() {
  if (await portUp(11434, "/api/tags")) { log("Ollama 已在线"); return; }
  log("Ollama 未启动 → 自动拉起 ollama serve ...");
  try {
    const p = spawn(OLLAMA_EXE, ["serve"], { detached: true, stdio: "ignore", windowsHide: true });
    p.unref();
  } catch (e) { log("spawn ollama 失败: " + e.message); }
  for (let i = 0; i < 30; i++) {
    await sleep(2000);
    if (await portUp(11434, "/api/tags")) { log("Ollama 已就绪"); return; }
  }
  throw new Error("Ollama 启动超时(60s)");
}

async function ensureServer() {
  if (await portUp(8099, "/")) { log("控制台 8099 已在线"); return; }
  log("控制台 8099 未启动 → 拉起 python http.server ...");
  try {
    const p = spawn(PY_EXE, ["-m", "http.server", "8099"], {
      cwd: __dirname, detached: true, stdio: "ignore", windowsHide: true,
    });
    p.unref();
    for (let i = 0; i < 15; i++) {
      await sleep(1000);
      if (await portUp(8099, "/")) { log("控制台 8099 已就绪"); return; }
    }
    log("控制台 8099 拉起后未检测到端口（可手动访问时再排查）");
  } catch (e) { log("spawn server 失败: " + e.message); }
}

function runContent() {
  return new Promise((resolve) => {
    log("→ 启动 auto_content.mjs（本地AI内容生产）");
    const p = spawn(process.execPath, ["auto_content.mjs"], {
      cwd: __dirname, stdio: ["ignore", "pipe", "pipe"],
    });
    p.stdout.on("data", d => String(d).trim().split("\n").forEach(l => l && log("  [content] " + l)));
    p.stderr.on("data", d => String(d).trim().split("\n").forEach(l => l && log("  [content-err] " + l)));
    p.on("close", code => { log(`auto_content.mjs 退出码=${code}`); resolve(code); });
    p.on("error", e => { log("auto_content.mjs 启动错误: " + e.message); resolve(-1); });
  });
}

function runScript() {
  return new Promise((resolve) => {
    log("→ 启动 auto_script.mjs（短视频脚本自动扩写）");
    const p = spawn(process.execPath, ["auto_script.mjs"], {
      cwd: __dirname, stdio: ["ignore", "pipe", "pipe"],
    });
    p.stdout.on("data", d => String(d).trim().split("\n").forEach(l => l && log("  [script] " + l)));
    p.stderr.on("data", d => String(d).trim().split("\n").forEach(l => l && log("  [script-err] " + l)));
    p.on("close", code => { log(`auto_script.mjs 退出码=${code}`); resolve(code); });
    p.on("error", e => { log("auto_script.mjs 启动错误: " + e.message); resolve(-1); });
  });
}

async function main() {
  log("=== OPC自动化工坊 启动 ===");
  try {
    await ensureOllama();
    await ensureServer();
    await runContent();   // Loop #1 每日内容生产
    await runScript();    // Loop #2 短视频脚本扩写（内容工厂深化）
    log("=== 本轮自动化完成 ===");
  } catch (e) {
    log("!!! 本轮失败: " + e.message);
  }
}
main();

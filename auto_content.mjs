// OPC自动化闭环 · 第一条：每日OPC内容自动生产
// 引擎：本地 Ollama qwen3:4b（完全自主/零成本/零外部依赖）
// 用法：node auto_content.mjs
// 定时：Windows任务计划程序每天调用一次即可无人值守
// 产物：auto-output/YYYY-MM-DD-HHmm.md + 运行记录 runs.json

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "auto-output");
const RUNS = path.join(__dirname, "runs.json");
const OLLAMA = "http://localhost:11434/api/generate";
const MODEL = "qwen3:4b";

const now = new Date();
const pad = n => String(n).padStart(2, "0");
const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

const prompt = `你是OPC-AI单人创业赛道的内容策划。面向"想用AI做一人公司创业"的人群，产出1条今日短视频/朋友圈选题。
严格按以下格式输出，不要解释、不要客套：

【选题标题】（12字以内，有钩子）
【核心痛点】（一句话）
【口播脚本】（120字以内，口语化，结尾有行动指令）
【配图建议】（一句话）

主题围绕：AI帮单人创业者省精力、自动化、一人公司飞轮。`;

function strip(t) {
  return t.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

async function main() {
  const t0 = Date.now();
  let status = "ok", content = "", err = "";
  try {
    const res = await fetch(OLLAMA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, prompt, stream: false, options: { temperature: 0.8 } }),
    });
    const data = await res.json();
    content = strip(data.response || "");
    if (!content) { status = "empty"; err = "空响应"; }
  } catch (e) {
    status = "fail"; err = e.message;
  }
  const secs = ((Date.now() - t0) / 1000).toFixed(1);

  // 存档产物
  let file = "";
  if (content) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    file = path.join("auto-output", `${stamp}.md`);
    const md = `# OPC自动生产内容 · ${ts}\n\n> 引擎：本地 ${MODEL}（自主/零成本）｜耗时 ${secs}s\n\n${content}\n`;
    fs.writeFileSync(path.join(__dirname, file), md, "utf8");
  }

  // 追加运行记录
  let runs = [];
  if (fs.existsSync(RUNS)) { try { runs = JSON.parse(fs.readFileSync(RUNS, "utf8")); } catch {} }
  runs.unshift({ ts, task: "每日OPC内容自动生产", engine: MODEL, status, secs: Number(secs), file, err });
  runs = runs.slice(0, 50);
  fs.writeFileSync(RUNS, JSON.stringify(runs, null, 2), "utf8");

  console.log(`[${status}] ${ts} · ${secs}s`);
  if (content) console.log("---\n" + content + "\n---\n产物: " + file);
  if (err) console.log("错误: " + err);
}
main();

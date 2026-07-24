// OPC自动化闭环 · 第二条：短视频脚本自动扩写（内容工厂深化）
// 输入：最新一条 auto-output 选题文件（auto_content.mjs 产出）
// 输出：完整口播稿 + 分镜表 + 爆款标题 + 发布文案
//       → auto-output/script-YYYY-MM-DD-HHmm.md + 运行记录 runs.json
// 引擎：本地 Ollama qwen3:4b（自主/零成本/零外部依赖）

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

function strip(t) { return t.replace(/<think>[\s\S]*?<\/think>/g, "").trim(); }

// 找最新选题文件（非 script- 开头，即 auto_content.mjs 产出）
function latestTopic() {
  if (!fs.existsSync(OUT_DIR)) return null;
  const files = fs.readdirSync(OUT_DIR)
    .filter(f => /^\d{4}-\d{2}-\d{2}-\d{4}\.md$/.test(f))
    .sort().reverse();
  if (!files.length) return null;
  return path.join(OUT_DIR, files[0]);
}

const topicFile = latestTopic();
const topicText = topicFile ? fs.readFileSync(topicFile, "utf8") : "";

const prompt = `你是OPC-AI单人创业赛道的短视频脚本策划。基于以下今日选题，扩写成一条可直接拍摄的短视频脚本。
${topicText ? "【今日选题素材】\n" + topicText + "\n" : ""}
严格按格式输出，不要解释、不要客套：
【爆款标题】（3个，各≤15字）
【黄金3秒开头】（钩子，一句话）
【完整口播稿】（300字内，口语化，有节奏，结尾含行动指令）
【分镜表】
| 镜号 | 画面 | 台词 | 时长 |
| 1 | ... | ... | 5s |
（至少6镜，时长累计30-45秒）
【发布文案】（含1个话题标签，≤50字）`;

async function main() {
  const t0 = Date.now();
  let status = "ok", content = "", err = "", file = "";
  try {
    const res = await fetch(OLLAMA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, prompt, stream: false, options: { temperature: 0.85 } }),
    });
    const data = await res.json();
    content = strip(data.response || "");
    if (!content) { status = "empty"; err = "空响应"; }
  } catch (e) { status = "fail"; err = e.message; }
  const secs = ((Date.now() - t0) / 1000).toFixed(1);

  if (content) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    file = path.join("auto-output", `script-${stamp}.md`);
    const md = `# OPC自动扩写脚本 · ${ts}\n\n> 引擎：本地 ${MODEL}（自主/零成本）｜耗时 ${secs}s｜源选题：${topicFile ? path.basename(topicFile) : "无（直接生成）"}\n\n${content}\n`;
    fs.writeFileSync(path.join(__dirname, file), md, "utf8");
  }

  let runs = [];
  if (fs.existsSync(RUNS)) { try { runs = JSON.parse(fs.readFileSync(RUNS, "utf8")); } catch {} }
  runs.unshift({ ts, task: "短视频脚本自动扩写", engine: MODEL, status, secs: Number(secs), file, err });
  runs = runs.slice(0, 50);
  fs.writeFileSync(RUNS, JSON.stringify(runs, null, 2), "utf8");

  console.log(`[${status}] ${ts} · ${secs}s`);
  if (content) console.log("---\n" + content + "\n---\n产物: " + file);
  if (err) console.log("错误: " + err);
}
main();

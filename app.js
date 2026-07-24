// OPC飞轮控制台 · W1脚手架
// 说明：本文件为演示态(mock)。真实数据接入见 api-contract.md。
// 所有数字标注 demo，遵循「四项核验SOP」——数据须标自述/demo。

// ① 龙虾状态（OpenClaw 多Agent 编排）
const agents = [
  { name: "龙虾·招商", role: "A加微链路", state: "run",  note: "私域引流自动化" },
  { name: "龙虾·内容(AI容)", role: "3号位总控", state: "run", note: "脚本工厂→剪辑流水线" },
  { name: "龙虾·数据", role: "回流分析", state: "idle", note: "等待企微接口接入" },
  { name: "龙虾·风控", role: "四项核验闸门", state: "run", note: "物料发布前拦截" },
  { name: "龙虾·部署", role: "Cloudflare", state: "warn", note: "GitHub token待更新" },
];
const stateText = { run: "运行", idle: "待机", warn: "关注", err: "异常" };
document.getElementById("agent-list").innerHTML = agents.map(a => `
  <li>
    <span class="dot ${a.state === 'run' ? 'live' : ''}" style="background:${{
      run:'var(--green)', idle:'var(--muted)', warn:'var(--amber)', err:'var(--red)'}[a.state]}"></span>
    <span class="name">${a.name} <span style="color:var(--muted);font-size:11px">· ${a.role}</span></span>
    <span class="state ${a.state}">${stateText[a.state]}</span>
  </li>`).join("");

// ② 飞轮仪表（A加微→B成交→C动销）demo数值取自真实盘子
const flywheel = [
  { lbl: "A 加微（企微好友）", num: 128, meta: "demo · 真实盘子企微100+", pct: 100 },
  { lbl: "B 成交（付费会员）", num: 25,  meta: "demo · 年会员25 / OEM 1", pct: 20 },
  { lbl: "C 动销（会员活跃）", num: 18,  meta: "demo · 近30天活跃", pct: 14 },
];
document.getElementById("funnel").innerHTML = flywheel.map(f => `
  <div class="step">
    <div class="lbl">${f.lbl}</div>
    <div class="num">${f.num}</div>
    <div class="meta">${f.meta}</div>
    <div class="bar"><i style="width:${f.pct}%"></i></div>
  </div>`).join("");

// ③ 战略议程（来自真实待拍板项 · 军师主动推）
const agenda = [
  "《进化录》系列正式立项为澄见AI IP连载栏（真人成长连续剧）",
  "1元招商细则边界确认（合规禁暗示1元赚大钱）",
  "牧场四阶 × 免费模式 合并SOP进WB跑",
  "龙虾/AI容控制台截图素材沉淀（7月内出第一批）",
];
document.getElementById("agenda-list").innerHTML = agenda.map(a => `<li>${a}</li>`).join("");

const pending = [
  "进化录立项（建议：是）",
  "地产去化是否保留对外版图（建议：弱化转案例）",
  "许朝军是否出镜署名（可选）",
  "OPC飞轮控制台 W2 是否继续（建议：是）",
];
document.getElementById("pending-list").innerHTML = pending.map(p => `<li>${p}</li>`).join("");

// ④ 内容工厂（AI容 3号位总控）demo
const content = [
  { n: 3, t: "今日选题" },
  { n: 5, t: "脚本产出" },
  { n: 1, t: "成片交付" },
];
document.getElementById("content-stats").innerHTML = content.map(c => `
  <div class="box"><div class="n">${c.n}</div><div class="t">${c.t}</div></div>`).join("");

// ⑤ 知识中枢（11层战略资产库）demo
const kb = [
  "绝活价值千万（黄金铁三角原型）",
  "操盘精进（流量/销售/交付三闭环）",
  "构建系统（价值飞轮+能力中台）",
  "千万路径三阶段（跑通→SOP→复制）",
  "OPC赛道图谱（5领域125赛道）",
  "杭州OPC官方定义（合规底座）",
  "李一舟+刘伟斌（外部背书）",
  "澄见AI进化录（第1+2篇连续剧）",
];
document.getElementById("kb-list").innerHTML = kb.map(k => `<li>${k}</li>`).join("");
document.getElementById("kb-search").addEventListener("input", e => {
  const q = e.target.value.trim();
  document.getElementById("kb-list").innerHTML = (q
    ? kb.filter(k => k.includes(q))
    : kb
  ).map(k => `<li>${k}</li>`).join("") || `<li style="color:var(--muted)">无匹配（demo）</li>`;
});

// ⑥ 自动化引擎（读真实运行记录 runs.json）
async function loadRuns() {
  const sum = document.getElementById("auto-summary");
  const list = document.getElementById("run-list");
  try {
    const res = await fetch("runs.json?t=" + Date.now());
    if (!res.ok) throw new Error("no runs");
    const runs = await res.json();
    const ok = runs.filter(r => r.status === "ok").length;
    const avg = runs.length ? (runs.reduce((s, r) => s + (r.secs || 0), 0) / runs.length).toFixed(1) : 0;
    sum.innerHTML = `
      <div class="box"><div class="n">${runs.length}</div><div class="t">累计运行</div></div>
      <div class="box"><div class="n" style="color:var(--green)">${ok}</div><div class="t">成功</div></div>
      <div class="box"><div class="n">${avg}s</div><div class="t">平均耗时</div></div>
      <div class="box"><div class="n" style="font-size:14px">本地AI</div><div class="t">零成本引擎</div></div>`;
    list.innerHTML = runs.slice(0, 8).map(r => `
      <li>
        <span class="dot ${r.status === 'ok' ? 'live' : ''}" style="background:${r.status === 'ok' ? 'var(--green)' : 'var(--red)'}"></span>
        <span class="name">${r.task} <span style="color:var(--muted);font-size:11px">· ${r.engine} · ${r.secs}s</span></span>
        <span class="state ${r.status === 'ok' ? 'run' : 'err'}">${r.ts.slice(5)}</span>
      </li>`).join("");

    // ④ 内容工厂：用真实自动化产出数刷新"今日产出"
    const today = new Date().toISOString().slice(0, 10);
    const todayRuns = runs.filter(r => r.ts.startsWith(today) && r.status === "ok").length;
    const box = document.querySelector("#content-stats .box .n");
    if (box) box.textContent = todayRuns;
  } catch {
    sum.innerHTML = `<div class="box" style="width:100%"><div class="t">暂无运行记录 · 运行 auto_content.mjs 后自动出现</div></div>`;
  }
}
loadRuns();
setInterval(loadRuns, 15000);

// 时钟
function tick() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  document.getElementById("clock").textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
tick(); setInterval(tick, 1000);

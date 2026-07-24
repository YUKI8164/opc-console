# OPC飞轮控制台 · 数据接入契约（API Contract）
> 阶段：W1脚手架已完成（演示态），本文件定义W2真实数据接入规范
> 原则：所有接口走聚合API（Codex写），部署Cloudflare Pages，**不占WB 30槽**
> 风控：接入后数字须标"实时"或留"demo"标识；遵循四项核验SOP

---

## 0. 聚合层架构

```
前端(静态HTML/JS, Cloudflare Pages)
   │  fetch /api/*
   ▼
聚合API(Cloudflare Worker / Function, Codex写)
   ├─→ OpenClaw Gateway  (127.0.0.1:18789)  龙虾状态
   ├─→ 企微API / 第三方SCRM                   飞轮仪表(A/B/C)
   ├─→ AI容 3号位输出接口                     内容工厂
   └─→ DeepSeek向量库 / 本地资产JSON          知识中枢
```

---

## 1. ① 龙虾状态 ← OpenClaw Gateway
- **源**：OpenClaw Gateway `http://127.0.0.1:18789`（Windows本机守护进程，任务计划程序自启）
- **取数**：各Agent运行状态/最后心跳/异常告警
- **契约**：`GET /api/lobster` → `[{name, role, state:run|idle|warn|err, note}]`
- **现状**：Gateway已部署；需确认对外暴露的status端点路径（W2第一步核实）

## 2. ② 飞轮仪表 ← 企微（优先级最高，先于plus.wx）
- **源**：企业微信API（企微100+、社群3个、公众号「澄见AI」）
- **取数**：
  - A加微 = 企微好友净增 / 渠道活码来源
  - B成交 = 付费会员数（年会员299活动价 / OEM 12800活动价）
  - C动销 = 会员近30天活跃 / 社群发言
- **契约**：`GET /api/flywheel` → `{a:{num,meta}, b:{num,meta}, c:{num,meta}}`
- **现状**：需企微API凭证（corpid/secret）+ 自建应用；plus.wx(hc)为二手承载，W3再接
- **真实盘子基线**（标注用）：总用户228 / 付费25 / 会员25 / 企微100+ / 社群3 / 公众号200+

## 3. ③ 战略议程 ← 军师内核（本地）
- **源**：AI澄导军师内核每日主动生成（议程+待拍板项）
- **契约**：`GET /api/agenda` → `{agenda:[...], pending:[...]}`
- **实现**：W3由我在交付时写入 `agenda.json`（不占WB槽，纯文件更新），前端读取
- **特色**：全行业独有——工具主动推，非被动响应

## 4. ④ 内容工厂 ← AI容 3号位总控
- **源**：AI容产出接口（脚本工厂→剪辑流水线→多平台分发→数据回流→选题迭代）
- **契约**：`GET /api/content` → `{topics, scripts, videos}`
- **现状**：AI容架构已定（2026-07-23方案A）；需其产出状态回写接口（W3）

## 5. ⑤ 知识中枢 ← 11层战略资产库
- **源**：DeepSeek向量库 + 本地 `资产库索引.json`（11层蒸馏产出物）
- **契约**：`GET /api/kb?q=` → `[{title, layer, path}]`
- **现状**：11层资产已沉淀在工作区；需建索引JSON（W3）

---

## 6. W2-W4 执行顺序
| 周 | 任务 | 交付 |
|----|------|------|
| W1 ✅ | 脚手架+5模块UI+本契约 | 可预览控制台(演示态) |
| W2 | 接通①②（龙虾API+企微回流） | 真实龙虾状态+真实飞轮漏斗 |
| W3 | 接通③④⑤（议程json+AI容+资产索引） | 全模块真实数据 |
| W4 | 联调+OPC价值自测(V1/V2/V3) | 验收版 |

## 7. 资源与风控
- 部署：Cloudflare Pages（主，非Vercel），仓库 YUKI8164/opc-ai-platform
- 不占WB 30槽：聚合API跑Cloudflare Function，前端纯静态
- 四项核验：对外物料/数字须标来源；控制台数字标"实时/demo"
- 不冒用竞品背书；不沿用"0人公司"概念

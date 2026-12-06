# DESIGN.md — 黑暗森林网页游戏 · 设计系统

> **版本 v0.2（2026-09-30）**：v0.1（方向/令牌/语义/标记/文案/布局概念）+ §7 升级为中英双语
> 词汇表 + §10 组件规格 + §11 五屏线框 + §12 i18n 规范（应用内中英双语，默认回退英语）。
> Tailwind v4（CSS-first）脚手架已就绪；**产出 HTML 原型前须用户确认本版**。
> 硬约束（来自 CLAUDE.md，本文件不得违反）：只用系统默认字体 + `monospace`；**不用 `<canvas>`**；
> 克制动效且**仅 CSS 实现动画**；运行时不引入 Python。

---

## 0. 设计立场

**你不是一个"玩家"，你是一个文明。这块屏幕是你的观测与作战控制台。**

- 气质：**深空观测站的仪器面板**。屏幕上的每一个像素都是读数：没有装饰性渐变、没有营销式插画，
  没有一处"为了好看"而存在的元素。信息不对称是游戏的全部张力，所以它也必须是视觉系统的全部结构。
- 单一主题：深色。没有浅色模式——浅色的宇宙不是黑暗森林。（这是立场，不是待办。）
- **唯一的大胆处**：世界星图。它是页面的主角、最大的元素、视觉语法的舞台；星图周围的一切
  （面板、按钮、日志）保持安静与克制。
- 中文界面，仪器报告语气。等宽字体是第一公民——数值、坐标、动作、日志全是 mono；
  系统默认无衬线字体只承担"给人读的解释性文字"（规则说明、帮助、导语）。

## 1. 设计原则

1. **认知阶梯即视觉系统**。实验里"知道"分四级：未知 → 已知（探测到）→ 已观测（精确情报）→
   公开（广播），外加"封存"（黑域）。星图上的每个标记**长得不一样**，玩家的信息状态一眼可读。
2. **红色稀缺原则**。朱红只出现在"这一刻有人可能死"的场合（打击、入侵、互毁、饿死警报）。
   平时的屏幕是冷的；红色一旦出现就是事件。红不是强调色，是警报色——稀缺才有恐惧。
3. **仪器而非装饰**。层级靠边框亮度和背景亮度表达，不用投影；分隔即信息，边框即结构。
4. **双字体双声道**。mono = 传感器与行动（数值、坐标、按钮、日志）；sans = 人类的解释（规则、帮助）。
   两者的切换就是"机器读数 / 给人读的话"的切换。
5. **动效即事件**。动画只回答游戏事件（新接触 ping、威胁闪烁、进度条变化），**永不循环、永不做作**
   ——背景星尘永远静止：这个界面上，唯一会动的东西是信息。
6. **实验一致性优先**。任何视觉表达不得暗示实验之外的规则（概率、门槛、守恒都如实呈现）。

## 2. 色彩令牌

### 2.1 基础层（背景 / 边框 / 墨色）

| 令牌 | 值 | 用途 | 对 panel 对比度 |
|---|---|---|---|
| `void` | `#06080C` | 世界星图底（最深的"真空"层，区别于仪器壳） | — |
| `panel` | `#0C1118` | 仪器面板、页面底色 | — |
| `raised` | `#131A28` | 悬停/激活面、次级浮层 | — |
| `subtle` | `#1D2A3A` | 默认 1px 边框、分隔线 | — |
| `strong` | `#2E4155` | 激活边框、强调分隔 | — |
| `ink` | `#DCE6F2` | 主文字 | 15.0:1 |
| `dim` | `#8CA0B8` | 次级文字、说明、坐标 | 7.1:1 |
| `faint` | `#55677E` | **仅**禁用态与装饰性星尘（3.3:1，**禁止用于任何需要读懂的文字**） | 3.3:1 |

### 2.2 语义通道（五色 + 白闪）

| 令牌 | 值 | 通道 | 语义 | 对 panel 对比度 |
|---|---|---|---|---|
| `contact` | `#4FC8E0` | 冷青 · 信息 | 探测、已知、观测情报、传感器读数 | 9.6:1 |
| `self` | `#F2A93B` | 琥珀 · 自身 | 你的文明、你的科技、行动主按钮、焦点环 | 9.5:1 |
| `resource` | `#5FB77F` | 玉色 · 物质 | 资源读数、资源条、自由池相关正向变化 | 7.7:1 |
| `lethal` | `#E8503F` | 朱红 · 死亡 | 打击/入侵/互毁/饿死警报、致死事件（稀缺原则 §1.2） | 5.1:1 |
| `domain` | `#8F84CC` | 哑紫 · 封存 | 黑域：封存标记、域内文明读数 | 5.7:1 |
| `flash` | `#FFFFFF` | 白闪 · 公开 | 广播生效瞬间、公开坐标环 | 18.9:1 |

实心按钮上的文字一律用 `panel` 底色（amber 上 9.5:1、cyan 上 9.6:1、jade 上 7.7:1、red 上 5.1:1）。

### 2.3 游戏语义映射表（核心，组件设计的唯一依据）

| 概念 | 令牌 | 呈现 |
|---|---|---|
| 自己文明 / 科技 / 发展 | `self` | 琥珀实心标记；科技数字与进度条；`发展` 主按钮 |
| 资源 / 自由池 | `resource` | 资源条与数字；自由池读数用 `resource` @40% + `faint` 底 |
| 门槛刻度（tech>5 / tech>7） | `self` @60% | 科技条上的刻度线，达标后刻度点亮为实 `self` |
| 已知未观测 | `contact` @70% 空心 | 空心圆标记，无数据标签 |
| 观测成功（精确情报） | `contact` 实心 | 实心标记 + 数据标签（#编号、科技、资源） |
| 探测概率读数 | `contact` | 传感器面板中的概率数字 |
| 公开坐标（被广播） | `flash` | 标记外的白色细环 + 广播瞬间白闪（v2.5：自身被揭露同形——白环也套在自己上） |
| 入侵者（重选窗口） | `lethal` | 常显红环 + 警报光（v2.5：模态退役，红时刻移入星图） |
| 打击 / 入侵 / 互毁 | `lethal` | 事件行、警报按钮态、被瞄准时的威胁边框 |
| 护盾挡下 | `lethal` 边 + `resource` 数字 | "打击被挡"事件为红色，耗散量用玉色负数（目标付账） |
| 黑域 | `domain` | 紫色封盘标记；域内文明的名字与读数转紫；不可逆操作确认边框 |
| 饿死 / 死亡名单 | `lethal` → `faint` | 事件即红；历史名单转灰 |
| 排队未出生（在线大厅） | `faint` 虚线 | 幽灵标记 |

### 2.4 已尝试并否决（备忘，避免将来重蹈）

- ❌ 单一酸性绿 on 近黑（泛黑客终端默认款）——被五通道仪表系统取代；
- ❌ 浅色主题、扫描线/CRT 扫掠循环动画、闪烁星尘背景——违背立场与克制原则；
- ❌ 阴影做层级（深色底上不可读）——由边框亮度梯度取代。

## 3. 字体令牌

### 3.1 双声道

```css
--font-mono: ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas,
             "Liberation Mono", monospace;   /* 第一公民：数值/坐标/动作/日志/顶栏 */
--font-sans: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei",
             "PingFang SC", sans-serif;      /* 仅解释性长文：规则、帮助、首页导语 */
```

- 全部为系统默认字体，**零 webfont 下载**。Windows+CJK 下 mono 的汉字回退（宋体系点阵气质）视为
  特征而非缺陷——这就是中文机房终端的样子；西文与数字始终取真等宽。
- 字重只用 400 与 700（系统 mono 普遍只有这两档，避免伪粗）。
- 数字一律 `font-variant-numeric: tabular-nums`，纵向列对齐。

### 3.2 字号阶梯（mono 主导；px）

| 令牌 | 值 | 用途 | 行高 |
|---|---|---|---|
| `text-xs` | 12px | 坐标、图例、数据标签 | 1.5 |
| `text-sm` | 13px | 次级读数、按钮辅助说明 | 1.6 |
| `text-base` | 15px | 日志正文、读数主体、按钮 | 1.6 |
| `text-lg` | 18px | 面板标题 | 1.4 |
| `text-xl` | 22px | 屏级标题 | 1.3 |
| `text-2xl` | 30px | 首页大标题 | 1.2 |
| `text-3xl` | 42px | 游戏名（仅首页一次） | 1.1 |

- prose（sans）行高 1.8，行长 ≤ 38em（中文 ≈ 38 字）；正文最小 `text-base`。
- 对齐：控制台整体左对齐；数值列右对齐（表格/条形读数）；不做居中式排版。

## 4. 间距 · 圆角 · 边框 · 焦点

- **间距**：4px 基网格，直接使用 Tailwind 默认刻度。语义约定：面板内边距 `16px`（p-4）、
  面板间 `12px`（gap-3）、日志行 `8px`（py-2）、读数组内 `8px`。不发明新刻度。
- **圆角**：`--radius-panel: 2px`（面板/按钮，唯一面板圆角）；标记为正圆（50%）。
  大圆角（SaaS 卡片感）禁止。
- **边框**：默认 `1px solid subtle`；激活/悬停边框升为 `strong`；分隔线 `subtle`。
- **焦点**：`:focus-visible` 一律 `2px outline self`、`outline-offset: 2px`（琥珀焦点环全站统一，
  键盘可见焦点是质量底线）。
- **层级**：无阴影。浮层用 `panel` 底 + `strong` 边框。
  **允许的"光"仅两处**（2026-10-09 用户修订；2026-11-01 v2.5 名额转移——入侵警报模态
  随重选模式退役）：① **入侵者标记**重选窗口期间的 `lethal` 环外一圈
  `rgba(232,80,63,.25)` 柔光（`.glow-lethal`——警报灯语义，随红环常显）；② 自身标记的
  恒显 `self` 琥珀光晕（`.glow-self`，12px 静态 box-shadow，无动画）——"我是谁"在星图上
  一眼可辨。

## 5. 动效令牌（仅 CSS）

| 令牌 | 值 | 用途 |
|---|---|---|
| `--dur-fast` | 120ms ease-out | 状态类切换、日志行进入（`log-in`：位移 2px + 淡入，仅一次） |
| `--dur-med` | 240ms ease-out | 科技/资源/池进度条、面板开合 |
| `--dur-ping` | 480ms linear | `ping`：新接触标记的扩散环（scale .5→2.2，opacity .8→0），一次性 |
| `--dur-blink` | 1200ms steps(2) | `alert-blink`：威胁呼吸（仅限：被瞄准/被入侵倒计时条） |

- **规则**：JS 只切换类名触发动画（`marker--ping`、`panel--alert`），**禁止 JS 逐帧/定时器动画**。
- **禁止**：无限循环的环境动画；进场动画只允许 `log-in` 与标记 `seal`（黑域封盘，240ms scale）。
- **reduced-motion**：`@media (prefers-reduced-motion: reduce)` 下全部 `animation: none`、
  transition 降为 0.01ms——状态仍然改变，只是不演。

## 6. 标记系统（星图视觉语法 = 认知阶梯）

星图为 DOM 实现（绝对定位标记 ≤36 个，禁 canvas）。标记即按钮（键盘可达，aria-label 完整）。
尺寸令牌：`--marker: 6px`、`--marker-self: 8px`；数据标签 `text-xs` mono，悬挂于标记右上。

| 状态 | 形状 | 样式 |
|---|---|---|
| 自己 | 实心圆 | `self` 底色 + **恒显亮色光晕**（`.glow-self` 静态 box-shadow，§4 豁免②；2026-10-09 用户修订，替代原"外圈细环"——halo 环语义不明）；附**探测半径环**（`faint` 虚线圆，半径=30/100 比例缩放） |
| 已知未观测 | 空心圆 | `contact` 描边 @70%；浮层显示"尚无精确情报" |
| 已观测 | 实心圆 | `contact` 填充；情报经悬停/点击浮层呈现 |
| 公开 | 环加环 | 任一状态外再套 `flash` 1px 白环（v2.5：自身被揭露时套在 self 态上——不降级） |
| 入侵者（重选窗口） | 环加环 | 任一状态外再套 `lethal` 1px 红环 + `glow-lethal` 警报光（v2.5） |
| 黑域封存 | 封盘 | `domain` 填充圆 + 中心 `void` 点；浮层显示封存时刻的冻结情报并附"封存"注 |
| 死亡 | 消隐 | 事件刻红色叉淡出，随后从星图移除（历史只在日志里） |
| 排队中（在线） | 幽灵 | `faint` 虚线圆 |

> 2026-10-01 起：常驻数据标签改为**详情浮层**（同对手卡机制，§10.6）——已知文明增多后常驻
> 标签必然互撞；状态的"一眼可读"保留在形/色层（阶梯仍可速读），数字移入悬停/点击交互。

## 7. 文案与语气（中英双语词汇表）

仪器报告语气：陈述句、不用叹号、不卖弄；两种语言同此。动作按钮 = 实验动作动词的原样。
本表即 i18n 字典的种子内容（规范见 §12）：

**动作按钮**（v2.4 起 8 个，4×2，见 §10.4——删打击最弱/最强（按未观测科技排序=观测前
作弊），BROADCAST_SELF 改名 BROADCAST_ALL（语义同），新增「揭露」= BROADCAST_OTHER：

| 键 | 中文 | English |
|---|---|---|
| `actions.silent` | 静默 | Silent |
| `actions.develop` | 发展 | Develop |
| `actions.broadcast` | 广播 | Broadcast |
| `actions.reveal` | 揭露 | Reveal |
| `actions.observe` | 观测 | Observe |
| `actions.domain` | 黑域 | Black Domain |
| `actions.invade` | 入侵 | Invade |
| `actions.strike` | 打击 | Strike |

**被入侵重选**（2026-11-01 v2.5——警报模态退役，动作格反咬项；§10.7）：

| 键 | 中文 | English |
|---|---|---|
| `rechoice.notice` | 你被 #{id} 入侵——重选本刻动作 | #{id} is invading you — re-choose this tick's action |
| `rechoice.deadline` | 距截止 {s}s | {s}s to deadline |
| `rechoice.counter` | 反咬 | Counter-invade |
| `rechoice.counter.sub` | 互毁——你们同归于尽 | Mutual destruction — you both die |
| `rechoice.keep` | 保持原动作 | Keep original action |
| `rechoice.targetHint` | 目标沿用本刻原选 | Target carries over from this tick |
| `rechoice.submitted` | 重选已提交——等待本刻结算 | Re-choice submitted — waiting for the tick to settle |

按钮下代价说明例（`text-xs dim`，两行内）：`观测：获所选（或最近已知）文明的科技与资源；
下刻随机文明会发现你` / `Observe: learn the chosen (or nearest known) civ's tech & res;
a random civ detects you next tick`；`揭露：公开已知目标的坐标；你自己不暴露` /
`Reveal: publish a known target's coordinates; you stay hidden`。

**日志句式**（`[041]` + 陈述，双侧同构；感知过滤口径见 docs/game-mechanics.md §7——
仅渲染玩家可知事件：自有动作结果、环境显式通知、自身探测/知识图变化；他人间交锋不可见）：

| 中文 | English |
|---|---|
| `[041] 探测到未知信号（+12,−8）` | `[041] Unknown signal detected (+12,−8)` |
| `[042] 观测成功：#7 科技 3.1 · 资源 8.4` | `[042] Observed: #7 tech 3.1 · res 8.4` |
| `[044] #7 公开了自己的坐标` | `[044] #7 broadcast its coordinates` |
| `[045] 你被 #7 入侵——反击窗口开启` | `[045] #7 is invading you — counter window open` |
| `[046] 你的打击被护盾挡下（#9 耗散 5.2）` | `[046] Your strike was blocked by a shield (#9 shed 5.2)` |
| `[047] 你的打击命中了 #9` | `[047] Your strike hit #9` |
| `[048] 你的打击未命中 #9` | `[048] Your strike missed #9` |
| `[049] 你入侵了 #9，缴获 5.2` | `[049] You invaded #9, looted 5.2` |
| `[050] 你广播了坐标，下刻向全体公开` | `[050] You broadcast — public to all next tick` |
| `[050] 你揭露了 #9——下刻起全体可见` | `[050] You revealed #9 — public to all next tick` |
| `[054] 你的坐标已被公开——你不知道是谁干的` | `[054] Your coordinates are now public — you don't know by whom` |
| `[051] 一个新文明诞生了` | `[051] A new civilization is born` |
| `[052] 已知信号消失` | `[052] A known contact went dark` |
| `[053] 你的文明诞生了` | `[053] Your civilization is born` |
| `[000] 等待出生——世界运行中` | `[000] Waiting to be born — the world runs on` |
| `[112] 你死了。死因：饿死。存活 111 刻。` | `[112] You are dead. Cause: starvation. Survived 111 ticks.` |

诞生事件**情报-free**（感知过滤规则⑩：出生不给 #id/资源）；护盾句仅当玩家为打击者（规则①；
被打击而幸存无通知，规则⑨）。**揭露句**（v2.5 self_public 语义，2026-11-01）：自己揭露
成功 → `[050] 你揭露了 #9`；被他人揭露 → public 0→1 翻转记 `[054] 你的坐标已被公开——
你不知道是谁干的`（无归因；自己的广播已有 ownBroadcast 句不重复记——翻转隔一刻到阶段 1，
以上刻动作去重）；他人揭露第三方在玩家视角与"该文明自曝"完全同形（规则④ broadcast 句）
——归因歧义是机制真相，借刀杀人不可归因。v2.5 同刻复用会先清死因再装配事件流——终局句
兜底 `死因：未知` / `Cause: unknown`。
目标选择条补充：`跳过选目标——取最近已知` / `Skip targeting — take the nearest known`
（打击/观测共有）。行动执行按钮（2026-10-09，模型 B）：`执行 · 下一刻` /
`Execute · next tick`。终局存活句（v2.4 配置轮参数化刻长）：`{t} 刻 · 终局存活 {n} 名文明` / `{t} ticks · {n} civilizations alive at the end`（此前硬编码 250——tMax 可配置后失真，评审修复 2026-10-12）。终局第三态：`你未及诞生` / `You were never born`、
`世界在你出生前归于热寂。` / `The world fell silent before your birth.`。装载态：
`正在装载对手模型…` / `Loading opponent models…`。

**奖励展示**（2026-10-10 用户需求，v2.4 奖励臂；按钮 + 浮层，见 §10.12）：

| 键 | 中文 | English |
|---|---|---|
| `match.reward` | 奖励 | Reward |
| `match.reward.total` | 累计 | Total |
| `match.reward.last` | 本刻 | This tick |
| `match.reward.stipend` | 发展津贴 | Development stipend |
| `match.reward.res` | 资源津贴 | Resource stipend |
| `match.reward.bounty` | 攻击赏金 | Attack bounty |
| `match.reward.bd` | 黑域罚 | Domain penalty |
| `match.reward.death` | 死亡罚 | Death penalty |
| `match.reward.arms` | 四臂口径 | Reward-arm comparison |
| `match.reward.note` | 奖励参数不影响对手模型行为。 | Reward settings do not affect opponent models. |

**模型参谋**（2026-10-10 用户需求；按钮 + 浮层，见 §10.13——用过即于终局披露）：

| 键 | 中文 | English |
|---|---|---|
| `match.advisor` | 参谋 | Advice |
| `match.advisor.title` | 五个模型在此步的选择 | The five models' choices at this step |
| `end.advisorUsed` | 本局使用过模型参谋 | Model advice was used this run |

**对手选择**（2026-10-10 用户需求：合并单一列表 + 内联详情 + 动作画像；见 §10.10）：

| 键 | 中文 | English |
|---|---|---|
| `solo.opponents` | 选择对手 | Choose your opponents |
| `opp.arm.a_classic.desc` | 稳健种田（发展 0.76 · 静默 0.12），偶发入侵收割 | Steady farming (develop 0.76 · silent 0.12), occasional invasion harvesting |
| `opp.arm.b_terminal.desc` | 静默过半（0.43）+ 发展与零星揭露——终点奖励塑形 | Mostly silent (0.43) with develop and occasional reveals — terminal-reward shaped |
| `opp.arm.c_res.desc` | 掠夺流：高频入侵收割（6.45 次/百刻），以缴获为生 | Plunderer: constant invasion harvesting (6.45 per 100 ticks), lives on loot |
| `opp.arm.d_malintent.desc` | 信息战纯化到极端：高频揭露他人坐标（0.807）——借刀杀人 | Info-war taken to the extreme: reveals others' coordinates (0.807) — the borrowed knife |
| `opp.champion.desc` | 见过全部策略家族的泛化体（联盟训练）——多样，但不统治 | A generalist that has seen every strategy family (league-trained) — diverse, not dominant |

`opp.df.desc` 数字更新为 v2.4 口径（14.5 杀/回合、零缴获）。臂画像于 v2.5 轮刷新（源自
reports/v25_brief.md §3 的 last-50ep 训练画像）；champion 画像源自 v30 brief（league 训练，
单种子披露同 `solo.disclosure`）。画像源自 150 回合混战池
（单训练种子 42），以 `solo.disclosure` 披露；胜率数字从对手卡**移除**（用户裁定：原
罗列胜率有误导性）。

**世界常量配置**（2026-10-10 用户需求；面板见 §10.14——精选 25 参数 + 出生科技旋钮）：

| 键 | 中文 | English |
|---|---|---|
| `solo.config` | 世界常量 | World constants |
| `solo.config.g.clock` | 时长 | Clock |
| `solo.config.g.detect` | 探测 | Detection |
| `solo.config.g.econ` | 经济 | Economy |
| `solo.config.g.tech` | 科技 | Technology |
| `solo.config.g.force` | 武力 | Force |
| `solo.config.g.gates` | 门槛 | Gates |
| `solo.config.g.reward` | 奖励 | Rewards |
| `solo.config.intro` | 对局的底层规则：宇宙常量。不懂就别动——默认即实验环境。 | The rulebook under the match: universe constants. If unsure, leave them — defaults mirror the experiment. |
| `solo.config.g.clock.desc` | 世界走多少刻、每刻多久（在线固定 20 秒，这里只改单机）。 | How long the world runs. Online ticks are fixed at 20s; this affects solo only. |
| `solo.config.g.detect.desc` | 谁能看见谁：探测概率与被看见的范围。 | Who sees whom: detection odds and how far sight reaches. |
| `solo.config.g.econ.desc` | 资源从哪来、到哪去：总量预算、出生成本、自然流失。 | Where resources come from and go: total budget, birth cost, natural drain. |
| `solo.config.g.tech.desc` | 文明成长的速度与上限。 | How fast civilizations grow, and how far. |
| `solo.config.g.force.desc` | 打击与入侵的杀伤规则。 | The killing rules for strikes and invasions. |
| `solo.config.g.gates.desc` | 各动作的科技/资源门槛。 | Tech/resource thresholds each action requires. |
| `solo.config.g.reward.desc` | 你的得分函数（不影响对手行为）。 | Your scoring function (opponents are unaffected). |
| `solo.config.armPresets` | 奖励臂预设 | Reward-arm presets |
| `solo.config.default` | 默认 | Default |
| `solo.config.reset` | 恢复默认 | Reset to defaults |
| `solo.config.deviation` | 默认即实验参数；任何改动都是对实验的明示偏离。 | Defaults mirror the experiment; any change is a declared deviation. |
| `solo.config.rewardNote` | 奖励参数只改变你的奖励数值，不影响对手模型行为。 | Reward settings change only your reward numbers — opponent models are frozen policies. |
| `solo.config.dirty` | 已改 {n} 项 | {n} modified |

**世界种子**（2026-11-06 用户需求；2026-12-03 交互修订——placeholder 代替 hint 行、非法即警
告并禁开始钮、终局可点击复制、日志首行披露；§10.5/§10.8/§10.14a）：

| 键 | 中文 | English |
|---|---|---|
| `solo.seed` | 世界种子 | World seed |
| `solo.seed.placeholder` | 留空以生成随机种子 | Leave empty for a random seed |
| `solo.seed.invalid` | 种子须为非负安全整数 | Seed must be a non-negative safe integer |
| `log.seed` | 世界种子：{seed} | World seed: {seed} |
| `end.seed` | 世界种子：{seed} | World seed: {seed} |
| `end.seedCopied` | 已复制 | Copied |
| `aria.copySeed` | 复制世界种子 | Copy the world seed |

参数字段标签 = 参数名 mono 读数（`tMax`、`pDetectBase`…——技术记号属数据展示非文案，
同对手卡 arm id 先例）；每字段带默认值对照（mono dim）。

**数字格式**（不本地化，mono 固定）：刻 `041/250`（三位补零）；概率 `62%`；科技/资源/池
`1 位小数`；**坐标 = 相对自身的环面差**（有符号整数，如 `+12/−8`，与相机居中的星图同构——
2026-10-09 评审 I1 修正；玩家不知自己的世界坐标，绝对坐标会与星图失联）。

**拒绝与空态**（说明原因与出路）：`无法打击：科技不足（需 >7.0）` / `Strike unavailable:
tech too low (need >7.0)`；`尚无已知文明——保持静默，等待信号` / `No known civilizations —
stay silent and wait for signals`。

**详情浮层**（2026-10-01 增补，marker 与对手卡共用）：`popover.noIntel`：`尚无精确情报` /
`No exact intel`。浮层其余文案复用现有键：状态名 = `legend.*`、科技/资源 = `match.tech` /
`match.res`、封存注 = `label.sealed`。

**在线模式**（2026-10-13 在线模式轮；既存 8 键沿用——`online.title/position/noAccount/
world/note/cancel/ghost/waiting` 为既成事实源头）：

| 键 | 中文 | English |
|---|---|---|
| `online.next` | 下一刻还有 {s} 秒 | Next tick in {s}s |
| `online.submitted` | 已提交第 {t} 刻行动 · 刻末前可修改 | Submitted for tick {t} — changeable until the tick ends |
| `online.enterHint` | 回车 = 重复上刻行动 | Enter = repeat last action |
| `online.requeue` | 再排一次 | Queue again |
| `online.rollover` | 本世界已终局 · 你已排入下一个世界 | The world ended — you are queued for the next one |
| `online.offline` | 连接中断 · 正在重试… | Connection lost — retrying… |
| `online.autoCommit` | 选择即时生效，并每刻自动延续，直到你改变它 | Your pick takes effect at once and repeats each tick until changed |

## 8. 布局概念（v0.2 细化）

```
┌──────────────────────────────────────────────────────────────┐
│ 顶栏（mono）：游戏名 · 刻 041/250 · 存活 6 · 自由池 31.4      │
├───────────────────────────────┬──────────────────────────────┤
│                               │ 自身面板（self）：            │
│        世界星图 1:1            │   科技 7.4 ▓▓▓▓░░ +门槛刻度   │
│        void 底 + 星尘(静止)    │   资源 12.5 ▓▓░░░            │
│        认知阶梯标记            ├──────────────────────────────┤
│        探测半径虚线环           │ [奖励] [参谋] 辅助浮层钮      │
│                               ├──────────────────────────────┤
│                               │ 行动面板：4×2 动作格          │
│                               │  静默 发展 广播 揭露           │
│                               │  观测 黑域 入侵 打击           │
├───────────────────────────────┴──────────────────────────────┤
│ 事件日志（mono 流，aria-live=polite，新行 log-in）            │
└──────────────────────────────────────────────────────────────┘
```

- 桌面三区：星图（自适应方形，主视区）+ 右列仪器（固定 320–360px）+ 底部日志（≈160px）。
- 移动端纵向堆叠：星图 → 自身 → 行动 → 日志；按钮触控目标 ≥44px。
- **首页 hero = 星图图例**：不做大数字横幅，把"认知阶梯"本身作为首屏主角（既是视觉锚点，
  也是这个游戏唯一需要先学会的东西）。两个模式入口：`与智能博弈`（选对手）、`在线排队入场`。
- 入侵反击窗口 = 动作格重选形态（§10.7）+ 星图入侵者红环与警报光——全站最红的时刻
  （2026-11-01 v2.5 起无全屏模态与独立倒计时条；窗口计时 = 既有刻读数）。

## 9. Tailwind 接线（脚手架后生效）与下一步

令牌即 Tailwind 主题的唯一来源（v4 `@theme`；若脚手架选 v3 则等价 config）。组件层**禁止裸 hex**，
只允许语义 utility：

```css
@theme {
  --color-void: #06080C;   --color-panel: #0C1118; --color-raised: #131A28;
  --color-subtle: #1D2A3A; --color-strong: #2E4155;
  --color-ink: #DCE6F2;    --color-dim: #8CA0B8;   --color-faint: #55677E;
  --color-contact: #4FC8E0; --color-self: #F2A93B; --color-resource: #5FB77F;
  --color-lethal: #E8503F; --color-domain: #8F84CC; --color-flash: #FFFFFF;
  --font-mono: ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --font-sans: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif;
  --radius-panel: 2px;
  /* 字号/间距用 TW 默认刻度；动效时长为全局 CSS 变量 + @keyframes（ping/alert-blink/log-in/seal） */
}
```

生成效用即语义：`bg-void / bg-panel / bg-raised / border-subtle / border-strong /
text-ink / text-dim / text-faint / text-contact / text-self / text-resource / text-lethal /
text-domain / ring-flash / rounded-panel`。**新增颜色必须先进 §2 表、再进 @theme**。

**状态（2026-09-30）**：脚手架已就绪（Next.js 16.2 + React 19 + React Compiler + Tailwind v4
CSS-first，仓库根）。本节 `@theme` 草案即 globals.css 的接线蓝本（原样移植；字体栈以 §3.1
具名系统栈覆盖脚手架的裸泛型——仍是零下载系统字体）。组件规格见 §10、五屏线框见 §11、
i18n 规范见 §12——HTML 原型以 §9–§12 为完整依据。

## 10. 组件规格（原型实现依据）

通用：面板 `bg-panel border border-subtle rounded-panel`，无阴影；交互面 hover 升
`border-strong bg-raised`；禁用 `opacity-40` 并保留原因文字；一切可交互元素键盘可达（§4 焦点环）。

### 10.1 顶栏 `top-bar`
`border-b border-subtle bg-panel`，高 40px：左 = 站名（text-sm 700）；右 = 对局读数组
`刻 041/250 · 存活 6 · 自由池 31.4`（text-base，tabular）。移动端读数组换行。

### 10.2 面板 `panel`
`p-4`；标题行 text-lg + 右侧 meta（text-xs dim 右对齐）。激活态 `border-strong`。

### 10.3 自身面板 `status-panel`
- 读数行：`科技 7.4`、`资源 12.5`（标签 text-sm dim，数值 text-base 右对齐 tabular）。
- 科技条：域 0–10（超 10 封顶满条、数值显真值）；`h-2 bg-raised` 轨道，填充 `self`，
  宽度 240ms 过渡；门槛刻度 5.0 / 7.0 = 轨道 50% / 70% 处 1px 竖线——未达 `self`@60%，
  已达实 `self`。
- 资源条：域 0–20（res_max），填充 `resource`。
- 域内态：面板边框转 `domain`，附注 `黑域生效 · 不可逆`。

### 10.4 行动格 `action-grid`（v2.4 起 4×2 两行——用户 2026-10-10 选定；行 1 存续·广播，行 2 情报·庇护·暴力）

```
静默     发展     广播     揭露     ← 存续 · 广播
观测     黑域     入侵     打击     ← 情报 · 庇护 · 暴力
```

- 按钮：动作名 text-sm 700 + 代价说明 text-xs dim；桌面 `min-h-16`、触控 `min-h-11`。
- **选择模型 B**（2026-10-09 用户确认）：行动格全部只「选择」不执行；格下全宽
  **执行 · 下一刻**按钮是唯一提交入口。
  - **姿态**（静默/发展）：点击即设定，跨刻持久保留（稳态每刻仅按一次执行）——
    姿势钮持续 `border-self bg-raised text-self` 高亮（待执行/武装期间暂隐——单一信号原则，
    pending 清空后回归）；
  - **一次性动作**（其余 6 个）：点击进入待执行（pending）态，钮转 `border-lethal`；执行后
    回退到姿态高亮（"tick 结束后回退到选择前的静默/发展"）；
  - **执行按钮副行**显示将执行的动作：pending 时为该动作名（目标已选追加 ` #编号`），
    否则为当前姿态名——开火前最后确认；
  - **目标选择武装**（v2.4 扩为四动作）：打击/入侵/揭露/观测点击即武装（armed），星图标记
    进入可选态；armed 期间执行禁用，须选中目标或取消。观测与打击有**最近已知兜底**——
    武装条附 `跳过选目标——取最近已知`；**入侵与揭露必须显式目标**（入侵必杀须指向；
    揭露无目标=无揭露）。
- 禁用：`opacity-40` + 原因（例 `科技不足（需 >7.0）`；揭露走广播门 `需科技 >1 或资源 >10`）。

### 10.5 日志 `event-log`
`role="log" aria-live="polite"`，高 ≈160px `overflow-y-auto`（细滚动条 strong/panel）。
行 = `[041]`（dim）+ 事件文本（text-base）；致死 `text-lethal`、封存 `text-domain`、
诞生 `text-resource`、坐标与数字 dim。新行 `log-in` 一次。**单人日志首行常驻世界种子**
（`[000] 世界种子：{seed}`——页面层前置，`log.seed`；2026-12-03 用户需求，与终局披露
同源）。
**自动置底**（2026-10-09）：新条目出现时容器 `scrollTop = scrollHeight`（瞬时赋值，
非动画——不违反 §1.5 CSS-only 原则；无条件置底，不做近底探测）。

### 10.6 星图 `star-chart` 与标记 `marker`
- 容器 `aspect-square bg-void border border-subtle rounded-panel relative overflow-hidden`；
  静态星尘 = 低透明 radial-gradient 背景点组（**永不闪烁**；装饰性尘点不随相机移动）；移动端全宽。
- **相机居中**（2026-10-09 用户需求）：全部标记按**与自身的坐标差**做环面重定位
  `wrap(d)=((d+50) mod 100)−50 → 50+wrap(d)`，**玩家恒居 50%/50%**（v2.3 位置恒定，
  为一次性偏移而非逐刻动画）；无自身（排队幽灵）时不变换。探测半径环相应恒居中。
- **边界钳制**（替代 v0.2"裁切不重影"简化）：重定位后落入边界带（[0,2) ∪ (98,100)）的
  标记钳到边界线上完整可见——环境语义（环面坐标）不变，纯渲染让步。极窄带内两文明可能
  钳到同一边界点（需同在玩家对跖 ±2% 邻域，出现率极低；浮层仍可分辨个体）——已接受的
  渲染让步。
- **详情浮层**（2026-10-01 起替代常驻数据标签，同对手卡机制 `useAutoPopover`：悬停/聚焦
  预览、点击钉住、`popover="auto"` 全文档单开）：内容 = `#编号 · 状态名` + 科技/资源
  （无情报显示"尚无精确情报"），黑域附"封存"注。星图为 `overflow-hidden` 容器、包裹层
  绝对定位会被裁切，故浮层用**固定坐标 JS 摆放**（`placeFixedPopover`：锚点下方、
  下方不足则上翻、横向钳入视口）。
- 探测半径环：以自身为中心、直径 60%（30/100）的 `border-dashed faint` 圆，`pointer-events-none`；
  相机居中后自身恒在 50%/50%，环恒在界内（原"越界裁切"问题随相机一并消解，2026-10-09）。
- 新接触：`.marker--ping` 触发 `ping` 一次（480ms）。
- 标记为 `<button>`，aria-label 用 §7 双语句式（例：`文明 #7 · 已观测 · 科技 3.1 · 资源 8.4`）。

### 10.7 被入侵重选 `action-grid` 重选形态（2026-11-01 v2.5——原全屏警报模态退役）
- 触发：被入侵且本窗未提交重选（在线 `ConsoleView.rechoice === null`；单机
  `awaiting-rechoice` 期）——动作格整体切换，世界照常渲染（无遮罩、无中断）。
- 通知行：`rechoice.notice {id}`（lethal 边框面板，`role="alert"`）+ 在线追加
  `rechoice.deadline {s}`——窗口计时 = 控制台既有刻读数（§13），无独立倒计时条。
- 选项 = **任意动作 ∪ 反咬**（用户 2026-11-01）：8 动作钮直提（valid 行照常禁用，
  理由文字同 §10.4；**目标动作不进入选靶流程**——子行换 `rechoice.targetHint`，
  目标沿用本刻原选/最近已知兜底）；`invade` 呈现为 `反咬`（lethal 实心、无目标——
  Q9 互毁语义不变）；`rechoice.keep` 全宽钮（下注原动作名，单机 = 取消重选 /
  在线 = -1）。单机无限时照旧（§13）；在线到刻 = 最后提交（缺席/保持 = 原动作）。
- 星图配套：入侵者标记常显 `lethal` 环 + `glow-lethal` 警报光（§4 光名额自模态
  转移——全站最红的时刻从遮罩移入星图本体）；日志 `log.invaded` 承载身份。
- 提交后（在线）`ConsoleView.rechoice` 回显 → 客户端退出重选模式、恢复下一刻
  提交通道（当窗仍可提交；安全网随之武装）。

### 10.8 终局 `end-overlay`
遮罩同上；卡片 `border-strong`。**死亡态**：`你死了`（text-xl lethal）+
`死因：饿死 · 存活 111 刻 · 击杀 2 · 缴获 13.4`（dim），主钮 `再来一局`（self 实心）。
**存活态**：`你活到了终局`（text-xl self）+ `250 刻 · 终局存活者 N 名`（dim），
主钮 `返回首页`。**任何终态附世界种子行** `世界种子：{seed}`（仅单人传入——2026-11-06 用户需求 `end.seed`；
**可点击复制**（2026-12-03：button，点写剪贴板并附 `已复制` 标记 `end.seedCopied`——
`aria.copySeed`；剪贴板不可用则静默；随机/手填同显，同种子 + 同对手 + 同配置 + 同玩家行动 =
同一世界——**世界常量配置亦塑形世界**，复现须同配置（评审 M-B 披露，2026-12-05））。

### 10.9 图例 hero `legend-hero`（首页主角 = 新手教学）
一排 5 个标本格：自己（琥珀）→ 已知（暗青空心）→ 已观测（青实心+数据标签）→ 公开（白环）→
黑域（紫封盘）+ `死亡：从星图消失，只留在日志`（text-xs faint 注脚）。每格 = 真实标记组件 +
状态名 text-sm + 一句说明 text-xs dim。既是视觉锚点，也是这个游戏唯一需要先学会的东西。

### 10.10 对手卡 `opponent-card`（2026-10-10 用户修订：**内联详情，无浮层**）
名称（text-sm 700——预制 = 风格名 i18n；模型 = 臂 id mono 技术记号）+ meta 行（text-xs mono
dim，`600ep · seed 42`）+ 奖励参数行（text-xs mono dim，如 `soft 0.01 · bd 0.5 · +attack 0.5`）
+ **动作画像一句**（text-xs dim prose，i18n `opp.arm.<id>.desc`）。点击 = 选中/取消选择（同原
交互），**不再开 popover**（浮层点击与选择点击冲突——用户裁定弃用）；hover 仅升边。
预制策略与 v2.4 四臂**合并单一列表**（原"预制/模型"分节有误导性）：序 = 预制 3 → 臂 4，
默认选 `a_classic`。脚注 = 单训练种子披露；**胜率数字移除**（误导性），详情只概括动作画像。

### 10.11 排队卡 `queue-card`（在线大厅）
`#3`（text-xl ink）+ `无需账号 · 排队即入场`（dim）+ 世界读数（刻/存活/池）+ 幽灵标记迷你星图
（`faint` 虚线圆）+ `取消排队`（普通钮）。

### 10.11a 在线控制台（出生后；2026-10-13 补账——UI 先行规则）
= `/match` 控制台（§10.3-10.6 同构：状态条/星图/行动格/事件日志）**减** AuxButtons（参谋与
奖励面板为单人专属，用户 2026-10-12 裁决③），**加**：
- TopBar 右侧刻截止读数：`online.next {s}`（mono，随轮询更新——无 JS 动画）；
- **无执行钮（用户 2026-10-14 裁定）：选择即提交 + 刻末安全网**——姿态（silent/develop，
  跨刻保留）与无目标一次性点击即 POST（服务端逐窗后写覆盖）；目标动作武装后选中即 POST
  （strike/observe 可"最近已知"兜底即交）。刻末 deadline−2s 安全网：本窗无提交且姿态非
  静默 → 自动续交（`online.autoCommit` 提示行）；silent 不发包（服务端缺省即静默——记录
  零成本）。隐藏页计时器被浏览器节流 → 不触发 → 静默（AFK 语义）。回车 = 重复上刻
  （`online.enterHint`）；"已提交"行 = `online.submitted {t}`；待执行高亮 = 派生自本窗提交
  （刻后自动回退姿态）；
- 入侵重选 = §10.7 的重选形态（`rechoice.deadline {s}` = 当刻剩余，随轮询更新）；
  提交后 `ConsoleView.rechoice` 回显 → 退出重选模式、恢复下一刻提交通道（安全网
  随之武装）；`rechoice.submitted` 确认行；到刻 = 最后提交（缺席/保持 = 原动作——环境语义）；
- 终局遮罩：`再排一次`（`online.requeue` → 排入下一个世界）+ 返回首页；无旁观（死即冻结）。
`/online` 单页 token 驱动：大厅态 = §10.11 排队卡 + 幽灵星图；`online.rollover` 在滚动后的大厅
显示一行；`online.offline` 为连接失败横幅（数据保持旧态）。

### 10.12 奖励浮层 `reward-panel`（2026-10-10 用户需求：按钮 + popover）
右列顶部辅助钮行：`奖励`（text-xs，border-subtle；未出生禁用）。点击开 popover
（`popover="auto"`，锚定式摆放——同对手卡原机制 `clampPopoverIntoViewport`）：
- **当前配置流**（主区块）：`累计 +3.47`（text-base tnum）+ `本刻 +0.03`（text-xs dim）+
  分量明细五行（标签 text-xs dim + 数值 text-xs tnum：发展津贴/资源津贴/攻击赏金/黑域罚/死亡罚）；
- **四臂口径对比**（副区块）：a_classic / b_terminal / c_res / d_malintent 四行累计
  （mono 臂 id + tnum 数值）——固定臂参数，与开局配置无关（"如果我是该模型，我会得到什么信号"）；
- 尾注：`奖励参数不影响对手模型行为。`（text-xs faint）。
数值全为 mono 定点两位小数（`+3.47`，负号保留）；奖励纯为对局理解辅助，不影响任何机制。

### 10.13 模型参谋 `advisor`（2026-10-10 用户需求：按钮 + popover + 终局披露）
辅助钮行第二钮：`参谋`。点击拉取四臂权重（懒加载缓存）对**玩家当前 obs/valid 行**做
greedy argmax（ε=0，不消耗会话随机流——与对局推进完全隔离），popover 列四行：
`a_classic → 静默`（mono 臂 id + 动作名 i18n）。目标型动作只显示动作名（目标选择属玩家）。
**用过即置 advised**——终局卡片（§10.8）附一行 `本局使用过模型参谋`（text-xs dim）：
这是诚实披露标记（AI 辅助 = 非独立生存）。未出生禁用。

### 10.14 世界常量面板 `config-panel`（2026-10-10 用户需求；2026-11-01 v2.5 增说明文字）
/solo 页对手列表下方的可折叠面板（默认折叠；标题行右侧 = `已改 {n} 项` 徽标，n>0 才显示）：
- 折叠行 = `solo.config.intro` 一句总述（v2.5：原硬编码 mono 参数名串改文案）；
- 分组七节（§7 键）：时长/探测/经济/科技/武力/门槛/奖励——每字段一行：参数名（text-xs mono
  ink）+ number 输入（text-xs tnum，mono）+ 默认值（text-xs mono dim，如 `250`）；失焦钳回
  字段范围（cfg-io 的 25 精选参数；出生科技 = 单旋钮写 techSpawnLo=Hi，默认 1.0）；每组头下
  加一行 `solo.config.g.*.desc` 说明（text-xs dim，v2.5 用户需求"增加说明性文字"）；
- 奖励节头部附**奖励臂预设**四钮（默认/a/b/c/d mono 短标签——设五参数）+ `恢复默认`；
- 两条披露常驻面板脚注：`默认即实验参数…明示偏离` + `奖励参数…不影响对手模型行为`；
- 开始对局时差集序列化写 sessionStorage（`df.env-cfg`），/match 读取（缺省/损坏 = 默认）。

### 10.14a 世界种子行（2026-11-06 用户需求；2026-12-03 交互修订）
/solo 开始钮上方的紧凑面板（`solo.seed`）：文本输入（text-sm tnum **左对齐**，
inputMode=numeric，maxlength 16，样式同 §10.14 number 输入）+ placeholder
`solo.seed.placeholder`（`留空以生成随机种子`，placeholder:text-faint——不单设 hint 行）。
留空 = 随机（现行为）；**非法输入（非非负安全整数）即时警告**：输入框 `border-lethal`
（aria-invalid）+ `solo.seed.invalid`（text-xs lethal）+ 开始钮禁用。合法非空经 URL
`&seed=` 传 /match（parseSeed 判定；手改 URL 非法由 /match 兜回随机）。终局卡片披露
实际种子（§10.8 `end.seed`，可点击复制）；日志首行同披露（§10.5）。

## 11. 五屏线框

```
/ 首页                              /solo 对手选择
┌──────────────────────────────┐  ┌──────────────────────────────┐
│ 黑暗森林 DARK FOREST          │  │ ← 返回  选择对手              │
│                              │  │                              │
│ ┌──────────────────────────┐ │  │ 选择对手（合并单一列表 2 列） │
│ │ 图例 hero（五态标记实样） │ │  │ ┌random────────┐ ┌df────────┐ │
│ └──────────────────────────┘ │  │ │600ep·画像一句 │ │…画像一句   │ │
│ 你是一个文明，在某个文明产生  │  │ └──────────────┘ └─────────┘ │
│ 时出生。目标：活到第 250 刻。│  │ ┌a_classic─────┐ ┌b_terminal─┐ │
│ （sans 导语）                │  │ │soft 0.01·bd 0.5│ │soft 0·bd 0│ │
│ ┌───────────┐ ┌───────────┐ │  │ │画像一句       │ │画像一句    │ │
│ │ 与智能博弈 │ │ 在线排队   │ │  │ └──────────────┘ └─────────┘ │
│ │ (self 主钮)│ │ 入场       │ │  │ …c_res / d_malintent          │
│ └───────────┘ └───────────┘ │  │ ▸ 世界常量（已改 3 项）        │
│ 规则速览（sans：公理/动作/经济）│  │   [默认][a][b][c][d] [恢复]   │
└──────────────────────────────┘  │   tMax  [250] 默认 250        │
                                  │   偏离披露 · 奖励参数披露      │
                                  │ 单种子披露脚注               │
                                  │ [开始对局](self 主钮)        │
                                  └──────────────────────────────┘

/match 对局台：三区布局 = §8 线框（右列 = 自身面板 → [奖励][参谋] 辅助钮行 → 4×2 行动面板 →
日志）。

/online 在线大厅
┌──────────────────────────────┐
│ ← 返回  在线排队               │
│ ┌─ 排队卡 ─────┐ ┌──────────┐ │
│ │ #3          │ │ 迷你星图  │ │
│ │ 无需账号     │ │ (幽灵标记) │ │
│ │ 世界读数     │ └──────────┘ │
│ │ [取消排队]   │              │
│ └─────────────┘              │
└──────────────────────────────┘
```

## 12. i18n 规范（中英双语，默认回退英语）

- 语种 `zh` / `en`，**默认 en**；**应用内不提供手动语言切换**（用户 2026-09-30 决定，移除
  lang-toggle 组件）。解析优先级：`?lang=zh|en`（命中即写入 localStorage `lang`）>
  localStorage > navigator.language（`zh*` → zh，否则 en）——语言在加载时确定，
  会话内由 Provider 保持。
- 实现（用户 2026-09-30 确认，零依赖）：`src/i18n/en.ts` 为**类型源**（扁平键 `as const`），
  `zh.ts: Record<keyof typeof en, string>`——**缺键 = 编译错误**；`t(key, params?)` 插值
  `{name}`；运行时 `zh[key] ?? en[key] ?? key`。
- 键名按屏分组：`nav. home. solo. match. actions. log. modal. end. online. common.`；
  **新增 UI 文案必须先进 §7 双语表，再写代码**。
- 数字/坐标/时间格式不本地化（mono 固定格式，§7）；服务器端 metadata 恒 en；
  `?lang=zh` 可直链分享，并作为唯一的偏好持久化入口。

## 13. 时序模型（tick 流，用户 2026-09-30 确认）

实验口径：环境为**同步结算**——`resolve()` 一步消费一个完整动作向量，没有时钟、没有等待；
"暂停/限时"是纯游戏层的时序决策。规则：

- **模式 (a) 单机对智能：每刻暂停的回合制**。世界只在玩家提交行动（含目标选择与被入侵重选）
  后推进一刻；AI 即时出招，不设任何时限——生存压力来自决策而非手速。缓解 250 刻操作疲劳：
  行动格提供"重复上刻"快捷（回车 = 沿用当前行动）。
- **模式 (b) 在线共享世界：定时制**。世界按固定刻长推进（初值 20s/刻，占位可调），到刻即结算；
  未提交的玩家默认动作 = **静默**——这正是环境自身的兜底语义（缺位/非法动作在 resolve 中
  降级为 SILENT，env2.py:374-393），偏离最小。**无快进**（用户 2026-10-14 推翻原"全员提前提交则提前结算"条款——AI 一等公民，每刻恒满 20s：早结算压缩窗口、入侵倒计时条提前消失，不可调试）。
- 入侵反击窗口随模式而定：单机**无限时**（模态无倒计时条）；在线 = 当刻剩余时间（§10.7）。

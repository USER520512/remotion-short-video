# 场景选择策略

本文件定义 11 种视觉场景（1 种 ai_image + 10 种 animation_type）的**语义匹配规则**。为每个 section 选择场景时，按「内容语义 → 场景类型」映射，而非随意或固定分配。

---

## 一、ai_image — AI 生成图片

**视觉效果**: Ken Burns 缓慢平移 + 微缩放，顶部/底部渐变暗角。

### 适用

- 需要**情绪冲击**的场景：开场、结尾、关键转折
- **抽象概念**无法用结构化图形表达：末日感、未来感、科幻隐喻
- 叙事中需要**视觉留白**，让观众消化前面密集的信息

### 不适用

- 有明确数据、对比、流程、列表等结构化信息
- 连续使用超过 2 个（观众会审美疲劳）

### 分配建议

一个 8-10 section 的视频中用 **2-3 个** ai_image（第 1 个 section 必须是 ai_image，最后 1 个 section 必须是 ai_image，中间可酌情 0-1 个）。

---

## 二、10 种 animation_type

所有 manim 类型的 section 必须指定 `animation_type` 和 `animation_data`。

### 1. flowchart — 垂直流程图

**适用语义**: 有先后顺序的步骤、流程、因果链、方法论拆解。

关键词信号：「步骤」「流程」「先…再…然后」「从…到…」

**不适用**: 并列关系、无序要点、数值对比。

```json
{
  "animation_type": "flowchart",
  "animation_data": {
    "title": "标题文字",
    "steps": [
      {"label": "步骤一", "subtitle": "补充说明（可选）"},
      {"label": "步骤二"},
      {"label": "步骤三"}
    ]
  }
}
```

**约束**: steps 数量 2-5 个。

---

### 2. comparison — 左右对比

**适用语义**: 两个概念/方案/群体的对比、优劣分析、before/after。

关键词信号：「vs」「对比」「区别」「一类…另一类」「表面…实际」

**不适用**: 三方以上对比、单一维度描述。

```json
{
  "animation_type": "comparison",
  "animation_data": {
    "title": "对比标题（可选）",
    "left": {"title": "左列标题", "items": ["要点1", "要点2", "要点3"], "color": "#ff6b6b"},
    "right": {"title": "右列标题", "items": ["要点1", "要点2", "要点3"], "color": "#51cf66"}
  }
}
```

**约束**: 每侧 items 数量 2-4 个，左右数量应相同。color 可选，默认红/绿。

---

### 3. list — 要点列表

**适用语义**: 并列要点、核心概念罗列、枚举论据。

关键词信号：「三个关键」「要点」「包括」「分别是」

**不适用**: 有先后顺序的流程（用 flowchart）、有数值的对比（用 barchart）。

```json
{
  "animation_type": "list",
  "animation_data": {
    "title": "列表标题",
    "items": ["要点一", "要点二", "要点三"]
  }
}
```

**约束**: items 数量 3-6 个。每项控制在 15 字以内。

---

### 4. transform — A→B 转化

**适用语义**: 概念转化、角色变化、认知翻转、从 X 变成 Y。

关键词信号：「从…到…」「不再是…而是」「本质上是」「重新定义」

**不适用**: 无明确转化关系的内容。

```json
{
  "animation_type": "transform",
  "animation_data": {
    "title": "转化标题（可选）",
    "left": {"label": "原始概念", "subtitle": "补充（可选）"},
    "right": {"label": "转化后概念", "subtitle": "补充（可选）"},
    "details": ["附加要点1", "附加要点2"]
  }
}
```

**约束**: details 0-3 条。

---

### 5. radial — 中心辐射

**适用语义**: 一个核心概念辐射出多个子概念、生态图、能力矩阵。

关键词信号：「围绕」「核心是」「辐射」「生态」「矩阵」

**不适用**: 有先后顺序的流程、有数值大小关系。

```json
{
  "animation_type": "radial",
  "animation_data": {
    "title": "标题（可选）",
    "center": {"label": "核心概念"},
    "nodes": [{"label": "子概念1"}, {"label": "子概念2"}, {"label": "子概念3"}]
  }
}
```

**约束**: nodes 数量 3-6 个。

---

### 6. barchart — 柱状图

**适用语义**: 有具体数值的对比、增长趋势、排名、占比。

关键词信号：「增长了 X%」「是…的 N 倍」「排名」「数据显示」

**不适用**: 没有数值的纯概念对比（用 comparison）。

```json
{
  "animation_type": "barchart",
  "animation_data": {
    "title": "图表标题（可选）",
    "items": [
      {"label": "类别A", "value": 120},
      {"label": "类别B", "value": 280, "color": "#ff6b6b"}
    ]
  }
}
```

**约束**: items 数量 2-6 个。value 必须是正整数。color 可选。

**参考资料提取**: 从参考资料中提取具体数字、百分比、金额等填入 value。如无精确数字，可根据语义估算合理数值。

---

### 7. timeline — 时间线

**适用语义**: 有时间演进的事件、历史发展、阶段划分、里程碑。

关键词信号：「从…年起」「经历了…阶段」「历史上」「里程碑」「发展历程」

**不适用**: 无时间维度的并列关系。

```json
{
  "animation_type": "timeline",
  "animation_data": {
    "title": "标题（可选）",
    "events": [
      {"year": "2020", "label": "事件名", "detail": "补充说明（可选）"},
      {"year": "2024", "label": "事件名"}
    ]
  }
}
```

**约束**: events 数量 2-5 个。year 字段可以是年份、季度、阶段名等文本。

**参考资料提取**: 从参考资料中提取关键时间节点和事件。

---

### 8. typewriter — 打字机金句

**适用语义**: 核心金句、定义性判断、口号式表达、需要强调的关键一句话。

关键词信号：内容本身就是一个精炼判断句，不需要结构化展示。

**不适用**: 有多个并列要点（用 list/grid）、有数据（用 barchart/stat）。

```json
{
  "animation_type": "typewriter",
  "animation_data": {
    "lines": ["第一行金句。", "第二行金句。"]
  }
}
```

**约束**: lines 数量 1-3 行。每行 8-20 字。适合放在「认知翻转」或「身份位移」节点。

---

### 9. grid — 网格卡片

**适用语义**: 多维度并列的特性、优势、功能点、分类。

关键词信号：「六大优势」「四个维度」「核心功能」「特性」

**不适用**: 有先后顺序的流程（用 flowchart）、只有 2-3 个要点（用 list 更紧凑）。

```json
{
  "animation_type": "grid",
  "animation_data": {
    "title": "标题（可选）",
    "items": [
      {"label": "要点", "subtitle": "说明（可选）", "icon": "emoji（可选）"},
      {"label": "要点", "subtitle": "说明"}
    ]
  }
}
```

**约束**: items 数量 4-6 个（4 个用 2 列布局，5-6 个用 3 列布局）。icon 使用单个 emoji。

---

### 10. stat — 大数字统计

**适用语义**: 需要强调的关键数字、统计数据、KPI、成就指标。

关键词信号：「突破 X 万」「高达 X%」「X 倍增长」

**不适用**: 有时间序列的数据（用 timeline/barchart）、无数字的概念。

```json
{
  "animation_type": "stat",
  "animation_data": {
    "items": [
      {"value": 500, "unit": "万+", "label": "累计用户"},
      {"value": 99, "unit": "%", "label": "满意度"}
    ]
  }
}
```

**约束**: items 数量 2-3 个。value 必须是正整数。unit 可选。

**参考资料提取**: 从参考资料中提取关键数字指标。

---

## 三、场景组合策略

### 多样性规则

1. 一个视频中 animation_type **至少使用 3 种不同类型**
2. **不得连续 3 个** section 使用相同的 animation_type
3. comparison 最多使用 **2 次**（否则视觉单调）
4. typewriter 最多使用 **1 次**（放在最重要的金句处）

### 叙事节奏匹配

| 叙事节点 | 推荐场景类型 | 理由 |
|---------|------------|------|
| 黄金钩子（首句，3 秒留人） | ai_image | 钩子短句 + 冲击画面，双重锁定注意力 |
| 认知断层（指出误用） | comparison / transform | 对比最能体现认知差距 |
| 能力层（结构拆解） | flowchart / radial | 流程和辐射适合展示能力结构 |
| 压缩认知空间 | list / grid / barchart | 密集信息用列表/网格/图表 |
| 专业压迫 | stat / barchart | 数据最有压迫感 |
| 认知翻转 | typewriter / transform | 金句打字机或概念转化 |
| 身份位移 | comparison | 两类人的对比 |
| 不可逆感 | timeline / list | 时间线体现不可逆 |
| 锁死判断（结尾） | ai_image | 末日感/未来感收尾 |

### 典型组合示例

9 个 section 的视频：

```
1. ai_image      — 黄金钩子
2. comparison    — 认知断层
3. transform     — 能力层
4. flowchart     — 压缩认知空间
5. barchart      — 专业压迫
6. typewriter    — 认知翻转
7. comparison    — 身份位移
8. timeline      — 不可逆感
9. ai_image      — 锁死判断
```

---

## 四、参考资料处理指南

### 有参考资料时

1. **提取数据** — 从文中找出数字、百分比、金额、时间节点，填入 barchart/stat/timeline 的 animation_data
2. **提取对比维度** — 找出「A vs B」结构，填入 comparison
3. **提取流程** — 找出步骤、阶段，填入 flowchart/timeline
4. **提取核心论点** — 浓缩为 typewriter 金句或 list 要点
5. **语言重写** — 所有文字必须重写为判断型短句，不得直接复制原文

### 无参考资料时

- 根据话题自由发挥，但必须保持判断型叙事结构
- 数据场景（barchart/stat）可使用合理估算数值
- 时间线场景可使用行业公认的关键时间节点

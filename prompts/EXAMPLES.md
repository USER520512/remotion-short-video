# 脚本示例

以下示例展示不同话题下如何选择场景组合、填写 animation_data。

---

## 示例一：AI 工具（无参考资料，自由发挥）

话题：「AI 工具的用法从根上就错了」

场景组合策略：comparison 用于对比误区，flowchart 拆解能力结构，transform 做认知翻转，typewriter 强调金句。

```json
{
  "title": "AI工具的用法从根上就错了",
  "total_chars": 640,
  "sections": [
    {
      "text": "AI工具的用法，从根上就错了。",
      "hook_style": "slam",
      "visual_type": "ai_image",
      "image_prompt": "信息图风格，深色背景。画面中央一个巨大的发光感叹号，周围散布着碎裂的齿轮碎片和断裂的连接线。极简科技风格，高对比度，竖屏构图。",
      "image_role": "认知冲击"
    },
    {
      "text": "大部分人以为装了插件、换了模型，效率就能翻倍。结果呢？每天还是在重复同样的操作，只是换了个界面。",
      "visual_type": "manim",
      "animation_type": "comparison",
      "animation_data": {
        "title": "表面变化 vs 本质不变",
        "left": {"title": "看似在变", "items": ["换界面", "装插件", "换模型"], "color": "#999999"},
        "right": {"title": "实际不变", "items": ["重复操作", "效率不变", "只换皮肤"], "color": "#ff6b6b"}
      },
      "image_role": "认知断层"
    },
    {
      "text": "问题不在工具本身。GPT-4也好，Claude也好，能力上限差不了多少。真正卡住你的，是你怎么用它。",
      "tts_text": "问题不在工具本身。GPT4也好，Claude也好，能力上限差不了多少。真正卡住你的，是你怎么用它。",
      "visual_type": "manim",
      "animation_type": "transform",
      "animation_data": {
        "left": {"label": "工具", "subtitle": "能力上限相近"},
        "right": {"label": "使用方法", "subtitle": "决定实际产出"},
        "details": ["GPT-4 ≈ Claude ≈ Gemini", "差距在使用层级"]
      },
      "image_role": "能力层"
    },
    {
      "text": "高手和普通人的区别，不在模型选择。在使用结构。你有没有把任务拆成可验证的步骤？你有没有设计过一套可复用的流程？",
      "visual_type": "manim",
      "animation_type": "flowchart",
      "animation_data": {
        "title": "使用结构 = 核心差距",
        "steps": [
          {"label": "任务", "subtitle": "Task"},
          {"label": "拆解为可验证步骤", "subtitle": "Decompose"},
          {"label": "设计可复用流程", "subtitle": "Reusable Flow"},
          {"label": "持续输出", "subtitle": "Consistent Output"}
        ]
      },
      "image_role": "压缩认知空间"
    },
    {
      "text": "判断逻辑才是核心壁垒。同一个提示词，有人拿到废话，有人拿到可执行方案。差的不是词，是背后的判断框架。",
      "visual_type": "manim",
      "animation_type": "radial",
      "animation_data": {
        "title": "判断框架",
        "center": {"label": "判断力"},
        "nodes": [{"label": "结构设计"}, {"label": "流程验证"}, {"label": "输出标准"}, {"label": "迭代机制"}]
      },
      "image_role": "专业压迫"
    },
    {
      "text": "所以真正的定义是：AI不是你的工具。它是你能力结构的放大器。结构弱，放大的是混乱。结构强，放大的是壁垒。",
      "visual_type": "manim",
      "animation_type": "typewriter",
      "animation_data": {
        "lines": ["AI不是工具。", "是能力的放大器。"]
      },
      "image_role": "认知翻转"
    },
    {
      "text": "这意味着，未来不存在「会用AI的人」这个群体。只有两类：有结构能力的人，和没有的。前者设计系统，后者被系统替代。",
      "visual_type": "manim",
      "animation_type": "comparison",
      "animation_data": {
        "title": "未来只有两类人",
        "left": {"title": "设计系统", "items": ["有结构能力", "主动架构", "不可替代"], "color": "#51cf66"},
        "right": {"title": "被系统替代", "items": ["无结构能力", "被动执行", "批量淘汰"], "color": "#ff6b6b"}
      },
      "image_role": "身份位移"
    },
    {
      "text": "这不是预测。这是已经在发生的筛选。能活下来的，不是最努力的，是最早完成结构化转型的。",
      "visual_type": "manim",
      "animation_type": "timeline",
      "animation_data": {
        "title": "正在发生的筛选",
        "events": [
          {"year": "2024", "label": "AI工具普及", "detail": "90%的人只会基础使用"},
          {"year": "2025", "label": "结构化使用者脱颖而出"},
          {"year": "2026", "label": "无结构岗位批量消失"}
        ]
      },
      "image_role": "不可逆感"
    },
    {
      "text": "2026年底，不具备AI结构能力的岗位，会批量消失。不是淘汰，是蒸发。",
      "tts_text": "二零二六年底，不具备AI结构能力的岗位，会批量消失。不是淘汰，是蒸发。",
      "visual_type": "ai_image",
      "image_prompt": "信息图风格，深色背景。画面展示办公桌逐渐溶解为数字粒子向上飘散的过程，从实体到消散的渐变效果。底部时间线标注「2026」。整体氛围末日科技感，深暗色调配合橙红色粒子光效，竖屏构图。",
      "image_role": "锁死判断"
    }
  ]
}
```

**场景类型使用**: ai_image(2) + comparison(2) + transform(1) + flowchart(1) + radial(1) + typewriter(1) + timeline(1) = 7 种，视觉多样性高。

**tts_text 使用**: section 3（GPT-4 → GPT4，去掉误读连字符）、section 9（2026年 → 二零二六年）需要 tts_text。英文单词（Claude、AI 等）保留原样。

**钩子设计**: 首句「AI工具的用法，从根上就错了。」属于否定常识型钩子，13 字直接定性，3 秒内制造认知冲突。视觉钩子 `hook_style: "slam"` — 文字从大到小砸入画面，配合冲击感。

---

## 示例二：SaaS 创业（有参考资料，提取数据）

话题：「SaaS 创业为什么 90% 会死」

假设参考资料提供了以下数据点：
- SaaS 平均客户获取成本 (CAC) $200-500
- 客户终身价值 (LTV) 只有 CAC 的 1.5 倍（健康值应为 3 倍）
- 2020-2025 年 SaaS 公司倒闭率从 40% 上升到 72%
- 成功 SaaS 的 3 个共性：产品化交付、自动化运营、可预测收入

```json
{
  "title": "SaaS创业为什么90%会死",
  "total_chars": 660,
  "sections": [
    {
      "text": "90%的SaaS创业，三年内会死。",
      "tts_text": "百分之九十的SaaS创业，三年内会死。",
      "hook_style": "glitch",
      "visual_type": "ai_image",
      "image_prompt": "信息图风格，深色背景。画面中央一个巨大的下坠箭头穿透云层，箭头表面覆盖代码片段和SaaS图标残骸。底部是碎裂的服务器集群。深暗色调，橙红主色，竖屏构图。",
      "image_role": "认知冲击"
    },
    {
      "text": "不是产品不好，不是技术不行。是商业模型从第一天就没算对账。大多数创始人沉迷功能开发，却从没认真算过一笔数。",
      "visual_type": "manim",
      "animation_type": "stat",
      "animation_data": {
        "items": [
          {"value": 90, "unit": "%", "label": "三年内死亡率"},
          {"value": 72, "unit": "%", "label": "2025年倒闭率"}
        ]
      },
      "image_role": "认知断层"
    },
    {
      "text": "核心指标只有一个：LTV 除以 CAC。健康值是3倍以上。现实呢？大部分SaaS连1.5倍都撑不到。获客成本200到500美元，客户三个月就流失。这不叫商业模式，叫慢性失血。",
      "tts_text": "核心指标只有一个：LTV除以CAC。健康值是三倍以上。现实呢？大部分SaaS连一点五倍都撑不到。获客成本二百到五百美元，客户三个月就流失。这不叫商业模式，叫慢性失血。",
      "visual_type": "manim",
      "animation_type": "barchart",
      "animation_data": {
        "title": "LTV / CAC 对比",
        "items": [
          {"label": "健康值", "value": 300, "color": "#51cf66"},
          {"label": "行业均值", "value": 150, "color": "#ff6b6b"},
          {"label": "多数创业", "value": 80, "color": "#ff3333"}
        ]
      },
      "image_role": "能力层"
    },
    {
      "text": "问题出在哪？出在你的交付方式。定制化交付是SaaS的死亡陷阱。每多一个客户，就多一份运维成本。你以为在增长，其实在膨胀。",
      "visual_type": "manim",
      "animation_type": "transform",
      "animation_data": {
        "left": {"label": "定制化交付", "subtitle": "成本随客户线性增长"},
        "right": {"label": "产品化交付", "subtitle": "边际成本趋近于零"},
        "details": ["定制 = 伪增长", "产品化 = 真壁垒"]
      },
      "image_role": "压缩认知空间"
    },
    {
      "text": "活下来的SaaS只有一种：产品化交付、自动化运营、可预测收入。三个条件，少一个都不行。不是三选二，是三个都要，否则就是在倒计时。",
      "visual_type": "manim",
      "animation_type": "grid",
      "animation_data": {
        "title": "存活的三个必要条件",
        "items": [
          {"label": "产品化交付", "subtitle": "边际成本趋零", "icon": "📦"},
          {"label": "自动化运营", "subtitle": "无需人工干预", "icon": "⚙️"},
          {"label": "可预测收入", "subtitle": "MRR持续增长", "icon": "📈"},
          {"label": "缺一不可", "subtitle": "否则就是倒计时", "icon": "⏰"}
        ]
      },
      "image_role": "专业压迫"
    },
    {
      "text": "SaaS不是软件生意。SaaS是复利生意。复利的前提是：每一笔收入的获取成本，必须低于它带来的终身回报。做不到，就只是一个烧钱机器。",
      "visual_type": "manim",
      "animation_type": "typewriter",
      "animation_data": {
        "lines": ["SaaS不是软件生意。", "SaaS是复利生意。"]
      },
      "image_role": "认知翻转"
    },
    {
      "text": "以前投资人看ARR增速。现在看净留存率、看Rule of 40。算不清这些数的创始人，连融资桌都上不了。这不是趋势变化，是底层筛选逻辑变了。",
      "tts_text": "以前投资人看ARR增速。现在看净留存率、看Rule of 四十。算不清这些数的创始人，连融资桌都上不了。这不是趋势变化，是底层筛选逻辑变了。",
      "visual_type": "manim",
      "animation_type": "timeline",
      "animation_data": {
        "title": "投资逻辑演变",
        "events": [
          {"year": "2020", "label": "看ARR增速", "detail": "烧钱换增长被认可"},
          {"year": "2023", "label": "看净留存率", "detail": "单位经济模型成核心"},
          {"year": "2025", "label": "看Rule of 40", "detail": "利润+增速必须≥40"}
        ]
      },
      "image_role": "身份位移"
    },
    {
      "text": "未来两年，不具备产品化交付能力的SaaS公司，会像多米诺骨牌一样倒下。第一张牌已经倒了。",
      "visual_type": "ai_image",
      "image_prompt": "信息图风格，深色背景。画面展示一排发光的多米诺骨牌正在依次倒下，每张骨牌上有不同的SaaS图标。前景骨牌清晰发光，远景逐渐模糊消散。深蓝底色配合橙黄倒塌光效，竖屏构图。",
      "image_role": "锁死判断"
    }
  ]
}
```

**场景类型使用**: ai_image(2) + stat(1) + barchart(1) + transform(1) + grid(1) + typewriter(1) + timeline(1) = 7 种。

**钩子设计**: 首句「90%的SaaS创业，三年内会死。」属于数据冲击型钩子，14 字用数据直接制造恐惧感。首句含百分号需要 tts_text。视觉钩子 `hook_style: "glitch"` — 故障风文字抖动，强化数据冲击的紧张感。

**参考资料提取示例**:
- `stat` 场景直接使用了参考资料中的 90% 死亡率和 72% 倒闭率
- `barchart` 场景将 LTV/CAC 比值可视化（健康值 300% vs 行业均值 150%）
- `timeline` 场景使用了 2020-2025 的投资逻辑演变
- `grid` 场景使用了参考资料中的「三个共性」

---

## 示例三：远程办公（混合场景，10 个 section）

话题：「远程办公正在杀死你的职业生涯」

```json
{
  "title": "远程办公正在杀死你的职业生涯",
  "total_chars": 680,
  "sections": [
    {
      "text": "远程办公正在杀死你的职业。",
      "hook_style": "typeIn",
      "visual_type": "ai_image",
      "image_prompt": "信息图风格，深色背景。一个发光的笔记本电脑屏幕正在裂开，裂缝中渗出暗红色数据流。屏幕周围散落着断裂的人形图标。孤独感、断裂感。深暗科技风格，竖屏构图。",
      "image_role": "认知冲击"
    },
    {
      "text": "不是效率问题，不是沟通问题。是你正在从公司的决策网络中消失。你以为自己在高效工作，实际上已经被边缘化了。",
      "visual_type": "manim",
      "animation_type": "comparison",
      "animation_data": {
        "title": "你以为 vs 实际",
        "left": {"title": "你以为", "items": ["高效工作", "时间自由", "专注产出"], "color": "#51cf66"},
        "right": {"title": "实际发生", "items": ["决策圈消失", "信息差扩大", "晋升通道关闭"], "color": "#ff6b6b"}
      },
      "image_role": "认知断层"
    },
    {
      "text": "问题不在你的能力，在你的可见性。决策层的信任不是靠交付建立的，是靠在场建立的。你不在场，就不存在。",
      "visual_type": "manim",
      "animation_type": "transform",
      "animation_data": {
        "left": {"label": "能力", "subtitle": "远程也能交付"},
        "right": {"label": "可见性", "subtitle": "不在场 = 不存在"},
        "details": ["信任靠在场建立", "不靠交付量"]
      },
      "image_role": "能力层"
    },
    {
      "text": "数据已经很清楚了。远程员工的晋升率比在场员工低35%。不是他们不努力。是决策者的记忆里，根本没有他们。",
      "tts_text": "数据已经很清楚了。远程员工的晋升率比在场员工低百分之三十五。不是他们不努力。是决策者的记忆里，根本没有他们。",
      "visual_type": "manim",
      "animation_type": "barchart",
      "animation_data": {
        "title": "晋升率对比",
        "items": [
          {"label": "在场员工", "value": 100, "color": "#51cf66"},
          {"label": "混合办公", "value": 82, "color": "#ffd43b"},
          {"label": "纯远程", "value": 65, "color": "#ff6b6b"}
        ]
      },
      "image_role": "压缩认知空间"
    },
    {
      "text": "职业发展的底层逻辑从来不是「做得好」。而是「被看到在做得好」。远程办公砍掉的不是通勤时间，是你被看到的机会。",
      "visual_type": "manim",
      "animation_type": "typewriter",
      "animation_data": {
        "lines": ["不是做得好。", "是被看到在做得好。"]
      },
      "image_role": "认知翻转"
    },
    {
      "text": "成功管理远程生涯的人，做对了三件事：主动制造可见性、控制信息节点、建立跨层级关系。这不是社交技巧，这是生存策略。",
      "visual_type": "manim",
      "animation_type": "flowchart",
      "animation_data": {
        "title": "远程生存策略",
        "steps": [
          {"label": "主动制造可见性", "subtitle": "Visibility"},
          {"label": "控制信息节点", "subtitle": "Information Hub"},
          {"label": "建立跨层级关系", "subtitle": "Cross-level Network"}
        ]
      },
      "image_role": "专业压迫"
    },
    {
      "text": "这不是关于选择办公地点。这是关于你在组织中是一个节点，还是一个终端。节点创造连接，终端只接收指令。",
      "visual_type": "manim",
      "animation_type": "radial",
      "animation_data": {
        "center": {"label": "你"},
        "nodes": [{"label": "决策层"}, {"label": "协作者"}, {"label": "信息源"}, {"label": "资源方"}]
      },
      "image_role": "身份位移"
    },
    {
      "text": "过去三年，远程办公从福利变成了筛选器。它筛掉的不是能力差的人，是不懂组织政治的人。这个筛选还在加速。",
      "visual_type": "manim",
      "animation_type": "timeline",
      "animation_data": {
        "title": "远程办公的演变",
        "events": [
          {"year": "2020", "label": "被迫远程", "detail": "疫情驱动"},
          {"year": "2022", "label": "远程成福利", "detail": "抢人才手段"},
          {"year": "2025", "label": "远程成筛选器", "detail": "淘汰不可见者"}
        ]
      },
      "image_role": "不可逆感"
    },
    {
      "text": "未来三年，不会管理自己可见性的远程员工，会从公司组织架构图上彻底消失。不是被裁。是被遗忘。",
      "visual_type": "ai_image",
      "image_prompt": "信息图风格，深色背景。画面展示一张组织架构图，多个节点正在逐渐变暗、模糊、消散为粒子。底部只剩下发光的核心节点。极简科技风，暗蓝色调配合渐隐白光效果，竖屏构图。",
      "image_role": "锁死判断"
    }
  ]
}
```

**场景类型使用**: ai_image(2) + comparison(1) + transform(1) + barchart(1) + typewriter(1) + flowchart(1) + radial(1) + timeline(1) = 8 种，覆盖面极广。

**钩子设计**: 首句「远程办公正在杀死你的职业。」属于趋势断言型钩子，13 字用「杀死」制造紧迫感。视觉钩子 `hook_style: "typeIn"` — 逐字打出，配合断裂画面营造节奏感。

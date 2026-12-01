// Realistic High-Converting Industry & Personal Presets
window.YEARBENTO_PRESETS = [
  {
    id: "pm-review",
    label: "互联网产品/运营述职",
    defaultMode: "deck",
    data: {
      badge: "2026 年度述职报告",
      title: "从 0 到 1 打造高留存增长引擎",
      authorName: "林致远",
      authorRole: "高级产品经理 · 商业化增长组",
      period: "2026.01 — 2026.12",
      quote: "少做堆砌功能的加法，多做直击转化痛点的减法，让每一次迭代都有数据回响。",
      annualWord: "破局",
      kpis: [
        { label: "主导营收增长", value: "¥420万", delta: "+68% YoY", progress: 92 },
        { label: "核心功能次留", value: "46.8%", delta: "+11.4pt", progress: 84 },
        { label: "按期交付项目", value: "14 个", delta: "0 重大P0", progress: 95 },
        { label: "AI 流程提效", value: "3.2x", delta: "省 480h", progress: 88 }
      ],
      projects: [
        {
          name: "智能订阅计费体系 2.0 重构",
          tag: "S级核心项目",
          impact: "付费转化率 2.1% -> 4.3%",
          detail: "重塑定价梯度与免费试用钩子，上线首季度带动 ARR 新增 210 万元。"
        },
        {
          name: "AI 客服与工单自动分流中台",
          tag: "降本增效",
          impact: "人工工单下降 54%",
          detail: "梳理 180 类高频客诉意图并落地自动化答复，响应时长从 4h 缩至 12s。"
        },
        {
          name: "新用户 7 日激活引导漏斗改版",
          tag: "体验优化",
          impact: "首日完单率 +29%",
          detail: "消除 4 个冗余注册步骤，引入实时交互式模板预览，大幅降低跳失。"
        }
      ],
      timeline: [
        { q: "Q1", title: "摸底与重构", desc: "完成全链路漏斗诊断，确立订阅制商业化路线" },
        { q: "Q2", title: "核心上线", desc: "计费 2.0 全量发布，单月 MRR 首次突破 35 万" },
        { q: "Q3", title: "AI 赋能", desc: "落地智能客服与自动化数据周报，释放团队产能" },
        { q: "Q4", title: "规模复制", desc: "拓展 B 端团队版，沉淀 3 套跨部门协作 SOP" }
      ],
      radar: [
        { axis: "业务洞察", score: 92 },
        { axis: "产品交付", score: 95 },
        { axis: "数据决策", score: 89 },
        { axis: "跨端协同", score: 85 },
        { axis: "AI 落地", score: 90 }
      ],
      rhythm: [55, 62, 74, 80, 72, 88, 85, 79, 92, 95, 90, 98],
      chips: ["商业化闭环", "A/B 测试 42 组", "跨团队攻坚", "AI 工作流", "用户深访 36 位"],
      okrs2027: [
        { title: "营收目标突破 800 万", detail: "推进企业级 Seats 订阅与年付折扣策略，将续费率提升至 82%" },
        { title: "打造全自动增长实验台", detail: "实现每周 3 组定价与着陆页实验，缩短验证周期 50%" },
        { title: "带队沉淀高绩效团队", detail: "培养 2 名独立负责条线的骨干 PM，建立复盘知识库" }
      ]
    }
  },
  {
    id: "dev-wrapped",
    label: "程序员/研发年度战报",
    defaultMode: "deck",
    data: {
      badge: "2026 研发工程年报",
      title: "高可用架构演进与工程效能跃迁",
      authorName: "陈思远",
      authorRole: "资深全栈工程师 · 基础架构组",
      period: "2026.01 — 2026.12",
      quote: "代码量不是产出，系统稳定性、开发幸福感与真实业务支撑力才是。",
      annualWord: "稳进",
      kpis: [
        { label: "线上可用性 SLA", value: "99.98%", delta: "P0 故障 0 次", progress: 98 },
        { label: "核心接口 P99", value: "38 ms", delta: "-64% 延迟", progress: 91 },
        { label: "有效 Commit / PR", value: "1,420", delta: "CR 通过率97%", progress: 86 },
        { label: "云资源成本降幅", value: "-34%", delta: "省 ¥28万/年", progress: 89 }
      ],
      projects: [
        {
          name: "多活网关与边缘缓存改造",
          tag: "架构升级",
          impact: "峰值 QPS 承压 4.5x",
          detail: "将高频读请求下沉至边缘节点，大促高峰期数据库 CPU 稳定在 28% 以下。"
        },
        {
          name: "CI/CD 构建加速与自动化回归测试",
          tag: "工程效能",
          impact: "发布耗时 24m -> 4.5m",
          detail: "引入增量构建与 Playwright 核心链路巡检，彻底消除周五上线焦虑。"
        },
        {
          name: "AI Code Review 辅助机器人上线",
          tag: "AI 提效",
          impact: "拦截 190+ 潜在缺陷",
          detail: "结合项目规范 Prompt 自动审查并发、空指针与 SQL 性能问题。"
        }
      ],
      timeline: [
        { q: "Q1", title: "清偿债款", desc: "拆分 3 个巨石服务，清理 4 万行历史死代码" },
        { q: "Q2", title: "性能攻坚", desc: "核心交易链路 P99 从 105ms 压降至 38ms" },
        { q: "Q3", title: "效能革命", desc: "全组接入自动化发布与单测门禁，部署提速 5 倍" },
        { q: "Q4", title: "成本治理", desc: "容器混部与冷数据归档，年化节省云账单 28 万元" }
      ],
      radar: [
        { axis: "架构设计", score: 94 },
        { axis: "编码质量", score: 92 },
        { axis: "排障深度", score: 90 },
        { axis: "工程效能", score: 95 },
        { axis: "技术辐射", score: 84 }
      ],
      rhythm: [68, 70, 82, 76, 88, 91, 84, 89, 95, 92, 96, 94],
      chips: ["Rust / TypeScript", "零线上回滚", "内部技术分享 6 场", "开源贡献 12 PR", "深夜救火 0 次"],
      okrs2027: [
        { title: "推进端到端可观测性 2.0", detail: "打通 Trace-Log-Metric 关联定位，实现 3 分钟故障根因定位" },
        { title: "落地 Agent 驱动研发流", detail: "将需求拆解、单测生成与灰度检查全面接入研发中台" },
        { title: "对外技术影响力输出", detail: "发表 4 篇深度架构长文，开源 1 个团队级内部工具库" }
      ]
    }
  },
  {
    id: "indie-hacker",
    label: "独立开发者 / 自由职业战报",
    defaultMode: "bento",
    data: {
      badge: "2026 Build in Public",
      title: "一人公司：用 3 款小产品跑通睡后收入",
      authorName: "阿墨 Moko",
      authorRole: "独立开发者 · 数字产品创作者",
      period: "2026.01 — 2026.12",
      quote: "先做出能帮 100 个人省下 1 小时的真东西，收入只是水到渠成的副产品。",
      annualWord: "自洽",
      kpis: [
        { label: "年度副业净收入", value: "¥14.8万", delta: "+240% YoY", progress: 88 },
        { label: "付费订单总数", value: "3,640 笔", delta: "复购率 28%", progress: 85 },
        { label: "上线产品数量", value: "4 款", delta: "2 款盈利", progress: 80 },
        { label: "固定云服务支出", value: "¥412", delta: "毛利 99.7%", progress: 99 }
      ],
      projects: [
        {
          name: "Local-First 效率工具合集上线",
          tag: "主力现金牛",
          impact: "单品营收 ¥9.6 万",
          detail: "纯前端零服务器成本，靠小红书和即刻自然传播持续出单。"
        },
        {
          name: "个人数字商品自动化分发闭环",
          tag: "自动化",
          impact: "0 客服 24h 自动发货",
          detail: "打通面包多支付与离线授权码机制，告别半夜手动发网盘。"
        },
        {
          name: "公开构建日记积累精准种子用户",
          tag: "品牌护城河",
          impact: "全网粉丝 +18,000",
          detail: "坚持每周拆解真实踩坑与收入复盘，形成高信任度读者社群。"
        }
      ],
      timeline: [
        { q: "Q1", title: "冷启动试错", desc: "砍掉 2 个伪需求，专注痛点极窄的效率工具" },
        { q: "Q2", title: "破冰首千元", desc: "第一款工具拿到 100 位种子付费用户" },
        { q: "Q3", title: "爆款放大", desc: "小红书笔记自然破 10 万曝光，月流水破 2 万" },
        { q: "Q4", title: "矩阵成型", desc: "上线年终系列套件，建立全年复利增长飞轮" }
      ],
      radar: [
        { axis: "产品嗅觉", score: 90 },
        { axis: "全栈落地", score: 93 },
        { axis: "内容营销", score: 86 },
        { axis: "定价商业", score: 88 },
        { axis: "执行定力", score: 91 }
      ],
      rhythm: [25, 34, 48, 56, 63, 72, 81, 86, 90, 88, 95, 99],
      chips: ["零融资创业", "Build in Public", "高毛利数字商品", "日均工作 5h", "拒绝内卷"],
      okrs2027: [
        { title: "突破年净利 ¥35 万里程碑", detail: "切入高客单价 SaaS 订阅与海外美元产品线" },
        { title: "搭建 5 万字独立开发公开课", detail: "把实战方法论产品化，形成可复利的内容资产" },
        { title: "保持每年 60 天深度旅行", detail: "靠自动化系统支撑数字游民生活方式" }
      ]
    }
  },
  {
    id: "personal-life",
    label: "个人年度总结 / 小红书晒图",
    defaultMode: "bento",
    data: {
      badge: "2026 PERSONAL WRAPPED",
      title: "把普通的一年，过成值得反复翻看的高光手账",
      authorName: "夏知微",
      authorRole: "生活记录者 · 长期主义练习生",
      period: "2026.01 — 2026.12",
      quote: "人生不是冲刺百米，而是把每一个微小的坚持攒成自己的底气。",
      annualWord: "丰盈",
      kpis: [
        { label: "阅读与深读完本", value: "36 本", delta: "超目标 20%", progress: 90 },
        { label: "跑步与运动打卡", value: "168 天", delta: "累计 720km", progress: 84 },
        { label: "年度储蓄率", value: "44%", delta: "攒下应急金", progress: 88 },
        { label: "探索新城市", value: "7 座", delta: "拍下 2,400 张", progress: 78 }
      ],
      projects: [
        {
          name: "戒掉熬夜与碎片刷屏，找回清晨 1 小时",
          tag: "年度最佳习惯",
          impact: "早起 210 天",
          detail: "把早起时间用来读书、拉伸和写复盘，焦虑感肉眼可见地下降。"
        },
        {
          name: "学会把想法变成作品，不再只做旁观者",
          tag: "自我突破",
          impact: "输出 28 篇长文",
          detail: "克服完美主义，拿到人生第一笔来自陌生人的认可与打赏。"
        },
        {
          name: "建立极简财务与断舍离清单",
          tag: "松弛生活",
          impact: "冲动消费 -65%",
          detail: "只为真正长期陪伴、提升健康与效率的好物买单。"
        }
      ],
      timeline: [
        { q: "Q1", title: "重启节奏", desc: "制定 2026 最小可行目标清单，开启早睡实验" },
        { q: "Q2", title: "春天出发", desc: "完成人生第一次半马，带爸妈去云南看海" },
        { q: "Q3", title: "沉淀输出", desc: "顶住酷暑完成技能认证考试，收获新机会" },
        { q: "Q4", title: "温柔收尾", desc: "年末复盘清零内耗，满血迎接 2027" }
      ],
      radar: [
        { axis: "身体健康", score: 88 },
        { axis: "情绪稳定", score: 91 },
        { axis: "财富自律", score: 85 },
        { axis: "认知成长", score: 93 },
        { axis: "关系温度", score: 86 }
      ],
      rhythm: [60, 58, 72, 78, 82, 85, 76, 88, 90, 92, 89, 96],
      chips: ["早睡早起", "第一次半马", "咖啡控", "每周复盘", "爱自己多一点"],
      okrs2027: [
        { title: "完成 1 项专业深度技能跃迁", detail: "每周固定 6 小时深度学习并输出可展示作品集" },
        { title: "体脂率回归理想区间", detail: "保持每周 3 次力量训练，睡眠平均达 7.5 小时" },
        { title: "主动资产配置与副业开源", detail: "让被动收入稳步覆盖日常基本开支的 30%" }
      ]
    }
  },
  {
    id: "sales-bd",
    label: "销售 / 商务业绩冲刺汇报",
    defaultMode: "deck",
    data: {
      badge: "2026 年度业绩战报",
      title: "大客户攻坚突破与高净值续约闭环",
      authorName: "周凛川",
      authorRole: "华东区大客户总监 · 企业服务部",
      period: "2026.01 — 2026.12",
      quote: "赢单不是靠降价妥协，而是比客户更早看清他明年的增长痛点。",
      annualWord: "领跑",
      kpis: [
        { label: "年度回款总金额", value: "¥1,180万", delta: "达成率 126%", progress: 96 },
        { label: "标杆 KA 新签", value: "19 家", delta: "客单 ¥42万", progress: 91 },
        { label: "老客净留存 NDR", value: "118%", delta: "增购率 34%", progress: 94 },
        { label: "商机转化周期", value: "26 天", delta: "提速 35%", progress: 87 }
      ],
      projects: [
        {
          name: "华东某制造业龙头集团全员部署签单",
          tag: "年度标杆单",
          impact: "单合同额 ¥165 万",
          detail: "历时 7 轮方案共创与 POC 验证，击败 3 家头部竞品实现全额中标。"
        },
        {
          name: "高客单「行业解决方案包」标准化打法",
          tag: "方法论沉淀",
          impact: "新人成单提速 40%",
          detail: "梳理出 ROI 测算器与高层汇报一页纸，成功在 4 个省区复制。"
        },
        {
          name: "核心存量客户年度续费与交叉增购战役",
          tag: "稳盘增长",
          impact: "零核心客户流失",
          detail: "建立季度业务复盘机制（QBR），把售后交付转化为二次销售引擎。"
        }
      ],
      timeline: [
        { q: "Q1", title: "抢跑蓄水", desc: "拜访 64 家潜在 KA，储备超 2,800 万商机池" },
        { q: "Q2", title: "标杆落袋", desc: "拿下首个百万级制造业客户，打响华东口碑" },
        { q: "Q3", title: "体系放大", desc: "带教团队复制 ROI 谈单法，季度回款破 340 万" },
        { q: "Q4", title: "提前锁胜", desc: "11 月底提前完成全年 KPI，冲刺超额奖金池" }
      ],
      radar: [
        { axis: "大客攻坚", score: 96 },
        { axis: "方案价值", score: 91 },
        { axis: "节奏把控", score: 93 },
        { axis: "跨部协同", score: 88 },
        { axis: "老客经营", score: 94 }
      ],
      rhythm: [52, 60, 78, 84, 79, 92, 86, 88, 94, 91, 98, 100],
      chips: ["126% 超额达成", "Top Sales", "飞行 82,000km", "零坏账回款", "行业口碑标杆"],
      okrs2027: [
        { title: "冲击 1,800 万团队年度盘子", detail: "聚焦新能源与高端制造赛道，复制标杆客户群" },
        { title: "打造生态渠道伙伴网络", detail: "签约 5 家区域核心代理商，贡献 25% 新增量" },
        { title: "升级团队作战武器库", detail: "结合 AI 客户背调与报价生成器提升一线拜访转化率" }
      ]
    }
  },
  {
    id: "quarterly-review",
    label: "Q4 季度项目复盘（全年通用）",
    defaultMode: "deck",
    data: {
      badge: "2026 Q4 季度项目复盘",
      title: "双十一大促与年末版本交付总结",
      authorName: "研发与增长协同小组",
      authorRole: "专项攻坚团队 · 季度复盘",
      period: "2026.10 — 2026.12",
      quote: "复盘的目的不是追责，而是把偶然的成功变成可复制的确定性。",
      annualWord: "闭环",
      kpis: [
        { label: "季度核心 GMV", value: "¥680万", delta: "+42% QoQ", progress: 91 },
        { label: "需求准时交付率", value: "96%", delta: "迭代 18 版", progress: 96 },
        { label: "获客单价 CAC", value: "-21%", delta: "自然流量↑", progress: 84 },
        { label: "用户净推荐 NPS", value: "64", delta: "+12 分", progress: 89 }
      ],
      projects: [
        {
          name: "年末大促秒杀页重构与转化优化",
          tag: "关键战役",
          impact: "下单转化率 +1.8pt",
          detail: "砍掉多余弹窗，重构价格锚点对比卡片，移动端加载提速至 0.6s。"
        },
        {
          name: "老用户召回自动化唤醒流",
          tag: "精细运营",
          impact: "唤醒沉睡客 4,200 人",
          detail: "按沉默周期分层推送定制权益卡，ROI 达到 1:7.4。"
        },
        {
          name: "跨部门需求评审机制精简",
          tag: "协作提效",
          impact: "会议时长 -45%",
          detail: "推行一页纸 PRD 与异步评审制度，把时间还给深度产出。"
        }
      ],
      timeline: [
        { q: "10月", title: "目标对齐", desc: "拆解 Q4 北极星指标，锁定三大核心战场" },
        { q: "11月", title: "峰值冲刺", desc: "顶住大促 6 倍流量峰值，零宕机破纪录" },
        { q: "12月", title: "复盘沉淀", desc: "完成全链路复盘，冻结春节前稳定基线" },
        { q: "下季", title: "开年抢跑", desc: "蓄力 Q1 新功能与自动化增长实验" }
      ],
      radar: [
        { axis: "目标达成", score: 93 },
        { axis: "交付速度", score: 91 },
        { axis: "系统稳定", score: 97 },
        { axis: "ROI 效率", score: 89 },
        { axis: "团队协作", score: 90 }
      ],
      rhythm: [70, 74, 78, 82, 80, 86, 84, 88, 92, 95, 97, 94],
      chips: ["高ROI增长", "异步高效协同", "零事故大促", "数据驱动复盘", "SOP 沉淀"],
      okrs2027: [
        { title: "Q1 开门红营收破 750 万", detail: "承接年末高活跃留存用户，推出新年会员年卡方案" },
        { title: "核心页面加载压进 500ms", detail: "持续优化首屏与关键交易链路体验" },
        { title: "自动化看板全面取代手工周报", detail: "实现指标异常秒级预警，释放运营分析人力" }
      ]
    }
  }
];

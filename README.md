<div align="center">
  <img src="assets/logo.png" width="92" alt="YearBento Logo" />
  <h1>年迹 YearBento</h1>
  <p><strong>100% 本地隐私 · 零后端 · 纯原生 Canvas 2D 渲染的 2026 年终述职与年度复盘 Bento 视觉工作台</strong></p>
  <p>
    <a href="https://yearbento.pages.dev/"><strong>🚀 在线立即免费使用 (yearbento.pages.dev)</strong></a>
    ·
    <a href="#核心特性">核心特性</a>
    ·
    <a href="#ai-一键提炼流程">AI 提炼工作流</a>
    ·
    <a href="#离线增强套件与赞助">离线套件支持</a>
  </p>
</div>

<p align="center">
  <img src="assets/og-preview.png" alt="年迹 YearBento 效果展示" width="100%" />
</p>

---

## 为什么做「年迹 YearBento」？

每年 12 月写年终述职与年度复盘时，大家通常面临三个痛点：
1. **排版耗时**：在 PPT 或在线设计工具里手动对齐几十个 Bento 卡片与图表极其繁琐。
2. **隐私顾虑**：把真实的公司营收、KPI 数据与个人薪资上传到第三方云端 AI PPT 网站总觉得不放心。
3. **跨端兼容差**：依赖第三方 DOM 截图库的网页工具容易出现字体错位、图片模糊或跨域空白。

**年迹 YearBento** 采用 **100% Local-First（纯本地浏览器运算）** 架构，零后端服务器、零外链 CDN 依赖，10 秒将你的年度记录生成 **Apple Bento 风格「3:4 社交年度战报」与「16:9 三页述职幻灯片」**。

---

## 核心特性

- 🔒 **100% 本地隐私安全**：所有文字、KPI、雷达分值仅保存在你自己的浏览器 `localStorage` 中，断网亦可运行，支持 JSON 存档导出/导入迁移。
- 🎨 **双输出模式一键切换**：
  - **3:4 年度战报模式**：适合小红书、朋友圈与年终总结晒图，包含年度关键词印章、4 项核心 KPI 进度条、高光项目卡、五维能力雷达、四季时间线、12 个月节律柱图与 2027 OKR。
  - **16:9 述职幻灯片模式**：自动编排「总览与 KPI → 战绩与里程碑 → 能力雷达与 2027 OKR」完整 3 页汇报 Deck。
- 🖼️ **零外部依赖原生 Canvas 2D 高清渲染**：自研像素级 CJK/拉丁字符换行与矢量绘制引擎，秒级导出 `1080×1440` / `1920×1080` 及超清高分 PNG，还支持生成可键盘翻页与打印 PDF 的独立 HTML5 演示包。
- 🧩 **6 套职场与个人预设模板**：内置产品/运营、研发工程师、独立开发者、个人成长、销售 BD、季度复盘 6 套真实结构化范例，开箱即改。

---

## AI 一键提炼流程（零 API 成本）

1. 打开在线工作台 [yearbento.pages.dev](https://yearbento.pages.dev/)，点击顶部 **「✨ AI 一键填入」**；
2. 复制内置结构化 Prompt，连同你零散的工作周报/备忘录发给任意顺手的模型（Kimi / 豆包 / DeepSeek / Claude / ChatGPT）；
3. 将模型返回的 JSON 粘贴回工作台，即可 1 秒自动填充全部图表并导出图片。

---

## 本地运行与技术栈

本项目使用纯原生 `HTML5 + CSS3 + Vanilla JS + Canvas 2D` 构建，无需安装任何构建工具或 `node_modules`：

```bash
git clone https://github.com/hzy2009999/yearbento.git
cd yearbento
# 使用任意静态服务器运行即可（或直接用浏览器打开）
python -m http.server 8080
```

---

## 离线增强套件与赞助

网页基础版可免费在线完整编辑、使用 AI 导入、2 套经典主题及导出 PNG。如果你希望离线免打开网页直接使用，或支持独立开发者持续更新，可选购早鸟买断套件（¥19.9）：
- **面包多自动发货**：[年迹 YearBento Pro 尊享套件](https://mbd.pub/o/bread/YZaWm5ZqbA==)（内含单文件离线 Pro 版、赠品《2027 交互式目标追踪 OS》与《AI 述职提炼 Prompt 手册》）
- **爱发电备用主页**：[https://ifdian.net/a/cchzy](https://ifdian.net/a/cchzy)

---

## License

[MIT License](LICENSE)

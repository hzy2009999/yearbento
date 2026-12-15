(function () {
  const CFG = window.YEARBENTO_CONFIG;
  const THEMES = window.YEARBENTO_THEMES;
  const PRESETS = window.YEARBENTO_PRESETS;
  const EXP = window.YearBentoExporter;
  const LIC = window.YearBentoLicense;

  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  let state = {
    mode: "deck", // "bento" | "deck"
    activeSlide: 0,
    activeTab: "basics",
    presetId: PRESETS[0].id,
    themeId: THEMES[0].id,
    removeWatermark: false,
    data: clone(PRESETS[0].data)
  };

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(CFG.storageKeys.state);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.data && parsed.themeId) {
          state = { ...state, ...parsed };
        }
      }
    } catch (_) {}

    // Support direct SEO deep links e.g. /?preset=dev-wrapped&mode=bento
    try {
      const params = new URLSearchParams(window.location.search);
      const presetParam = params.get("preset");
      const modeParam = params.get("mode");
      if (presetParam) {
        const matched = PRESETS.find((p) => p.id === presetParam);
        if (matched) {
          state.presetId = matched.id;
          state.mode = matched.defaultMode || "deck";
          state.data = clone(matched.data);
        }
      }
      if (modeParam === "bento" || modeParam === "deck") {
        state.mode = modeParam;
      }
    } catch (_) {}
  }

  function persistState() {
    try {
      localStorage.setItem(CFG.storageKeys.state, JSON.stringify(state));
    } catch (_) {}
  }

  function getTheme() {
    return THEMES.find((t) => t.id === state.themeId) || THEMES[0];
  }

  function isPro() {
    return LIC.isProUnlocked();
  }

  function shouldShowWatermark() {
    if (!isPro()) return true;
    return !state.removeWatermark;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildAiPromptTemplate() {
    return `请将我下面提供的年度工作/生活流水账，提炼整理成严格合法的 JSON（不要输出 Markdown 代码块之外的多余解释），字段结构如下：
{
  "badge": "2026 年度述职报告",
  "title": "一句话高光主标题（18字以内）",
  "authorName": "姓名/昵称",
  "authorRole": "岗位/身份",
  "period": "2026.01 — 2026.12",
  "quote": "一句走心年度金句（40字以内）",
  "annualWord": "2字年度关键词",
  "kpis": [
    {"label": "指标1", "value": "核心数字", "delta": "同比变化", "progress": 90},
    {"label": "指标2", "value": "核心数字", "delta": "变化", "progress": 85},
    {"label": "指标3", "value": "核心数字", "delta": "变化", "progress": 88},
    {"label": "指标4", "value": "核心数字", "delta": "变化", "progress": 92}
  ],
  "projects": [
    {"name": "核心项目1", "tag": "S级项目", "impact": "量化成果", "detail": "一句话说明做法与结果"},
    {"name": "核心项目2", "tag": "效率突破", "impact": "量化成果", "detail": "一句话说明做法与结果"},
    {"name": "核心项目3", "tag": "能力沉淀", "impact": "量化成果", "detail": "一句话说明做法与结果"}
  ],
  "timeline": [
    {"q": "Q1", "title": "阶段主题", "desc": "关键成果"},
    {"q": "Q2", "title": "阶段主题", "desc": "关键成果"},
    {"q": "Q3", "title": "阶段主题", "desc": "关键成果"},
    {"q": "Q4", "title": "阶段主题", "desc": "关键成果"}
  ],
  "radar": [
    {"axis": "维度1", "score": 90}, {"axis": "维度2", "score": 88},
    {"axis": "维度3", "score": 92}, {"axis": "维度4", "score": 85}, {"axis": "维度5", "score": 91}
  ],
  "rhythm": [60,65,72,78,80,86,84,88,91,93,95,97],
  "chips": ["标签1", "标签2", "标签3", "标签4", "标签5"],
  "okrs2027": [
    {"title": "2027目标1", "detail": "关键行动路径"},
    {"title": "2027目标2", "detail": "关键行动路径"},
    {"title": "2027目标3", "detail": "关键行动路径"}
  ]
}
我的原始记录如下：\n【在这里粘贴你的工作周报、总结草稿或聊天记录】`;
  }

  function renderRadarSvg(radarItems, theme, size = 210) {
    const items = (radarItems || []).slice(0, 5);
    while (items.length < 5) items.push({ axis: "维度", score: 80 });
    const vw = size + 76;
    const vh = size + 24;
    const cx = vw / 2;
    const cy = vh / 2 + 4;
    const r = size * 0.25;
    const count = items.length;

    const pt = (idx, scale) => {
      const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
      return [cx + Math.cos(ang) * r * scale, cy + Math.sin(ang) * r * scale];
    };

    const rings = [0.25, 0.5, 0.75, 1]
      .map((s) => {
        const pts = items.map((_, i) => pt(i, s).join(",")).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="${theme.cardBorder}" stroke-width="1" />`;
      })
      .join("");

    const spokes = items
      .map((_, i) => {
        const [px, py] = pt(i, 1);
        return `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="${theme.cardBorder}" stroke-width="1" />`;
      })
      .join("");

    const dataPts = items
      .map((item, i) => pt(i, Math.max(10, Math.min(100, Number(item.score) || 0)) / 100).join(","))
      .join(" ");

    const dotsAndLabels = items
      .map((item, i) => {
        const val = Math.max(10, Math.min(100, Number(item.score) || 0)) / 100;
        const [dx, dy] = pt(i, val);
        const [lx, ly] = pt(i, 1.36);
        const anchor = Math.abs(lx - cx) < 12 ? "middle" : lx > cx ? "start" : "end";
        return `
          <circle cx="${dx}" cy="${dy}" r="3.5" fill="${theme.chartStroke}" />
          <text x="${lx}" y="${ly}" text-anchor="${anchor}" dominant-baseline="middle" fill="${theme.textSecondary}" font-size="11" font-weight="600">${escapeHtml(item.axis)} ${Number(item.score)}</text>
        `;
      })
      .join("");

    return `<svg viewBox="0 0 ${vw} ${vh}" style="width:100%; max-width:${vw}px; display:block; margin:0 auto;">
      ${rings}${spokes}
      <polygon points="${dataPts}" fill="${theme.chartFill}" stroke="${theme.chartStroke}" stroke-width="2" />
      ${dotsAndLabels}
    </svg>`;
  }

  function renderRhythmHtml(rhythm, theme) {
    return `<div class="b-rhythm-bars">
      ${(rhythm || []).slice(0, 12).map((val, idx) => {
        const h = Math.max(10, Math.min(100, Number(val) || 50));
        const color = idx >= 9 ? theme.accent : theme.chartStroke;
        return `<div class="b-rhythm-col">
          <div class="b-rhythm-fill" style="height:${h * 0.72}px; background:${color};"></div>
          <span style="font-size:10px; color:${theme.textMuted};">${idx + 1}月</span>
        </div>`;
      }).join("")}
    </div>`;
  }

  function renderProPreviewBanner(theme) {
    if (isPro() || !theme.pro) return "";
    return `
      <div class="pro-preview-banner">
        <span>👑 正在预览 Pro 高定主题「<strong>${escapeHtml(theme.name)}</strong>」 · 早鸟 ${CFG.earlyBirdPrice}（原价 ${CFG.regularPrice}）解锁高清无水印导出</span>
        <button id="bannerUnlockProBtn" class="btn btn-pro" style="padding:5px 12px; font-size:12px;">⚡ ${CFG.earlyBirdPrice} 立即解锁</button>
      </div>
    `;
  }

  function renderPreview() {
    const stage = document.getElementById("previewStage");
    const theme = getTheme();
    const d = state.data;
    const wm = shouldShowWatermark();
    const footerText = wm ? "yearbento.pages.dev · 年迹免费版" : escapeHtml(d.badge || "2026 年度报告");
    let cardHtml = "";

    if (state.mode === "bento") {
      cardHtml = `
        <article class="bento-poster" style="background:${theme.bgGradient}; color:${theme.textPrimary};">
          <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
            <div class="b-hero-row">
              <div>
                <span class="b-chip" style="background:${theme.accentSoft}; color:${theme.accentText};">${escapeHtml(d.badge)}</span>
                <h1 style="margin:10px 0 8px; font-size:24px; line-height:1.25;">${escapeHtml(d.title)}</h1>
                <div style="font-size:13px; color:${theme.textSecondary};">${escapeHtml(d.authorName)} · ${escapeHtml(d.authorRole)}</div>
              </div>
              <div class="b-word-box" style="background:${theme.highlightCardBg}; color:${theme.highlightCardText};">
                <span style="font-size:11px; opacity:0.8;">年度关键词</span>
                <strong style="font-size:30px; margin-top:4px;">${escapeHtml((d.annualWord || "").slice(0, 3))}</strong>
              </div>
            </div>
          </div>

          <div class="b-kpi-grid">
            ${(d.kpis || []).slice(0, 4).map((kpi) => `
              <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder}; padding:13px;">
                <div style="font-size:11px; color:${theme.textMuted}; font-weight:600;">${escapeHtml(kpi.label)}</div>
                <div style="font-size:22px; font-weight:800; margin:6px 0 4px;">${escapeHtml(kpi.value)}</div>
                <span class="b-chip" style="background:${theme.accentSoft}; color:${theme.accentText}; font-size:11px; padding:2px 8px;">${escapeHtml(kpi.delta)}</span>
                <div class="b-progress-track" style="background:${theme.cardMutedBg};">
                  <div class="b-progress-fill" style="width:${Math.min(100, Math.max(8, Number(kpi.progress) || 75))}%; background:${theme.accent};"></div>
                </div>
              </div>
            `).join("")}
          </div>

          <div class="b-mid-grid">
            <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
              <div style="font-size:15px; font-weight:700; margin-bottom:10px;">核心战绩与高光突破</div>
              ${(d.projects || []).slice(0, 3).map((p) => `
                <div class="b-card" style="background:${theme.cardMutedBg}; border-color:${theme.cardBorder}; padding:10px; margin-bottom:8px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                    <span class="b-chip" style="background:${theme.tagBg}; color:${theme.tagText}; font-size:11px; padding:2px 8px;">${escapeHtml(p.tag)}</span>
                    <span style="font-size:12px; font-weight:700; color:${theme.accentText};">${escapeHtml(p.impact)}</span>
                  </div>
                  <div style="font-size:14px; font-weight:700; margin:6px 0 3px;">${escapeHtml(p.name)}</div>
                  <div style="font-size:12px; color:${theme.textSecondary};">${escapeHtml(p.detail)}</div>
                </div>
              `).join("")}
            </div>

            <div style="display:flex; flex-direction:column; gap:12px;">
              <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder}; flex:1;">
                <div style="font-size:14px; font-weight:700; margin-bottom:4px;">多维能力雷达</div>
                ${renderRadarSvg(d.radar, theme, 200)}
              </div>
              <div class="b-card" style="background:${theme.highlightCardBg}; color:${theme.highlightCardText};">
                <div style="font-size:11px; opacity:0.75; letter-spacing:0.06em;">YEARLY MOTTO</div>
                <div style="font-size:13px; margin-top:6px; line-height:1.5;">“${escapeHtml(d.quote)}”</div>
              </div>
            </div>
          </div>

          <div class="b-bottom-grid">
            <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
              <div style="font-size:14px; font-weight:700; margin-bottom:10px;">四季成长轨迹</div>
              <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px;">
                ${(d.timeline || []).slice(0, 4).map((t) => `
                  <div>
                    <span class="b-chip" style="background:${theme.accentSoft}; color:${theme.accentText}; font-size:11px; padding:2px 8px;">${escapeHtml(t.q)}</span>
                    <div style="font-size:12px; font-weight:700; margin:6px 0 3px;">${escapeHtml(t.title)}</div>
                    <div style="font-size:11px; color:${theme.textSecondary};">${escapeHtml(t.desc)}</div>
                  </div>
                `).join("")}
              </div>
            </div>
            <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
              <div style="font-size:14px; font-weight:700;">12 个月投入节律</div>
              ${renderRhythmHtml(d.rhythm, theme)}
            </div>
          </div>

          <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder}; margin-top:12px;">
            <div style="font-size:14px; font-weight:700; margin-bottom:10px;">2027 关键规划 OKR</div>
            <div class="b-okr-grid">
              ${(d.okrs2027 || []).slice(0, 3).map((o, idx) => `
                <div class="b-card" style="background:${theme.cardMutedBg}; border-color:${theme.cardBorder}; padding:10px;">
                  <div style="font-size:11px; font-weight:700; color:${theme.accentText};">0${idx + 1}</div>
                  <div style="font-size:13px; font-weight:700; margin:4px 0;">${escapeHtml(o.title)}</div>
                  <div style="font-size:11px; color:${theme.textSecondary};">${escapeHtml(o.detail)}</div>
                </div>
              `).join("")}
            </div>
            <div class="b-chips">
              ${(d.chips || []).slice(0, 6).map((c) => `<span class="b-chip" style="background:${theme.tagBg}; color:${theme.tagText};"># ${escapeHtml(c)}</span>`).join("")}
            </div>
          </div>

          <div class="b-footer" style="color:${theme.textMuted};">
            <span>${escapeHtml(d.authorName)} · ${escapeHtml(d.period)}</span>
            <span>${footerText}</span>
          </div>
        </article>
      `;
    } else {
      // 16:9 Multi-slide Executive Deck
      let slideInner = "";
      if (state.activeSlide === 0) {
        slideInner = `
          <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
            <div class="b-hero-row">
              <div>
                <h1 style="margin:0 0 8px; font-size:28px; line-height:1.22;">${escapeHtml(d.title)}</h1>
                <div style="font-size:14px; color:${theme.textSecondary};">${escapeHtml(d.authorName)} · ${escapeHtml(d.authorRole)} · ${escapeHtml(d.period)}</div>
              </div>
              <div class="b-word-box" style="background:${theme.highlightCardBg}; color:${theme.highlightCardText}; height:92px;">
                <span style="font-size:11px; opacity:0.8;">年度关键词</span>
                <strong style="font-size:28px;">${escapeHtml((d.annualWord || "").slice(0, 3))}</strong>
              </div>
            </div>
          </div>

          <div class="b-kpi-grid">
            ${(d.kpis || []).slice(0, 4).map((kpi) => `
              <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder}; padding:14px;">
                <div style="font-size:12px; color:${theme.textMuted}; font-weight:600;">${escapeHtml(kpi.label)}</div>
                <div style="font-size:26px; font-weight:800; margin:6px 0 4px;">${escapeHtml(kpi.value)}</div>
                <span class="b-chip" style="background:${theme.accentSoft}; color:${theme.accentText}; font-size:11px; padding:2px 8px;">${escapeHtml(kpi.delta)}</span>
                <div class="b-progress-track" style="background:${theme.cardMutedBg};">
                  <div class="b-progress-fill" style="width:${Math.min(100, Math.max(8, Number(kpi.progress) || 75))}%; background:${theme.accent};"></div>
                </div>
              </div>
            `).join("")}
          </div>

          <div class="b-bottom-grid">
            <div class="b-card" style="background:${theme.highlightCardBg}; color:${theme.highlightCardText}; display:flex; flex-direction:column; justify-content:center;">
              <div style="font-size:11px; opacity:0.75; margin-bottom:6px;">核心复盘洞察</div>
              <div style="font-size:15px; font-weight:600; line-height:1.55;">“${escapeHtml(d.quote)}”</div>
            </div>
            <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
              <div style="font-size:13px; font-weight:700;">全年 12 个月投入节律</div>
              ${renderRhythmHtml(d.rhythm, theme)}
            </div>
          </div>
        `;
      } else if (state.activeSlide === 1) {
        slideInner = `
          <div>
            <h2 style="margin:0 0 12px; font-size:22px;">核心项目战绩与四季里程碑</h2>
            <div class="b-okr-grid">
              ${(d.projects || []).slice(0, 3).map((p) => `
                <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
                  <span class="b-chip" style="background:${theme.tagBg}; color:${theme.tagText}; font-size:11px;">${escapeHtml(p.tag)}</span>
                  <div style="font-size:16px; font-weight:800; margin:10px 0 8px;">${escapeHtml(p.name)}</div>
                  <div style="background:${theme.accentSoft}; color:${theme.accentText}; font-size:13px; font-weight:700; padding:8px 10px; border-radius:10px; margin-bottom:8px;">${escapeHtml(p.impact)}</div>
                  <div style="font-size:12px; color:${theme.textSecondary}; line-height:1.5;">${escapeHtml(p.detail)}</div>
                </div>
              `).join("")}
            </div>
          </div>
          <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
            <div style="font-size:14px; font-weight:700; margin-bottom:10px;">年度关键时间线</div>
            <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px;">
              ${(d.timeline || []).slice(0, 4).map((t) => `
                <div class="b-card" style="background:${theme.cardMutedBg}; border-color:${theme.cardBorder}; padding:12px;">
                  <span class="b-chip" style="background:${theme.accentSoft}; color:${theme.accentText}; font-size:11px;">${escapeHtml(t.q)}</span>
                  <div style="font-size:14px; font-weight:700; margin:8px 0 4px;">${escapeHtml(t.title)}</div>
                  <div style="font-size:12px; color:${theme.textSecondary};">${escapeHtml(t.desc)}</div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      } else {
        slideInner = `
          <div>
            <h2 style="margin:0 0 12px; font-size:22px;">能力模型沉淀与 2027 战略 OKR</h2>
            <div class="b-mid-grid" style="grid-template-columns:1fr 1.35fr; margin-top:0;">
              <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder};">
                <div style="font-size:14px; font-weight:700; margin-bottom:6px;">五维能力雷达</div>
                ${renderRadarSvg(d.radar, theme, 210)}
                <div class="b-chips">
                  ${(d.chips || []).slice(0, 5).map((c) => `<span class="b-chip" style="background:${theme.tagBg}; color:${theme.tagText}; font-size:11px;"># ${escapeHtml(c)}</span>`).join("")}
                </div>
              </div>
              <div class="b-card" style="background:${theme.cardBg}; border-color:${theme.cardBorder}; display:flex; flex-direction:column; gap:10px;">
                <div style="font-size:15px; font-weight:700;">2027 重点突破目标（OKR）</div>
                ${(d.okrs2027 || []).slice(0, 3).map((o, idx) => `
                  <div class="b-card" style="background:${theme.cardMutedBg}; border-color:${theme.cardBorder}; padding:12px;">
                    <span class="b-chip" style="background:${theme.accentSoft}; color:${theme.accentText}; font-size:11px; padding:2px 8px;">OKR 0${idx + 1}</span>
                    <div style="font-size:15px; font-weight:700; margin:6px 0 4px;">${escapeHtml(o.title)}</div>
                    <div style="font-size:12px; color:${theme.textSecondary};">${escapeHtml(o.detail)}</div>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        `;
      }

      cardHtml = `
        <article class="bento-deck" style="background:${theme.bgGradient}; color:${theme.textPrimary};">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="b-chip" style="background:${theme.accentSoft}; color:${theme.accentText};">${escapeHtml(d.badge)}</span>
            <span style="font-size:12px; font-weight:700; color:${theme.textMuted};">SLIDE 0${state.activeSlide + 1} / 03</span>
          </div>
          ${slideInner}
          <div class="b-footer" style="color:${theme.textMuted}; margin-top:4px;">
            <span>${escapeHtml(d.authorName)} · ${escapeHtml(d.period)}</span>
            <span>${footerText}</span>
          </div>
        </article>
      `;
    }

    stage.innerHTML = renderProPreviewBanner(theme) + cardHtml;
    const bannerUnlockBtn = document.getElementById("bannerUnlockProBtn");
    if (bannerUnlockBtn) {
      bannerUnlockBtn.addEventListener("click", () => {
        openProModal(`「${theme.name}」为 Pro 高定主题 · 早鸟 ${CFG.earlyBirdPrice} 解锁全部 6 套主题与无水印导出`);
      });
    }
  }

  function renderEditor() {
    const el = document.getElementById("editorContent");
    const d = state.data;
    const pro = isPro();

    if (state.activeTab === "basics") {
      el.innerHTML = `
        <div class="field-group"><label class="field-label">顶部标签徽章</label><input class="field-input" data-path="badge" value="${escapeHtml(d.badge)}" /></div>
        <div class="field-group"><label class="field-label">主标题</label><input class="field-input" data-path="title" value="${escapeHtml(d.title)}" /></div>
        <div class="grid-2">
          <div class="field-group"><label class="field-label">姓名 / 昵称</label><input class="field-input" data-path="authorName" value="${escapeHtml(d.authorName)}" /></div>
          <div class="field-group"><label class="field-label">年度关键词</label><input class="field-input" data-path="annualWord" value="${escapeHtml(d.annualWord)}" /></div>
        </div>
        <div class="grid-2">
          <div class="field-group"><label class="field-label">岗位 / 身份</label><input class="field-input" data-path="authorRole" value="${escapeHtml(d.authorRole)}" /></div>
          <div class="field-group"><label class="field-label">统计周期</label><input class="field-input" data-path="period" value="${escapeHtml(d.period)}" /></div>
        </div>
        <div class="field-group"><label class="field-label">年度洞察 / 金句</label><textarea class="field-textarea" rows="2" data-path="quote">${escapeHtml(d.quote)}</textarea></div>
        <div style="font-size:12px; font-weight:700; margin:14px 0 8px; color:#E2E8F0;">4 项核心 KPI 指标</div>
        ${(d.kpis || []).slice(0, 4).map((kpi, idx) => `
          <div class="subcard">
            <div class="subcard-head">指标 #${idx + 1}</div>
            <div class="grid-2">
              <input class="field-input" placeholder="名称" data-kpi="${idx}" data-field="label" value="${escapeHtml(kpi.label)}" />
              <input class="field-input" placeholder="数值" data-kpi="${idx}" data-field="value" value="${escapeHtml(kpi.value)}" />
            </div>
            <div class="grid-2" style="margin-top:8px;">
              <input class="field-input" placeholder="环比/增幅" data-kpi="${idx}" data-field="delta" value="${escapeHtml(kpi.delta)}" />
              <input class="field-input" type="number" min="1" max="100" placeholder="进度%" data-kpi="${idx}" data-field="progress" value="${Number(kpi.progress) || 80}" />
            </div>
          </div>
        `).join("")}
      `;
    } else if (state.activeTab === "projects") {
      el.innerHTML = `
        <div style="font-size:12px; font-weight:700; margin-bottom:8px; color:#E2E8F0;">3 项核心战绩 / 高光突破</div>
        ${(d.projects || []).slice(0, 3).map((p, idx) => `
          <div class="subcard">
            <div class="subcard-head">项目 #${idx + 1}</div>
            <input class="field-input" style="margin-bottom:6px;" placeholder="项目标题" data-proj="${idx}" data-field="name" value="${escapeHtml(p.name)}" />
            <div class="grid-2" style="margin-bottom:6px;">
              <input class="field-input" placeholder="标签" data-proj="${idx}" data-field="tag" value="${escapeHtml(p.tag)}" />
              <input class="field-input" placeholder="量化战果" data-proj="${idx}" data-field="impact" value="${escapeHtml(p.impact)}" />
            </div>
            <textarea class="field-textarea" rows="2" placeholder="简述做法与成果" data-proj="${idx}" data-field="detail">${escapeHtml(p.detail)}</textarea>
          </div>
        `).join("")}
        <div style="font-size:12px; font-weight:700; margin:14px 0 8px; color:#E2E8F0;">四季里程碑</div>
        ${(d.timeline || []).slice(0, 4).map((t, idx) => `
          <div class="subcard">
            <div class="grid-2" style="margin-bottom:6px;">
              <input class="field-input" data-tl="${idx}" data-field="q" value="${escapeHtml(t.q)}" />
              <input class="field-input" data-tl="${idx}" data-field="title" value="${escapeHtml(t.title)}" />
            </div>
            <input class="field-input" data-tl="${idx}" data-field="desc" value="${escapeHtml(t.desc)}" />
          </div>
        `).join("")}
      `;
    } else if (state.activeTab === "radar") {
      el.innerHTML = `
        <div style="font-size:12px; font-weight:700; margin-bottom:8px; color:#E2E8F0;">五维能力雷达分值 (0-100)</div>
        ${(d.radar || []).slice(0, 5).map((r, idx) => `
          <div class="grid-2" style="margin-bottom:8px;">
            <input class="field-input" data-radar="${idx}" data-field="axis" value="${escapeHtml(r.axis)}" />
            <input class="field-input" type="number" min="10" max="100" data-radar="${idx}" data-field="score" value="${Number(r.score) || 80}" />
          </div>
        `).join("")}
        <div class="field-group" style="margin-top:12px;">
          <label class="field-label">12 个月节律分值（逗号分隔 12 个数字 0-100）</label>
          <input id="rhythmInput" class="field-input" value="${(d.rhythm || []).join(", ")}" />
        </div>
        <div class="field-group">
          <label class="field-label">年度标签（逗号分隔）</label>
          <input id="chipsInput" class="field-input" value="${escapeHtml((d.chips || []).join(", "))}" />
        </div>
        <div style="font-size:12px; font-weight:700; margin:14px 0 8px; color:#E2E8F0;">2027 重点规划 OKR</div>
        ${(d.okrs2027 || []).slice(0, 3).map((o, idx) => `
          <div class="subcard">
            <input class="field-input" style="margin-bottom:6px;" data-okr="${idx}" data-field="title" value="${escapeHtml(o.title)}" />
            <input class="field-input" data-okr="${idx}" data-field="detail" value="${escapeHtml(o.detail)}" />
          </div>
        `).join("")}
      `;
    } else {
      el.innerHTML = `
        <div style="font-size:12px; font-weight:700; margin-bottom:10px; color:#E2E8F0;">选择视觉主题（2 套免费可导出 + 4 套 Pro 免费试看）</div>
        <div class="theme-grid">
          ${THEMES.map((t) => {
            const locked = t.pro && !pro;
            return `
              <button class="theme-card ${state.themeId === t.id ? "active" : ""}" data-theme-id="${t.id}">
                <div class="theme-swatch" style="background:${t.bgGradient};">
                  <span class="theme-badge ${t.pro ? "pro" : ""}">${locked ? "👑 试看" : t.badge}</span>
                </div>
                <div style="font-size:13px; font-weight:700;">${t.name}</div>
                <div style="font-size:11px; color:#94A3B8; margin-top:3px;">${t.description}</div>
              </button>
            `;
          }).join("")}
        </div>
        <div class="subcard" style="margin-top:16px;">
          <div class="subcard-head">品牌水印与导出设置</div>
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer;">
            <input id="removeWatermarkToggle" type="checkbox" ${state.removeWatermark && pro ? "checked" : ""} />
            <span>去除底部「年迹 YearBento」品牌角标 ${pro ? "(Pro 已开启)" : "(🔒 Pro 权益)"}</span>
          </label>
        </div>
        <div class="subcard">
          <div class="subcard-head">本地存档与迁移（JSON）</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="exportJsonBtn" class="btn">💾 导出 JSON 存档</button>
            <label class="btn" style="cursor:pointer;">📂 导入存档<input id="importJsonFile" type="file" accept=".json" style="display:none;" /></label>
            <button id="resetPresetBtn" class="btn">↺ 恢复当前模板默认</button>
          </div>
        </div>
      `;
    }
    bindEditorEvents();
  }

  function bindEditorEvents() {
    const el = document.getElementById("editorContent");
    el.querySelectorAll("[data-path]").forEach((inp) => {
      inp.addEventListener("input", () => {
        state.data[inp.dataset.path] = inp.value;
        persistState();
        renderPreview();
      });
    });

    el.querySelectorAll("[data-kpi]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.dataset.kpi);
        const f = inp.dataset.field;
        state.data.kpis[idx][f] = f === "progress" ? Number(inp.value) : inp.value;
        persistState();
        renderPreview();
      });
    });

    el.querySelectorAll("[data-proj]").forEach((inp) => {
      inp.addEventListener("input", () => {
        state.data.projects[Number(inp.dataset.proj)][inp.dataset.field] = inp.value;
        persistState();
        renderPreview();
      });
    });

    el.querySelectorAll("[data-tl]").forEach((inp) => {
      inp.addEventListener("input", () => {
        state.data.timeline[Number(inp.dataset.tl)][inp.dataset.field] = inp.value;
        persistState();
        renderPreview();
      });
    });

    el.querySelectorAll("[data-radar]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.dataset.radar);
        const f = inp.dataset.field;
        state.data.radar[idx][f] = f === "score" ? Number(inp.value) : inp.value;
        persistState();
        renderPreview();
      });
    });

    el.querySelectorAll("[data-okr]").forEach((inp) => {
      inp.addEventListener("input", () => {
        state.data.okrs2027[Number(inp.dataset.okr)][inp.dataset.field] = inp.value;
        persistState();
        renderPreview();
      });
    });

    const rhythmInp = document.getElementById("rhythmInput");
    if (rhythmInp) {
      rhythmInp.addEventListener("input", () => {
        const nums = rhythmInp.value.split(/[,，\s]+/).map((n) => Number(n)).filter((n) => !Number.isNaN(n));
        if (nums.length) {
          state.data.rhythm = nums.slice(0, 12);
          persistState();
          renderPreview();
        }
      });
    }

    const chipsInp = document.getElementById("chipsInput");
    if (chipsInp) {
      chipsInp.addEventListener("input", () => {
        state.data.chips = chipsInp.value.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
        persistState();
        renderPreview();
      });
    }

    el.querySelectorAll("[data-theme-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = THEMES.find((x) => x.id === btn.dataset.themeId);
        if (!t) return;
        state.themeId = t.id;
        persistState();
        renderEditor();
        renderPreview();
        if (t.pro && !isPro()) {
          showToast(`已切换为「${t.name}」Pro 预览，解锁 ${CFG.earlyBirdPrice} 即可无水印导出`);
        }
      });
    });

    const wmToggle = document.getElementById("removeWatermarkToggle");
    if (wmToggle) {
      wmToggle.addEventListener("change", () => {
        if (!isPro()) {
          wmToggle.checked = false;
          openProModal("去除品牌水印为 Pro 专属权益");
          return;
        }
        state.removeWatermark = wmToggle.checked;
        persistState();
        renderPreview();
      });
    }

    const expJsonBtn = document.getElementById("exportJsonBtn");
    if (expJsonBtn) {
      expJsonBtn.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${state.data.authorName || "YearBento"}-backup.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("JSON 本地存档已导出");
      });
    }

    const impJson = document.getElementById("importJsonFile");
    if (impJson) {
      impJson.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            state.data = { ...state.data, ...parsed };
            persistState();
            renderEditor();
            renderPreview();
            showToast("JSON 存档导入成功");
          } catch (_) {
            showToast("JSON 格式无效，请检查文件");
          }
        };
        reader.readAsText(file);
      });
    }

    const resetBtn = document.getElementById("resetPresetBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const p = PRESETS.find((x) => x.id === state.presetId) || PRESETS[0];
        state.data = clone(p.data);
        persistState();
        renderEditor();
        renderPreview();
        showToast("已恢复当前模板默认内容");
      });
    }
  }

  function syncProUi() {
    const pro = isPro();
    const btn = document.getElementById("proActionBtn");
    const tag = document.getElementById("proStatusTag");
    if (pro) {
      btn.textContent = "✓ Pro 版已激活";
      btn.classList.add("unlocked");
      tag.textContent = window.__YEARBENTO_OFFLINE_PRO__ ? "PRO 离线版" : "PRO";
    } else {
      btn.textContent = `⚡ 解锁 Pro ${CFG.earlyBirdPrice}`;
      btn.classList.remove("unlocked");
      tag.textContent = "FREE";
    }
  }

  function syncModeUi() {
    document.getElementById("modeBentoBtn").classList.toggle("active", state.mode === "bento");
    document.getElementById("modeDeckBtn").classList.toggle("active", state.mode === "deck");
    document.getElementById("slideSwitcher").style.display = state.mode === "deck" ? "inline-flex" : "none";
    document.querySelectorAll(".slide-pill").forEach((pill) => {
      pill.classList.toggle("active", Number(pill.dataset.slide) === state.activeSlide);
    });
  }

  function openModal(id) {
    document.getElementById(id).classList.add("open");
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove("open");
  }

  function openProModal(customMsg) {
    const status = document.getElementById("licenseStatusMsg");
    if (isPro()) {
      status.textContent = "✅ 当前已是 Pro 版，已解锁全部 6 套主题、3x 无水印导出与 HTML 述职演示包！";
      status.style.color = "#34D399";
    } else {
      status.textContent = customMsg || `限时早鸟 ${CFG.earlyBirdPrice}（原价 ${CFG.regularPrice}）：面包多付款后立即自动发货激活码，粘贴即可秒解锁全部权益。`;
      status.style.color = "#FBBF24";
    }
    openModal("proModal");
  }

  async function runExport(scale, allSlides = false) {
    const theme = getTheme();
    const wm = shouldShowWatermark();
    if (state.mode === "bento") {
      const canvas = EXP.renderBentoPosterCanvas(state.data, theme, scale, wm);
      await EXP.downloadCanvasPng(canvas, `${state.data.authorName || "YearBento"}-年度战报-${scale}x.png`);
      showToast(`已导出 ${scale}x 年度 Bento 战报 PNG`);
    } else if (allSlides) {
      for (let i = 0; i < 3; i++) {
        const canvas = EXP.renderDeckSlideCanvas(state.data, theme, i, scale, wm);
        await EXP.downloadCanvasPng(canvas, `${state.data.authorName || "YearBento"}-述职第${i + 1}页-${scale}x.png`);
      }
      showToast("全套 3 页 16:9 高清述职图已导出");
    } else {
      const canvas = EXP.renderDeckSlideCanvas(state.data, theme, state.activeSlide, scale, wm);
      await EXP.downloadCanvasPng(canvas, `${state.data.authorName || "YearBento"}-述职第${state.activeSlide + 1}页-${scale}x.png`);
      showToast(`已导出第 ${state.activeSlide + 1} 页 ${scale}x PNG`);
    }
  }

  function init() {
    loadSavedState();

    // Populate Presets Dropdown
    const sel = document.getElementById("presetSelect");
    sel.innerHTML = PRESETS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("");
    sel.value = state.presetId;
    sel.addEventListener("change", () => {
      const p = PRESETS.find((x) => x.id === sel.value);
      if (!p) return;
      state.presetId = p.id;
      state.mode = p.defaultMode || "deck";
      state.data = clone(p.data);
      persistState();
      syncModeUi();
      renderEditor();
      renderPreview();
      showToast(`已切换模板：${p.label}`);
    });

    // Checkout Links
    const mbdLink = document.getElementById("mbdCheckoutLink");
    const afdianLink = document.getElementById("afdianCheckoutLink");
    if (CFG.checkout.afdianUrl) {
      afdianLink.href = CFG.checkout.afdianUrl;
      afdianLink.style.display = "inline-flex";
    } else {
      afdianLink.style.display = "none";
    }
    if (CFG.checkout.mianbaoduoUrl) {
      mbdLink.href = CFG.checkout.mianbaoduoUrl;
      mbdLink.style.display = "inline-flex";
    } else {
      mbdLink.style.display = "none";
    }

    // Mode Switching
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        persistState();
        syncModeUi();
        renderPreview();
      });
    });

    // Slide Switcher
    document.querySelectorAll(".slide-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.activeSlide = Number(pill.dataset.slide);
        syncModeUi();
        renderPreview();
      });
    });

    // Editor Tabs
    document.querySelectorAll(".tab-btn").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeTab = tab.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((t) => t.classList.toggle("active", t === tab));
        renderEditor();
      });
    });

    // Export Buttons (Free allows 1x PNG for 3:4 Bento or 16:9 Slide 1 on free themes; Pro unlocks all themes, slides 2/3, 3x & HTML5 deck)
    document.getElementById("exportFreePngBtn").addEventListener("click", () => {
      if (!isPro()) {
        const theme = getTheme();
        if (theme.pro) {
          openProModal(`「${theme.name}」为 Pro 高定主题：早鸟 ${CFG.earlyBirdPrice}（原价 ${CFG.regularPrice}）解锁即可无水印导出，或先切换左侧「极简瑞士白 / 暗夜曜石金」免费导出`);
          return;
        }
        if (state.mode === "deck" && state.activeSlide > 0) {
          openProModal(`16:9 完整述职第 ${state.activeSlide + 1} 页导出为 Pro 专属权益（第 1 页总览与 3:4 年度战报支持免费导出）· 早鸟 ${CFG.earlyBirdPrice} 解锁全套 3 页与 HTML5 演示包`);
          return;
        }
      }
      runExport(1, false);
    });
    document.getElementById("exportHdBtn").addEventListener("click", () => {
      if (!isPro()) {
        openProModal("3x 4K 超清无水印导出为 Pro 专属权益");
        return;
      }
      state.removeWatermark = true;
      runExport(3, false);
    });
    document.getElementById("exportAllSlidesBtn").addEventListener("click", () => {
      if (!isPro()) {
        openProModal("一键导出全套 3 页 16:9 述职高清图为 Pro 专属权益");
        return;
      }
      state.mode = "deck";
      state.removeWatermark = true;
      syncModeUi();
      runExport(2, true);
    });
    document.getElementById("exportHtmlDeckBtn").addEventListener("click", () => {
      if (!isPro()) {
        openProModal("导出可离线全屏演示 + 打印 PDF 的 HTML5 述职包为 Pro 专属权益");
        return;
      }
      EXP.generateStandaloneHtmlDeck(state.data, getTheme());
      showToast("独立 HTML5 述职演示包已生成下载");
    });

    // AI Modal
    document.getElementById("aiPromptPreview").value = buildAiPromptTemplate();
    document.getElementById("openAiModalBtn").addEventListener("click", () => openModal("aiModal"));
    document.getElementById("copyAiPromptBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(document.getElementById("aiPromptPreview").value);
        showToast("已复制提示词，快去发给 Kimi / 豆包 / ChatGPT 吧");
      } catch (_) {
        showToast("请手动选中上方提示词复制");
      }
    });
    document.getElementById("applyAiJsonBtn").addEventListener("click", () => {
      const raw = document.getElementById("aiJsonInput").value.trim();
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
      try {
        const parsed = JSON.parse(cleaned);
        if (!parsed || typeof parsed !== "object") throw new Error("invalid");
        state.data = { ...state.data, ...parsed };
        persistState();
        renderEditor();
        renderPreview();
        closeModal("aiModal");
        showToast("AI 数据已成功填入所有 Bento 模块！");
      } catch (_) {
        showToast("JSON 解析失败，请确保完整复制了大括号 {...} 内容");
      }
    });

    // Pro Modal & Activation
    document.getElementById("proActionBtn").addEventListener("click", () => openProModal());
    document.getElementById("activateLicenseBtn").addEventListener("click", () => {
      const key = document.getElementById("licenseKeyInput").value;
      const res = LIC.saveLicenseKey(key);
      const status = document.getElementById("licenseStatusMsg");
      if (res.valid) {
        state.removeWatermark = true;
        persistState();
        syncProUi();
        renderEditor();
        renderPreview();
        status.textContent = "✅ Pro 版激活成功！已解锁全部主题与无水印超清导出。";
        status.style.color = "#34D399";
        showToast("🎉 Pro 版已成功激活！");
      } else {
        status.textContent = `❌ ${res.reason}`;
        status.style.color = "#F87171";
      }
    });

    const verifyOrderCard = document.getElementById("orderVerifyCard");
    if (verifyOrderCard && CFG.checkout.verifyWorkerUrl) {
      verifyOrderCard.style.display = "block";
    }
    const verifyOrderBtn = document.getElementById("verifyOrderBtn");
    if (verifyOrderBtn) {
      verifyOrderBtn.addEventListener("click", async () => {
        const orderId = (document.getElementById("orderIdInput").value || "").trim();
        const status = document.getElementById("licenseStatusMsg");
        const dlWrap = document.getElementById("orderDownloadWrap");
        const dlLink = document.getElementById("proKitDownloadLink");
        if (!orderId) {
          status.textContent = "❌ 请先输入购买后获得的爱发电订单号";
          status.style.color = "#F87171";
          return;
        }
        if (!CFG.checkout.verifyWorkerUrl) {
          status.textContent = "⏳ 自动核单服务配置中，您也可直接输入激活码激活";
          status.style.color = "#FBBF24";
          return;
        }
        verifyOrderBtn.disabled = true;
        verifyOrderBtn.textContent = "核验中...";
        try {
          const url = `${CFG.checkout.verifyWorkerUrl}?provider=afdian&order_id=${encodeURIComponent(orderId)}`;
          const resp = await fetch(url);
          const data = await resp.json();
          if (data && data.ok && data.key) {
            LIC.saveLicenseKey(data.key);
            document.getElementById("licenseKeyInput").value = data.key;
            state.removeWatermark = true;
            persistState();
            syncProUi();
            renderEditor();
            renderPreview();
            status.textContent = `✅ 核单成功！已自动签发专属激活码 ${data.key} 并解锁全部 Pro 权益！`;
            status.style.color = "#34D399";
            if (data.downloadUrl && dlWrap && dlLink) {
              dlLink.href = data.downloadUrl;
              dlWrap.style.display = "block";
            }
            showToast("🎉 订单核验通过，Pro 已秒激活！");
          } else {
            status.textContent = `❌ ${(data && data.error) || "订单尚未完成或未找到"}`;
            status.style.color = "#F87171";
          }
        } catch (_) {
          status.textContent = "❌ 核单网络请求失败，请稍后重试";
          status.style.color = "#F87171";
        } finally {
          verifyOrderBtn.disabled = false;
          verifyOrderBtn.textContent = "核单解锁";
        }
      });
    }

    // Close Modal Buttons
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
    });

    syncProUi();
    syncModeUi();
    renderEditor();
    renderPreview();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

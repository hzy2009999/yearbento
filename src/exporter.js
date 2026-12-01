// Zero-Dependency High-DPI Canvas 2D & Standalone HTML Deck Exporter
window.YearBentoExporter = (function () {
  const FONT_STACK = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  function font(weight, size) {
    return `${weight} ${size}px ${FONT_STACK}`;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fillCard(ctx, x, y, w, h, r, fill, stroke) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    ctx.restore();
  }

  function wrapTextLines(ctx, text, maxWidth, maxLines) {
    const raw = String(text || "").replace(/\r/g, "");
    if (!raw) return [""];
    const lines = [];
    const paragraphs = raw.split("\n");
    for (const para of paragraphs) {
      let current = "";
      for (const ch of para) {
        const test = current + ch;
        if (ctx.measureText(test).width > maxWidth && current.length > 0) {
          lines.push(current);
          current = ch;
          if (maxLines && lines.length >= maxLines) {
            const last = lines[maxLines - 1];
            lines[maxLines - 1] = last.slice(0, Math.max(0, last.length - 1)) + "…";
            return lines;
          }
        } else {
          current = test;
        }
      }
      if (current) {
        lines.push(current);
        if (maxLines && lines.length >= maxLines) {
          return lines.slice(0, maxLines);
        }
      }
    }
    return lines.length ? lines : [""];
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const lines = wrapTextLines(ctx, text, maxWidth, maxLines);
    lines.forEach((line, i) => {
      ctx.fillText(line, x, y + i * lineHeight);
    });
    return lines.length * lineHeight;
  }

  function drawPill(ctx, text, x, y, bg, color, padX = 14, height = 30, fontSize = 14) {
    ctx.save();
    ctx.font = font(600, fontSize);
    const tw = ctx.measureText(text).width;
    const w = tw + padX * 2;
    fillCard(ctx, x, y, w, height, height / 2, bg, null);
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + padX, y + height / 2 + 1);
    ctx.restore();
    return w;
  }

  function drawBackdrop(ctx, w, h, theme) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.canvasBgTop);
    grad.addColorStop(1, theme.canvasBgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    const glow1 = ctx.createRadialGradient(w * 0.85, h * 0.1, 10, w * 0.85, h * 0.1, w * 0.45);
    glow1.addColorStop(0, theme.isDark ? "rgba(255,255,255,0.06)" : "rgba(37,99,235,0.06)");
    glow1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, w, h);

    const glow2 = ctx.createRadialGradient(w * 0.12, h * 0.88, 10, w * 0.12, h * 0.88, w * 0.42);
    glow2.addColorStop(0, theme.accentSoft);
    glow2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function drawRadar(ctx, cx, cy, radius, radarItems, theme) {
    const items = (radarItems || []).slice(0, 5);
    while (items.length < 5) items.push({ axis: "维度", score: 80 });
    const count = items.length;
    ctx.save();

    // Concentric rings
    for (let ring = 1; ring <= 4; ring++) {
      const r = (radius * ring) / 4;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = theme.cardBorder;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Spokes
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.strokeStyle = theme.cardBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Data polygon
    ctx.beginPath();
    items.forEach((item, i) => {
      const val = Math.max(10, Math.min(100, Number(item.score) || 0)) / 100;
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      const px = cx + Math.cos(angle) * radius * val;
      const py = cy + Math.sin(angle) * radius * val;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = theme.chartFill;
    ctx.fill();
    ctx.strokeStyle = theme.chartStroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dots & Labels
    ctx.font = font(600, 14);
    ctx.textBaseline = "middle";
    items.forEach((item, i) => {
      const val = Math.max(10, Math.min(100, Number(item.score) || 0)) / 100;
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      const px = cx + Math.cos(angle) * radius * val;
      const py = cy + Math.sin(angle) * radius * val;

      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = theme.chartStroke;
      ctx.fill();

      const lx = cx + Math.cos(angle) * (radius + 26);
      const ly = cy + Math.sin(angle) * (radius + 22);
      ctx.fillStyle = theme.textSecondary;
      ctx.textAlign = Math.cos(angle) > 0.25 ? "left" : Math.cos(angle) < -0.25 ? "right" : "center";
      ctx.fillText(`${item.axis} ${item.score}`, lx, ly);
    });
    ctx.restore();
  }

  function drawRhythmBars(ctx, x, y, w, h, rhythm, theme) {
    const vals = (rhythm || []).slice(0, 12);
    while (vals.length < 12) vals.push(60);
    const gap = 8;
    const barW = (w - gap * 11) / 12;
    ctx.save();
    vals.forEach((v, i) => {
      const pct = Math.max(8, Math.min(100, Number(v) || 0)) / 100;
      const bh = Math.max(10, (h - 24) * pct);
      const bx = x + i * (barW + gap);
      const by = y + (h - 24) - bh;
      fillCard(ctx, bx, y, barW, h - 24, 5, theme.cardMutedBg, null);
      fillCard(ctx, bx, by, barW, bh, 5, i >= 9 ? theme.accent : theme.chartStroke, null);
      ctx.fillStyle = theme.textMuted;
      ctx.font = font(500, 12);
      ctx.textAlign = "center";
      ctx.fillText(`${i + 1}月`, bx + barW / 2, y + h - 8);
    });
    ctx.restore();
  }

  function drawFooter(ctx, w, h, pad, data, theme, showWatermark) {
    ctx.save();
    ctx.font = font(500, 14);
    ctx.fillStyle = theme.textMuted;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(`${data.authorName || ""} · ${data.period || ""}`, pad, h - 28);
    ctx.textAlign = "right";
    if (showWatermark) {
      ctx.fillText("Generated with 年迹 YearBento · 免费版", w - pad, h - 28);
    } else {
      ctx.fillText(`${data.badge || "2026 年度报告"}`, w - pad, h - 28);
    }
    ctx.restore();
  }

  // Render 3:4 Vertical Bento Poster (1080 x 1440 logical)
  function renderBentoPosterCanvas(data, theme, scale = 1, showWatermark = true) {
    const W = 1080;
    const H = 1440;
    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    drawBackdrop(ctx, W, H, theme);
    const pad = 44;
    const innerW = W - pad * 2;
    let y = 40;

    // 1. Hero Card
    const heroH = 228;
    fillCard(ctx, pad, y, innerW, heroH, 24, theme.cardBg, theme.cardBorder);
    drawPill(ctx, data.badge || "2026 年度复盘", pad + 28, y + 26, theme.accentSoft, theme.accentText, 14, 30, 14);

    // Annual Keyword Stamp on right
    fillCard(ctx, pad + innerW - 144, y + 24, 116, 116, 20, theme.highlightCardBg, null);
    ctx.fillStyle = theme.highlightCardText;
    ctx.font = font(500, 13);
    ctx.textAlign = "center";
    ctx.fillText("年度关键词", pad + innerW - 86, y + 52);
    ctx.font = font(800, 36);
    ctx.fillText((data.annualWord || "破局").slice(0, 3), pad + innerW - 86, y + 102);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = theme.textPrimary;
    ctx.font = font(800, 34);
    drawWrappedText(ctx, data.title || "2026 年度复盘与成长战报", pad + 28, y + 70, innerW - 190, 44, 2);

    ctx.fillStyle = theme.textSecondary;
    ctx.font = font(500, 16);
    ctx.fillText(`${data.authorName || ""}  |  ${data.authorRole || ""}`, pad + 28, y + 174);
    y += heroH + 18;

    // 2. 4 KPI Bento Row
    const kpiGap = 14;
    const kpiW = (innerW - kpiGap * 3) / 4;
    const kpiH = 148;
    (data.kpis || []).slice(0, 4).forEach((kpi, i) => {
      const kx = pad + i * (kpiW + kpiGap);
      fillCard(ctx, kx, y, kpiW, kpiH, 20, theme.cardBg, theme.cardBorder);
      ctx.fillStyle = theme.textMuted;
      ctx.font = font(600, 14);
      ctx.textBaseline = "top";
      drawWrappedText(ctx, kpi.label, kx + 18, y + 18, kpiW - 36, 18, 1);

      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(800, 30);
      ctx.fillText(String(kpi.value || ""), kx + 18, y + 48);

      drawPill(ctx, kpi.delta || "", kx + 18, y + 90, theme.accentSoft, theme.accentText, 10, 24, 12);

      // Progress bar
      const barY = y + kpiH - 18;
      fillCard(ctx, kx + 18, barY, kpiW - 36, 6, 3, theme.cardMutedBg, null);
      const pct = Math.max(8, Math.min(100, Number(kpi.progress) || 75)) / 100;
      fillCard(ctx, kx + 18, barY, (kpiW - 36) * pct, 6, 3, theme.accent, null);
    });
    y += kpiH + 18;

    // 3. Middle Row: Left Projects (60%) + Right Radar & Quote (40%)
    const midH = 440;
    const leftW = Math.round(innerW * 0.58);
    const rightW = innerW - leftW - 18;

    fillCard(ctx, pad, y, leftW, midH, 22, theme.cardBg, theme.cardBorder);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = font(700, 20);
    ctx.textBaseline = "top";
    ctx.fillText("核心战绩与高光突破", pad + 24, y + 22);

    (data.projects || []).slice(0, 3).forEach((proj, idx) => {
      const py = y + 62 + idx * 122;
      fillCard(ctx, pad + 20, py, leftW - 40, 110, 16, theme.cardMutedBg, theme.cardBorder);
      drawPill(ctx, proj.tag || "核心项目", pad + 34, py + 12, theme.tagBg, theme.tagText, 10, 22, 12);
      ctx.fillStyle = theme.accentText;
      ctx.font = font(700, 13);
      ctx.textAlign = "right";
      ctx.fillText(proj.impact || "", pad + leftW - 34, py + 17);

      ctx.textAlign = "left";
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 17);
      drawWrappedText(ctx, proj.name, pad + 34, py + 42, leftW - 68, 22, 1);

      ctx.fillStyle = theme.textSecondary;
      ctx.font = font(400, 14);
      drawWrappedText(ctx, proj.detail, pad + 34, py + 68, leftW - 68, 19, 2);
    });

    // Right column: Radar + Quote
    const rx = pad + leftW + 18;
    const radarH = 290;
    fillCard(ctx, rx, y, rightW, radarH, 22, theme.cardBg, theme.cardBorder);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = font(700, 18);
    ctx.fillText("多维能力雷达", rx + 22, y + 20);
    drawRadar(ctx, rx + rightW / 2, y + 174, 62, data.radar, theme);

    const quoteY = y + radarH + 16;
    const quoteH = midH - radarH - 16;
    fillCard(ctx, rx, quoteY, rightW, quoteH, 22, theme.highlightCardBg, null);
    ctx.fillStyle = theme.highlightCardText;
    ctx.font = font(600, 13);
    ctx.fillText("YEARLY MOTTO", rx + 22, quoteY + 18);
    ctx.font = font(500, 15);
    drawWrappedText(ctx, `“${data.quote || ""}”`, rx + 22, quoteY + 44, rightW - 44, 23, 3);
    y += midH + 18;

    // 4. Timeline & 12-Month Rhythm Row
    const timeH = 200;
    const tlW = Math.round(innerW * 0.56);
    const rhyW = innerW - tlW - 18;
    fillCard(ctx, pad, y, tlW, timeH, 22, theme.cardBg, theme.cardBorder);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = font(700, 18);
    ctx.fillText("四季成长轨迹", pad + 24, y + 20);
    (data.timeline || []).slice(0, 4).forEach((item, i) => {
      const colW = (tlW - 48) / 4;
      const tx = pad + 24 + i * colW;
      drawPill(ctx, item.q, tx, y + 58, theme.accentSoft, theme.accentText, 10, 24, 12);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 15);
      drawWrappedText(ctx, item.title, tx, y + 92, colW - 10, 20, 1);
      ctx.fillStyle = theme.textSecondary;
      ctx.font = font(400, 13);
      drawWrappedText(ctx, item.desc, tx, y + 118, colW - 10, 18, 3);
    });

    fillCard(ctx, pad + tlW + 18, y, rhyW, timeH, 22, theme.cardBg, theme.cardBorder);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = font(700, 18);
    ctx.fillText("12 个月投入节律", pad + tlW + 40, y + 20);
    drawRhythmBars(ctx, pad + tlW + 40, y + 58, rhyW - 44, 122, data.rhythm, theme);
    y += timeH + 18;

    // 5. Bottom Row: 2027 OKR + Tags
    const botH = 248;
    fillCard(ctx, pad, y, innerW, botH, 22, theme.cardBg, theme.cardBorder);
    ctx.fillStyle = theme.textPrimary;
    ctx.font = font(700, 19);
    ctx.fillText("2027 关键规划 OKR", pad + 24, y + 22);

    const okrW = (innerW - 48 - 28) / 3;
    (data.okrs2027 || []).slice(0, 3).forEach((okr, i) => {
      const ox = pad + 24 + i * (okrW + 14);
      fillCard(ctx, ox, y + 58, okrW, 118, 16, theme.cardMutedBg, theme.cardBorder);
      ctx.fillStyle = theme.accentText;
      ctx.font = font(700, 13);
      ctx.fillText(`0${i + 1}`, ox + 16, y + 72);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 15);
      drawWrappedText(ctx, okr.title, ox + 16, y + 94, okrW - 32, 20, 1);
      ctx.fillStyle = theme.textSecondary;
      ctx.font = font(400, 13);
      drawWrappedText(ctx, okr.detail, ox + 16, y + 120, okrW - 32, 18, 2);
    });

    // Tags strip
    let chipX = pad + 24;
    (data.chips || []).slice(0, 5).forEach((chip) => {
      if (chipX > W - pad - 140) return;
      const cw = drawPill(ctx, `# ${chip}`, chipX, y + 194, theme.tagBg, theme.tagText, 12, 28, 13);
      chipX += cw + 10;
    });

    drawFooter(ctx, W, H, pad, data, theme, showWatermark);
    return canvas;
  }

  // Render 16:9 Slide (1920 x 1080 logical), slideIndex: 0 | 1 | 2
  function renderDeckSlideCanvas(data, theme, slideIndex = 0, scale = 1, showWatermark = true) {
    const W = 1920;
    const H = 1080;
    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    drawBackdrop(ctx, W, H, theme);
    const pad = 72;
    const innerW = W - pad * 2;

    // Shared slide header
    drawPill(ctx, data.badge || "2026 年度述职", pad, 46, theme.accentSoft, theme.accentText, 16, 34, 15);
    ctx.fillStyle = theme.textMuted;
    ctx.font = font(600, 16);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(`SLIDE 0${slideIndex + 1} / 03`, W - pad, 63);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    if (slideIndex === 0) {
      // Slide 1: Executive Overview + 4 KPIs + 12-Month Rhythm + Annual Word
      fillCard(ctx, pad, 102, innerW, 250, 28, theme.cardBg, theme.cardBorder);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(800, 48);
      drawWrappedText(ctx, data.title, pad + 42, 136, innerW - 320, 62, 2);

      ctx.fillStyle = theme.textSecondary;
      ctx.font = font(500, 22);
      ctx.fillText(`${data.authorName} · ${data.authorRole} · ${data.period}`, pad + 42, 280);

      fillCard(ctx, W - pad - 220, 128, 184, 196, 24, theme.highlightCardBg, null);
      ctx.fillStyle = theme.highlightCardText;
      ctx.font = font(500, 16);
      ctx.textAlign = "center";
      ctx.fillText("年度关键词", W - pad - 128, 164);
      ctx.font = font(800, 56);
      ctx.fillText((data.annualWord || "破局").slice(0, 3), W - pad - 128, 212);
      ctx.textAlign = "left";

      // 4 KPI Cards
      const kpiGap = 24;
      const kpiW = (innerW - kpiGap * 3) / 4;
      (data.kpis || []).slice(0, 4).forEach((kpi, i) => {
        const kx = pad + i * (kpiW + kpiGap);
        fillCard(ctx, kx, 382, kpiW, 240, 24, theme.cardBg, theme.cardBorder);
        ctx.fillStyle = theme.textMuted;
        ctx.font = font(600, 19);
        ctx.fillText(kpi.label, kx + 28, 414);
        ctx.fillStyle = theme.textPrimary;
        ctx.font = font(800, 48);
        ctx.fillText(String(kpi.value || ""), kx + 28, 458);
        drawPill(ctx, kpi.delta || "", kx + 28, 532, theme.accentSoft, theme.accentText, 14, 32, 15);
        fillCard(ctx, kx + 28, 588, kpiW - 56, 10, 5, theme.cardMutedBg, null);
        const pct = Math.max(8, Math.min(100, Number(kpi.progress) || 80)) / 100;
        fillCard(ctx, kx + 28, 588, (kpiW - 56) * pct, 10, 5, theme.accent, null);
      });

      // Bottom split: Quote + 12-Month Rhythm
      const qW = Math.round(innerW * 0.38);
      fillCard(ctx, pad, 652, qW, 330, 24, theme.highlightCardBg, null);
      ctx.fillStyle = theme.highlightCardText;
      ctx.font = font(600, 16);
      ctx.fillText("核心复盘洞察", pad + 32, 686);
      ctx.font = font(600, 26);
      drawWrappedText(ctx, `“${data.quote}”`, pad + 32, 732, qW - 64, 40, 5);

      const rX = pad + qW + 24;
      const rW = innerW - qW - 24;
      fillCard(ctx, rX, 652, rW, 330, 24, theme.cardBg, theme.cardBorder);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 22);
      ctx.fillText("全年 12 个月投入与产出节律", rX + 32, 686);
      drawRhythmBars(ctx, rX + 32, 738, rW - 64, 214, data.rhythm, theme);
    } else if (slideIndex === 1) {
      // Slide 2: Core Projects + Q1-Q4 Timeline
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(800, 40);
      ctx.fillText("核心项目战绩与四季里程碑", pad, 102);

      const pGap = 24;
      const pW = (innerW - pGap * 2) / 3;
      (data.projects || []).slice(0, 3).forEach((proj, i) => {
        const px = pad + i * (pW + pGap);
        fillCard(ctx, px, 174, pW, 430, 26, theme.cardBg, theme.cardBorder);
        drawPill(ctx, proj.tag || "核心战役", px + 30, 206, theme.tagBg, theme.tagText, 14, 30, 14);
        ctx.fillStyle = theme.textPrimary;
        ctx.font = font(800, 28);
        drawWrappedText(ctx, proj.name, px + 30, 258, pW - 60, 38, 2);

        fillCard(ctx, px + 30, 356, pW - 60, 62, 14, theme.accentSoft, null);
        ctx.fillStyle = theme.accentText;
        ctx.font = font(700, 22);
        ctx.fillText(proj.impact || "", px + 48, 376);

        ctx.fillStyle = theme.textSecondary;
        ctx.font = font(400, 20);
        drawWrappedText(ctx, proj.detail, px + 30, 444, pW - 60, 32, 4);
      });

      fillCard(ctx, pad, 636, innerW, 346, 26, theme.cardBg, theme.cardBorder);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 24);
      ctx.fillText("年度关键时间线", pad + 36, 668);

      const tGap = 24;
      const tW = (innerW - 72 - tGap * 3) / 4;
      (data.timeline || []).slice(0, 4).forEach((item, i) => {
        const tx = pad + 36 + i * (tW + tGap);
        fillCard(ctx, tx, 722, tW, 224, 18, theme.cardMutedBg, theme.cardBorder);
        drawPill(ctx, item.q, tx + 20, 742, theme.accentSoft, theme.accentText, 14, 28, 14);
        ctx.fillStyle = theme.textPrimary;
        ctx.font = font(700, 22);
        drawWrappedText(ctx, item.title, tx + 20, 788, tW - 40, 28, 1);
        ctx.fillStyle = theme.textSecondary;
        ctx.font = font(400, 18);
        drawWrappedText(ctx, item.desc, tx + 20, 828, tW - 40, 27, 3);
      });
    } else {
      // Slide 3: Radar + Keywords + 2027 OKR Matrix
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(800, 40);
      ctx.fillText("能力模型沉淀与 2027 战略 OKR", pad, 102);

      const leftW = 700;
      fillCard(ctx, pad, 174, leftW, 808, 26, theme.cardBg, theme.cardBorder);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 24);
      ctx.fillText("五维能力评估雷达", pad + 34, 208);
      drawRadar(ctx, pad + leftW / 2, 470, 180, data.radar, theme);

      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 20);
      ctx.fillText("年度高光标签", pad + 34, 738);
      let cx = pad + 34;
      let cy = 782;
      (data.chips || []).forEach((chip) => {
        ctx.font = font(600, 16);
        const estW = ctx.measureText(`# ${chip}`).width + 32;
        if (cx + estW > pad + leftW - 34) {
          cx = pad + 34;
          cy += 48;
        }
        if (cy < 920) {
          const w = drawPill(ctx, `# ${chip}`, cx, cy, theme.tagBg, theme.tagText, 14, 36, 15);
          cx += w + 12;
        }
      });

      const rightX = pad + leftW + 28;
      const rightW = innerW - leftW - 28;
      fillCard(ctx, rightX, 174, rightW, 808, 26, theme.cardBg, theme.cardBorder);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = font(700, 26);
      ctx.fillText("2027 重点突破目标（OKR）", rightX + 36, 208);

      (data.okrs2027 || []).slice(0, 3).forEach((okr, i) => {
        const oy = 274 + i * 226;
        fillCard(ctx, rightX + 36, oy, rightW - 72, 198, 20, theme.cardMutedBg, theme.cardBorder);
        drawPill(ctx, `OKR 0${i + 1}`, rightX + 60, oy + 24, theme.accentSoft, theme.accentText, 14, 30, 14);
        ctx.fillStyle = theme.textPrimary;
        ctx.font = font(800, 26);
        drawWrappedText(ctx, okr.title, rightX + 60, oy + 72, rightW - 120, 34, 1);
        ctx.fillStyle = theme.textSecondary;
        ctx.font = font(400, 20);
        drawWrappedText(ctx, okr.detail, rightX + 60, oy + 118, rightW - 120, 30, 2);
      });
    }

    drawFooter(ctx, W, H, pad, data, theme, showWatermark);
    return canvas;
  }

  function downloadCanvasPng(canvas, filename) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        resolve(blob);
      }, "image/png");
    });
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function generateStandaloneHtmlDeck(data, theme) {
    const slides = [0, 1, 2].map((idx) => {
      const c = renderDeckSlideCanvas(data, theme, idx, 1, false);
      return c.toDataURL("image/png");
    });

    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(data.title)} — ${escapeHtml(data.authorName)} 年度述职演示</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0B0E14; color: #F8FAFC; font-family: "Microsoft YaHei", "PingFang SC", sans-serif; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; }
  .stage { width: 100vw; height: calc(100vh - 64px); display: flex; align-items: center; justify-content: center; padding: 20px; }
  .slide-img { max-width: 100%; max-height: 100%; aspect-ratio: 16 / 9; border-radius: 14px; box-shadow: 0 24px 80px rgba(0,0,0,0.55); display: none; }
  .slide-img.active { display: block; }
  .bar { height: 64px; display: flex; align-items: center; gap: 14px; font-size: 14px; color: #CBD5E1; }
  button { background: #1E293B; color: #F8FAFC; border: 1px solid #334155; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; }
  button:hover { background: #334155; }
  @media print {
    body { background: #fff; height: auto; overflow: visible; display: block; }
    .bar { display: none; }
    .stage { height: auto; display: block; padding: 0; }
    .slide-img { display: block !important; width: 100%; max-height: none; border-radius: 0; box-shadow: none; page-break-after: always; }
    @page { size: landscape; margin: 0; }
  }
</style>
</head>
<body>
  <div class="stage">
    ${slides.map((src, i) => `<img class="slide-img ${i === 0 ? "active" : ""}" src="${src}" alt="Slide ${i + 1}" />`).join("")}
  </div>
  <div class="bar">
    <button onclick="prev()">← 上一页</button>
    <span id="counter">1 / 3</span>
    <button onclick="next()">下一页 →</button>
    <button onclick="toggleFs()">全屏演示</button>
    <button onclick="window.print()">打印 / 导出 PDF</button>
  </div>
  <script>
    let cur = 0;
    const imgs = document.querySelectorAll('.slide-img');
    function show(i) {
      cur = (i + imgs.length) % imgs.length;
      imgs.forEach((el, idx) => el.classList.toggle('active', idx === cur));
      document.getElementById('counter').textContent = (cur + 1) + ' / ' + imgs.length;
    }
    function next() { show(cur + 1); }
    function prev() { show(cur - 1); }
    function toggleFs() { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') next();
      if (e.key === 'ArrowLeft') prev();
    });
  <` + `/script>
</body>
</html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(data.authorName || "YearBento")}-2026述职演示包.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    renderBentoPosterCanvas,
    renderDeckSlideCanvas,
    downloadCanvasPng,
    generateStandaloneHtmlDeck
  };
})();

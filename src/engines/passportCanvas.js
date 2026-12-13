/**
 * 1080x1920 Stealth Lock-Screen Safety Passport Canvas Renderer
 */

export const PASSPORT_THEMES = {
  "minimal-dark": { bg: "#0f172a", card: "#1e293b", text: "#f8fafc", muted: "#94a3b8", accent: "#2dd4bf" },
  "calm-botanical": { bg: "#f0f5f2", card: "#ffffff", text: "#1e293b", muted: "#475569", accent: "#0f766e" },
  "stealth-study": { bg: "#18181b", card: "#27272a", text: "#f4f4f5", muted: "#a1a1aa", accent: "#a78bfa" }
};

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let line = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  lines.push(line);
  return lines;
}

export function renderSafetyPassportPng(
  canvas,
  {
    theme = "minimal-dark",
    stealthMode = true,
    earlySign = "Racing thoughts / skipping sleep",
    fastCalm = "Cold water + 6 slow exhales",
    safePerson1 = "Ananya",
    safePerson2 = "Rohan",
    helpline = "14416"
  } = {}
) {
  const palette = PASSPORT_THEMES[theme] || PASSPORT_THEMES["minimal-dark"];
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.strokeStyle = palette.accent;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(880, 320, 260, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(180, 1620, 220, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const cards = stealthMode
    ? [
        { k: "01 · PAUSE CUE", v: earlySign },
        { k: "02 · RESET", v: fastCalm },
        { k: "03 · CHECK-IN", v: [safePerson1, safePerson2].filter(Boolean).join("  ·  ") },
        { k: "04 · LINE", v: `${helpline} (24x7)` }
      ]
    : [
        { k: "EARLY WARNING SIGN", v: earlySign },
        { k: "WHAT CALMS ME FAST", v: fastCalm },
        { k: "MY SAFE PEOPLE", v: [safePerson1, safePerson2].filter(Boolean).join("  ·  ") },
        { k: "VERIFIED 24x7 HELPLINE (TELE-MANAS)", v: `${helpline} · Free & Confidential` }
      ];

  let y = 560;
  for (const item of cards) {
    ctx.fillStyle = palette.card;
    ctx.beginPath();
    ctx.roundRect(96, y, 888, 220, 28);
    ctx.fill();

    ctx.fillStyle = palette.accent;
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(item.k, 144, y + 64);

    ctx.fillStyle = palette.text;
    ctx.font = "500 38px system-ui, -apple-system, sans-serif";
    const wrapped = wrapLines(ctx, item.v, 792).slice(0, 2);
    wrapped.forEach((ln, idx) => {
      ctx.fillText(ln, 144, y + 128 + idx * 52);
    });

    y += 260;
  }

  ctx.fillStyle = palette.muted;
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    stealthMode ? "Focus & Balance · Offline Card" : "MindBridge · Personal Safety Plan (Offline)",
    96,
    1780
  );

  return canvas.toDataURL("image/png");
}

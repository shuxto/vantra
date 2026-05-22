/* ── Decorative candlestick rows (hero + final CTA backgrounds) ──────── */
export function renderCandles(targetId: string, count: number): void {
  const el = document.getElementById(targetId);
  if (!el) return;

  let html = '';
  for (let i = 0; i < count; i++) {
    const up     = Math.random() > 0.42;
    const range  = 8 + Math.random() * 36;
    const bodyH  = 4 + Math.random() * range;
    const wickT  = Math.random() * 10;
    const wickB  = Math.random() * 10;
    const top    = 50 + Math.sin(i * 0.4) * 60 + (Math.random() - 0.5) * 30;

    html += `<div class="candle ${up ? '' : 'down'}" style="height:${bodyH + wickT + wickB}px;transform:translateY(${top}px);">
      <div class="wick" style="height:${wickT}px"></div>
      <div class="body" style="height:${bodyH}px"></div>
      <div class="wick" style="height:${wickB}px"></div>
    </div>`;
  }
  el.innerHTML = html;
}

/* ── Mini candle bars inside the execution video card ───────────────── */
export function renderMiniCandles(targetId: string, count: number): void {
  const el = document.getElementById(targetId);
  if (!el) return;

  let html = '';
  for (let i = 0; i < count; i++) {
    const up = Math.random() > 0.4;
    const h  = 30 + Math.random() * 55;
    html += `<div class="vc ${up ? 'up' : 'dn'}" style="height:${h}%"></div>`;
  }
  el.innerHTML = html;
}

/* ── Full SVG candlestick chart (dashboard panel) ───────────────────── */
export function renderCandleChart(targetId: string): void {
  const svg = document.getElementById(targetId) as SVGSVGElement | null;
  if (!svg) return;

  const W = 560, H = 220, n = 52;
  const cw = W / n - 1.5;

  let html = `<defs>
    <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f0b85a" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#f0b85a" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

  for (let i = 0; i < 5; i++) {
    const y = (i + 1) * (H / 6);
    html += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(255,180,90,0.05)" stroke-width="1"/>`;
  }

  const pts: number[] = [];
  let p = 110;
  for (let i = 0; i < n; i++) { p += (Math.random() - 0.48) * 8; pts.push(p); }

  const minP  = Math.min(...pts) - 10;
  const maxP  = Math.max(...pts) + 10;
  const scale = (v: number) => H - ((v - minP) / (maxP - minP)) * H;

  let line = '';
  pts.forEach((v, i) => { line += (i ? 'L' : 'M') + (i * (W / n) + cw / 2) + ',' + scale(v) + ' '; });
  html += `<path d="${line}" fill="none" stroke="rgba(240,184,90,0.18)" stroke-width="1"/>`;

  for (let i = 0; i < n; i++) {
    const open  = pts[i] + (Math.random() - 0.5) * 4;
    const close = pts[i] + (Math.random() - 0.5) * 4;
    const high  = Math.max(open, close) + Math.random() * 4;
    const low   = Math.min(open, close) - Math.random() * 4;
    const up    = close > open;
    const x     = i * (W / n);
    const yO = scale(open), yC = scale(close), yH = scale(high), yL = scale(low);
    const yTop = Math.min(yO, yC), yBot = Math.max(yO, yC);
    const color = up ? '#7fd99a' : '#e07a55';

    html += `<line x1="${x + cw / 2}" y1="${yH}" x2="${x + cw / 2}" y2="${yL}" stroke="${color}" stroke-width="1" opacity="0.85"/>`;
    html += `<rect x="${x}" y="${yTop}" width="${cw}" height="${Math.max(1, yBot - yTop)}" fill="${color}" opacity="0.92"/>`;
  }

  html += `<line x1="${W * 0.72}" y1="0" x2="${W * 0.72}" y2="${H}" stroke="#f0b85a" stroke-width="1" stroke-dasharray="2 3" opacity="0.55"/>`;
  html += `<line x1="0" y1="${H * 0.42}" x2="${W}" y2="${H * 0.42}" stroke="#f0b85a" stroke-width="1" stroke-dasharray="2 3" opacity="0.55"/>`;

  svg.innerHTML = html;
}

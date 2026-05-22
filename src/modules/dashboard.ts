interface OHLC {
  open: number;
  high: number;
  low: number;
  close: number;
  x: number;
  y: number;
}

interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

type Asset = 'BTC' | 'ETH' | 'SOL' | 'XAU';

// Active states
let activeAsset: Asset = 'BTC';
let activeTimeframe: '1H' | '1D' | '1W' | '1M' | '1Y' = '1H';

// Track whether we've received the first real price for each asset
const initialPriceReceived: Record<Asset, boolean> = {
  BTC: false, ETH: false, SOL: false, XAU: false,
};

// Ticker states
const prices: Record<Asset, number> = {
  BTC: 62910,
  ETH: 3184,
  SOL: 148.92,
  XAU: 2341.20,
};

const changes: Record<Asset, number> = {
  BTC: 2.41,
  ETH: 1.18,
  SOL: -0.84,
  XAU: 3.10,
};

// Holdings configuration (quantity and entry cost basis)
const HOLDINGS: Record<Asset, { qty: number; entry: number }> = {
  BTC: { qty: 0.42, entry: 58090 },
  ETH: { qty: 2.5, entry: 3002.50 },
  SOL: { qty: 12, entry: 126.62 },
  XAU: { qty: 12, entry: 2270.00 }
};

// Configuration of points and vols for mockup price generation on line chart
const CONFIGS: Record<'1H' | '1D' | '1W' | '1M' | '1Y', { points: number; vol: number; label: string }> = {
  '1H': { points: 24, vol: 0.0004, label: '1 Hour' },
  '1D': { points: 30, vol: 0.0018, label: '24 Hours' },
  '1W': { points: 40, vol: 0.0045, label: '7 Days' },
  '1M': { points: 48, vol: 0.009, label: '30 Days' },
  '1Y': { points: 60, vol: 0.022, label: '1 Year' },
};

// Line chart points
let currentPoints: OHLC[] = [];

// Candlestick history
let candleHistory: Candle[] = [];
const numCandles = 52;

function initCandleHistory(): void {
  candleHistory = [];
  let p = prices[activeAsset];
  
  // Generate historical candles walking backwards
  for (let i = 0; i < numCandles; i++) {
    // Volatility multiplier based on asset
    let volMult = 0.002;
    if (activeAsset === 'XAU') volMult = 0.0005;
    else if (activeAsset === 'ETH') volMult = 0.0025;
    else if (activeAsset === 'SOL') volMult = 0.0035;

    const change = (Math.random() - 0.495) * (p * volMult);
    const close = p;
    const open = p - change;
    const noise = Math.abs(change) * 0.5 + p * (volMult * 0.25);
    const high = Math.max(open, close) + Math.random() * noise;
    const low = Math.min(open, close) - Math.random() * noise;
    const volume = Math.floor(50000 + Math.random() * 200000);
    
    candleHistory.push({ open, high, low, close, volume });
    p = open;
  }
  candleHistory.reverse();
}

function updateCandleOverlayTable(candle: Candle): void {
  const table = document.getElementById('dash-candle-table');
  if (!table) return;
  
  const elO = table.querySelector('.val-o');
  const elH = table.querySelector('.val-h');
  const elL = table.querySelector('.val-l');
  const elC = table.querySelector('.val-c');
  const elV = table.querySelector('.val-v');
  
  const decDigits = activeAsset === 'XAU' ? 2 : (activeAsset === 'SOL' ? 2 : 0);
  const f = (num: number) => num.toLocaleString('en-US', { minimumFractionDigits: decDigits, maximumFractionDigits: decDigits });
  
  if (elO) elO.textContent = f(candle.open);
  if (elH) {
    elH.textContent = f(candle.high);
    elH.className = 'val-h ' + (candle.close >= candle.open ? 'up' : 'down');
  }
  if (elL) {
    elL.textContent = f(candle.low);
    elL.className = 'val-l ' + (candle.close >= candle.open ? 'up' : 'down');
  }
  if (elC) {
    elC.textContent = f(candle.close);
    elC.className = 'val-c ' + (candle.close >= candle.open ? 'up' : 'down');
  }
  
  if (elV) {
    const vol = candle.volume;
    if (vol >= 1000000) {
      elV.textContent = (vol / 1000000).toFixed(2) + 'M';
    } else if (vol >= 1000) {
      elV.textContent = (vol / 1000).toFixed(1) + 'K';
    } else {
      elV.textContent = vol.toString();
    }
  }
}

function drawCandleChart(): void {
  const svg = document.getElementById('candleChart') as SVGSVGElement | null;
  if (!svg || candleHistory.length === 0) return;
  
  const W = 560;
  const H = 220;
  const n = candleHistory.length;
  const cw = W / n - 1.5;
  
  const highs = candleHistory.map(c => c.high);
  const lows = candleHistory.map(c => c.low);
  const minP = Math.min(...lows) * 0.9995;
  const maxP = Math.max(...highs) * 1.0005;
  const range = maxP - minP;
  
  const scale = (v: number) => range > 0 ? H - ((v - minP) / range) * H : H / 2;
  
  let html = `<defs>
    <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--amber)" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="var(--amber)" stop-opacity="0"/>
    </linearGradient>
  </defs>`;
  
  // Grid lines
  for (let i = 0; i < 5; i++) {
    const y = (i + 1) * (H / 6);
    html += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(255,180,90,0.04)" stroke-width="1"/>`;
  }
  
  // Render volumes
  const maxVol = Math.max(...candleHistory.map(c => c.volume)) || 1;
  candleHistory.forEach((c, i) => {
    const x = i * (W / n);
    const volH = (c.volume / maxVol) * (H * 0.18);
    html += `<rect x="${x}" y="${H - volH}" width="${cw}" height="${volH}" fill="url(#volGrad)" opacity="0.6"/>`;
  });
  
  // Render candlesticks
  candleHistory.forEach((c, i) => {
    const up = c.close >= c.open;
    const x = i * (W / n);
    const yO = scale(c.open);
    const yC = scale(c.close);
    const yH = scale(c.high);
    const yL = scale(c.low);
    const yTop = Math.min(yO, yC);
    const yBot = Math.max(yO, yC);
    const color = up ? '#7fd99a' : '#e07a55';
    
    // wick
    html += `<line x1="${x + cw / 2}" y1="${yH}" x2="${x + cw / 2}" y2="${yL}" stroke="${color}" stroke-width="1.2" opacity="0.85"/>`;
    // body
    html += `<rect x="${x}" y="${yTop}" width="${cw}" height="${Math.max(1.5, yBot - yTop)}" fill="${color}" opacity="0.92" rx="0.5"/>`;
  });
  
  // Latest close horizontal price line
  const latestPrice = candleHistory[n - 1].close;
  const yLatest = scale(latestPrice);
  html += `<line x1="0" y1="${yLatest}" x2="${W}" y2="${yLatest}" stroke="var(--amber)" stroke-width="1" stroke-dasharray="3 3" opacity="0.45"/>`;
  
  svg.innerHTML = html;
  
  // Update the overlay table with the latest candle
  updateCandleOverlayTable(candleHistory[n - 1]);
}

function generatePathData(): void {
  const cfg = CONFIGS[activeTimeframe];
  const n = cfg.points;
  const vol = cfg.vol;
  
  const pricesList: number[] = [];
  let p = prices[activeAsset];
  
  // Walk backwards
  for (let i = 0; i < n; i++) {
    pricesList.push(p);
    
    let multiplier = 1.0;
    if (activeAsset === 'XAU') multiplier = 0.2;
    else if (activeAsset === 'ETH') multiplier = 1.2;
    else if (activeAsset === 'SOL') multiplier = 1.5;
    
    p -= (Math.random() - 0.492) * (p * vol * multiplier);
  }
  pricesList.reverse();
  
  const minP = Math.min(...pricesList) * 0.9995;
  const maxP = Math.max(...pricesList) * 1.0005;
  const range = maxP - minP;
  
  const W = 480;
  const H = 112;
  
  currentPoints = pricesList.map((price, i) => {
    const nextPrice = pricesList[i + 1] ?? price;
    const open = price;
    const close = nextPrice;
    
    let multiplier = 1.0;
    if (activeAsset === 'XAU') multiplier = 0.2;
    else if (activeAsset === 'ETH') multiplier = 1.2;
    else if (activeAsset === 'SOL') multiplier = 1.5;
    
    const noise = price * vol * 0.35 * multiplier;
    const high = Math.max(open, close) + Math.random() * noise;
    const low = Math.min(open, close) - Math.random() * noise;
    
    const x = (i / (n - 1)) * W;
    const y = range > 0 ? H - ((close - minP) / range) * H : H / 2;
    
    return { open, high, low, close, x, y };
  });
}

export function redrawChart(): void {
  if (currentPoints.length === 0) generatePathData();
  
  const fillPath = document.getElementById('dash-chart-fill');
  const glowPath = document.getElementById('dash-chart-glow');
  const strokePath = document.getElementById('dash-chart-stroke');
  const dot = document.getElementById('dash-chart-dot');
  const pulse = document.getElementById('dash-chart-pulse');
  
  if (!strokePath || !glowPath || !fillPath || !dot || !pulse) return;
  
  let dStroke = '';
  currentPoints.forEach((pt, i) => {
    dStroke += (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ',' + pt.y.toFixed(1);
  });
  
  const lastPt = currentPoints[currentPoints.length - 1];
  const dFill = dStroke + ` L${lastPt.x.toFixed(1)},112 L0,112 Z`;
  
  fillPath.setAttribute('d', dFill);
  glowPath.setAttribute('d', dStroke);
  strokePath.setAttribute('d', dStroke);
  
  const cxVal = lastPt.x.toString();
  const cyVal = lastPt.y.toString();
  dot.setAttribute('cx', cxVal);
  dot.setAttribute('cy', cyVal);
  pulse.setAttribute('cx', cxVal);
  pulse.setAttribute('cy', cyVal);
  
  updateTooltip(lastPt);
}

function updateTooltip(pt: OHLC): void {
  const tip = document.getElementById('dash-chart-tip');
  if (!tip) return;
  
  const elO = tip.querySelector('.val-o');
  const elH = tip.querySelector('.val-h');
  const elL = tip.querySelector('.val-l');
  const elC = tip.querySelector('.val-c');
  
  const decDigits = activeAsset === 'XAU' ? 2 : (activeAsset === 'SOL' ? 2 : 0);
  const f = (num: number) => num.toLocaleString('en-US', { minimumFractionDigits: decDigits, maximumFractionDigits: decDigits });
  
  if (elO) elO.textContent = f(pt.open);
  if (elH) elH.textContent = f(pt.high);
  if (elL) elL.textContent = f(pt.low);
  if (elC) elC.textContent = f(pt.close);
}

function updateMainDisplay(): void {
  const elPrice = document.getElementById('dash-btc-price');
  const elTf = document.getElementById('dash-btc-timeframe');
  const elCoin = document.getElementById('dash-main-coin');
  
  if (!elPrice || !elTf) return;
  
  const price = prices[activeAsset];
  const changePercent = changes[activeAsset];
  const isUp = changePercent >= 0;
  
  const fPrice = (val: number, dec = 2) => val.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const decDigits = activeAsset === 'XAU' ? 2 : (activeAsset === 'SOL' ? 2 : 0);
  
  elPrice.innerHTML = `$${fPrice(price, decDigits)}<span class="delta" id="dash-btc-delta" style="color:${isUp ? 'var(--green)' : 'var(--red)'}">${isUp ? '▲ +' : '▼ '}${changePercent.toFixed(2)}%</span>`;
  
  const label = CONFIGS[activeTimeframe].label;
  const assetName = activeAsset === 'XAU' ? 'Gold' : activeAsset;
  elTf.textContent = `${assetName} / USD · ${label}`;
  
  if (elCoin) {
    elCoin.className = `coin ${activeAsset.toLowerCase()}`;
    if (activeAsset === 'BTC') {
      elCoin.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15.4 10.5c.4-1.2-.2-2.4-1.6-2.9l.6-2.2-1.4-.4-.5 2.1c-.4-.1-.7-.2-1.1-.3l.5-2.1L10.5 4l-.6 2.2c-.3-.1-.6-.1-.9-.2l-1.9-.5L6.7 7l1 .3s.5.1 .5.2c.3.1 .4.4 .4.5l-1.4 5.2c-.1.2-.3.4-.6.3 0 0-.5-.1-.5-.1L5.4 14.6l1.8.5c.3.1 .7.2 1 .3l-.6 2.2 1.4.4.6-2.2c.4.1 .7.2 1.1.3l-.6 2.2 1.4.4.6-2.2c2.3.4 4.1.3 4.8-1.8.6-1.7-.1-2.6-1.3-3.2.9-.2 1.5-.8 1.8-2zm-3.2 4.2c-.4 1.7-3.2.8-4.2.6l.7-2.8c1 .3 4 .4 3.5 2.2zm.4-4.2c-.4 1.6-2.7.8-3.5.6l.7-2.5c.8.2 3.2.5 2.8 1.9z" fill="#fff"/></svg>`;
    } else if (activeAsset === 'ETH') {
      elCoin.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2L5.5 12.5l6.5 4 6.5-4z" fill="#fff" opacity="0.95"/><path d="M5.5 13.7L12 22l6.5-8.3-6.5 4z" fill="#fff" opacity="0.75"/></svg>`;
    } else if (activeAsset === 'SOL') {
      elCoin.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 7l3-3h13l-3 3zM4 12l3-3h13l-3 3zM4 17l3-3h13l-3 3z" fill="#fff"/></svg>`;
    } else if (activeAsset === 'XAU') {
      elCoin.innerHTML = `<span style="font-family:'Roboto Mono';font-size:12px;font-weight:700;color:#fff">Au</span>`;
    }
  }
}

function updateAssetBreakdown(): void {
  const assets: Asset[] = ['BTC', 'ETH', 'SOL', 'XAU'];
  assets.forEach(asset => {
    const card = document.getElementById(`breakdown-${asset.toLowerCase()}`);
    if (!card) return;
    
    const h = HOLDINGS[asset];
    const price = prices[asset];
    const val = price * h.qty;
    const profit = (price - h.entry) * h.qty;
    const profitPct = ((price - h.entry) / h.entry) * 100;
    
    const elVal = card.querySelector('.val');
    const elSub = card.querySelector('.sub');
    
    const decDigits = asset === 'XAU' ? 2 : (asset === 'SOL' ? 2 : 0);
    const fPrice = (num: number) => num.toLocaleString('en-US', { minimumFractionDigits: decDigits, maximumFractionDigits: decDigits });
    
    if (elVal) {
      elVal.innerHTML = `${fPrice(val)} <span style="font-size:13px;color:var(--fg-3)">USD</span>`;
    }
    
    if (elSub) {
      const isUp = profit >= 0;
      elSub.textContent = `${isUp ? '+' : ''}${Math.floor(profit).toLocaleString()} (${isUp ? '+' : ''}${profitPct.toFixed(1)}%)`;
      (elSub as HTMLElement).style.color = isUp ? 'var(--green)' : 'var(--red)';
    }
  });
}

function updateMonthlyPerformance(): void {
  // Update BTC pill
  const btcPill = document.getElementById('perf-btc-pill');
  if (btcPill) {
    const btcReturn = ((prices.BTC - HOLDINGS.BTC.entry) / HOLDINGS.BTC.entry) * 100;
    btcPill.textContent = `${btcReturn >= 0 ? '+' : ''}${btcReturn.toFixed(1)}%`;
    btcPill.style.color = btcReturn >= 0 ? 'var(--green)' : 'var(--red)';
  }
  
  // Update XAU pill
  const xauPill = document.getElementById('perf-xau-pill');
  if (xauPill) {
    const xauReturn = ((prices.XAU - HOLDINGS.XAU.entry) / HOLDINGS.XAU.entry) * 100;
    xauPill.textContent = `${xauReturn >= 0 ? '+' : ''}${xauReturn.toFixed(1)}%`;
    xauPill.style.color = xauReturn >= 0 ? 'var(--green)' : 'var(--red)';
  }
  
  // Update ETH pill
  const ethPill = document.getElementById('perf-eth-pill');
  if (ethPill) {
    const ethReturn = ((prices.ETH - HOLDINGS.ETH.entry) / HOLDINGS.ETH.entry) * 100;
    ethPill.textContent = `${ethReturn >= 0 ? '+' : ''}${ethReturn.toFixed(1)}%`;
    ethPill.style.color = ethReturn >= 0 ? 'var(--green)' : 'var(--red)';
  }
  
  // Update MTD Avg Return
  const mtdAvg = document.getElementById('perf-mtd-avg');
  if (mtdAvg) {
    const totalEntry = HOLDINGS.BTC.entry * HOLDINGS.BTC.qty +
                       HOLDINGS.ETH.entry * HOLDINGS.ETH.qty +
                       HOLDINGS.SOL.entry * HOLDINGS.SOL.qty +
                       HOLDINGS.XAU.entry * HOLDINGS.XAU.qty;
    const totalCurrent = prices.BTC * HOLDINGS.BTC.qty +
                         prices.ETH * HOLDINGS.ETH.qty +
                         prices.SOL * HOLDINGS.SOL.qty +
                         prices.XAU * HOLDINGS.XAU.qty;
    const mtdReturn = ((totalCurrent - totalEntry) / totalEntry) * 100;
    mtdAvg.textContent = `${mtdReturn >= 0 ? '+' : ''}${mtdReturn.toFixed(1)}%`;
    mtdAvg.style.color = mtdReturn >= 0 ? 'var(--green)' : 'var(--red)';
  }
  
  // Update Daily Portfolio Change
  const mtdDaily = document.getElementById('perf-mtd-daily');
  if (mtdDaily) {
    const totalCurrent = prices.BTC * HOLDINGS.BTC.qty +
                         prices.ETH * HOLDINGS.ETH.qty +
                         prices.SOL * HOLDINGS.SOL.qty +
                         prices.XAU * HOLDINGS.XAU.qty;
    const dailyChange = ((prices.BTC * HOLDINGS.BTC.qty * changes.BTC) +
                         (prices.ETH * HOLDINGS.ETH.qty * changes.ETH) +
                         (prices.SOL * HOLDINGS.SOL.qty * changes.SOL) +
                         (prices.XAU * HOLDINGS.XAU.qty * changes.XAU)) / totalCurrent;
    mtdDaily.textContent = `${dailyChange >= 0 ? '▲ +' : '▼ '}${Math.abs(dailyChange).toFixed(1)}%`;
    mtdDaily.className = dailyChange >= 0 ? 'green' : 'red';
    mtdDaily.style.color = dailyChange >= 0 ? 'var(--green)' : 'var(--red)';
  }
}

export function initDashboard(): void {
  const tabs = document.getElementById('dash-tf-tabs');
  const wrap = document.getElementById('dash-big-chart-wrap');
  const svg = document.getElementById('dash-big-chart');
  
  const hoverLine = document.getElementById('dash-hover-line');
  const hoverDot = document.getElementById('dash-hover-dot');
  
  // 1. Timeframe selection buttons
  if (tabs) {
    tabs.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        tabs.querySelectorAll('button').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        
        const tf = btn.getAttribute('data-tf') as '1H' | '1D' | '1W' | '1M' | '1Y';
        if (tf) {
          activeTimeframe = tf;
          updateMainDisplay();
          generatePathData();
          redrawChart();
        }
      });
    });
  }
  
  // 2. Main chart hover interactions
  if (wrap && svg && hoverLine && hoverDot) {
    const handleMove = (e: MouseEvent) => {
      const rect = svg.getBoundingClientRect();
      const xRatio = (e.clientX - rect.left) / rect.width;
      const xSVG = xRatio * 480;
      
      if (currentPoints.length === 0) return;
      
      let closest = currentPoints[0];
      let minDist = Math.abs(currentPoints[0].x - xSVG);
      
      for (let i = 1; i < currentPoints.length; i++) {
        const dist = Math.abs(currentPoints[i].x - xSVG);
        if (dist < minDist) {
          minDist = dist;
          closest = currentPoints[i];
        }
      }
      
      hoverLine.setAttribute('x1', closest.x.toString());
      hoverLine.setAttribute('x2', closest.x.toString());
      hoverLine.style.display = 'block';
      
      hoverDot.setAttribute('cx', closest.x.toString());
      hoverDot.setAttribute('cy', closest.y.toString());
      hoverDot.style.display = 'block';
      
      updateTooltip(closest);
    };
    
    const handleLeave = () => {
      hoverLine.style.display = 'none';
      hoverDot.style.display = 'none';
      if (currentPoints.length > 0) {
        updateTooltip(currentPoints[currentPoints.length - 1]);
      }
    };
    
    wrap.addEventListener('mousemove', handleMove);
    wrap.addEventListener('mouseleave', handleLeave);
  }
  
  // 3. Asset cards click listeners
  const assets: Asset[] = ['BTC', 'ETH', 'SOL', 'XAU'];
  console.log('initDashboard: registering asset card click listeners');
  assets.forEach(asset => {
    const card = document.getElementById(`breakdown-${asset.toLowerCase()}`);
    if (card) {
      console.log(`initDashboard: registered listener for breakdown-${asset.toLowerCase()}`);
      card.addEventListener('click', () => {
        console.log(`breakdown-${asset.toLowerCase()} card clicked! activeAsset set to ${asset}`);
        assets.forEach(a => {
          const c = document.getElementById(`breakdown-${a.toLowerCase()}`);
          if (c) c.classList.remove('active');
        });
        card.classList.add('active');
        
        activeAsset = asset;
        console.log(`initDashboard click handler: calling initCandleHistory for ${asset}`);
        initCandleHistory();
        console.log(`initDashboard click handler: calling drawCandleChart for ${asset}`);
        drawCandleChart();
        console.log(`initDashboard click handler: calling updateMainDisplay for ${asset}`);
        updateMainDisplay();
        console.log(`initDashboard click handler: calling generatePathData for ${asset}`);
        generatePathData();
        console.log(`initDashboard click handler: calling redrawChart for ${asset}`);
        redrawChart();
      });
    } else {
      console.error(`initDashboard: breakdown-${asset.toLowerCase()} element NOT found`);
    }
  });
  
  // Explicitly set default asset (BTC) and render initial charts on load
  console.log('initDashboard: explicitly initializing default asset (BTC)');
  activeAsset = 'BTC';
  
  // Set active class on BTC card, remove from others
  assets.forEach(a => {
    const c = document.getElementById(`breakdown-${a.toLowerCase()}`);
    if (c) {
      if (a === 'BTC') {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    }
  });

  // Render initial charts and data
  initCandleHistory();
  drawCandleChart();
  updateMainDisplay();
  generatePathData();
  redrawChart();
  
  // Initial updates for breakdown and performance
  updateAssetBreakdown();
  updateMonthlyPerformance();
  
  // 4. Candlestick feed timer (push new candle every 10 seconds)
  setInterval(() => {
    if (candleHistory.length === 0) return;
    const last = candleHistory[candleHistory.length - 1];
    const newOpen = last.close;
    const newCandle: Candle = {
      open: newOpen,
      high: newOpen,
      low: newOpen,
      close: newOpen,
      volume: 0
    };
    candleHistory.shift();
    candleHistory.push(newCandle);
    drawCandleChart();
  }, 10000);
}

export function updateDashboardPrices(symbol: string, price: number, changePercent: number): void {
  const fPrice = (val: number, dec = 2) => val.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  
  // Guard: ignore invalid data
  if (!Number.isFinite(price) || !Number.isFinite(changePercent)) return;
  
  let asset: Asset | null = null;
  if (symbol === 'BTCUSDT') asset = 'BTC';
  else if (symbol === 'ETHUSDT') asset = 'ETH';
  else if (symbol === 'SOLUSDT') asset = 'SOL';
  else if (symbol === 'XAUUSDT') asset = 'XAU';
  
  if (asset) {
    prices[asset] = price;
    changes[asset] = changePercent;
    
    // On the very first real price for this asset, re-initialize charts
    // from scratch so they're based on the real price, not the hardcoded mock.
    if (!initialPriceReceived[asset]) {
      initialPriceReceived[asset] = true;
      if (asset === activeAsset) {
        // Rebuild everything from the real price
        initCandleHistory();
        drawCandleChart();
        generatePathData();
        redrawChart();
        updateMainDisplay();
      }
    }
    
    // Update live breakdown card
    updateAssetBreakdown();
    
    // Update monthly performance calculations
    updateMonthlyPerformance();
    
    // If the updated asset is the currently selected active asset
    if (asset === activeAsset) {
      // Live update main display price
      updateMainDisplay();
      
      // Update line chart's data points to follow tick
      if (currentPoints.length > 0) {
        const lastPt = currentPoints[currentPoints.length - 1];
        const delta = price - lastPt.close;
        
        // Guard: if delta is too large relative to price, skip shift
        // (this prevents corruption from stale/mismatched data)
        if (!Number.isFinite(delta) || Math.abs(delta) > price * 0.1) {
          // Re-generate from scratch instead of shifting
          generatePathData();
          redrawChart();
        } else {
          currentPoints.forEach(pt => {
            pt.open += delta;
            pt.close += delta;
            pt.high += delta;
            pt.low += delta;
          });
          
          const closes = currentPoints.map(pt => pt.close);
          const minP = Math.min(...closes) * 0.9995;
          const maxP = Math.max(...closes) * 1.0005;
          const rangeP = maxP - minP;
          const H = 112;
          currentPoints.forEach(pt => {
            pt.y = rangeP > 0 ? H - ((pt.close - minP) / rangeP) * H : H / 2;
          });
          redrawChart();
        }
      }
      
      // Update candlestick chart's forming candle
      if (candleHistory.length > 0) {
        const lastCandle = candleHistory[candleHistory.length - 1];
        const delta = price - lastCandle.close;
        
        if (!Number.isFinite(delta) || Math.abs(delta) > price * 0.1) {
          // Re-generate from scratch
          initCandleHistory();
          drawCandleChart();
        } else {
          candleHistory.forEach(c => {
            c.open += delta;
            c.close += delta;
            c.high += delta;
            c.low += delta;
          });
          lastCandle.volume += Math.floor(Math.random() * 500) + 100;
          drawCandleChart();
        }
      }
    }
  }
  
  // Specific static list row updates (ETH, SOL, MATIC)
  if (symbol === 'ETHUSDT') {
    const row = document.getElementById('dash-row-eth');
    if (row) {
      const elVal = row.querySelector('.val');
      if (elVal) {
        const isUp = changePercent >= 0;
        elVal.innerHTML = `${fPrice(price)}<span style="color:${isUp ? 'var(--green)' : 'var(--red)'}">${isUp ? '▲ +' : '▼ '}${changePercent.toFixed(2)}%</span>`;
      }
    }
  } 
  else if (symbol === 'SOLUSDT') {
    const row = document.getElementById('dash-row-sol');
    if (row) {
      const elVal = row.querySelector('.val');
      if (elVal) {
        const isUp = changePercent >= 0;
        elVal.innerHTML = `${fPrice(price)}<span style="color:${isUp ? 'var(--green)' : 'var(--red)'}">${isUp ? '▲ +' : '▼ '}${changePercent.toFixed(2)}%</span>`;
      }
    }
  } 
  else if (symbol === 'MATICUSDT') {
    const row = document.getElementById('dash-row-matic');
    if (row) {
      const elVal = row.querySelector('.val');
      if (elVal) {
        const isUp = changePercent >= 0;
        elVal.innerHTML = `${fPrice(price, 4)}<span style="color:${isUp ? 'var(--green)' : 'var(--red)'}">${isUp ? '▲ +' : '▼ '}${changePercent.toFixed(2)}%</span>`;
      }
    }
  }
}

import { updateDashboardPrices } from './dashboard';

export async function initLivePricing() {
  const coins = [
    { id: 'live-btc', symbol: 'BTCUSDT' },
    { id: 'live-eth', symbol: 'ETHUSDT' },
    { id: 'live-matic', symbol: 'MATICUSDT', decimals: 4 },
    { id: 'live-sol', symbol: 'SOLUSDT' },
  ];
  let xauPrice = 2341.20;
  let xauChange = 3.10;

  const elPortfolio = document.getElementById('live-portfolio');
  
  async function fetchPrices() {
    try {
      const symbols = coins.map(c => `"${c.symbol}"`).join(',');
      const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=[${symbols}]`);
      if (!res.ok) return;
      const data = await res.json();

      // Simulate XAU (Gold) live ticker
      xauPrice += (Math.random() - 0.5) * 1.5;
      xauChange += (Math.random() - 0.5) * 0.05;
      if (xauPrice < 2200) xauPrice = 2200;
      if (xauPrice > 2500) xauPrice = 2500;
      if (xauChange < -5) xauChange = -5;
      if (xauChange > 10) xauChange = 10;

      try {
        updateDashboardPrices('XAUUSDT', xauPrice, xauChange);
      } catch (e) {
        console.error("Dashboard update failed for XAU", e);
      }
      
      let totalPortfolio = xauPrice * 12; // Gold position value: 12 oz
      let totalChange = xauChange; // Gold 24h change

      for (const item of data) {
        const coin = coins.find(c => c.symbol === item.symbol);
        if (!coin) continue;
        
        const el = document.getElementById(coin.id);
        if (!el) continue;
        
        const price = parseFloat(item.lastPrice);
        const change = parseFloat(item.priceChangePercent);
        
        // Let's hold some arbitrary amount of these coins to generate a portfolio value
        let qty = 0;
        if (coin.symbol === 'BTCUSDT') qty = 0.42;
        if (coin.symbol === 'ETHUSDT') qty = 2.5;
        if (coin.symbol === 'SOLUSDT') qty = 12;
        if (coin.symbol === 'MATICUSDT') qty = 1000;
        
        const positionValue = price * qty;
        totalPortfolio += positionValue;
        totalChange += change; // simplistic average representation
        
        const valEl = el.querySelector('.val');
        const deltaEl = el.querySelector('.delta');
        
        if (valEl) {
          const formatted = price.toLocaleString('en-US', {
            minimumFractionDigits: coin.decimals || 2,
            maximumFractionDigits: coin.decimals || 2
          });
          valEl.textContent = formatted;
        }
        
        if (deltaEl) {
          const isUp = change >= 0;
          deltaEl.className = `delta ${isUp ? 'up' : 'down'} mono`;
          deltaEl.textContent = `${isUp ? '▲ +' : '▼ '}${change.toFixed(2)} %`;
        }

        try {
          updateDashboardPrices(coin.symbol, price, change);
        } catch (e) {
          console.error("Dashboard update failed", e);
        }
      }
      
      // Update portfolio overall value
      if (elPortfolio) {
         const intPart = Math.floor(totalPortfolio).toLocaleString('en-US');
         const decPart = (totalPortfolio % 1).toFixed(4).substring(2); // e.g. .xxxx
         
         const bEl = elPortfolio.querySelector('b');
         const chEl = elPortfolio.querySelector('.ch') as HTMLElement | null;
         if (bEl) {
           bEl.innerHTML = `${intPart}<span style="color:var(--fg-3)">.${decPart}</span>`;
         }
         if (chEl) {
           const avgChange = totalChange / (coins.length + 1); // 4 coins + Gold
           const isUp = avgChange >= 0;
           chEl.textContent = `${isUp ? '▲ +' : '▼ '}${avgChange.toFixed(2)}%`;
           chEl.style.color = isUp ? 'var(--green)' : 'var(--red)';
         }
      }
      
    } catch (e) {
      console.error("Live pricing fetch failed", e);
    }
  }

  // Fetch immediately and then every 3 seconds
  fetchPrices();
  setInterval(fetchPrices, 3000);
}

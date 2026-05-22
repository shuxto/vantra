import './styles/main.css';

import { i18n }            from './modules/i18n';
import { initNav }         from './modules/nav';
import { initLangSwitcher }from './modules/lang';
import { renderCandles, renderMiniCandles, renderCandleChart } from './modules/charts';
import { initMarquees }    from './modules/marquee';
import { initLivePricing } from './modules/livePricing';
import { initDashboard }   from './modules/dashboard';

/* charts + decorations */
renderCandles('heroCandles', 60);
renderCandles('finalCandles', 80);
renderMiniCandles('visA', 22);
renderCandleChart('candleChart');

/* interactive components */
initNav();
initLangSwitcher();
initMarquees();
initDashboard();
initLivePricing();

/* default language */
i18n.apply('en');

import { dailyCompanyWatch } from './tracking.mjs';
import { researchHomeLead } from './research.mjs';
export { researchPage } from './research.mjs';
const news = [
  ['12.02','情绪','美股反弹后，CNN 指数仍在恐惧区','北京时间 18:27 的读数为 30.8。这个指数综合七项市场信号，可与 AAII 调查的散户预期对照。','fear-greed'],
  ['12.01','AI 产业链','H100 租约成交基准为每卡时 2.87 美元','Ornn 当期 B200 基准为 8.95 美元。同日还能对照 Silicon Data 的标准化租价。','gpu-prices'],
  ['11.30','信用','美国高收益债利差回到 360 个基点','前一个观测值为 368 个基点。低评级企业相对美债的利息补偿收窄了 8 个基点。','oas'],
  ['11.25','情绪','AAII 调查里，看空者仍多于看多者','37.1% 的受访者看涨，45.4% 看跌，差距为 8.3 个百分点。调查问的是未来六个月。','aaii-spread'],
];
function timeline(compact) {
  return '<ol class="timeline">' + news.slice(0,compact?3:news.length).map(([date,tag,title,body,id])=>'<li><time>'+date+'</time><div><small>'+tag+'</small><a class="news-title" href="#'+id+'">'+title+'</a>'+(compact?'':'<p>'+body+'</p><a class="text-link" href="#'+id+'">看趋势与来源 →</a>')+'</div></li>').join('') + '</ol>';
}
export const homeEditorial = `<div class="editorial-grid">${researchHomeLead}
<aside class="digest"><div class="block-title"><h2>每日动态</h2><a href="#daily">全部动态 →</a></div>${timeline(true)}</aside></div>
<div class="home-shortcuts"><a href="#weekly"><strong>本周仓位计划</strong><span>调仓条件与上周复盘 →</span></a><a href="#portfolio"><strong>公开持仓</strong><span>持仓快照与逐笔成交 →</span></a><a href="#challenge"><strong>5 万美元挑战</strong><span>独立组合与交易记录 →</span></a></div>`;
export const dailyPage = '<section class="view content-page" id="daily"><h1>每日动态</h1><p class="deck">按观测日回看市场变化，每条动态都可以追到数据来源。</p><div class="content-panel"><h2>2026 年 11 月 — 12 月</h2>'+timeline(false)+'</div>'+dailyCompanyWatch+'</section>';
export const weeklyPage = `<section class="view content-page" id="weekly"><h1>周报与仓位计划</h1><p class="deck">把操作条件提前写下来，下一期对照实际成交和判断偏差。</p>
<div class="content-panel"><div class="block-title"><h2>本周仓位变动计划</h2><small>11 月 30 日 — 12 月 6 日</small></div><p>本周暂无已公开计划。</p>
<details class="plan-editor"><summary>编辑本机草稿</summary><form id="plan"><label>准备调整的仓位<input name="allocation" placeholder="标的或板块、当前占比、目标占比"></label><label>什么条件下行动<input name="trigger" placeholder="记录可核验的价格、数据或事件"></label><label>什么变化会让计划失效<input name="cancel" placeholder="判断失效或放弃操作的条件"></label><label>执行后复盘<textarea name="review" placeholder="实际成交、偏离计划的原因"></textarea></label><div><button>保存本机草稿</button> <output id="saved" aria-live="polite"></output></div></form></details></div>
<div class="content-panel"><h2>往期周报</h2><details open><summary><time>2026.04.06</time>　稳定币、预测市场与平台收入</summary><p>旧站第 12 期比较三种收入来源。关注 Robinhood 的交易收入能否扩展到更多品类、Coinbase 的订阅与服务能否缓冲交易波动，以及 Circle 的支付网络何时贡献收入。该期留下的是研究判断，具体仓位比例未披露。</p><a data-site-path="/weekly/weekly-12" hidden>阅读周报原文 →</a></details><details><summary><time>2026.03.09</time>　增长与利润能否同时维持？</summary><p>旧站第 8 期从 Robinhood 的收入增速与利润率出发，讨论加密交易活跃带来的周期性收入，以及订阅等收入的持续性。</p><a data-site-path="/weekly/weekly-8" hidden>阅读周报原文 →</a></details></div></section>`;
export const portfolioPage = `<section class="view content-page" id="portfolio"><h1>公开持仓</h1><p class="deck">按报表期查看持仓快照与逐笔成交。5 万美元挑战单独记账。</p>
<div class="portfolio-nav"><a href="#positions">持仓快照</a><a href="#trades">全部交易单</a><a href="#challenge">5 万美元挑战</a></div>
<section class="content-panel" id="positions"><h2>持仓快照</h2><div data-ledger="positions">尚未发布持仓快照。</div></section>
<section class="content-panel" id="trades"><h2>全部交易单</h2><div data-ledger="trades">尚未发布逐笔成交。股票和期权按成交时间排列。</div></section>
<section class="content-panel challenge" id="challenge"><div class="block-title"><h2>5 万美元挑战</h2><small>独立组合</small></div><p class="challenge-number">$50,000 <small>挑战起始本金</small></p><div data-ledger="challenge">挑战起始日、净值与成交记录待首次披露。</div></section>
<details class="content-panel import"><summary>本机预览交易报表</summary><p>选择 IBKR Activity Statement 的 CSV，预览其中的期末持仓和成交明细。刷新后清除。挑战账户请单独选择对应报表。</p>
<label>预览组合 <select id="book"><option value="main">主组合</option><option value="challenge">5 万美元挑战</option></select></label> <label>选择 CSV <input id="statement" type="file" accept=".csv,text/csv"></label><output id="import-status" aria-live="polite"></output></details></section>`;

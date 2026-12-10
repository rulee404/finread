import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dailyPage, homeEditorial, portfolioPage, researchPage, weeklyPage } from './editorial.mjs';
import { stockPages } from './tracking.mjs';
import { groups, gpuQuotes } from './metrics.mjs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"','&quot;');
const all = groups.flatMap(group => group.metrics);
const byId = new Map(all.map(item => [item.id, item]));
const number = (value, digits) => value.toLocaleString('en-US', { minimumFractionDigits:digits, maximumFractionDigits:digits });
function valueOf(item) {
  const end = item.series.at(-1);
  return (item.prefix ?? '') + number(end[1], item.digits) + item.unit;
}
function changeOf(item) {
  if (item.series.length < 2) return null;
  const last = item.series.at(-1)[1];
  const previous = item.previous ?? item.series.at(-2)[1];
  const difference = last - previous;
  let unit = item.delta;
  let amount = difference;
  if (!unit) {
    if (!previous) return null;
    amount = difference / previous * 100;
    unit = '%';
  } else if (unit === 'bp' && item.unit === '%') {
    amount *= 100;
  }
  const digits = item.id === 'oas' ? 0 : Math.min(2, item.digits);
  const suffix = unit === '%' ? '%' : ' ' + unit;
  return { text:(amount < 0 ? '−' : amount > 0 ? '+' : '') + number(Math.abs(amount), digits) + suffix, direction:Math.sign(amount) };
}
function asOf(item) {
  const date = item.series.at(-1)?.[0];
  if (!date) return '—';
  if (item.cadence === '季') return date.slice(0,4) + ' Q' + Math.ceil(Number(date.slice(5,7)) / 3);
  return date;
}
function links(item) {
  return item.sources.map(([label, url]) => '<a href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(label) + ' ↗</a>').join(' ');
}
const windows = { '日':20, '周':8, '月':12, '季':8 };
function entry(item) {
  const delta = changeOf(item);
  const window = windows[item.cadence];
  const count = item.series.length;
  const defaultCount = Math.min(window ?? count, count);
  const hasTrend = count > 1;
  let picker = '';
  if (count > defaultCount) {
    picker = '<select aria-label="趋势观察区间"><option value="' + defaultCount + '">近 ' + defaultCount + ' 个观测期</option><option value="' + count + '">全部 ' + count + ' 期</option></select>';
  }
  const graph = hasTrend ? '<div class="history"><div class="chart-head"><b>历史趋势</b>' + picker + '</div><canvas class="chart" role="img" aria-label="' + escape(item.label) + '，左右方向键查看历史读数" tabindex="0"></canvas><output></output></div>' : '';
  return '<details class="metric" id="' + item.id + '" data-window="' + defaultCount + '"><summary class="metric-grid">'
    + '<span class="label"><i aria-hidden="true"></i>' + escape(item.label) + '</span>'
    + '<span class="definition">' + escape(item.summary) + '</span>'
    + '<strong class="value">' + escape(valueOf(item)) + (item.context ? '<small>' + item.context + '</small>' : '') + '</strong>'
    + '<span class="change direction-' + (delta?.direction ?? 0) + '">' + (delta?.text ?? '—') + '</span>'
    + '<span class="trace">' + (hasTrend ? '<canvas class="spark" aria-hidden="true"></canvas>' : '单期披露') + '</span>'
    + '<span class="period">' + asOf(item) + '</span></summary>'
    + '<div class="detail">' + graph + '<div class="method"><b>统计口径</b><p>' + escape(item.more) + '</p><div class="sources">' + links(item) + '</div></div></div></details>';
}
function feature(id, label, context) {
  const item = byId.get(id);
  return `<a class="feature" href="#${id}"><span>${escape(label)}</span><strong>${escape(valueOf(item))}</strong><small>${asOf(item)} · ${escape(context)}</small></a>`;
}
const sections = [['flows','资金面与市场情绪'],['ai','AI 产业链'],['macro','宏观经济']];
const cta = JSON.parse(read('./cta-watch.json'));
function ctaSource([label, url]) {
  if (new URL(url).protocol !== 'https:') throw new Error('CTA 来源网址无效');
  return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`;
}
function ctaBoard() {
  const { readings, scenario, fund } = cta;
  const cards = readings.map(item => `<div><h4>${escape(item.label)}</h4><strong>${escape(item.value)}</strong>
    <small>${escape(item.date)} · ${escape(item.dateType)}</small><p>${escape(item.note)}</p>${ctaSource(item.source)}</div>`).join('');
  const cases = scenario.cases.map(([path, flow]) => `<div><dt>${escape(path)}</dt><dd>${escape(flow)}</dd></div>`).join('');
  const amount = usd => (usd > 0 ? '+' : '') + number(usd / 10000, 1);
  const rows = fund.positions.map(([name, ticker, contracts, usd]) => `<tr><th scope="row">${escape(name)} <small>${escape(ticker)}</small></th><td>${contracts > 0 ? '+' : ''}${contracts}</td><td>${amount(usd)}</td></tr>`).join('');
  const total = fund.positions.reduce((sum, position) => sum + position[3], 0);
  return `<section class="board cta-watch" id="cta-equity"><h3>趋势跟踪 CTA · 股票仓位与潜在买卖</h3>
    <p class="board-note">趋势策略随价格信号调整股指期货仓位。即使仍在净做空，回补也会带来买盘。资料核对至 ${escape(cta.checked)}。</p>
    <div class="cta-readings">${cards}</div>
    <details class="quote-method"><summary>交易台情景 · ${escape(scenario.period)}（历史）</summary>
    <p>${escape(scenario.note)}</p><dl class="cta-cases" aria-label="历史一周资金流估算，美元">${cases}</dl>${ctaSource(scenario.source)}</details>
    <details class="quote-method"><summary>管理期货基金实盘 · FMF · ${escape(fund.date)}</summary>
    <p>First Trust 披露的 ${fund.positions.length} 笔美国股指期货名义敞口合计 ${amount(total)} 万美元。正数为多头，负数为空头。统计范围仅限该基金当日表内列示的合约；未列示项目不按零持仓处理。</p>
    ${fund.note ? `<p>${escape(fund.note)}</p>` : ''}
    <table><thead><tr><th scope="col">指数与合约</th><th scope="col">张数</th><th scope="col">名义敞口（万美元）</th></tr></thead><tbody>${rows}</tbody></table>${ctaSource(fund.source)}</details></section>`;
}

function gpuComparison() {
  const rows = gpuQuotes.map(quote => {
    const bPrice = '$' + number(quote.b200,2);
    const b200 = quote.bLink ? `<a href="${escape(quote.bLink)}" target="_blank" rel="noopener noreferrer">${bPrice} ↗</a>` : bPrice;
    return `<tr><th scope="row"><a href="${escape(quote.link)}" target="_blank" rel="noopener noreferrer">${escape(quote.name)} ↗</a><small>${quote.basis} · ${quote.date}</small></th><td>$${number(quote.h100,2)}</td><td>${b200}</td><td class="quote-note">${escape(quote.note)}</td></tr>`;
  }).join('');
  return `<div class="board quote-board" id="gpu-prices"><h3>GPU 租价对照 <small>美元 / 卡 / 小时</small></h3><p class="board-note">先看 Ornn 样本里租约的成交价格，再对照标准化指数和厂商按需报价。挂牌价按查价日记录。</p><table><thead><tr><th scope="col">来源与日期</th><th scope="col">H100</th><th scope="col">B200</th><th scope="col" class="quote-note">计价条件</th></tr></thead><tbody>${rows}</tbody></table><details class="quote-method"><summary>来源与可比性</summary><p>Ornn 以成交量加权，对极端价格缩尾。Silicon Data 把专业云与 GPU 市场的不同合同折算为标准价格。Lambda 取 8 卡 HGX 实例的每卡价，CoreWeave 取 8 卡整机价除以 8，Nebius 采用按需 GPU 小时栏。地区、租期、网络与存储配置都会影响价差。</p><div class="sources"><a href="https://data.ornn.com/methodology" target="_blank" rel="noopener noreferrer">Ornn 编制方法 ↗</a><a href="https://www.silicondata.com/products/silicon-index/methodology" target="_blank" rel="noopener noreferrer">Silicon Data 编制方法 ↗</a></div></details></div>`;
}
function inflationNote() {
  const value = id => valueOf(byId.get(id));
  return `<div class="inflation-note"><p><b>10 月价格线索</b>　总体 CPI 环比 +${value('cpi-mom')}，核心 +${value('core-cpi-mom')}。能源 +${value('cpi-energy')}，住房 +${value('cpi-shelter')}。各分项权重不同。</p><p>2025 年 10 月缺同月基数，同比栏显示最近可算的 9 月。每月 +0.2% 连续一年约为 +2.43%，美联储的 2% 长期目标使用 PCE 同比。<a href="https://www.federalreserve.gov/faqs/economy_14400.htm" target="_blank" rel="noopener noreferrer">美联储说明 ↗</a></p></div>`;
}
function section([id,title]) {
  const boards = groups.filter(group => group.section === id).map(group => '<div class="board"><h3>' + group.title + '</h3>'
    + (group.id === 'inflation' ? inflationNote() : '')
    + (group.id === 'cta-holdings' ? '<p class="board-note">下列仓位选自 Simplify 管理期货 ETF（CTA）的基金持仓表，方向和张数均可核对。</p>' : '')
    + '<div class="colheads metric-grid" aria-hidden="true"><span>指标</span><span>简要解释</span><span>最新读数</span><span>较前值</span><span>近期趋势</span><span>统计期</span></div>'
    + group.metrics.map(entry).join('\n') + '</div>').join('\n');
  return '<section class="market-panel" id="' + id + '" aria-labelledby="' + id + '-title"><h2 id="' + id + '-title">' + title + '</h2>' + (id === 'flows' ? ctaBoard() : id === 'ai' ? gpuComparison() : '') + boards + '</section>';
}
for (const item of all) {
  if (!item.summary?.trim() || !item.more?.trim() || !item.series.length || !item.sources.length) throw new Error('指标缺少已核读数、说明或来源 ' + item.id);
}
if (byId.size !== all.length) throw new Error('指标 ID 重复');

const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>FinRead · 美股投资研究</title><meta name="description" content="美股投资动态、原始研报、周报与公开交易记录。">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(read('../public/favicon.svg'))}">
<style>${read('./style.css')}</style></head>
<body id="top"><header><div class="wrap bar"><a class="brand" href="#home">Fin<span>Read</span></a><nav aria-label="站点导航"><a href="#home">首页</a><a href="#daily">日报</a><a href="#research">研报站</a><a href="#stocks">个股跟踪</a><a href="#weekly">周报与计划</a><a href="#portfolio">公开持仓</a></nav></div></header>
<main class="wrap"><div class="view" id="home"><div class="intro"><h1>美股投资观察</h1><p>最近核对 <time datetime="2026-12-10">2026.12.10</time> · 各指标按统计日展示</p></div>
${homeEditorial}<div class="market-head" id="market"><h2>市场指标</h2></div>
<div class="features" aria-label="重点指标">
<a class="feature" href="#cta-equity"><span>${escape(cta.readings[0].label)}</span><strong>${escape(cta.readings[0].value)}</strong><small>${escape(cta.readings[0].date)} · CTA 模型触发日</small></a>
${feature('fear-greed','市场情绪 · 恐惧与贪婪','CNN · ' + byId.get('fear-greed').context)}
${feature('core-cpi-mom','通胀 · 核心 CPI 环比','BLS · 季调')}
<a class="feature" href="#gpu-prices"><span>算力 · H100 成交基准</span><strong>$${number(gpuQuotes[0].h100,2)} <em>/ 卡时</em></strong><small>${gpuQuotes[0].date} · Ornn</small></a>
</div><nav class="market-nav" aria-label="指标分类">${sections.map(([id,title])=>'<a href="#'+id+'">'+title+'</a>').join('')}</nav>${sections.map(section).join('\n')}<p class="units">bp 为基点，pp 为百分点。1 个百分点等于 100 个基点。</p></div>${dailyPage}${researchPage}${stockPages}${weeklyPage}${portfolioPage}</main>
<footer class="wrap"><span>FinRead · 美股投资观察</span><a href="#home">返回首页 ↑</a></footer>
<script id="series" type="application/json">${JSON.stringify(all.map(({id,unit,prefix,digits,cadence,reference,series})=>({id,unit,prefix,digits,cadence,reference,series}))).replaceAll('<','\\u003c')}</script>
<script>${read('./app.js')}</script><script>${read('./ledger.js')}</script></body></html>\n`.replace(/^[ \t]+$/gm, '');
writeFileSync(new URL('../public/market.html', import.meta.url), html);

const privatePreview = new URL('./private-portfolio.html', import.meta.url);
const localPortfolioLink = '<p class="local-link"><a href="private-portfolio.html#portfolio">查看本机持仓与交易流水 →</a></p>';
const localHtml = existsSync(privatePreview)
  ? html.replace('<div class="portfolio-nav">', localPortfolioLink + '<div class="portfolio-nav">')
  : html;
writeFileSync(new URL('./index.html', import.meta.url), localHtml);

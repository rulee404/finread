import { readFileSync } from 'node:fs';
import { companyRampSnapshot, rampBoard } from './ramp-tokens.mjs';

const anthropicEssay = readFileSync(new URL('./tracking-data/anthropic-thesis.html', import.meta.url), 'utf8');

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const stocks = ['anthropic','spacex','crwv','openai','alphabet'].map(slug => {
  const stock = JSON.parse(readFileSync(new URL('./tracking-data/' + slug + '.json', import.meta.url)));
  stock.updates.sort((a,b) => b.date.localeCompare(a.date));
  stock.signals?.sort((a,b) => b.date.localeCompare(a.date));
  return { ...stock, slug };
});

function sourceLink(stock, key) {
  const [label, url] = stock.sources[key];
  if (new URL(url).protocol !== 'https:') throw new Error('无效的个股跟踪来源 ' + stock.slug);
  return `<a class="evidence" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`;
}

function companyNavigation(current) {
  return `<nav class="stock-switch" aria-label="切换公司">${stocks.map(s =>
    `<a href="#stock-${s.slug}"${s.slug === current ? ' aria-current="page"' : ''}>${escape(s.name)}</a>`).join('')}</nav>`;
}

function observation(stock, item) {
  const sources = item.sources.map(key => sourceLink(stock, key)).join(' ');
  return `<li>${item.date ? `<div class="stock-dateline"><time datetime="${escape(item.date)}">${escape(item.date)}</time> · ${escape(item.kind)}</div>` : ''}
    <h3>${escape(item.title)}</h3><p>${escape(item.body)}</p>
    <p class="stock-watch"><b>验证点</b> ${escape(item.watch)}</p><div class="stock-sources">${sources}</div></li>`;
}

function observationGroup(stock, key, title, intro) {
  if (!stock[key]?.length) return '';
  const items = stock[key].map(item => observation(stock, item)).join('');
  return `<section class="stock-section" id="stock-${stock.slug}-${key}"><h2>${title}</h2>${intro ? `<p class="stock-section-intro">${escape(intro)}</p>` : ''}<ul class="stock-observations">${items}</ul></section>`;
}

const sections = { thesis:'投资逻辑', monetization:'模型货币化', signals:'叙事与市场情绪', metrics:'重点指标', updates:'每日消息', economics:'算力回报', rivals:'竞争格局' };

function metricRows(stock, metrics) {
  return metrics.map(item => `<li><div><h3>${escape(item.label)}</h3><strong>${escape(item.value)}</strong><small>${escape(item.period)}</small></div><div><p>${escape(item.read)}</p>${sourceLink(stock,item.source)}</div></li>`).join('');
}

function monetizationSection(stock) {
  if (!stock.monetization?.length) return '';
  return `<section class="stock-section" id="stock-${stock.slug}-monetization">
    <h2>${sections.monetization}</h2>
    <ul class="stock-metrics">${metricRows(stock, stock.monetization)}</ul>
    ${companyRampSnapshot(stock.slug)}
  </section>`;
}

function companyPage(s) {
  const id = 'stock-' + s.slug;
  const links = Object.entries(sections).filter(([key]) => key === 'thesis' ? s.thesis : s[key]?.length).map(([key,title]) =>
    `<a href="#${id}-${key}">${title}</a>`).join('');
  const events = s.updates.map(u => `<li><time datetime="${escape(u.date)}">${escape(u.date)}</time><div><h3>${escape(u.title)}</h3><p>${escape(u.fact)}</p><p class="stock-impact"><b>对投资逻辑的影响</b>　${escape(u.impact)}</p>${sourceLink(s,u.source)}</div></li>`).join('');
  const pillars = s.pillars?.map(item => observation(s,item)).join('');
  const history = (s.revisions ?? []).map(r => `<p><time>${escape(r.date)}</time>　${escape(r.note)}</p>`).join('');
  return `<article id="${id}" class="view stock-page" data-parent="stocks">
    <a class="breadcrumb" href="#stocks">← 个股跟踪</a>${companyNavigation(s.slug)}
    <div class="stock-heading"><div><h1>${escape(s.name)}</h1><p>${escape(s.listing)} · ${escape(s.sector)}</p></div><small>资料核对至 ${escape(s.reviewed)}</small></div>
    <nav class="stock-contents" aria-label="本页目录">${links}</nav>
    <section class="stock-thesis" id="${id}-thesis"><div class="stock-byline"><h2>投资逻辑</h2>${s.thesisDate ? `<small>作者当前判断 · ${escape(s.thesisDate)}</small>` : ''}</div>
    <h3>${escape(s.question)}</h3><p>${escape(s.thesis)}</p>
    ${s.essay ? `<a class="stock-essay-link" href="#${escape(s.essay.id)}">阅读完整投资逻辑 · ${escape(s.essay.title)} →</a>` : ''}
    ${pillars ? `<ul class="stock-observations stock-pillars">${pillars}</ul>` : ''}
    <div class="stock-checks"><div><h4>什么会削弱判断</h4><p>${escape(s.counter)}</p></div><div><h4>下一步验证</h4><p>${escape(s.next)}</p></div></div>
    ${history ? `<details class="stock-revisions"><summary>查看逻辑修订记录</summary>${history}</details>` : ''}</section>
    ${monetizationSection(s)}${observationGroup(s,'signals',sections.signals)}
    <div class="stock-columns"><section id="${id}-metrics"><h2>重点指标</h2><ul class="stock-metrics">${metricRows(s,s.metrics)}</ul></section><section id="${id}-updates"><h2>每日消息</h2><ol class="stock-events">${events}</ol></section></div>
    ${observationGroup(s,'economics',sections.economics)}${observationGroup(s,'rivals',sections.rivals,s.rivalsIntro)}
  </article>`;
}

export const dailyCompanyWatch = `<section class="content-panel"><h2>公司与行业观察</h2><ul class="stock-daily-list">${stocks.filter(s => s.signals?.length).map(s => {
  const item = s.signals[0];
  return `<li><a href="#stock-${s.slug}-signals"><strong>${escape(s.name)}</strong>　${escape(item.title)}</a><time>${escape(item.date)}</time><p>${escape(item.watch)}</p></li>`;
}).join('')}</ul></section>`;

export const stockPages = `<section class="view stock-page" id="stocks"><div class="stock-heading"><h1>个股跟踪</h1></div><div class="stock-index">${stocks.map(s => {
  const latest = s.updates[0];
  return `<a href="#stock-${s.slug}"><small>${escape(s.listing)}</small><h2>${escape(s.name)}</h2><p>${escape(s.question)}</p><div><time>${escape(latest.date)}</time><span>${escape(latest.title)}</span></div><b>查看跟踪 →</b></a>`;
}).join('')}</div>${rampBoard(stocks)}</section>${stocks.map(companyPage).join('')}${anthropicEssay}`;

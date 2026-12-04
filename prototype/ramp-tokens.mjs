import { readFileSync } from 'node:fs';

const snapshot = JSON.parse(readFileSync(new URL('./tracking-data/ramp-tokens.json', import.meta.url)));
const { previous, current, source, volumeChange, spendChange, providers } = snapshot;
const boardId = 'ramp-token-watch';
const pct = value => `${value.toFixed(1)}%`;
const signedPct = value => (value < 0 ? '−' : '+') + pct(Math.abs(value));
const price = value => `$${value.toFixed(2)}`;
const period = date => `<time datetime="${date}">${date}</time>`;
const sourceLink = `<a class="evidence" href="${source[1]}" target="_blank" rel="noopener noreferrer">${source[0]} ↗</a>`;

function comparison(values, format) {
  if (!values) return '<span class="ramp-missing">未单列</span>';
  return `<span class="ramp-values"><span>${format(values[0])}</span><span>→ <strong>${format(values[1])}</strong></span></span>`;
}

function providerTable(entries, linkCompanies) {
  const rows = entries.map(([slug, provider]) => {
    const name = linkCompanies ? `<a href="#stock-${slug}-monetization">${provider.name}</a>` : provider.name;
    return `<tr><th scope="row">${name}</th><td>${comparison(provider.volume, pct)}</td><td>${comparison(provider.spend, pct)}</td><td>${comparison(provider.price, price)}</td></tr>`;
  }).join('');
  return `<table class="ramp-table"><caption>周截至 ${period(previous)} → ${period(current)}</caption>
    <thead><tr><th scope="col">模型厂商</th><th scope="col">Token 用量份额</th><th scope="col">Token 支出份额</th><th scope="col">美元 / 百万 token</th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}

export function companyRampSnapshot(slug) {
  const provider = providers[slug];
  if (!provider) return '';
  return `<div class="ramp-company"><h3>Ramp 企业样本</h3>${providerTable([[slug, provider]], false)}
    <p class="ramp-links">${sourceLink}<a href="#${boardId}">查看四家对照与统计口径 →</a></p></div>`;
}

export function rampBoard(stocks) {
  const trackedProviders = stocks.filter(stock => providers[stock.slug]).map(stock => [stock.slug, providers[stock.slug]]);
  return `<section class="stock-section" id="${boardId}">
    <h2>模型用量与支出 · Ramp 企业样本</h2>
    <p class="stock-section-intro">样本总 Token 用量 <strong>${signedPct(volumeChange)}</strong>，总 Token 支出 <strong>${signedPct(spendChange)}</strong>。</p>
    ${providerTable(trackedProviders, true)}
    <p class="ramp-note">Ramp 的 Token 指标覆盖接入其用量和账单管理工具的企业，份额以该样本全部厂商为分母。混合实付单价随模型组合、缓存和折扣变化。11 月 27 日所在周包含美国感恩节。</p>
    <p class="ramp-links">${sourceLink}</p>
  </section>`;
}

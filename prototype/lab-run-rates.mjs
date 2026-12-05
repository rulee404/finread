import { readFileSync } from 'node:fs';
import { forecastCsvUrl, labs, snapshotUrl, trackerUrl } from './lab-run-rate-data.mjs';

const snapshot = (() => {
  try {
    const data = JSON.parse(readFileSync(snapshotUrl, 'utf8'));
    if (data.unit !== 'usd_billions' || !data.history?.length) throw new Error('Invalid 06.ai snapshot');
    return data;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
})();
const boardId = 'lab-arr-watch';
const latest = snapshot?.history[0];
const targets = latest
  ? ['now', ...Object.keys(latest.labs.anthropic).filter(key => key !== 'now' && key >= latest.date).sort()]
  : [];
const format = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 });
const amount = value => Number.isFinite(value) ? format.format(value * 10) : '—';
const periodLabel = target => target === 'now' ? '当期年化估算' : `${target.slice(0, 4)} 年末预测`;
const displayDate = date => /^\d{4}-\d{2}-\d{2}$/.test(date) ? `<time datetime="${date}">${date}</time>` : '—';
const link = (url, title) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
const sources = `<p class="ramp-links">${link(trackerUrl, '06.ai 原页面与方法')} ${link(forecastCsvUrl, '06.ai 每日预测 CSV')}</p>`;
const caveat = '来源为 06.ai 第三方模型，不是公司披露、FinRead 预测或全年确认收入。两家公司沿用各自收入确认口径；模型可能修订，即使没有新增公司披露。数值使用 CSV 精度，06.ai 页面取整后可能略有不同。';

function table(caption, first, columns, body) {
  return `<div class="stock-table-scroll" tabindex="0" role="region" aria-label="${caption}">
    <table class="stock-coverage-table lab-arr-table">
      <caption>${caption} · 亿美元</caption>
      <thead><tr><th scope="col">${first}</th>${columns.map(title => `<th scope="col">${title}</th>`).join('')}</tr></thead>
      <tbody>${body}</tbody>
    </table></div>`;
}

export function companyLabRunRate(slug) {
  if (!Object.hasOwn(labs, slug)) return '';
  const heading = '<h2>06.ai 年化收入追踪</h2>';
  if (!latest) return `<section class="stock-section" id="stock-${slug}-arr">${heading}<p>等待每日数据首次同步。</p>${sources}</section>`;
  const previous = snapshot.history[1];
  const rows = targets.map(target => {
    const { value, low, high } = latest.labs[slug][target];
    const before = previous?.labs[slug][target]?.value;
    const change = value - before;
    const changeText = Number.isFinite(change) ? (change < 0 ? '−' : change > 0 ? '+' : '') + amount(Math.abs(change)) : '—';
    return `<tr><th scope="row">${periodLabel(target)}</th><td><strong>${amount(value)}</strong></td>
      <td>${amount(low)}–${amount(high)}</td><td>${changeText}</td></tr>`;
  }).join('');
  const historyRows = snapshot.history.map(entry =>
    `<tr><th scope="row">${displayDate(entry.date)}</th>${targets.map(target => `<td>${amount(entry.labs[slug][target]?.value)}</td>`).join('')}</tr>`
  ).join('');
  return `<section class="stock-section" id="stock-${slug}-arr">
    <div class="stock-byline">${heading}<small>预测数据截至 ${displayDate(latest.date)}</small></div>
    ${table('最新预测', '项目', ['基准值', '80% 区间', '较上一版'], rows)}
    ${previous ? `<p class="ramp-note">上一版数据截至 ${displayDate(previous.date)}；变动可能来自模型方法调整。</p>` : ''}
    <details class="stock-revisions"><summary>展开最近 ${snapshot.history.length} 个预测版本</summary>
      ${table('预测修订记录', '数据日期', targets.map(periodLabel), historyRows)}
    </details>
    <p class="ramp-note">${caveat}</p>
    ${sources}<p class="ramp-links"><a href="#${boardId}">查看两家对照 →</a></p>
  </section>`;
}

export function labRunRateBoard() {
  const heading = '<h2>OpenAI 与 Anthropic · 06.ai 年化收入</h2>';
  if (!latest) return `<section class="stock-section" id="${boardId}">${heading}<p>等待每日数据首次同步。</p>${sources}</section>`;
  // Do not sum the model's uncertainty bounds: the inputs' forecast errors may be correlated.
  const rows = Object.entries(labs).map(([slug, label]) => `<tr><th scope="row"><a href="#stock-${slug}-arr">${label}</a></th>
    ${targets.map(target => `<td>${amount(latest.labs[slug][target].value)}</td>`).join('')}</tr>`).join('');
  const total = `<tr><th scope="row">合计（直接相加）</th>${targets.map(target =>
    `<td><strong>${amount(latest.labs.anthropic[target].value + latest.labs.openai[target].value)}</strong></td>`
  ).join('')}</tr>`;
  return `<section class="stock-section" id="${boardId}">
    <div class="stock-byline">${heading}<small>预测数据截至 ${displayDate(latest.date)}</small></div>
    ${table('两家公司对照', '公司', targets.map(periodLabel), rows + total)}
    <p class="ramp-note">${caveat} 点公司名查看 80% 区间和预测修订。</p>${sources}
  </section>`;
}

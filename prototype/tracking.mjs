import { readFileSync } from 'node:fs';
import { companyRampSnapshot, rampBoard } from './ramp-tokens.mjs';

const anthropicEssay = readFileSync(new URL('./tracking-data/anthropic-thesis.html', import.meta.url), 'utf8');
const crwvCapacity = JSON.parse(readFileSync(new URL('./tracking-data/crwv-capacity.json', import.meta.url), 'utf8'));

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const stocks = ['anthropic','spacex','crwv','openai','alphabet'].map(slug => {
  const stock = JSON.parse(readFileSync(new URL('./tracking-data/' + slug + '.json', import.meta.url)));
  stock.updates.sort((a,b) => b.date.localeCompare(a.date));
  stock.signals?.sort((a,b) => b.date.localeCompare(a.date));
  return { ...stock, slug };
});

function sourceLink(stock, key) {
  const [label, url] = stock.sources[key] ?? [];
  if (!label || !url || new URL(url).protocol !== 'https:') throw new Error(`无效的个股跟踪来源 ${stock.slug}/${key}`);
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

const sections = { thesis:'投资逻辑', capitalCoverage:'资本支出覆盖', projects:'数据中心交付', monetization:'模型货币化', signals:'叙事与市场情绪', metrics:'重点指标', updates:'每日消息', economics:'算力回报', rivals:'竞争格局' };

function coverageTable(stock, rows, caption, hasSources = false) {
  const display = value => value == null ? '—' : escape(String(value));
  const body = rows.map(row => {
    const gap = row.operatingCash == null ? null : Number((row.operatingCash - row.cashCapex).toFixed(2));
    const gapText = gap > 0 ? `+${gap}` : gap;
    return `<tr><th scope="row">${escape(row.period)}</th>
      <td>${display(row.revenue)}</td><td>${display(row.reportedCapex)}</td><td>${display(row.cashCapex)}</td>
      <td>${display(row.operatingCash)}</td><td><strong>${display(gapText)}</strong></td>
      ${hasSources ? `<td>${row.sources.map(key => sourceLink(stock, key)).join(' ')}</td>` : ''}</tr>`;
  }).join('');
  return `<div class="stock-table-scroll" tabindex="0" role="region" aria-label="${escape(caption)}">
    <table class="stock-coverage-table"><caption>${escape(caption)} · 亿美元</caption>
      <thead><tr><th scope="col">期间</th><th scope="col">收入</th><th scope="col">管理层 CapEx</th>
        <th scope="col">现金 CapEx</th><th scope="col">经营现金流</th><th scope="col">经营现金流减现金 CapEx</th>
        ${hasSources ? '<th scope="col">来源</th>' : ''}</tr></thead>
      <tbody>${body}</tbody>
    </table></div>`;
}

function capitalCoverageSection(stock) {
  const coverage = stock.capitalCoverage;
  if (!coverage) return '';
  return `<section class="stock-section" id="stock-${stock.slug}-capitalCoverage">
    <div class="stock-byline"><h2>${sections.capitalCoverage}</h2><small>模型更新 · <time datetime="${escape(coverage.date)}">${escape(coverage.date)}</time></small></div>
    <p class="stock-section-intro">${escape(coverage.summary)}</p>
    ${coverageTable(stock, coverage.historical, '财报实绩与公司指引', true)}
    ${coverageTable(stock, coverage.forecast, '2027–2030 年基准预测 · FinRead 模型')}
    <ul class="stock-coverage-notes">${coverage.notes.map(note => `<li>${escape(note)}</li>`).join('')}</ul>
    <div class="stock-sources">${coverage.sources.map(key => sourceLink(stock, key)).join(' ')}</div>
  </section>`;
}

const capacityStatuses = {
  live: '已上线／交付／起租',
  build: '在建／待交付',
  plan: '已签／规划'
};

function capacityStatus(status) {
  if (!Object.hasOwn(capacityStatuses, status)) throw new Error(`无效的 CRWV 项目状态 ${status}`);
  return `<span class="capacity-status capacity-status-${status}">${capacityStatuses[status]}</span>`;
}

function customerContracts(data, links) {
  if (!data.customerContracts?.length) return '';
  const rows = data.customerContracts.map(contract => {
    const site = escape(contract.site ?? '园区分配未披露。');
    const projectLink = contract.projectId
      ? `<a class="capacity-project-link" href="#stock-crwv-site-${escape(contract.projectId)}">查看对应分期</a>`
      : '';
    if (contract.projectId && !data.projects.some(project => project.id === contract.projectId)) {
      throw new Error(`无效的 CRWV 客户关联园区 ${contract.projectId}`);
    }
    return `<tr><th scope="row">${escape(contract.name)}<span class="capacity-note">${escape(contract.type)}</span></th>
      <td>${escape(contract.detail)}<div class="stock-sources">${links(contract.sources)}</div></td>
      <td>${site}${projectLink}</td></tr>`;
  }).join('');
  return `<section class="capacity-contracts" id="stock-crwv-customers">
    <h3>具名客户与已披露合同</h3>
    <p class="stock-section-intro">公开披露的客户样本。金额沿用公告中的承诺额、上限或订单初始价值。各笔合同的生效与计费依其条款和交付进度。</p>
    <table class="capacity-contract-table" aria-label="具名客户与已披露合同">
      <thead><tr><th scope="col">客户</th><th scope="col">订单与披露口径</th><th scope="col">园区对应</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}

function capacityTimeline(stock, data) {
  const sources = { ...stock, sources: data.sources };
  const links = keys => keys.map(key => sourceLink(sources, key)).join(' ');
  const yearLabel = year => year === null ? '后期／待定' : String(year);
  const years = [...new Set(data.projects.flatMap(project => project.milestones.map(milestone => milestone.year)))];
  for (const year of years) {
    if (year !== null && !Number.isInteger(year)) throw new Error(`无效的 CRWV 交付年份 ${year}`);
  }
  years.sort((a, b) => (a ?? Infinity) - (b ?? Infinity));
  const columns = years.map(year => ({
    label: yearLabel(year),
    year
  }));
  const metrics = data.metrics.map(metric => `<div><dt>${escape(metric.label)}</dt>
    <dd><strong>${escape(metric.value)}</strong><span>${escape(metric.note)}</span>${links(metric.sources)}</dd></div>`).join('');
  const history = data.history.map(([period, value]) => `<li>${escape(period)} <strong>${escape(value)}</strong></li>`).join('');
  const rows = data.projects.map(project => {
    const cells = columns.map(({ year, label }) => {
      const milestones = project.milestones.filter(milestone => milestone.year === year);
      if (!milestones.length) return '<td class="capacity-empty"></td>';
      const entries = milestones.map(milestone => `<div class="capacity-milestone">
        ${capacityStatus(milestone.status)}<strong>${escape(milestone.capacity)}</strong>
        <span class="capacity-note">${escape(milestone.note)}</span>
      </div>`).join('');
      return `<td><span class="capacity-mobile-year" aria-hidden="true">${escape(label)}</span>${entries}</td>`;
    }).join('');
    const customers = project.customers?.map(customer => `<div class="capacity-customer">
      <strong>${escape(customer.name)}</strong>
      <span class="capacity-note">${escape(customer.detail)}</span>
      <div class="stock-sources">${links(customer.sources)}</div>
    </div>`).join('') ?? '';
    const projectId = project.id ? ` id="stock-crwv-site-${escape(project.id)}"` : '';
    return `<tr${projectId}><th scope="row">${escape(project.name)}
      ${project.note ? `<span class="capacity-note">${escape(project.note)}</span>` : ''}
      <div class="stock-sources">${links(project.sources)}</div>
      ${customers || '<span class="capacity-note">终端客户未披露</span>'}</th>${cells}</tr>`;
  }).join('');
  const notes = data.notes.map(note => `<div><dt>${escape(note.title)}</dt>
    <dd>${escape(note.body)}<div class="stock-sources">${links(note.sources)}</div></dd></div>`).join('');
  return `<div class="capacity-tracker" id="stock-crwv-capacity">
    <div class="stock-byline"><h3>容量与交付时间轴</h3><small>资料核对至 <time datetime="${escape(data.reviewed)}">${escape(data.reviewed)}</time></small></div>
    <dl class="capacity-metrics">${metrics}</dl>
    <div class="capacity-history"><span>历史活跃容量（GW）</span><ol>${history}</ol>${links(['quarterly'])}</div>
    <p class="stock-section-intro">下表为公开披露的项目。关键 IT 负载、电网供电上限和业主计租容量沿用各自口径，汇总时须核对租户份额和重叠分期。客户计费还取决于设备部署、验收和合同起算日。</p>
    <div class="capacity-legend" aria-label="交付状态图例">${Object.keys(capacityStatuses).map(capacityStatus).join('')}
      ${data.customerContracts?.length ? '<a class="capacity-project-link" href="#stock-crwv-customers">查看具名客户与合同</a>' : ''}</div>
    <table class="capacity-timeline">
      <caption>公开点名的项目与分期 · ${data.projects.length} 项</caption>
      <thead><tr><th scope="col">园区与来源</th>${columns.map(column => `<th scope="col">${escape(column.label)}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
    ${customerContracts(data, links)}
    <details class="stock-revisions capacity-details"><summary>补充披露与容量口径</summary><dl>${notes}</dl></details>
  </div>`;
}

function projectsSection(stock) {
  if (!stock.projects?.length) return '';
  const timeline = stock.slug === 'crwv' ? capacityTimeline(stock, crwvCapacity) : '';
  const items = stock.projects.map(item => observation(stock, item)).join('');
  return `<section class="stock-section" id="stock-${stock.slug}-projects">
    <h2>${sections.projects}</h2>${timeline}
    ${timeline ? '<h3 class="capacity-watch-heading">近期交付验证点</h3>' : ''}
    <ul class="stock-observations">${items}</ul>
  </section>`;
}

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
  const reviewDate = s.slug === 'crwv' && crwvCapacity.reviewed > s.reviewed ? crwvCapacity.reviewed : s.reviewed;
  const links = Object.entries(sections).filter(([key]) => key === 'capitalCoverage' ? s.capitalCoverage : s[key]?.length).map(([key,title]) =>
    `<a href="#${id}-${key}">${title}</a>`).join('');
  const events = s.updates.map(u => `<li><time datetime="${escape(u.date)}">${escape(u.date)}</time><div><h3>${escape(u.title)}</h3><p>${escape(u.fact)}</p><p class="stock-impact"><b>对投资逻辑的影响</b>　${escape(u.impact)}</p>${sourceLink(s,u.source)}</div></li>`).join('');
  const pillars = s.pillars?.map(item => observation(s,item)).join('');
  const history = (s.revisions ?? []).map(r => `<p><time>${escape(r.date)}</time>　${escape(r.note)}</p>`).join('');
  return `<article id="${id}" class="view stock-page" data-parent="stocks">
    <a class="breadcrumb" href="#stocks">← 个股跟踪</a>${companyNavigation(s.slug)}
    <div class="stock-heading"><div><h1>${escape(s.name)}</h1><p>${escape(s.listing)} · ${escape(s.sector)}</p></div><small>${s.slug === 'crwv' ? '最近更新' : '资料核对至'} ${escape(reviewDate)}</small></div>
    <nav class="stock-contents" aria-label="本页目录">${links}${s.slug === 'crwv' ? '<a href="#stock-crwv-customers">客户与合同</a>' : ''}</nav>
    <section class="stock-thesis" id="${id}-thesis"><div class="stock-byline"><h2>投资逻辑</h2>${s.thesisDate ? `<small>作者当前判断 · ${escape(s.thesisDate)}</small>` : ''}</div>
    <h3>${escape(s.question)}</h3><p>${escape(s.thesis)}</p>
    ${s.essay ? `<a class="stock-essay-link" href="#${escape(s.essay.id)}">阅读完整投资逻辑 · ${escape(s.essay.title)} →</a>` : ''}
    ${pillars ? `<ul class="stock-observations stock-pillars">${pillars}</ul>` : ''}
    <div class="stock-checks"><div><h4>什么会削弱判断</h4><p>${escape(s.counter)}</p></div><div><h4>下一步验证</h4><p>${escape(s.next)}</p></div></div>
    ${history ? `<details class="stock-revisions"><summary>查看逻辑修订记录</summary>${history}</details>` : ''}</section>
    ${capitalCoverageSection(s)}${projectsSection(s)}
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

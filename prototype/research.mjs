import { readFileSync } from 'node:fs';

const feed = JSON.parse(readFileSync(new URL('./research-feed.json', import.meta.url), 'utf8'));
const institutions = new Map(feed.sources.map(source => [source.id, source]));
const allItems = feed.items.toSorted((a,b) => b.date.localeCompare(a.date));
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const localId = item => 'read-' + item.reader.slug;
const actionLabel = item => escape(item.reader.actionLabel ?? '阅读中文译文');

function link(url, text) {
  if (new URL(url).protocol !== 'https:') throw new Error('研究来源须使用 HTTPS');
  return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(text)} ↗</a>`;
}
function readerBlock(block, render) {
  const lines = block.split('\n').map(line => line.trim());
  if (lines.length < 3 || !lines[0].startsWith('|') || !/^\|(?:\s*:?-{3,}:?\s*\|)+$/.test(lines[1])) {
    return `<p>${render(block)}</p>`;
  }
  const rows = lines.map(line => {
    if (!line.startsWith('|') || !line.endsWith('|')) throw new Error('研报表格须以竖线界定每行');
    return line.slice(1, -1).split('|').map(cell => cell.trim());
  });
  const [headers, , ...data] = rows;
  if (rows.some(row => row.length !== headers.length)) throw new Error('研报表格列数不一致');
  return `<div class="reader-data-region" tabindex="0" role="region" aria-label="研究数据表，可横向滚动"><table>
    <thead><tr>${headers.map(cell => `<th scope="col">${render(cell)}</th>`).join('')}</tr></thead>
    <tbody>${data.map(([rowHeader, ...cells]) => `<tr><th scope="row">${render(rowHeader)}</th>${cells.map(cell => `<td>${render(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
function readArticle(item) {
  const slug = item.reader.slug;
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('无效文章标识 ' + slug);
  const text = readFileSync(new URL('./research/' + slug + '.md', import.meta.url), 'utf8').trim();
  const sections = [];
  for (const block of text.split(/\n\s*\n/)) {
    if (block.startsWith('## ')) sections.push({heading:block.slice(3), paragraphs:[]});
    else sections.at(-1).paragraphs.push(block);
  }
  if (!sections.length || sections.some(s => !s.heading || !s.paragraphs.length)) throw new Error('文章缺少正文 ' + slug);
  const minutes = Math.max(1, Math.ceil(sections.flatMap(s=>s.paragraphs).join('').length/380));
  return {...item, sections, minutes, institution:institutions.get(item.source).name};
}
const editions = allItems.filter(item=>item.reader).map(readArticle);
const picks = editions.slice(0,5);
const lead = picks[0];
const collections = editions.filter(item => item.reader.collection);
const idSet = new Set(editions.map(localId));
if (!lead || idSet.size !== editions.length) throw new Error('精选文章为空或标识重复');

function headline(item) {
  return `<span class="headline-source">${escape(item.institution)}</span> <span class="headline-view">${escape(item.reader.title)}</span>`;
}

function meta(item) {
  return `<div class="publication-meta"><span>${escape(item.reader.topic)}</span><time datetime="${escape(item.date)}">${escape(item.date)}</time></div>`;
}
function homeComparison() {
  if (!Number.isFinite(lead.reader.epsForecast)) return '';
  const comparison = picks.filter(item=>Number.isFinite(item.reader.epsForecast));
  if (comparison.length < 2) return '';
  return `<div class="forecast"><span>2027 年标普 500<br>每股盈利增速预测</span>${comparison.map(item=>`<a href="#${localId(item)}"><small>${escape(item.institution)}</small><strong>${item.reader.epsForecast}<em>%</em></strong></a>`).join('')}</div>`;
}
export const researchHomeLead = `<article class="journal-lead"><div class="lead-story"><div class="lead-meta"><a class="issue-label" href="#research">研报站 · 本期主读</a><time datetime="${escape(lead.date)}">${escape(lead.date)}</time></div>
<h2><a href="#${localId(lead)}">${headline(lead)}</a></h2><p>${escape(lead.reader.intro)}</p><a class="journal-action" href="#${localId(lead)}">${actionLabel(lead)} →</a></div>${homeComparison()}</article>`;

export function companyResearchLinks(company) {
  return editions.filter(item => item.reader.company === company).map(item =>
    `<a class="stock-essay-link" href="#${localId(item)}">${escape(item.date)} 个股专题 · ${escape(item.reader.title)} →</a>`
  ).join('');
}

function featureCard(item) {
  return `<article class="feature-reading">${meta(item)}<h2><a href="#${localId(item)}">${headline(item)}</a></h2><p>${escape(item.reader.intro)}</p><a class="reader-link" href="#${localId(item)}">${actionLabel(item)} →</a><small>${escape(item.reader.edition)} · 约 ${item.minutes} 分钟</small></article>`;
}
function bookshelf(item) {
  return `<article class="shelf-row"><div>${meta(item)}<h3><a href="#${localId(item)}">${headline(item)}</a></h3><p>${escape(item.reader.intro)}</p></div><a class="shelf-go" href="#${localId(item)}" aria-label="阅读《${escape(item.reader.title)}》"><small>约 ${item.minutes} 分钟</small> ${escape(item.reader.actionLabel ?? '阅读译文')} →</a></article>`;
}
function sourceDirectory() {
  return feed.sources.map(source=>{
    const latest = allItems.find(item=>item.source===source.id);
    const recent = latest ? `<span class="source-observation">${escape(latest.date)} · ${link(latest.url,latest.title)}</span>` : '';
    return `<li>${link(source.url,source.name + ' · ' + source.englishName)}<span>${escape(source.focus)}</span>${recent}</li>`;
  }).join('');
}
function editionPage(item) {
  const id = localId(item);
  const sections = item.sections.map((section,i)=>({...section, anchor:id+'-s'+(i+1)}));
  const toc = sections.map(s=>`<li><a href="#${s.anchor}">${escape(s.heading)}</a></li>`).join('');
  const sources = [{url:item.url, label:item.reader.sourceLabel ?? '英文原文'}, ...(item.reader.sources ?? [])];
  const render = item.reader.citationLinks ? value => escape(value).replace(/【(\d+)】/g, (citation, index) => {
    const source = sources[Number(index) - 1];
    if (!source) throw new Error('研报引用没有对应来源 ' + id + ' ' + citation);
    if (new URL(source.url).protocol !== 'https:') throw new Error('研究来源须使用 HTTPS');
    return `<a class="reader-citation" href="${escape(source.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(source.label)}">${citation}</a>`;
  }) : escape;
  const body = sections.map(s => `<section id="${s.anchor}"><h2>${escape(s.heading)}</h2>${s.paragraphs.map(block => readerBlock(block, render)).join('')}</section>`).join('');
  const originalTitle = item.reader.originalTitle ? `<p lang="en">${escape(item.reader.originalTitle)}</p>` : '';
  const sourceLinks = sources.map((source, i) => link(source.url, (item.reader.citationLinks ? `【${i + 1}】` : '') + source.label));
  const sourceList = item.reader.citationLinks
    ? `<details class="reader-source-list"><summary>全部资料来源（${sourceLinks.length}）</summary><ul>${sourceLinks.map(a => `<li>${a}</li>`).join('')}</ul></details>`
    : sourceLinks.join(' · ');
  const companyLink = item.reader.company && /^[a-z0-9-]+$/.test(item.reader.company)
    ? `<a href="#stock-${item.reader.company}">查看个股跟踪 →</a>` : '';
  return `<article class="view reader-page" id="${id}" data-parent="research"><a class="breadcrumb" href="#research">← 研报站</a>
<div class="reader-heading">${meta(item)}<h1>${headline(item)}</h1>${originalTitle}<div class="reader-signature">${escape(item.reader.byline)}<span>${escape(item.reader.edition)} · 约 ${item.minutes} 分钟</span></div></div>
<div class="reader-layout"><aside class="contents"><details open><summary>文章目录</summary><ul>${toc}</ul></details></aside>
<div class="journal-text"><div class="translation-line"><p>${escape(item.reader.scope)}${item.reader.citationLinks ? '' : ' 章节导航由 FinRead 整理。'}</p>${sourceList}</div>${body}
<div class="reader-end">${companyLink}${link(item.url,item.reader.sourceLabel ?? '核对英文原文')}<a href="#research">返回研报站 ↑</a></div></div></div></article>`;
}
export const researchPage = `<section class="view library" id="research"><div class="library-heading"><div><h1>研报站</h1><p>机构研究与 FinRead 原创专题</p></div><span>选入 ${picks.length} 篇 · 核对至 ${escape(feed.checked)}</span></div>
<div class="library-grid" id="institution-updates">${featureCard(lead)}<div class="shelf">${picks.slice(1).map(bookshelf).join('')}</div></div>
${collections.length ? '<section class="content-panel directory" id="research-collections" aria-labelledby="research-collections-title"><h2 id="research-collections-title">研报合集</h2><div class="shelf">' + collections.map(bookshelf).join('') + '</div></section>' : ''}
${editions.length > picks.length ? '<details class="content-panel directory"><summary>往期中文解读（' + (editions.length - picks.length) + '）</summary><div class="shelf">' + editions.slice(picks.length).map(bookshelf).join('') + '</div></details>' : ''}
<details class="content-panel directory"><summary>跟踪机构与原文入口（${feed.sources.length}）</summary><ul class="institution-list">${sourceDirectory()}</ul><h3>延伸阅读</h3><ul class="institution-list">${feed.furtherReading.map(source=>`<li>${link(source.url,source.name)}<span>${escape(source.focus)}</span></li>`).join('')}</ul></details></section>
${editions.map(editionPage).join('\n')}`;

import { readFileSync } from 'node:fs';
import { dailyCompanyWatch } from './tracking.mjs';
import { researchHomeLead } from './research.mjs';
export { researchPage } from './research.mjs';

const challengeCapital = 100_000;
const challengeLabel = `${challengeCapital / 10_000} 万美元挑战`;
const challengeCapitalUsd = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
}).format(challengeCapital);

const dec10Daily = {
  id: 'daily-2026-12-10', date: '2026-12-10',
  title: '加息、融资交割与项目暂停，算力建设更要核对现金',
  summary: 'FOMC加息，CoreWeave证券发行交割；博通披露新增长与现金流，NVIDIA最终季报和同行项目融资提供新的风险证据。',
};
const dec10Body = readFileSync(new URL('./daily-reports/ai-cash-rates-2026-12-10.html', import.meta.url), 'utf8');
const dec10Sections = [["rates", "政策利率与融资"], ["cash", "证券交割与建设融资"], ["earnings", "财报与控制"], ["market", "半导体反弹"], ["products", "分发与效率"], ["tsmc", "TSMC月营收"], ["watch", "下一步验证"]];
const dec10DailyCard = `<article class="content-panel daily-feature"><div class="publication-meta"><time datetime="${dec10Daily.date}">${dec10Daily.date}</time><span>AI 产业链</span></div><h2><a href="#${dec10Daily.id}">${dec10Daily.title}</a></h2><p>${dec10Daily.summary}</p><a class="text-link" href="#${dec10Daily.id}">阅读全文 →</a></article>`;
const dec10DailyReader = `<article class="view reader-page" id="${dec10Daily.id}" data-parent="daily"><a class="breadcrumb" href="#daily">← 日报</a><div class="reader-heading"><div class="publication-meta"><time datetime="${dec10Daily.date}">${dec10Daily.date}</time><span>FinRead · AI 产业链</span></div><h1>${dec10Daily.title}</h1><p>${dec10Daily.summary}</p></div><div class="reader-layout"><aside class="contents" aria-label="日报目录"><details open><summary>文章目录</summary><ul>${dec10Sections.map(([slug,title])=>`<li><a href="#${dec10Daily.id}-${slug}">${title}</a></li>`).join('')}</ul></details></aside><div class="journal-text daily-story">${dec10Body}<div class="reader-end"><a href="#daily">返回日报 ↑</a><a href="#stock-crwv">查看公司跟踪 →</a></div></div></div></article>`;

const dec08Daily = {
  id: 'daily-2026-12-08', date: '2026-12-08',
  title: 'CoreWeave 新融资与合并讨论终止，现金验证进入下一步',
  summary: 'CoreWeave 披露组合发行与预付预期，SpaceX 和 Tesla 终止合并讨论；半导体继续下跌，融资、稀释和验收回款分开核对。',
};
const dec08Body = readFileSync(new URL('./daily-reports/ai-capital-2026-12-08.html', import.meta.url), 'utf8');
const dec08Sections = [['financing','融资与潜在稀释'],['space','合并讨论终止'],['market','半导体与市场结构'],['enterprise','企业采用与实付'],['macro','晚间贸易与信贷'],['watch','下一步验证']];
const dec08DailyCard = `<article class="content-panel daily-feature"><div class="publication-meta"><time datetime="${dec08Daily.date}">${dec08Daily.date}</time><span>AI 产业链</span></div><h2><a href="#${dec08Daily.id}">${dec08Daily.title}</a></h2><p>${dec08Daily.summary}</p><a class="text-link" href="#${dec08Daily.id}">阅读全文 →</a></article>`;
const dec08DailyReader = `<article class="view reader-page" id="${dec08Daily.id}" data-parent="daily"><a class="breadcrumb" href="#daily">← 日报</a><div class="reader-heading"><div class="publication-meta"><time datetime="${dec08Daily.date}">${dec08Daily.date}</time><span>FinRead · AI 产业链</span></div><h1>${dec08Daily.title}</h1><p>${dec08Daily.summary}</p></div><div class="reader-layout"><aside class="contents" aria-label="日报目录"><details open><summary>文章目录</summary><ul>${dec08Sections.map(([slug,title])=>`<li><a href="#${dec08Daily.id}-${slug}">${title}</a></li>`).join('')}</ul></details></aside><div class="journal-text daily-story">${dec08Body}<div class="reader-end"><a href="#daily">返回日报 ↑</a><a href="#stock-crwv">查看公司跟踪 →</a></div></div></div></article>`;

const dec07Daily = {
  id: 'daily-2026-12-07', date: '2026-12-07',
  title: '司法表态与租价分化，新交易周继续核对现金',
  summary: 'NVIDIA 获当前证据层面的澄清，密码研究限制仍待书面确认；H100 按需指数下行与供应商挂牌稳定并存。',
};
const dec07Body = readFileSync(new URL('./daily-reports/ai-evidence-2026-12-07.html', import.meta.url), 'utf8');
const dec07Sections = [['nvidia','NVIDIA 证据边界'],['crypto','密码研究与监管'],['gpu','GPU 租价分化'],['space','Starship 测试进度'],['watch','新交易周验证']];
const dec07DailyCard = `<article class="content-panel daily-feature"><div class="publication-meta"><time datetime="${dec07Daily.date}">${dec07Daily.date}</time><span>AI 产业链</span></div><h2><a href="#${dec07Daily.id}">${dec07Daily.title}</a></h2><p>${dec07Daily.summary}</p><a class="text-link" href="#${dec07Daily.id}">阅读全文 →</a></article>`;
const dec07DailyReader = `<article class="view reader-page" id="${dec07Daily.id}" data-parent="daily"><a class="breadcrumb" href="#daily">← 日报</a><div class="reader-heading"><div class="publication-meta"><time datetime="${dec07Daily.date}">${dec07Daily.date}</time><span>FinRead · AI 产业链</span></div><h1>${dec07Daily.title}</h1><p>${dec07Daily.summary}</p></div><div class="reader-layout"><aside class="contents" aria-label="日报目录"><details open><summary>文章目录</summary><ul>${dec07Sections.map(([slug,title])=>`<li><a href="#${dec07Daily.id}-${slug}">${title}</a></li>`).join('')}</ul></details></aside><div class="journal-text daily-story">${dec07Body}<div class="reader-end"><a href="#daily">返回日报 ↑</a><a href="#stock-crwv">查看公司跟踪 →</a></div></div></div></article>`;

const dec06Daily = {
  id: 'daily-2026-12-06', date: '2026-12-06',
  title: '贷款定价与资本开支，关键证据继续落地',
  summary: 'CoreWeave 管理层确认贷款定价，TSMC 总额澄清避免重复计算；模型公司的密码迁移提前，周报继续检验现金、容量与融资。',
};
const dec06Body = readFileSync(new URL('./daily-reports/ai-verification-2026-12-06.html', import.meta.url), 'utf8');
const dec06Sections = [['financing','贷款定价与提款'],['security','密码迁移时间表'],['capex','TSMC 投资总额'],['industry','服务器增长预测'],['watch','下一步验证']];
const dec06DailyCard = `<article class="content-panel daily-feature"><div class="publication-meta"><time datetime="${dec06Daily.date}">${dec06Daily.date}</time><span>AI 产业链</span></div><h2><a href="#${dec06Daily.id}">${dec06Daily.title}</a></h2><p>${dec06Daily.summary}</p><a class="text-link" href="#${dec06Daily.id}">阅读全文 →</a></article>`;
const dec06DailyReader = `<article class="view reader-page" id="${dec06Daily.id}" data-parent="daily"><a class="breadcrumb" href="#daily">← 日报</a><div class="reader-heading"><div class="publication-meta"><time datetime="${dec06Daily.date}">${dec06Daily.date}</time><span>FinRead · AI 产业链</span></div><h1>${dec06Daily.title}</h1><p>${dec06Daily.summary}</p></div><div class="reader-layout"><aside class="contents" aria-label="日报目录"><details open><summary>文章目录</summary><ul>${dec06Sections.map(([slug,title])=>`<li><a href="#${dec06Daily.id}-${slug}">${title}</a></li>`).join('')}</ul></details></aside><div class="journal-text daily-story">${dec06Body}<div class="reader-end"><a href="#daily">返回日报 ↑</a><a href="#stock-crwv">查看公司跟踪 →</a></div></div></div></article>`;

const latestDaily = {
  id: 'daily-2026-12-05',
  date: '2026-12-05',
  title: '控制风险与收入放缓，融资仍要穿过回款',
  summary: 'NVIDIA 正式披露控制缺陷，OpenAI 年化收入目标出现压力；SpaceX 与 Amazon 融资落实后，继续核对交付、付款与现金义务。',
};
const latestDailySections = [
  ['controls', 'NVIDIA 的控制风险'],
  ['revenue', 'OpenAI 的年化收入'],
  ['financing', '融资与付款义务'],
  ['market', '市场与非农'],
  ['watch', '下一步验证'],
];
const latestDailyBody = readFileSync(new URL('./daily-reports/ai-controls-financing-2026-12-05.html', import.meta.url), 'utf8');
const latestDailyDate = `<time datetime="${latestDaily.date}">${latestDaily.date}</time>`;
const latestDailyCard = `<article class="content-panel daily-feature">
  <div class="publication-meta">${latestDailyDate}<span>AI 产业链</span></div>
  <h2><a href="#${latestDaily.id}">${latestDaily.title}</a></h2>
  <p>${latestDaily.summary}</p><a class="text-link" href="#${latestDaily.id}">阅读全文 →</a>
</article>`;
const latestDailyReader = `<article class="view reader-page" id="${latestDaily.id}" data-parent="daily">
  <a class="breadcrumb" href="#daily">← 日报</a>
  <div class="reader-heading"><div class="publication-meta">${latestDailyDate}<span>FinRead · AI 产业链</span></div><h1>${latestDaily.title}</h1><p>${latestDaily.summary}</p></div>
  <div class="reader-layout"><aside class="contents" aria-label="日报目录"><details open><summary>文章目录</summary><ul>${latestDailySections.map(([slug, title]) => `<li><a href="#${latestDaily.id}-${slug}">${title}</a></li>`).join('')}</ul></details></aside>
    <div class="journal-text daily-story">${latestDailyBody}<div class="reader-end"><a href="#daily">返回日报 ↑</a><a href="#stock-crwv">查看公司跟踪 →</a></div></div>
  </div>
</article>`;

const dailyIssue = {
  id: 'daily-2026-12-04',
  date: '2026-12-04',
  title: 'AI 用量还在增长，谁能把它变成现金？',
  summary: '从 OpenAI 的收入预期缺口和企业 Token 账单出发，比较 OpenAI、Anthropic、Alphabet 与 SpaceX 的变现路径，并追踪算力项目从通电到回款的进度。',
};
const dailyIssueSections = [
  ['openai', 'OpenAI 的收入预期缺口'],
  ['ramp', 'Ramp 的用量、单价和账单'],
  ['companies', '四家公司的变现路径'],
  ['outlook', '2027 年收入压力测试'],
  ['infra', '算力交付、融资与现金流'],
  ['watch', '哪些信号会改变判断'],
];
const dailyIssueBody = readFileSync(new URL('./daily-reports/ai-monetization-2026-12-04.html', import.meta.url), 'utf8');
const dailyIssueDate = `<time datetime="${dailyIssue.date}">${dailyIssue.date}</time>`;
const dailyIssueContents = dailyIssueSections.map(([slug, title]) =>
  `<li><a href="#${dailyIssue.id}-${slug}">${title}</a></li>`).join('');
const dailyIssueReader = `<article class="view reader-page" id="${dailyIssue.id}" data-parent="daily">
  <a class="breadcrumb" href="#daily">← 日报</a>
  <div class="reader-heading"><div class="publication-meta">${dailyIssueDate}<span>FinRead · AI 产业链</span></div>
    <h1>${dailyIssue.title}</h1>
    <p>${dailyIssue.summary}</p>
  </div>
  <div class="reader-layout">
    <aside class="contents" aria-label="日报目录"><details open><summary>文章目录</summary><ul>${dailyIssueContents}</ul></details></aside>
    <div class="journal-text daily-story">${dailyIssueBody}
      <div class="reader-end"><a href="#daily">返回日报 ↑</a><a href="#ramp-token-watch">查看模型指标 →</a></div>
    </div>
  </div>
</article>`;

const news = [
  ["12.09", "政策", "FOMC加息25bp，2027年利率预测上调", "预测与承诺路径区分，浮息建设融资继续核提款和回款。", "daily-2026-12-10-rates"],
  ["12.09", "融资", "CoreWeave证券组合完成交割", "净额29.604亿美元，客户预付与DDTL释放单列。", "stock-crwv-updates"],
  ["12.09", "财报", "博通AI收入223亿美元，现金转化环比回落", "下一季指引与实际确认收入分开。", "daily-2026-12-10-earnings"],
  ["12.09", "风险", "Monarch因融资未完成减缓施工", "Nscale预计2027Q1融资交割后恢复，尚非永久取消。", "stock-anthropic-updates"],
  ['12.07','融资','CoreWeave 披露约30亿美元股权与权证组合发行','预计12/9交割、净额29.604亿美元；客户预付、ATM实收与贷款提款分别核对。','stock-crwv-updates'],
  ['12.07','并购','SpaceX与Tesla终止潜在合并评估','双方8-K称未能就价格及其他条款达成一致，独立经营成为当前验证基线。','stock-spacex-updates'],
  ['12.07','市场','SOX再跌约3.96%，尚不能由跌幅识别CTA卖盘','ETF份额未核全，不把价格导致的AUM下降当净赎回。','daily-2026-12-08-market'],
  ['12.06','司法','NVIDIA：司法部长称目前无犯罪证据','下游出口调查继续；内控与10-Q延期仍待正式披露。','daily-2026-12-07-nvidia'],
  ['12.06','监管','Reuters：NSA考虑AI密码研究限制','匿名源报道，正式要求、权限与适用范围仍未确认。','stock-anthropic-updates'],
  ['12.05','租价','Ornn H100按需指数新核到2.84美元','参考点较前日下降6.27%；不代表企业长约或CoreWeave实收。','daily-2026-12-07-gpu'],
  ['12.06','航天','Starship43完成六发动机静态点火','官方确认测试进度，尚非发射、客户验收或新增收入。','stock-spacex-updates'],
  ['12.05','融资','CoreWeave 官号转发 CFO：43 亿贷款已定价','SOFR 加 3.00% 与前期报道相符；最终签约、提款条件和到账仍需原件确认。','stock-crwv-updates'],
  ['12.04','产能','TSMC 澄清美国投资仍为 2,650 亿美元','12/6 版 CNA 完整报道补核，口头提及的 1,000 亿对应此前扩张，避免重复相加。','daily-2026-12-06-capex'],
  ['12.05','安全','Anthropic 与 OpenAI 将密码迁移提前至 2027 上半年','关键系统更早；不影响 NIST 后量子标准，未披露可独立复现方法或新增收入。','stock-anthropic-updates'],
  ['12.04','治理','NVIDIA 披露重大控制缺陷及季度申报延期','部分既往控制结论不应继续依赖；公司同时明确未导致历史财报错报。正式通知发布于盘后，继续核对最终 10-Q 与出口合规。','daily-2026-12-05'],
  ['12.04','经营','OpenAI 年化收入目标出现压力','CNBC 转述 WSJ：11 月底约 500 亿美元，与 9 月底近乎持平。公司回应企业与广告增长；年化估计不能代替季度实收。','daily-2026-12-05'],
  ['12.04','融资','SpaceX 最终设备租赁明确预付与摊还','设备采购上限 513 亿美元，分批交付，初始租金 15%。正式协议支持融资能力，起租、验收与客户回款仍需逐批验证。','stock-spacex-updates'],
  ['12.03','融资','CoreWeave 贷款指示利差下调 25 个基点','彭博署名分发稿称，43 亿美元拟议贷款利差从基准加 325 降至加 300 个基点，认购超过 100 亿美元。最终文件、可提款条件和实际现金仍需分别核验。','stock-crwv-updates'],
  ['12.03','航天','Tesla 与 SpaceX 仍未达成合并协议','Tesla 董事长在股东会上称谈判取得进展，但不能保证达成。换股比例、少数股东利益与治理条款仍待披露。','stock-spacex-updates'],
  ['12.03','安全','Cloudflare 将全面后量子迁移提前到 2027 年','原目标为 2029 年；升级继续免费。政府最新评估没有即时、广泛的密码安全威胁，产品迁移不能直接当作收入上修。','dec03-public-evidence'],
  ['12.03','宏观','服务业订单增强，就业分项转入收缩','11 月 ISM 服务业 55.8，新订单 61.9，就业 48.9。需求强与招聘弱并存，光纤、电力设备和存储仍在短缺名单。','dec03-public-evidence'],
  ['12.02','AI 软件','Snowflake 上调产品收入指引，Salesforce 现金流下降','两家公司同日发布截至 10 月末的季报。关注续约和实际现金，而不只比较 AI 产品发布数量。','enterprise-earnings'],
  ['12.02','融资','CoreWeave 43 亿美元贷款收到逾 80 亿美元认购','彭博引述知情人士，收簿提前到 12 月 3 日美东中午。认购仍需转成最终签约和符合条件的提款。','stock-crwv-updates'],
  ['12.02','信用','高收益债利差降至 351 个基点','数据观测日为 12 月 1 日，较前日收窄 9 个基点；尚未覆盖 12 月 2 日的股市和融资变化。','oas'],
  ['12.02','情绪','美股反弹后，CNN 指数仍在恐惧区','北京时间 18:27 的读数为 30.8。这个指数综合七项市场信号，可与 AAII 调查的散户预期对照。','fear-greed'],
  ['12.01','AI 产业链','H100 租约成交基准为每卡时 2.87 美元','Ornn 当期 B200 基准为 8.95 美元。同日还能对照 Silicon Data 的标准化租价。','gpu-prices'],
  ['11.30','信用','美国高收益债利差回到 360 个基点','前一个观测值为 368 个基点。低评级企业相对美债的利息补偿收窄了 8 个基点。','oas'],
  ['11.25','情绪','AAII 调查里，看空者仍多于看多者','37.1% 的受访者看涨，45.4% 看跌，差距为 8.3 个百分点。调查问的是未来六个月。','aaii-spread'],
];
function timeline() {
  const items = news.map(([date,tag,title,body,id]) => `<li><time>${date}</time><div>
    <small>${tag}</small><a class="news-title" href="#${id}">${title}</a>
    <p>${body}</p><a class="text-link" href="#${id}">看趋势与来源 →</a>
  </div></li>`);
  return `<ol class="timeline">${items.join('')}</ol>`;
}
export const homeEditorial = `<div class="editorial-grid">${researchHomeLead}
<aside class="digest"><div class="block-title"><h2>日报</h2><a href="#daily">全部日报 →</a></div>
<ol class="timeline"><li><time datetime="${dec10Daily.date}">${dec10Daily.date.slice(5).replace('-', '.')}</time><div><small>AI 产业链</small><a class="news-title" href="#${dec10Daily.id}">${dec10Daily.title}</a></div></li></ol></aside></div>
<div class="home-shortcuts"><a href="#weekly"><strong>本周仓位计划</strong><span>调仓条件与上周复盘 →</span></a><a href="#portfolio"><strong>公开持仓</strong><span>持仓快照与逐笔成交 →</span></a><a href="#challenge"><strong>${challengeLabel}</strong><span>独立组合与交易记录 →</span></a></div>`;
const enterpriseEarnings = `<section class="content-panel" id="enterprise-earnings"><h2>12 月 2 日 · 企业 AI 的收入与现金检验</h2>
<p><b>Snowflake FY2027 第三季度</b>：产品收入 16.817 亿美元，同比增长 45%；净收入留存率从上季 126% 升至 129%。全年产品收入指引从 60.70 亿上调到 62.32 亿美元。经营现金流 1.701 亿减现金资本支出 0.043 亿，简单自由现金流约 1.658 亿美元；公司调整后口径为 1.818 亿美元。GAAP 营业利润率为 −12.9%，调整后为 16.6%。<a href="https://www.sec.gov/Archives/edgar/data/1640147/000164014726000046/fy2027q3earnings.htm" target="_blank" rel="noopener noreferrer">SEC 业绩公告 ↗</a></p>
<p><b>Salesforce FY2027 第三季度</b>：收入 116.30 亿美元，同比增长 13%，其中 Informatica 贡献 4.70 亿美元。简单自由现金流 14.66 亿美元，同比下降约 33%；GAAP／调整后营业利润率为 22.8%／36.4%。这些集团数字尚不能单独证明 Agent 产品的实际付费与利润。<a href="https://www.sec.gov/Archives/edgar/data/1108524/000110852426000258/crm-q3fy27xexhibit991.htm" target="_blank" rel="noopener noreferrer">SEC 业绩公告 ↗</a></p>
<p>两份公告的季度均截至 2026 年 10 月 31 日。下次看扩容、续约、实际收款和使用成本；预览、标价与预订年化收入分别记录。</p></section>`;
const dec03Evidence = `<section class="content-panel" id="dec03-public-evidence"><h2>12 月 3 日 · 安全迁移与真实需求</h2>
<p><b>Cloudflare</b>把全面后量子密码迁移从 2029 年提前到 2027 年，计划 2027 年第一季度发行后量子 MTC 证书；公司称目前 73% 的浏览器连接已使用后量子加密。升级继续免费，尚无新增合同金额或收入指引。<a href="https://blog.cloudflare.com/project-quantum-leap/" target="_blank" rel="noopener noreferrer">公司原文 ↗</a></p>
<p>12 月 2 日 ONCD、NSA 与 CISA 联合声明称，近期先进 AI 研究影响部分现用密码的安全性；当前评估不构成即时、广泛威胁。声明未公开足以独立复现的技术细节，不能将风险升级解读为密码已经普遍破解。<a href="https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/" target="_blank" rel="noopener noreferrer">政府原文 ↗</a></p>
<p><b>11 月 ISM 服务业</b>从 54.5 升至 55.8，新订单从 55.9 升至 61.9，就业从 51.4 降至 48.9，价格指数由 73.0 降至 68.5 但仍表示上涨。光纤、存储、变压器等仍列短缺；行业问卷不能直接归为某家公司的新增订单。<a href="https://www.prnewswire.com/news-releases/services-pmi-at-55-8-november-2026-ism-services-pmi-report-302955892.html" target="_blank" rel="noopener noreferrer">ISM 署名原始分发稿 ↗</a></p></section>`;
export const dailyPage = `<section class="view content-page" id="daily">
  <h1>日报</h1>
  ${dec10DailyCard}
  ${dec08DailyCard}
  ${dec07DailyCard}
  ${dec06DailyCard}
  ${latestDailyCard}
  <article class="content-panel daily-feature">
    <div class="publication-meta">${dailyIssueDate}<span>AI 产业链</span></div>
    <h2><a href="#${dailyIssue.id}">${dailyIssue.title}</a></h2>
    <p>${dailyIssue.summary}</p>
    <a class="text-link" href="#${dailyIssue.id}">阅读全文 →</a>
  </article>
  <div class="content-panel"><h2>往期市场简讯</h2>${timeline()}</div>
  ${dec03Evidence}${enterpriseEarnings}${dailyCompanyWatch}
</section>${dec10DailyReader}${dec08DailyReader}${dec07DailyReader}${dec06DailyReader}${latestDailyReader}${dailyIssueReader}`;
const week49Body = readFileSync(new URL('./daily-reports/ai-weekly-2026-W49.html', import.meta.url), 'utf8');
const week49Card = `<article class="content-panel daily-feature"><div class="publication-meta"><time datetime="2026-12-06">2026-12-06</time><span>2026-W49 · 11/30—12/6</span></div><h2><a href="#weekly-2026-W49">现金转化与合规验证，周五跌势之外的整周证据</a></h2><p>比较周行情、租价、项目融资与资金口径，检验建设扩张能否转成股东现金回报。</p><a class="text-link" href="#weekly-2026-W49">阅读全文 →</a></article>`;
const week49Reader = `<article class="view reader-page" id="weekly-2026-W49" data-parent="weekly"><a class="breadcrumb" href="#weekly">← 周报</a><div class="reader-heading"><div class="publication-meta"><time datetime="2026-12-06">2026-12-06</time><span>FinRead · W49</span></div><h1>现金转化与合规验证，周五跌势之外的整周证据</h1><p>新闻窗口11/30—12/6核对时点；市场交易周11/30—12/4，回报基准11/27收盘。</p></div><div class="journal-text daily-story">${week49Body}<div class="reader-end"><a href="#weekly">返回周报 ↑</a><a href="#daily-2026-12-06">查看最新日报 →</a></div></div></article>`;
export const weeklyPage = `<section class="view content-page" id="weekly"><h1>周报与仓位计划</h1><p class="deck">把操作条件提前写下来，下一期对照实际成交和判断偏差。</p>${week49Card}
<div class="content-panel"><div class="block-title"><h2>本周仓位变动计划</h2><small>11 月 30 日 — 12 月 6 日</small></div><p>本周暂无已公开计划。</p>
<details class="plan-editor"><summary>编辑本机草稿</summary><form id="plan"><label>准备调整的仓位<input name="allocation" placeholder="标的或板块、当前占比、目标占比"></label><label>什么条件下行动<input name="trigger" placeholder="记录可核验的价格、数据或事件"></label><label>什么变化会让计划失效<input name="cancel" placeholder="判断失效或放弃操作的条件"></label><label>执行后复盘<textarea name="review" placeholder="实际成交、偏离计划的原因"></textarea></label><div><button>保存本机草稿</button> <output id="saved" aria-live="polite"></output></div></form></details></div>
<div class="content-panel"><h2>往期周报</h2><details open><summary><time>2026.04.06</time>　稳定币、预测市场与平台收入</summary><p>旧站第 12 期比较三种收入来源。关注 Robinhood 的交易收入能否扩展到更多品类、Coinbase 的订阅与服务能否缓冲交易波动，以及 Circle 的支付网络何时贡献收入。该期留下的是研究判断，具体仓位比例未披露。</p><a data-site-path="/weekly/weekly-12" hidden>阅读周报原文 →</a></details><details><summary><time>2026.03.09</time>　增长与利润能否同时维持？</summary><p>旧站第 8 期从 Robinhood 的收入增速与利润率出发，讨论加密交易活跃带来的周期性收入，以及订阅等收入的持续性。</p><a data-site-path="/weekly/weekly-8" hidden>阅读周报原文 →</a></details></div></section>${week49Reader}`;
export const portfolioPage = `<section class="view content-page" id="portfolio"><h1>公开持仓</h1><p class="deck">按报表期查看持仓快照与逐笔成交。${challengeLabel}单独记账。</p>
<div class="portfolio-nav"><a href="#positions">持仓快照</a><a href="#trades">全部交易单</a><a href="#challenge">${challengeLabel}</a></div>
<section class="content-panel" id="positions"><h2>持仓快照</h2><div data-ledger="positions">尚未发布持仓快照。</div></section>
<section class="content-panel" id="trades"><h2>全部交易单</h2><div data-ledger="trades">尚未发布逐笔成交。股票和期权按成交时间排列。</div></section>
<section class="content-panel challenge" id="challenge"><div class="block-title"><h2>${challengeLabel}</h2><small>独立组合</small></div><p class="challenge-number">${challengeCapitalUsd} <small>挑战起始本金</small></p><div data-ledger="challenge">挑战起始日、净值与成交记录待首次披露。</div></section>
<details class="content-panel import"><summary>本机预览交易报表</summary><p>选择 IBKR Activity Statement 的 CSV，预览其中的期末持仓和成交明细。刷新后清除。挑战账户请单独选择对应报表。</p>
<label>预览组合 <select id="book"><option value="main">主组合</option><option value="challenge">${challengeLabel}</option></select></label> <label>选择 CSV <input id="statement" type="file" accept=".csv,text/csv"></label><output id="import-status" aria-live="polite"></output></details></section>`;

import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('./snapshot.json', import.meta.url), 'utf8'));
const { inflation, market, sentiment } = data;
const bea = ['BEA · 个人收入与支出', 'https://www.bea.gov/news/2026/personal-income-and-outlays-october-2026'];
const fed = ['美联储 · 2% 目标', 'https://www.federalreserve.gov/faqs/economy_14400.htm'];
const bls = id => ['BLS · 原始序列', 'https://data.bls.gov/timeseries/' + id];
const quote = symbol => ['Yahoo Finance · 历史行情', 'https://finance.yahoo.com/quote/' + encodeURIComponent(symbol) + '/history/'];
const poll = ['AAII · 投资者情绪调查', 'https://www.aaii.com/sentimentsurvey'];
const cnn = ['CNN · 指标与计算方法', 'https://www.cnn.com/markets/fear-and-greed'];
const fearRating = { 'extreme fear':'极度恐惧', fear:'恐惧', neutral:'中性', greed:'贪婪', 'extreme greed':'极度贪婪' }[sentiment.fearGreedRating];
const fearTime = new Intl.DateTimeFormat('zh-CN', { timeZone:'Asia/Shanghai', month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:false }).format(new Date(sentiment.fearGreedAsOf));
const [, bull, neutral, bear] = sentiment.aaii.at(-1);
const month = { cadence:'月', unit:'%', delta:'pp', digits:1 };
const dailyIndex = { unit:' 点', delta:'点', digits:2 };
const usd = { prefix:'$', digits:2 };
const pceVintage = '历史趋势采用 BEA 各月公布时的读数，后续修订可能改变历史值。';
const cpiGap = '使用未季调指数。2025 年 10 月缺少同月基数，因此此快照的同比截至 2026 年 9 月。';
const pollSplit = '本期受访者看多 ' + bull.toFixed(1) + '%，中性 ' + neutral.toFixed(1) + '%，看空 ' + bear.toFixed(1) + '%。';
const weekPoll = { cadence:'周', unit:'%', delta:'pp', digits:1 };
const inputs = JSON.parse(readFileSync(new URL('./industry-snapshot.json', import.meta.url), 'utf8'));
const cftcSource = ['CFTC · 金融期货持仓（仅期货）','https://publicreporting.cftc.gov/Commitments-of-Traders/TFF-Futures-Only/gpe5-46if'];
const simplify = ['Simplify · CTA 基金持仓','https://www.simplify.us/etfs/cta-simplify-managed-futures-strategy-etf#portfolio-holdings'];
const ornn = ['Ornn · 每日结算','https://data.ornn.com/'];
const silicon = gpu => ['Silicon Data · '+gpu+' 逐日读数','https://www.silicondata.com/products/silicon-index/'+gpu.toLowerCase()];
const gpuRate = {prefix:'$', unit:' / 卡时', delta:'美元', digits:2};
const ctaDate = '2026-12-04';
const tradedate = '2026-12-08';

function metric(id, label, summary, series, sources, more, options = {}) {
  return { id, label, summary, series, sources, more, unit:'', cadence:'日', digits:2, ...options };
}
function rentIndex(id, chip, series) {
  return metric(id,chip+' 标准化租价', '专业云与 GPU 市场的标准化每卡时价格，可逐日比较。',
    series,[silicon(chip),['Silicon Data · 编制方法','https://www.silicondata.com/products/silicon-index/methodology']],
    '按单卡小时统一计价，校正租期、配置和互联等差异。与 Ornn 的样本和算法不同。变化栏为每卡时美元差额。',gpuRate);
}

export const gpuQuotes = [
  {name:'Ornn',basis:'成交结算',date:'2026-12-04',h100:3.03,b200:8.71,link:ornn[1],note:'本行保留12月4日可比双型号读数；12月8日H100新读数2.98另列下方指标，B200本轮未重核。'},
  {name:'Silicon Data',basis:'标准化指数',date:inputs.siliconH100.at(-1)[0],h100:inputs.siliconH100.at(-1)[1],b200:inputs.siliconB200.at(-1)[1],link:silicon('H100')[1],note:'专业云与 GPU 市场样本，校正租期与硬件配置。',bLink:silicon('B200')[1]},
  {name:'Lambda',basis:'按需挂牌',date:'2026-12-02',h100:4.59,b200:7.69,link:'https://lambda.com/pricing',note:'8 卡 HGX 实例，官方直接列出每卡时费率，另加适用税费。'},
  {name:'Nebius',basis:'按需挂牌',date:'2026-12-02',h100:4.50,b200:8.50,link:'https://nebius.com/prices',note:'HGX 按需 GPU-hour 栏。存储等按产品另计。'},
  {name:'CoreWeave',basis:'按需挂牌',date:'2026-12-02',h100:64.56/8,b200:115.04/8,link:'https://www.coreweave.com/pricing',note:'8 卡 HGX 整机分别为 $64.56 和 $115.04 每小时，除以 8 折算。'}
];

export const groups = [
  { id:'inflation', section:'macro', title:'美国通胀', metrics:[
    metric('pce-yoy','总体 PCE 同比','美国家庭消费的商品和服务比一年前贵了多少。美联储用它衡量长期 2% 目标。',inflation.pceYearly,[bea,fed],pceVintage,{...month,reference:{value:2,label:'美联储长期目标 2%'}}),
    metric('pce-mom','总体 PCE 环比','整体消费价格比上个月涨了多少，能更快看出通胀加速或放缓。',inflation.pceMonthly,[bea],pceVintage,month),
    metric('core-pce-yoy','核心 PCE 同比','剔除食品与能源后，消费价格过去一年的涨幅，常用于观察较持久的通胀压力。',inflation.corePceYearly,[bea],pceVintage,month),
    metric('core-pce-mom','核心 PCE 环比','剔除食品与能源后，消费价格较上月的涨幅。连续几个月回落才更能说明降温。',inflation.corePceMonthly,[bea],pceVintage,month),
    metric('cpi-yoy','总体 CPI 同比','美国城市消费者购买一篮子商品和服务，成本比一年前涨了多少。',inflation.cpiYearly,[bls('CUUR0000SA0')],cpiGap,{...month,digits:2}),
    metric('cpi-mom','总体 CPI 环比','城市消费篮子比上月贵了多少。季调处理减弱节假日等规律性波动的影响。',inflation.cpiMonthly,[bls('CUSR0000SA0')],'以相邻两个月的季调指数计算，保留两位小数。',{...month,digits:2}),
    metric('core-cpi-yoy','核心 CPI 同比','城市消费篮子扣除食品与能源后的年涨幅，房租等服务价格仍计入。',inflation.coreCpiYearly,[bls('CUUR0000SA0L1E')],cpiGap,{...month,digits:2}),
    metric('core-cpi-mom','核心 CPI 环比','剔除食品与能源后，城市消费价格较上月的季调涨幅，可观察最近的核心价格压力。',inflation.coreCpiMonthly,[bls('CUSR0000SA0L1E')],'以相邻两个月的季调核心 CPI 指数计算。',{...month,digits:2}),
    metric('cpi-shelter','住房 CPI 环比','住房分项包含主要居所租金和业主等价租金，可观察住房成本的黏性。', inputs.shelterMom,[bls('CUSR0000SAH1')],'按相邻月份季调指数计算。变化栏以百分点计。',{...month,digits:2}),
    metric('cpi-energy','能源 CPI 环比','汽油、电力等能源项目的价格变化，常是总体与核心通胀分化的原因。', inputs.energyMom,[bls('CUSR0000SA0E')],'按相邻月份季调指数计算。分项涨幅代表价格变化，计算对整体 CPI 的贡献还需要相对权重。',{...month,digits:2}),
  ]},
  { id:'rates', section:'macro', title:'利率与风险定价', metrics:[
    metric('treasury-cmt-2y','美国2年期国债CMT','美国财政部每日公布的2年期恒定期限收益率。',data.cmt2Y,[['美国财政部 · CMT','https://home.treasury.gov/resource-center-data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve&field_tdr_date_value=2026']],'日度CMT，并非盘中期货或政策利率；变化以基点计算。',{unit:'%',delta:'bp',digits:2}),
    metric('treasury-cmt-10y','美国10年期国债CMT','美国财政部每日公布的10年期恒定期限收益率。',data.cmt10Y,[['美国财政部 · CMT','https://home.treasury.gov/resource-center-data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve&field_tdr_date_value=2026']],'日度CMT；与原Yahoo收益率报价历史分别展示。',{unit:'%',delta:'bp',digits:2}),
    metric('treasury-cmt-30y','美国30年期国债CMT','美国财政部每日公布的30年期恒定期限收益率。',data.cmt30Y,[['美国财政部 · CMT','https://home.treasury.gov/resource-center-data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve&field_tdr_date_value=2026']],'日度CMT，变化以基点计算。',{unit:'%',delta:'bp',digits:2}),

    metric('treasury','美国 10 年期国债收益率','美国政府长期借款的基准利率。收益率上升时，未来利润折算到今天的价值通常下降。',market['^TNX'],[quote('^TNX')],'取 10 年期美债收益率行情收盘值。变化按基点计算。',{unit:'%',delta:'bp',digits:3}),
    metric('sofr','SOFR 隔夜融资利率','用美债作抵押借一晚现金的成本。与 SOFR 挂钩的浮息债务会随基准重新定价。',data.sofr,[['纽约联储 · SOFR','https://www.newyorkfed.org/markets/reference-rates/sofr']],'按纽约联储公布的利率生效日列示。',{unit:'%',delta:'bp'}),
    metric('oas','美国高收益债利差 OAS','低评级企业债相对美债多付的收益率。利差扩大，说明投资者要求更多信用风险补偿。',data.oasBps,[['ICE BofA 指数 · FRED 数据','https://fred.stlouisfed.org/series/BAMLH0A0HYM2']],'已调整债券内含期权。FRED 原序列的单位为百分点，表中换算为基点，100 个基点等于 1 个百分点。',{unit:' bp',delta:'bp',digits:0}),
    metric('move','MOVE 美债波动率','从美国国债期权价格推算市场预期的利率波动。数值越高，市场预期的波动幅度越大。',market['^MOVE'],[quote('^MOVE')],'同时覆盖多个美债期限，指数变动以点数列示。',dailyIndex),
    metric('jobs','美国失业率','劳动力中正在找工作但没有工作的人占多少。持续上升常提示就业市场走弱。',data.jobs,[bls('LNS14000000')],'采用美国劳工统计局季调 U-3 失业率，分母为劳动力人口。',month),
    metric('dxy','美元指数 DXY','美元相对欧元、日元等六种货币的强弱。指数上涨表示美元对这个货币篮子升值。',market['DX-Y.NYB'],[quote('DX-Y.NYB')],'欧元权重最高。变化栏为指数相对前收的涨跌幅。',{unit:' 点'}),
    metric('wti','WTI 原油近月期货','一桶美国基准原油最近交割月份的期货报价，可用来跟踪能源成本。',market['CL=F'],[quote('CL=F')],'单位为美元／桶。近月合约换月也可能引起报价变化。',usd),
  ]},
  { id:'semiconductor-market', section:'ai', title:'半导体市场', metrics:[
    metric('sox','费城半导体指数 SOX','美国上市半导体公司的市场价格指数。',market['^SOX'],[quote('^SOX')],'按最近完整正盘收盘值列示。指数涨跌不能直接识别资金净申赎。',dailyIndex),
    metric('smh','VanEck 半导体 ETF SMH','跟踪半导体产业股票组合的交易所基金。',market['SMH'],[quote('SMH')],'按最近完整正盘收盘价列示；市场价格与基金净值及份额申赎分开。',usd),
  ]},
  { id:'industry', section:'ai', title:'GPU 租价趋势', metrics:[
    metric('ornn-h100-latest','Ornn H100 SXM成交基准','公开API中的H100 SXM每卡时基准，排除预留及长约。',[['2026-12-07',2.96],['2026-12-08',2.98]],[ornn],'成交量加权并对极端值缩尾；样本与Silicon标准化指数不同，不拼接趋势。',{prefix:'$',unit:' / 卡时',digits:2}),
    rentIndex('h100','H100',inputs.siliconH100),
    rentIndex('b200','B200',inputs.siliconB200),
  ]},
  { id:'activity', section:'ai', title:'模型用量与上游销售', metrics:[
    metric('router-tokens','OpenRouter 前十模型用量','该平台最近一个完整 24 小时内，用量前十的模型共处理多少 token。',
      [[inputs.tokenLeaders.date,inputs.tokenLeaders.trillions.reduce((a,b)=>a+b,0)]],[['OpenRouter · 24 小时模型榜','https://openrouter.ai/rankings']],
      '把官方日榜前十名公布的 token 数相加。榜单已取整，合计为近似值。覆盖 OpenRouter 路由流量，受免费模型、上下文长度与模型更替影响。该观测反映调用量，无法直接换算收入或 GPU 利用率。',{unit:' 万亿',digits:2}),
    metric('chip-sales','全球半导体销售额','从芯片厂商销售额观察上游景气，覆盖 AI、手机、汽车等终端。',
      [['2026-09',172.6]],[['SIA／WSTS · 9 月全球销售','https://www.semiconductors.org/global-semiconductor-sales-increase-24-1-from-q2-2026-to-q3-2026/']],
      '以十亿美元计。WSTS 汇总的全球销售采用三个月移动平均，SIA 于 11 月 3 日发布。9 月较 8 月增长 7.9%。该口径涵盖全行业。',{cadence:'月',unit:' 十亿美元',digits:1}),
  ]},
  { id:'cta-holdings', section:'flows', title:'跨资产基金持仓 · Simplify 管理期货 ETF', metrics:[
    metric('cta-treasury','10 年期美债期货','Simplify 管理期货 ETF（CTA）持有的 2027 年 3 月美债期货空头。',
      [[ctaDate,-10097]],[simplify],'持仓表合约 TYH7。负号为空头，按合约张数记录。反映这一只基金收盘时的仓位，不能外推到全市场 CTA。',{unit:' 张',digits:0}),
    metric('cta-brent','布伦特原油期货','同一只 CTA 基金持有的 2027 年 2 月布伦特原油期货多头。',
      [[ctaDate,2486]],[simplify],'持仓表合约 COG7。正数为多头。商品与国债的合约面值、波动率不同，跨品种应结合基金的风险贡献表阅读。',{unit:' 张',digits:0}),
  ]},
  { id:'positioning', section:'flows', title:'跨境资金流向与杠杆仓位', metrics:[
    metric('foreign-equity-flows','境外投资者净买入美股','境外居民当月从美国居民净买入的美国公司股票金额。正值为净流入，负值为净流出。',
      inputs.foreignEquityFlows,[['美国财政部 · TIC 跨境证券交易','https://home.treasury.gov/data/treasury-international-capital-tic-system-home-page/tic-forms-instructions/securities-a-us-transactions-with-foreign-residents-in-long-term-securities'],['TIC · SLT 表 1 原始数据','https://ticdata.treasury.gov/resource-center/data-chart-center/tic/Documents/slt_table1.txt']],
      '使用全球合计（99996）中的美国公司权益证券净交易栏。原表单位为百万美元，除以 100 得亿美元。估值变动单独列报。统计按交易对手居住地划分，数据按月滞后发布。',{cadence:'月',unit:' 亿美元',delta:'亿美元',digits:1}),
    metric('sp-cftc','标普 500 期货杠杆基金净仓位','E-mini 标普 500 期货中，杠杆基金多头张数减空头张数。',inputs.sp500Tff,[cftcSource],
      'CFTC TFF 期货口径，合约代码 13874A，按周二持仓日。杠杆基金包含多种策略及对冲交易，无法单独识别趋势跟踪 CTA。',{cadence:'周',unit:' 张',delta:'张',digits:0}),
    metric('cftc','纳指期货杠杆基金净仓位','杠杆基金持有的 E-mini 纳指 100 期货多单减去空单。负值表示这个合约上净做空。',data.tff,[cftcSource],'CFTC 代码 209742，仅期货，按周二持仓日。单位为千张合约，含对冲交易，无法据此推断这些基金的股票总仓位。',{cadence:'周',unit:' 千张',delta:'千张',digits:1}),
    metric('finra','FINRA 保证金借款余额','美国会员券商客户用保证金账户借了多少钱。余额上升说明客户整体借款规模增加。',data.finra,[['FINRA · 月度余额','https://www.finra.org/rules-guidance/key-topics/margin-accounts/margin-statistics']],'单位为万亿美元，反映证券保证金账户的借方余额。市值和账户规模都会影响总额。',{cadence:'月',unit:' 万亿美元',digits:3}),
    metric('ofr','OFR 对冲基金资产杠杆','将样本基金总资产合计除以净资产合计。倍数越高，每一美元净资产支撑的总资产越多。',data.ofr,[['OFR · Form PF 数据','https://www.financialresearch.gov/hedge-fund-monitor/datasets/fpf/']],'来自合格对冲基金 Form PF 申报。它衡量资产负债表杠杆，不能用来还原基金多空净敞口。',{cadence:'季',unit:'×',delta:'×'}),
  ]},
  { id:'sentiment', section:'flows', title:'市场情绪', metrics:[
    metric('vix','VIX 美股波动率','标普 500 期权价格隐含的未来约 30 天年化波动率。读数越高，市场预期股价起伏越大。',market['^VIX'],[['Cboe · VIX 方法','https://www.cboe.com/tradable_products/vix/'],quote('^VIX')],'它衡量的是波动幅度。仅凭指数上升无法判断大盘下一步的方向。',dailyIndex),
    metric('aaii','AAII 散户看多比例','每周受访的个人投资者中，有多少人认为未来六个月美股会上涨。',sentiment.aaii.map(([d,b])=>[d,b]),[poll],pollSplit,weekPoll),
    metric('aaii-spread','AAII 散户多空差','看多比例减去看空比例。负值表示看空者更多，差值大小反映双方人数比例相差多少。',sentiment.aaii.map(([d,b,,s])=>[d,b-s]),[poll],pollSplit,{...weekPoll,unit:' 个百分点',reference:{value:0,label:'多空比例相等'}}),
    metric('fear-greed','CNN 恐惧与贪婪指数','综合动量、波动率等七项市场信号。分数从 0 到 100，越低越恐惧，越高越贪婪。',sentiment.fearGreed,[cnn],'CNN 更新时间为北京时间 ' + fearTime + '。图表采用历史序列，变化栏采用 CNN 单列的前收盘值，两种序列可能有差异。',{unit:' / 100',digits:1,delta:'点',previous:sentiment.fearGreedPreviousClose,context:fearRating}),
  ]},
];

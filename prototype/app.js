const chartTheme = getComputedStyle(document.documentElement);
const chartColor = token => chartTheme.getPropertyValue(token).trim();
const chartPalette = {
  labels: chartColor('--muted'),
  grid: chartColor('--rule'),
  line: chartColor('--chart-line'),
  reference: chartColor('--accent'),
  cursor: chartColor('--chart-guide'),
};
function dateNumber(date) {
  return Date.parse(date.length === 7 ? date+'-01' : date);
}
function maxGap(item) {
  if (item.cadence==='月') return 45;
  if (item.cadence==='季') return 110;
  if (item.cadence==='周') return 10;
  if (item.cadence==='日') return 6;
  return 0;
}
const dayMs = 86400000;
function initCanvas(canvas) {
  const {width,height} = canvas.getBoundingClientRect();
  if (!width || !height) return null;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width*dpr);
  canvas.height = Math.round(height*dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr,dpr);
  return {ctx,width,height};
}
function drawSeries(canvas, item, rows, index = null, spark = false) {
  const sizing = initCanvas(canvas);
  if (!sizing) return null;
  const {ctx,width,height} = sizing;
  const left = spark ? 2 : 53;
  const right = width-(spark?2:9), top = spark?3:12, bottom = height-(spark?3:21);
  const values = rows.map(row=>row[1]);
  const reference = spark ? null : item.reference;
  if (reference) values.push(reference.value);
  const times = rows.map(row=>dateNumber(row[0]));
  const span = Math.max(times.at(-1)-times[0],1);
  const lo = Math.min(...values), hi = Math.max(...values), pad = (hi-lo || Math.abs(lo)*.03 || 1)*.16;
  const x = i => left + (times[i]-times[0])/span*(right-left);
  const y = v => bottom-(v-lo+pad)/(hi-lo+2*pad)*(bottom-top);
  if (!spark) {
    ctx.font = '11px ' + chartTheme.getPropertyValue('--sans');
    ctx.fillStyle = chartPalette.labels;
    ctx.strokeStyle = chartPalette.grid;
    for (let i=0; i<4; i++) {
      const v = lo-pad+i*(hi-lo+2*pad)/3;
      const lineY = y(v);
      ctx.beginPath();
      ctx.moveTo(left,lineY);
      ctx.lineTo(right,lineY);
      ctx.stroke();
      const suffix = item.unit==='%'?'%':'';
      ctx.fillText(fmt(v,Math.abs(v)>=100?0:2)+suffix,2,lineY+3);
    }
    ctx.fillText(rows[0][0],left,height-4);
    ctx.textAlign = 'right';
    ctx.fillText(rows.at(-1)[0],right,height-4);
    ctx.textAlign = 'left';
  }
  ctx.strokeStyle = chartPalette.line;
  ctx.fillStyle = chartPalette.line;
  ctx.lineWidth = spark?1.22:1.8;
  ctx.beginPath();
  rows.forEach((row,i)=>{
    if (i===0 || times[i]-times[i-1]>maxGap(item)*dayMs) ctx.moveTo(x(i),y(row[1]));
    else ctx.lineTo(x(i),y(row[1]));
  });
  ctx.stroke();
  if (reference) {
    const lineY = y(reference.value);
    ctx.save();
    ctx.strokeStyle = chartPalette.reference;
    ctx.fillStyle = chartPalette.reference;
    ctx.lineWidth = 1;
    ctx.setLineDash([4,4]);
    ctx.beginPath();
    ctx.moveTo(left,lineY);
    ctx.lineTo(right,lineY);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(reference.label,right-2,lineY-4);
    ctx.restore();
  }
  for (const i of item.cadence==='不定期'?rows.map((_,i)=>i):[rows.length-1]) {
    ctx.beginPath();
    ctx.arc(x(i),y(rows[i][1]),spark?1.8:3,0,2*Math.PI);
    ctx.fill();
  }
  if (index !== null) {
    ctx.strokeStyle = chartPalette.cursor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x(index),top);
    ctx.lineTo(x(index),bottom);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x(index),y(rows[index][1]),3,0,2*Math.PI);
    ctx.fill();
  }
  return rows.map((_,i)=>x(i));
}

const fmt = (n, digits) => n.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const metrics = JSON.parse(document.querySelector('#series').textContent);
for (const item of metrics) {
  if (item.series.length < 2) continue;
  const row = document.getElementById(item.id);
  const spark = row.querySelector('.spark');
  const chart = row.querySelector('.chart');
  const range = row.querySelector('select');
  const output = row.querySelector('output');
  const windowSize = Number(row.dataset.window);
  let position = null;
  let points = [];
  function refresh() {
    if (!row.open) return;
    const series = item.series.slice(-Number(range?.value ?? windowSize));
    points = drawSeries(chart,item,series,position) ?? [];
    const [date,value] = series[position ?? series.length - 1];
    output.textContent = date + ' · ' + (item.prefix ?? '') + fmt(value,item.digits) + item.unit;
  }
  new ResizeObserver(()=>drawSeries(spark,item,item.series.slice(-windowSize),null,true)).observe(spark);
  new ResizeObserver(refresh).observe(chart);
  row.addEventListener('toggle',refresh);
  range?.addEventListener('change',()=>{ position=null; refresh(); });
  chart.onpointermove = event => {
    if (!points.length) return;
    const x = event.clientX - chart.getBoundingClientRect().left;
    position = points.reduce((best,px,i)=>Math.abs(px-x)<Math.abs(points[best]-x)?i:best,0);
    refresh();
  };
  chart.onpointerleave = ()=>{ position=null; refresh(); };
  chart.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || !points.length) return;
    event.preventDefault();
    position=Math.max(0,Math.min(points.length-1,(position??points.length-1)+(event.key==='ArrowLeft'?-1:1)));
    refresh();
  };
}

if (window.matchMedia('(max-width: 720px)').matches) {
  for (const contents of document.querySelectorAll('.contents details')) contents.open = false;
}

function navigate() {
  const target = document.getElementById(location.hash.slice(1)) ?? document.getElementById('home');
  const view = target.closest('.view') ?? document.getElementById('home');
  for (const page of document.querySelectorAll('.view')) page.hidden = page !== view;
  for (const link of document.querySelectorAll('.bar nav a')) {
    if (link.hash === '#' + (view.dataset.parent ?? view.id)) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  document.title = (view.querySelector('h1')?.textContent ?? '美股投资观察') + ' · FinRead';
  const selectedMarket = target.closest('.market-panel')?.id ?? 'flows';
  for (const panel of document.querySelectorAll('.market-panel')) panel.hidden = panel.id !== selectedMarket;
  for (const link of document.querySelectorAll('.market-nav a')) {
    if (link.hash === '#' + selectedMarket) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
  if (target.matches('.metric')) target.open = true;
  if (view === target || !location.hash) window.scrollTo(0,0);
  else if (target.matches('.market-panel')) document.querySelector('.market-nav').scrollIntoView({block:'start'});
  else target.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',navigate);
navigate();

const plan = document.getElementById('plan');
const planKey = 'finread:plan:2026-11-30';
const saved = document.getElementById('saved');
try {
  const draft = JSON.parse(localStorage.getItem(planKey) ?? '{}');
  for (const field of plan.elements) if (field.name && typeof draft[field.name] === 'string') field.value = draft[field.name];
} catch { saved.textContent = '浏览器暂时无法读取本机草稿。'; }
plan.onsubmit = event => {
  event.preventDefault();
  try {
    localStorage.setItem(planKey,JSON.stringify(Object.fromEntries(new FormData(plan))));
    saved.textContent = '已保存在本机';
  } catch { saved.textContent = '浏览器未允许本机存储。'; }
};

if (location.protocol === 'http:' || location.protocol === 'https:') {
  for (const link of document.querySelectorAll('[data-site-path]')) {
    link.href = link.dataset.sitePath;
    link.hidden = false;
  }
}

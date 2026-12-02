// Activity Statements repeat a header for each section and asset class.
function csvRows(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i=0; i<text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i+1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (ch === ',' && !quoted) {
      row.push(field); field = '';
    } else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i+1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += ch;
  }
  if (quoted) throw new Error('CSV 引号不完整，请检查报表文件。');
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}
function readStatement(text) {
  const headers = new Map(), trades = [], positions = [];
  for (const [section, type, ...cells] of csvRows(text)) {
    const trade = ['Trades','交易','交易明细'].includes(section);
    if (!trade && !['Open Positions','未平仓持仓','未平仓头寸','未平仓持仓汇总'].includes(section)) continue;
    if (['Header','表头','标题'].includes(type)) { headers.set(section,cells); continue; }
    if (!['Data','数据'].includes(type) || !headers.has(section)) continue;
    const names = headers.get(section);
    const get = (...aliases) => {
      for (const alias of aliases) {
        const index = names.indexOf(alias);
        if (index >= 0) return cells[index] ?? '';
      }
      return '';
    };
    const symbol = get('Symbol','代码','交易代码','标的代码');
    const quantity = get('Quantity','数量');
    if (!symbol || !quantity) continue;
    const category = get('Asset Category','资产类别','资产分类');
    const currency = get('Currency','货币','币种');
    const level = get('DataDiscriminator','数据鉴别器','数据判别符');
    if (trade) {
      if (level && !['Order','Trade','Execution','委托单','订单','交易','成交'].includes(level)) continue;
      const date = get('Date/Time','日期/时间','日期／时间','日期/时间（交易所）');
      if (!date) continue;
      trades.push([date,symbol,category,quantity,get('T. Price','Trade Price','交易价格','成交价格'),currency]);
    } else {
      if (['Lot','Tax Lot','批次'].includes(level)) continue;
      positions.push([symbol,category,quantity,get('Close Price','收盘价','收盘价格'),get('Value','价值','市值'),currency]);
    }
  }
  trades.sort((a,b)=>b[0].localeCompare(a[0]));
  return { trades, positions };
}
function ledgerTable(columns, rows) {
  const wrap = document.createElement('div');
  wrap.className = 'ledger';
  const table = document.createElement('table');
  wrap.append(table);
  const titleRow = table.createTHead().insertRow();
  for (const name of columns) {
    const th = document.createElement('th'); th.scope='col'; th.textContent=name; titleRow.append(th);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const tr = body.insertRow();
    for (const value of values) tr.insertCell().textContent = value || '—';
  }
  return wrap;
}
const tradeColumns = ['成交时间（报表时区）','标的／合约','类别','数量（带方向）','成交价','币种'];
const positionColumns = ['标的／合约','类别','期末数量','期末价格','期末市值','币种'];
const statusLine = document.getElementById('import-status');
const filePicker = document.getElementById('statement');
let importVersion = 0;
filePicker.onchange = async () => {
  const file = filePicker.files[0];
  if (!file) return;
  const book = document.getElementById('book').value;
  const version = ++importVersion;
  try {
    const {trades, positions} = readStatement(await file.text());
    if (version !== importVersion) return;
    if (!trades.length && !positions.length) throw new Error('未识别到持仓或成交行，请选择包含 Trades 或 Open Positions 的 IBKR 活动报表 CSV。');
    const groups = [['positions','期末持仓',positionColumns,positions],['trades','交易单',tradeColumns,trades]];
    if (book === 'challenge') {
      const area = document.querySelector('[data-ledger="challenge"]');
      area.replaceChildren();
      for (const [,name,columns,rows] of groups) {
        const caption = document.createElement('b');
        caption.textContent = '本机预览 · '+name+'（'+rows.length+'）';
        area.append(caption,ledgerTable(columns,rows));
      }
    } else {
      for (const [id,name,columns,rows] of groups) {
        const area = document.querySelector('[data-ledger="'+id+'"]');
        area.replaceChildren(document.createTextNode('本机预览 · '+name+'（'+rows.length+'）'),ledgerTable(columns,rows));
      }
    }
    statusLine.textContent = '已在本机读取'+(book==='challenge'?'挑战组合':'主组合')+'的 '+positions.length+' 条持仓、'+trades.length+' 条成交。';
  } catch (error) {
    if (version === importVersion) statusLine.textContent = error.message;
  } finally { if (version === importVersion) filePicker.value = ''; }
};

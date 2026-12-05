export const trackerUrl = 'https://06.ai/trackers/openai-anthropic-revenue/';
export const forecastCsvUrl = 'https://06.ai/data/openai-anthropic-forecast-log.csv';
export const snapshotUrl = new URL('./tracking-data/lab-run-rates.json', import.meta.url);
export const labs = { anthropic: 'Anthropic', openai: 'OpenAI' };

const fields = ['date', 'source', 'lab', 'target', 'value', 'low', 'high'];
const historyLimit = 7;
const rawLimitBytes = 512 * 1024;
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(value))
  && new Date(value).toISOString().slice(0, 10) === value;

function parseMoney(value, line) {
  if (!/^\d+(?:\.\d+)?$/.test(value) || !Number.isFinite(Number(value)) || Number(value) <= 0) {
    throw new Error(`Invalid USD billions on CSV line ${line}`);
  }
  return Number(value);
}

export function parseForecastLog(text) {
  // The publisher's download has plain, unquoted identifiers and decimal fields.
  // Fail on incompatible formats instead of interpreting an unknown payload.
  const [header, ...rows] = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const columns = header.split(',');
  if (new Set(columns).size !== columns.length || fields.some(field => !columns.includes(field))) {
    throw new Error('Unexpected 06.ai forecast CSV header');
  }
  const column = Object.fromEntries(fields.map(field => [field, columns.indexOf(field)]));
  const days = new Map();

  rows.forEach((row, offset) => {
    const line = offset + 2;
    const parts = row.split(',');
    if (parts.length !== columns.length) throw new Error(`Incomplete 06.ai CSV line ${line}`);
    const { date, source, lab, target } = Object.fromEntries(fields.map(field => [field, parts[column[field]]]));
    if (source !== 'daily' || !Object.hasOwn(labs, lab)) return;
    if (!isDate(date) || (target !== 'now' && !/^\d{4}-12-31$/.test(target))) {
      throw new Error(`Unexpected 06.ai date or forecast horizon on CSV line ${line}`);
    }
    if (!days.has(date)) days.set(date, { date, labs: { anthropic: {}, openai: {} } });
    const series = days.get(date).labs[lab];
    if (Object.hasOwn(series, target)) throw new Error(`Duplicate forecast: ${date} ${lab} ${target}`);
    const value = parseMoney(parts[column.value], line);
    const low = parseMoney(parts[column.low], line);
    const high = parseMoney(parts[column.high], line);
    if (!(low <= value && value <= high)) throw new Error(`Inverted 80% range on CSV line ${line}`);
    series[target] = { value, low, high };
  });

  const history = [...days.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, historyLimit);
  if (!history.length) throw new Error('No 06.ai daily forecasts found');

  for (const entry of history) {
    const targets = Object.keys(entry.labs.anthropic).sort();
    const openaiTargets = Object.keys(entry.labs.openai).sort();
    if (!targets.includes('now') || !targets.some(target => /^\d/.test(target) && target >= entry.date)
      || targets.join(',') !== openaiTargets.join(',')) {
      throw new Error(`Incomplete 06.ai forecast for ${entry.date}`);
    }
  }

  return { unit: 'usd_billions', history };
}

export function assertNoRegression(snapshot, previous) {
  const latest = snapshot.history[0];
  const last = previous?.history[0];
  if (!last) return;
  if (latest.date < last.date) throw new Error(`06.ai data is older than the published snapshot (${last.date})`);
  for (const target of Object.keys(last.labs.anthropic)) {
    if (target !== 'now' && target >= latest.date && !Object.hasOwn(latest.labs.anthropic, target)) {
      throw new Error(`06.ai feed is missing the previously published ${target} horizon`);
    }
  }
}

export async function fetchForecastLog() {
  const response = await fetch(forecastCsvUrl, {
    headers: { Accept: 'text/csv', 'User-Agent': 'FinRead daily forecast summary' },
    redirect: 'error',
    signal: AbortSignal.timeout(20_000)
  });
  if (!response.ok) throw new Error(`06.ai returned HTTP ${response.status}`);
  if (!response.headers.get('content-type')?.toLowerCase().startsWith('text/csv;')
    && response.headers.get('content-type')?.toLowerCase() !== 'text/csv') {
    throw new Error('Unexpected 06.ai content type');
  }
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let byteCount = 0;
  let output = '';
  for await (const chunk of response.body) {
    byteCount += chunk.byteLength;
    if (byteCount > rawLimitBytes) throw new Error('06.ai response exceeds the expected size');
    output += decoder.decode(chunk, { stream: true });
  }
  return output + decoder.decode();
}

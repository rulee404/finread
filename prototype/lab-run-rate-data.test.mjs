import assert from 'node:assert/strict';
import test from 'node:test';
import { assertNoRegression, parseForecastLog } from './lab-run-rate-data.mjs';

const header = 'date,source,lab,target,value,low,high';
const makeDay = (date, targets = ['now', '2027-12-31']) =>
  ['anthropic', 'openai'].flatMap(lab => targets.map(target => `${date},daily,${lab},${target},100.25,90,130`));
const csv = (...rows) => [header, ...rows.flat()].join('\r\n');

test('reads both labs, forecast ranges and most recent seven vintages', () => {
  const days = Array.from({ length: 8 }, (_, i) => makeDay(`2026-12-0${i + 1}`));
  const data = parseForecastLog('\uFEFF' + csv(days.reverse().flat()));
  assert.equal(data.unit, 'usd_billions');
  assert.equal(data.history.length, 7);
  assert.equal(data.history[0].date, '2026-12-08');
  assert.equal(data.history.at(-1).date, '2026-12-02');
  assert.deepEqual(data.history[0].labs.anthropic['2027-12-31'], { value: 100.25, low: 90, high: 130 });
  assert.equal(data.history[0].labs.openai.now.value, 100.25);
});

test('ignores non-daily rows and discovers a later year-end horizon', () => {
  const rows = makeDay('2027-12-30', ['now', '2027-12-31', '2028-12-31']);
  const data = parseForecastLog(csv(rows, '2027-12-31,pack,anthropic,now,101,80,120'));
  assert.equal(data.history[0].date, '2027-12-30');
  assert.ok(data.history[0].labs.openai['2028-12-31']);
});

test('rejects invalid estimates, incomplete days and duplicate records', () => {
  const rows = makeDay('2026-12-04');
  assert.throws(() => parseForecastLog('<html>not CSV</html>'), /header/);
  assert.throws(() => parseForecastLog(csv(makeDay('2026-02-30'))), /date/);
  assert.throws(() => parseForecastLog(csv(rows.slice(0, -1))), /Incomplete/);
  assert.throws(() => parseForecastLog(csv(rows, rows[0])), /Duplicate/);
  assert.throws(() => parseForecastLog(csv(rows[0].replace('100.25', '140'), rows.slice(1))), /range/);
  assert.throws(() => parseForecastLog(csv(rows[0].replace('100.25', ''), rows.slice(1))), /Invalid USD/);
});

test('keeps the published snapshot if date or an active horizon regresses', () => {
  const current = parseForecastLog(csv(makeDay('2026-12-04', ['now', '2027-12-31', '2028-12-31'])));
  const old = parseForecastLog(csv(makeDay('2026-12-03')));
  const missing = parseForecastLog(csv(makeDay('2026-12-05')));
  assert.throws(() => assertNoRegression(old, current), /older/);
  assert.throws(() => assertNoRegression(missing, current), /2028-12-31/);
  assert.doesNotThrow(() => assertNoRegression(current, current));
});

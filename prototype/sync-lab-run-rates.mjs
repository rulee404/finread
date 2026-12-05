import { readFile, writeFile } from 'node:fs/promises';
import { assertNoRegression, fetchForecastLog, parseForecastLog, snapshotUrl } from './lab-run-rate-data.mjs';

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--check')) {
  throw new Error('Usage: npm run arr:sync -- [--check]');
}

const previousText = await readFile(snapshotUrl, 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return '';
});
const snapshot = parseForecastLog(await fetchForecastLog());
assertNoRegression(snapshot, previousText ? JSON.parse(previousText) : null);
const output = JSON.stringify(snapshot, null, 2) + '\n';
const latest = snapshot.history[0];
const summary = Object.entries(latest.labs).map(([lab, values]) => {
  const yearEnd = Object.keys(values).filter(target => target !== 'now' && target >= latest.date).sort().at(-1);
  return `${lab}: current ${values.now.value}, ${yearEnd} ${values[yearEnd].value}`;
}).join(' | ');
console.log(`06.ai ${latest.date} (USD billions) | ${summary}`);

if (output === previousText) console.log('06.ai forecast snapshot unchanged.');
else if (args[0] === '--check') console.log('Read-only check: no file changed.');
else await writeFile(snapshotUrl, output, 'utf8');

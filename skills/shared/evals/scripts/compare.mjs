import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function compare({ cases, trials, baseline, candidate }) {
  if (!Array.isArray(cases) || !cases.length || new Set(cases).size !== cases.length ||
      cases.some(id => typeof id !== 'string' || !id.trim()) || !Number.isSafeInteger(trials) || trials < 1) {
    throw new Error('Expected unique case IDs and a positive trial count');
  }
  for (const run of [baseline, candidate]) {
    if (!run || typeof run !== 'object' || Array.isArray(run) || Object.keys(run).length !== cases.length) {
      throw new Error('Both runs must cover the planned cases');
    }
    for (const id of cases) {
      const results = run[id];
      if (!Object.hasOwn(run, id) || !Array.isArray(results) || results.length !== trials ||
          results.some(value => !['pass', 'fail', 'invalid'].includes(value))) {
        throw new Error(`Expected ${trials} pass/fail/invalid grades for ${id}`);
      }
    }
  }
  const summary = { cases: cases.length, trialsPerCase: trials, gains: 0, losses: 0, invalidPairs: 0 };
  const rows = cases.map(id => {
    const row = { id, gains: 0, losses: 0, invalidPairs: 0, bothPass: 0, bothFail: 0 };
    for (const [i, before] of baseline[id].entries()) {
      const after = candidate[id][i];
      if (before === 'invalid' || after === 'invalid') row.invalidPairs++;
      else if (before === after) before === 'pass' ? row.bothPass++ : row.bothFail++;
      else if (after === 'pass') row.gains++;
      else row.losses++;
    }
    for (const key of ['gains', 'losses', 'invalidPairs']) summary[key] += row[key];
    return row;
  });
  return { summary, rows };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const input = JSON.parse(readFileSync(process.argv[2] ?? 0, 'utf8'));
  console.log(JSON.stringify(compare(input), null, 2));
}

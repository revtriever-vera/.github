import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { compare } from '../skills/shared/evals/scripts/compare.mjs';

const sample = {
  cases: ['bug', 'healthy'], trials: 2,
  baseline: { bug: ['fail', 'fail'], healthy: ['pass', 'pass'] },
  candidate: { bug: ['pass', 'invalid'], healthy: ['pass', 'fail'] },
};

test('workspace symlink reports the regression even when the net gain is zero', t => {
  const dir = mkdtempSync(join(tmpdir(), 'evals-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  symlinkSync(new URL('../skills/shared/evals', import.meta.url), join(dir, 'evals'));
  const result = execFileSync(process.execPath, ['evals/scripts/compare.mjs'], { cwd: dir, input: JSON.stringify(sample) });
  assert.deepEqual(JSON.parse(result), {
    summary: { cases: 2, trialsPerCase: 2, gains: 1, losses: 1, invalidPairs: 1 },
    rows: [
      { id: 'bug', gains: 1, losses: 0, invalidPairs: 1, bothPass: 0, bothFail: 0 },
      { id: 'healthy', gains: 0, losses: 1, invalidPairs: 0, bothPass: 1, bothFail: 0 },
    ],
  });
});

test('no silent exclusions or unexpected labels', () => {
  for (const change of [
    { cases: [] }, { cases: ['bug', 'bug'] }, { trials: 0 }, { trials: 3 },
    { candidate: { bug: ['pass', 'pass'] } }, { baseline: { ...sample.baseline, extra: [] } },
    { candidate: { ...sample.candidate, healthy: ['pass', 'skip'] } },
  ]) assert.throws(() => compare({ ...sample, ...change }));
});

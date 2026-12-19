#!/usr/bin/env node
// Objective mechanical checks for vera-api that ESLint and the specs do not own.
// Dependency-free: runs without npm install, from the repo root.
//
// It does not classify risk by folder or line count: what a change can break is
// judged by the author and the reviewer reading the diff, not by a path regex.
//
// Usage: node .claude/skills/verify/scripts/verify.mjs [--base <commit>] [--json]

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const root = process.cwd();
const GENERATED_TYPES = 'src/core/database/generated/database.types.ts';

const SCHEMA_BUILDER = /\.(createTable|dropTable|addColumn|dropColumn|renameColumn|alterColumn|renameTo|createView|dropView|createType|dropType)\s*\(/;
const SCHEMA_SQL = new RegExp(
  [
    String.raw`\bCREATE\s+(TABLE|VIEW|MATERIALIZED\s+VIEW|TYPE)\b`,
    String.raw`\bDROP\s+(TABLE|VIEW|MATERIALIZED\s+VIEW|TYPE|COLUMN)\b`,
    String.raw`\bADD\s+COLUMN\b`,
    String.raw`\bRENAME\s+(COLUMN\b|TO\b)`,
    String.raw`\bALTER\s+COLUMN\s+"?\w+"?\s+(TYPE|SET\s+DATA\s+TYPE|SET\s+NOT\s+NULL|DROP\s+NOT\s+NULL|SET\s+DEFAULT|DROP\s+DEFAULT)\b`,
  ].join('|'),
  'i',
);

function git(args, { allowFail = false } = {}) {
  const res = spawnSync('git', args, { encoding: 'utf8', cwd: root });
  if (res.error || res.status !== 0) {
    if (allowFail) return null;
    throw new Error(`git ${args.join(' ')} failed: ${res.error?.message || res.stderr.trim() || `exit ${res.status}`}`);
  }
  return res.stdout.trim();
}

function resolveBase(explicitBase) {
  if (explicitBase !== undefined) {
    if (!explicitBase) throw new Error('--base must name a commit.');
    return git(['rev-parse', '--verify', '--end-of-options', `${explicitBase}^{commit}`]);
  }
  return git(['merge-base', 'HEAD', 'origin/main'], { allowFail: true }) ?? git(['merge-base', 'HEAD', 'main']);
}

function namesFrom(argsList) {
  const names = new Set();
  for (const args of argsList) {
    for (const line of git(args).split('\n')) {
      if (line) names.add(line);
    }
  }
  return [...names].sort();
}

function changedNames(base) {
  return namesFrom([
    ['diff', '--name-only', base, 'HEAD', '--'],
    ['diff', '--name-only', 'HEAD'],
    ['ls-files', '--others', '--exclude-standard'],
  ]);
}

function existsInBase(base, file) {
  return git(['cat-file', '-e', `${base}:${file}`], { allowFail: true }) !== null;
}

function upBody(source) {
  const start = source.search(/function\s+up\s*\(/);
  if (start < 0) return source;
  const rest = source.slice(start);
  const end = rest.search(/function\s+down\s*\(/);
  return end < 0 ? rest : rest.slice(0, end);
}

function shapesSchema(file) {
  const full = path.join(root, file);
  if (!existsSync(full)) return false;
  const body = upBody(readFileSync(full, 'utf8'));
  return SCHEMA_BUILDER.test(body) || SCHEMA_SQL.test(body);
}

function evaluate(base, names) {
  const failures = [];
  const notChecked = [];
  const changed = new Set(names);

  const skillEdits = names.filter((f) => f.startsWith('.claude/skills/'));
  if (skillEdits.length) {
    failures.push({
      rule: 'no direct edits to .claude/skills/',
      why: 'skills are synced from revtriever-vera/.github and the next sync overwrites a local edit; change them there',
      files: skillEdits,
    });
  }

  const migrations = names.filter((f) => /^migrations\/[^/]+\.ts$/.test(f));
  const editedApplied = migrations.filter((f) => existsInBase(base, f));
  if (editedApplied.length) {
    failures.push({
      rule: 'applied migrations are immutable',
      why: 'Kysely records an applied migration by name and never runs an edited one again; fix forward with a new migration',
      files: editedApplied,
    });
  }

  const newMigrations = migrations.filter((f) => !existsInBase(base, f));
  const shaping = newMigrations.filter(shapesSchema);
  if (shaping.length && !changed.has(GENERATED_TYPES)) {
    failures.push({
      rule: 'generated database types out of date',
      why: `a new migration changes tables or columns but ${GENERATED_TYPES} did not change; run npm run migrate:latest && npm run codegen and commit the result (the CI drift guard only runs on PRs into main)`,
      files: shaping,
    });
  }

  if (migrations.length) {
    notChecked.push('npm run check:migrations; expand before contract; a migration that deletes or transforms existing data waits for the maintainer sign-off');
  }
  if (names.some((f) => f.endsWith('.module.ts'))) {
    notChecked.push('npm run test:int -- test/integration/app-bootstrap.int-spec.ts (a missing export or provider fails only when Nest boots)');
  }
  if (names.some((f) => /^(src\/core\/llm\/|src\/modules\/ai-assistant\/|evals\/)/.test(f))) {
    notChecked.push('npm run eval -- --task all --mode mock --judge (CI runs it only on PRs into main); a prompt or model change also needs representative before/after cases');
  }
  if (names.some((f) => f.endsWith('.controller.ts') || f.startsWith('src/modules/plans/'))) {
    notChecked.push('OpenAPI decorators on every endpoint touched, and the help catalog (src/modules/ai-assistant/domain/help/) if a route, a screen name or what a plan includes changed');
  }
  if (names.some((f) => f.startsWith('infra/') || f.startsWith('.github/workflows/'))) {
    notChecked.push('cdk diff of the affected stacks; infra and workflow changes wait for the maintainer sign-off on the PR');
  }
  if (names.some((f) => f.startsWith('src/'))) {
    notChecked.push('the real seam of the change on the local stack: HTTP route, database rows, queue job (npm run tick), e-mail in Mailpit');
  }
  notChecked.push('npm run lint, npm run format:check, npm run typecheck, and the specs of the change (npm test -- <spec>, npm run test:int -- <int-spec>)');

  return { repo: 'vera-api', base: base.slice(0, 9), changedFiles: names.length, failures, notChecked };
}

try {
  const { values } = parseArgs({
    options: { base: { type: 'string' }, json: { type: 'boolean', default: false } },
    allowPositionals: false,
  });
  const base = resolveBase(values.base);
  const report = evaluate(base, changedNames(base));

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`verify [vera-api] base ${report.base} · ${report.changedFiles} changed file(s)`);
    if (report.failures.length) {
      for (const f of report.failures) {
        console.log(`  FAIL ${f.rule} — ${f.why}`);
        for (const file of f.files) console.log(`       ${file}`);
      }
    } else {
      console.log('  mechanical checks: ok');
    }
    console.log('not checked here:');
    for (const item of report.notChecked) console.log(`  · ${item}`);
  }
  process.exit(report.failures.length ? 1 : 0);
} catch (err) {
  console.error(`verify: ${err.message}`);
  process.exit(2);
}

#!/usr/bin/env node
// Mechanical checks for vera-api that ESLint, check:migrations and the CI do not own.
// Dependency-free: runs in under a second without npm install.
//
// It does not grade risk by folder or line count: a folder rule escalates a harmless copy edit
// and misses a subtle bug elsewhere. Judging risk is the author's and the reviewer's job.
//
// Usage: node .claude/skills/verify/scripts/verify.mjs [--base <commit>] [--json]

import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const root = process.cwd();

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
  return git(['merge-base', 'HEAD', 'origin/main'], { allowFail: true })
    ?? git(['merge-base', 'HEAD', 'main']);
}

function changedNames(base) {
  const names = new Set();
  for (const args of [
    ['diff', '--name-only', base, 'HEAD', '--'],
    ['diff', '--name-only', 'HEAD'],
    ['ls-files', '--others', '--exclude-standard'],
  ]) {
    for (const line of git(args).split('\n')) {
      if (line) names.add(line);
    }
  }
  return [...names].sort();
}

function existsInBase(base, file) {
  return git(['cat-file', '-e', `${base}:${file}`], { allowFail: true }) !== null;
}

const AI_PATHS = /^(src\/core\/llm\/|src\/modules\/ai-assistant\/|evals\/)/;
const INTEGRATION_PATHS = /^src\/modules\/(bank-connections|integration-credentials|whatsapp|whatsapp-chat|whatsapp-link|spending-inbox|google-calendar|billing|market-data|market-documents)\//;
const SIGN_OFF_PATHS = /^(infra\/|\.github\/workflows\/|src\/modules\/identity\/|src\/core\/database\/repositories\/)/;

function evaluate(base, names) {
  const failures = [];
  const notChecked = [];

  const skillEdits = names.filter((f) => f.startsWith('.claude/skills/'));
  if (skillEdits.length) {
    failures.push({
      rule: 'no direct edits to .claude/skills/',
      why: 'the skills are a mirror of revtriever-vera/.github and the next sync overwrites local edits; change them there',
      files: skillEdits,
    });
  }

  const migrationFiles = names.filter((f) => /^migrations\/[^/]+\.ts$/.test(f));
  const editedApplied = migrationFiles.filter((f) => existsInBase(base, f));
  if (editedApplied.length) {
    failures.push({
      rule: 'applied migrations are immutable',
      why: 'Kysely records applied migrations by file name and never re-runs an edited, renamed or deleted one; add a new migration instead',
      files: editedApplied,
    });
  }

  if (migrationFiles.length) {
    notChecked.push('npm run check:migrations, then npm run migrate:latest && npm run codegen and commit src/core/database/generated/database.types.ts (the CI fails on drift)');
    notChecked.push('a new table with companyId: test/integration/account-deletion-cascade.int-spec.ts; a migration that deletes or transforms data waits for the maintainer sign-off');
  }
  if (names.some((f) => f.endsWith('.module.ts'))) {
    notChecked.push('npm run build and test/integration/app-bootstrap.int-spec.ts (an injection failure only shows when the app boots)');
  }
  if (names.some((f) => /\.controller\.ts$|\/validation\/[^/]+\.schemas\.ts$/.test(f))) {
    notChecked.push('API contract: npm run openapi:dump here, then npm run api:types in vera-fe and commit src/shared/lib/api/schema.d.ts there');
  }
  if (names.some((f) => f.startsWith('src/modules/plans/domain/'))) {
    notChecked.push('what a plan includes changed: the help catalog (src/modules/ai-assistant/domain/help/) changes in the same cycle');
  }
  if (names.some((f) => AI_PATHS.test(f) || /(prompt|llm)/i.test(f))) {
    notChecked.push('npm run eval -- --task <task> --mode mock (wiring only); a real model only through LLM_DRIVER=claude-code, a signal and never a baseline; the AI Gateway key only with the maintainer yes');
  }
  if (names.some((f) => INTEGRATION_PATHS.test(f))) {
    notChecked.push('the provider payload shape from its sandbox or documentation (a mock driver only proves our side)');
  }
  if (names.some((f) => SIGN_OFF_PATHS.test(f))) {
    notChecked.push('maintainer sign-off on the PR: infrastructure, workflows, sign-in, permissions or isolation between companies');
  }
  if (names.some((f) => f.startsWith('src/modules/'))) {
    notChecked.push('the real seam: route, status and problem+json code against the local API, or producer to consumer on the queue');
  }
  notChecked.push('npm run typecheck, eslint and prettier on the touched files, and the specs of the change with LLM_DRIVER=mock AI_GATEWAY_API_KEY= (never the whole suite or ci:local)');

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
        console.log(`  FAIL ${f.rule}: ${f.why}`);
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

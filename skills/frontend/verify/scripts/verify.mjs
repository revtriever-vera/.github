#!/usr/bin/env node
// Mechanical checks for vera-fe that ESLint and the CI do not own.
// Dependency-free: runs in under a second without npm install.
//
// It does not grade risk by folder or line count: judging risk is the author's
// and the reviewer's job, not a folder rule's.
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

function namesOf(base, filter) {
  const names = new Set();
  for (const args of [
    ['diff', '--name-only', ...filter, base, 'HEAD', '--'],
    ['diff', '--name-only', ...filter, 'HEAD'],
    ['ls-files', '--others', '--exclude-standard'],
  ]) {
    for (const line of git(args).split('\n')) {
      if (line) names.add(line);
    }
  }
  return [...names].sort();
}

// The router plugin skips any file or folder whose name starts with "-" (src/routes/-specs/, _dev/-*-showcase.tsx).
function isRouteFile(file) {
  if (!file.startsWith('src/routes/') || /\.spec\.tsx?$/.test(file)) return false;
  return !file.slice('src/routes/'.length).split('/').some((segment) => segment.startsWith('-'));
}

function evaluate(base, names, structuralNames) {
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

  const routeAddDel = structuralNames.filter(isRouteFile);
  if (routeAddDel.length && !names.includes('src/routeTree.gen.ts')) {
    failures.push({
      rule: 'routeTree.gen.ts out of sync',
      why: 'TanStack Router reads the committed src/routeTree.gen.ts; adding, removing or renaming a route file without regenerating it (npx vite build or npm run dev) leaves routing stale',
      files: routeAddDel,
    });
  }

  if (names.some((f) => /^src\/(features|routes|shared\/ui|app)\/|^src\/index\.css$/.test(f))) {
    notChecked.push('real browser check: npm run dev against the local vera-api (localhost:3333, LLM_DRIVER=mock), sign in with the e-mail code from Mailpit (localhost:8027), at 390px and desktop width, and the screen still working when a new API field is absent');
    notChecked.push('interface-review on the change before the PR when a person sees it');
  }
  if (routeAddDel.some((f) => f.startsWith('src/routes/_auth/_app/')) || names.includes('src/app/layouts/app-nav.ts')) {
    notChecked.push('a screen was added, removed or renamed: APP_NAV_AREAS (src/app/layouts/app-nav.ts) and the help catalog in vera-api (src/modules/ai-assistant/domain/help/) change in the same cycle');
  }
  if (names.includes('src/shared/lib/api/schema.d.ts')) {
    notChecked.push('schema.d.ts is generated: npm run api:types from the openapi.json of the matching vera-api branch (npm run openapi:dump there), never a hand edit');
  }
  notChecked.push('npm run typecheck, eslint and prettier on the touched files, and the specs of the change (never the whole suite or ci:local)');

  return { repo: 'vera-fe', base: base.slice(0, 9), changedFiles: names.length, failures, notChecked };
}

try {
  const { values } = parseArgs({
    options: { base: { type: 'string' }, json: { type: 'boolean', default: false } },
    allowPositionals: false,
  });
  const base = resolveBase(values.base);
  const report = evaluate(base, namesOf(base, []), namesOf(base, ['--diff-filter=ADR']));

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`verify [vera-fe] base ${report.base} · ${report.changedFiles} changed file(s)`);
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

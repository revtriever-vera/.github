#!/usr/bin/env node
// Objective mechanical checks for vera-fe that ESLint and the specs do not own.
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
const ROUTE_TREE = 'src/routeTree.gen.ts';
const API_SCHEMA = 'src/shared/lib/api/schema.d.ts';
const I18N = 'src/shared/lib/i18n';
const LOCALES = ['pt-BR', 'en'];
const NAMESPACE_FILE = new RegExp(`^${I18N}/resources/(${LOCALES.join('|')})/([^/]+)\\.json$`);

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

function lines(output) {
  return output ? output.split('\n').filter(Boolean) : [];
}

function changedNames(base) {
  const names = new Set([
    ...lines(git(['diff', '--name-only', base, 'HEAD', '--'])),
    ...lines(git(['diff', '--name-only', 'HEAD'])),
    ...lines(git(['ls-files', '--others', '--exclude-standard'])),
  ]);
  return [...names].sort();
}

function statusEntries(args) {
  return lines(git(args)).map((line) => {
    const [status, ...paths] = line.split('\t');
    return { status: status[0], paths };
  });
}

// Files added, deleted or renamed since base (committed, staged, unstaged or untracked),
// with both sides of a rename.
function structuralChanges(base) {
  const added = new Set(lines(git(['ls-files', '--others', '--exclude-standard'])));
  const touched = new Set(added);
  const entries = [
    ...statusEntries(['diff', '--name-status', '-M', base, 'HEAD', '--']),
    ...statusEntries(['diff', '--name-status', '-M', 'HEAD']),
  ];
  for (const { status, paths } of entries) {
    if (!['A', 'D', 'R'].includes(status)) continue;
    for (const p of paths) touched.add(p);
    if (status !== 'D') added.add(paths[paths.length - 1]);
  }
  return { touched: [...touched].sort(), added: [...added].sort() };
}

// A route file is what the router plugin reads: a .ts/.tsx under src/routes/ whose
// path has no segment starting with '-' (route specs and private route pieces).
function isRouteFile(file) {
  if (!file.startsWith('src/routes/') || !/\.tsx?$/.test(file)) return false;
  if (/\.spec\.tsx?$/.test(file)) return false;
  return !file.slice('src/routes/'.length).split('/').some((segment) => segment.startsWith('-'));
}

function readText(file) {
  const full = path.join(root, file);
  return existsSync(full) ? readFileSync(full, 'utf8') : null;
}

function mentions(file, locale, ns) {
  const text = readText(file);
  return text !== null && text.includes(`/${locale}/${ns}.json'`);
}

function namespaceGaps(ns) {
  const gaps = [];
  for (const locale of LOCALES) {
    if (readText(`${I18N}/resources/${locale}/${ns}.json`) === null) gaps.push(`${I18N}/resources/${locale}/${ns}.json missing`);
    if (!mentions(`${I18N}/index.ts`, locale, ns)) gaps.push(`${I18N}/index.ts does not import ${locale}/${ns}.json`);
    if (!mentions(`${I18N}/resources/parity.spec.ts`, locale, ns)) gaps.push(`${I18N}/resources/parity.spec.ts does not import ${locale}/${ns}.json`);
  }
  if (!mentions('src/i18next.d.ts', 'pt-BR', ns)) gaps.push(`src/i18next.d.ts does not import pt-BR/${ns}.json`);
  return gaps;
}

function evaluate(base, names, structural) {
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

  const routeMoves = structural.touched.filter(isRouteFile);
  if (routeMoves.length && !changed.has(ROUTE_TREE)) {
    failures.push({
      rule: 'route tree out of date',
      why: `a route file was added, removed or renamed but ${ROUTE_TREE} did not change; run npm run dev or npm run build so the router plugin regenerates it, and commit the result`,
      files: routeMoves,
    });
  }

  const newNamespaces = [...new Set(structural.added.map((f) => NAMESPACE_FILE.exec(f)?.[2]).filter(Boolean))];
  const gaps = newNamespaces.flatMap(namespaceGaps);
  if (gaps.length) {
    failures.push({
      rule: 'new translation namespace not registered',
      why: 'a namespace needs a file per locale and an entry in index.ts, src/i18next.d.ts and parity.spec.ts; without parity.spec.ts the locales drift with no spec failing',
      files: gaps,
    });
  }

  if (names.some((f) => f.startsWith('src/routes/') || f === 'src/app/layouts/app-nav.ts')) {
    notChecked.push('a new authenticated screen sits under src/routes/_auth/_app/ and in APP_NAV_AREAS; a changed route, screen name or plan inclusion changes the help catalog in vera-api (src/modules/ai-assistant/domain/help/) in the same cycle');
  }
  if (names.some((f) => f.startsWith('src/routes/_platform') || f === 'src/shared/config/route-targets.ts')) {
    notChecked.push('npm run build:tenant and npm run build:admin, since the route ignore pattern decides what each target ships');
  }
  if (changed.has(API_SCHEMA)) {
    notChecked.push(`${API_SCHEMA} must be the output of npm run api:types from the vera-api openapi.json of the same change, never a hand edit`);
  }
  if (names.some((f) => f.startsWith(`${I18N}/`) || f === 'src/i18next.d.ts')) {
    notChecked.push(`npx vitest run --config vitest.config.ts ${I18N}/resources (parity and tone) and npm run test:types`);
  }
  if (names.some((f) => f.startsWith('.github/workflows/') || f === 'vite.config.ts' || f === 'package.json')) {
    notChecked.push('npm run build; a workflow change waits for the maintainer sign-off on the PR');
  }
  if (names.some((f) => /^src\/.*\.(tsx|css)$/.test(f) && !/\.spec\.tsx$/.test(f))) {
    notChecked.push('the screen in the browser (npm run dev against a local vera-api): the four states, keyboard and both locales; interface-review before the PR');
  }
  notChecked.push('npm run lint, npm run format:check, npm run typecheck, and the specs of the change (npx vitest run --config vitest.config.ts <spec>)');

  return { repo: 'vera-fe', base: base.slice(0, 9), changedFiles: names.length, failures, notChecked };
}

try {
  const { values } = parseArgs({
    options: { base: { type: 'string' }, json: { type: 'boolean', default: false } },
    allowPositionals: false,
  });
  const base = resolveBase(values.base);
  const report = evaluate(base, changedNames(base), structuralChanges(base));

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`verify [vera-fe] base ${report.base} · ${report.changedFiles} changed file(s)`);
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

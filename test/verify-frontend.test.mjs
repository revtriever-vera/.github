import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'skills/frontend/verify/scripts/verify.mjs');
const TREE = 'src/routeTree.gen.ts';
const I18N = 'src/shared/lib/i18n';
const dirs = [];

function writeFiles(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}

function imports(locales, namespaces, prefix) {
  return namespaces.flatMap((ns) => locales.map((l) => `import x from '${prefix}/${l}/${ns}.json';\n`)).join('');
}

function i18nFiles(namespaces) {
  const files = {
    [`${I18N}/index.ts`]: imports(['pt-BR', 'en'], namespaces, './resources'),
    [`${I18N}/resources/parity.spec.ts`]: imports(['pt-BR', 'en'], namespaces, '.'),
    'src/i18next.d.ts': imports(['pt-BR'], namespaces, './shared/lib/i18n/resources'),
  };
  for (const ns of namespaces) {
    files[`${I18N}/resources/pt-BR/${ns}.json`] = '{}\n';
    files[`${I18N}/resources/en/${ns}.json`] = '{}\n';
  }
  return files;
}

function makeRepo(baseFiles = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vera-verify-frontend-'));
  dirs.push(dir);
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' });
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  writeFiles(dir, {
    [TREE]: 'export const routeTree = 1;\n',
    'src/routes/__root.tsx': 'export const Route = 1;\n',
    'src/routes/_auth/_app/index.tsx': 'export const Route = 1;\n',
    ...i18nFiles(['common']),
    ...baseFiles,
  });
  git('add', '-A');
  git('commit', '-q', '-m', 'init');
  git('checkout', '-q', '-b', 'feat/test');
  return dir;
}

function gitIn(dir, ...args) {
  execFileSync('git', args, { cwd: dir, stdio: 'ignore' });
}

function run(dir, args = ['--json']) {
  try {
    const stdout = execFileSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { status: 0, stdout };
  } catch (err) {
    return { status: err.status, stdout: err.stdout };
  }
}

function report(dir) {
  const { status, stdout } = run(dir);
  return { status, report: JSON.parse(stdout) };
}

function rules(result) {
  return result.report.failures.map((f) => f.rule);
}

afterEach(() => {
  while (dirs.length) fs.rmSync(dirs.pop(), { recursive: true, force: true });
});

describe('frontend verify.mjs', () => {
  it('passes an edit to an existing route and prints the not-checked section', () => {
    const dir = makeRepo();
    writeFiles(dir, { 'src/routes/_auth/_app/index.tsx': 'export const Route = 2;\n' });
    const text = run(dir, []);
    assert.equal(text.status, 0);
    assert.match(text.stdout, /^verify \[vera-fe\] base [0-9a-f]{9} · 1 changed file\(s\)/);
    assert.match(text.stdout, /mechanical checks: ok/);
    assert.match(text.stdout, /not checked here:/);
    assert.match(text.stdout, /help catalog in vera-api/);
  });

  it('fails a hand edit under .claude/skills/', () => {
    const dir = makeRepo({ '.claude/skills/forms/SKILL.md': 'a\n' });
    writeFiles(dir, { '.claude/skills/forms/SKILL.md': 'b\n' });
    const result = report(dir);
    assert.equal(result.status, 1);
    assert.deepEqual(rules(result), ['no direct edits to .claude/skills/']);
  });

  it('fails a new route without the regenerated route tree', () => {
    const dir = makeRepo();
    writeFiles(dir, { 'src/routes/_auth/_app/goals.tsx': 'export const Route = 1;\n' });
    const result = report(dir);
    assert.equal(result.status, 1);
    assert.deepEqual(rules(result), ['route tree out of date']);
    assert.deepEqual(result.report.failures[0].files, ['src/routes/_auth/_app/goals.tsx']);
  });

  it('passes a new route committed with the regenerated route tree', () => {
    const dir = makeRepo();
    writeFiles(dir, { 'src/routes/_auth/_app/goals.tsx': 'export const Route = 1;\n', [TREE]: 'export const routeTree = 2;\n' });
    gitIn(dir, 'add', '-A');
    gitIn(dir, 'commit', '-q', '-m', 'goals');
    const result = report(dir);
    assert.equal(result.status, 0);
    assert.deepEqual(rules(result), []);
  });

  it('fails a removed or renamed route without the route tree', () => {
    const dir = makeRepo({ 'src/routes/_auth/_app/old.tsx': 'export const Route = "old route body";\n' });
    gitIn(dir, 'mv', 'src/routes/_auth/_app/old.tsx', 'src/routes/_auth/_app/new.tsx');
    gitIn(dir, 'commit', '-q', '-m', 'rename');
    const result = report(dir);
    assert.equal(result.status, 1);
    assert.deepEqual(result.report.failures[0].files, ['src/routes/_auth/_app/new.tsx', 'src/routes/_auth/_app/old.tsx']);
  });

  it('ignores route specs and dash-prefixed route pieces', () => {
    const dir = makeRepo();
    writeFiles(dir, {
      'src/routes/-specs/goals.spec.tsx': 'it();\n',
      'src/routes/_dev/-goals-showcase.tsx': 'export const A = 1;\n',
    });
    const result = report(dir);
    assert.equal(result.status, 0);
    assert.deepEqual(rules(result), []);
  });

  it('fails a new namespace missing from the registrations', () => {
    const dir = makeRepo();
    writeFiles(dir, { [`${I18N}/resources/pt-BR/goals.json`]: '{}\n' });
    const result = report(dir);
    assert.equal(result.status, 1);
    assert.deepEqual(rules(result), ['new translation namespace not registered']);
    assert.equal(result.report.failures[0].files.length, 6);
    assert.ok(result.report.failures[0].files.includes(`${I18N}/resources/en/goals.json missing`));
  });

  it('passes a new namespace registered in every place', () => {
    const dir = makeRepo();
    writeFiles(dir, i18nFiles(['common', 'goals']));
    const result = report(dir);
    assert.equal(result.status, 0);
    assert.deepEqual(rules(result), []);
    assert.ok(result.report.notChecked.some((item) => item.includes('test:types')));
  });

  it('flags the generated API schema as something to regenerate, not a failure', () => {
    const dir = makeRepo({ 'src/shared/lib/api/schema.d.ts': 'export interface paths {}\n' });
    writeFiles(dir, { 'src/shared/lib/api/schema.d.ts': 'export interface paths { a: 1 }\n' });
    const result = report(dir);
    assert.equal(result.status, 0);
    assert.ok(result.report.notChecked.some((item) => item.includes('npm run api:types')));
  });

  it('compares against --base instead of the merge base', () => {
    const dir = makeRepo();
    writeFiles(dir, { 'src/routes/_auth/_app/goals.tsx': 'export const Route = 1;\n' });
    gitIn(dir, 'add', '-A');
    gitIn(dir, 'commit', '-q', '-m', 'goals');
    assert.equal(report(dir).status, 1);
    assert.equal(run(dir, ['--base', 'HEAD', '--json']).status, 0);
    assert.equal(run(dir, ['--base', 'main']).status, 1);
  });

  it('exits 2 on an empty or unknown --base', () => {
    const dir = makeRepo();
    assert.equal(run(dir, ['--base', '']).status, 2);
    assert.equal(run(dir, ['--base', 'no-such-ref']).status, 2);
  });
});

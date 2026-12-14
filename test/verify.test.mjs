import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = {
  api: path.join(ROOT, 'skills/backend/verify/scripts/verify.mjs'),
  fe: path.join(ROOT, 'skills/frontend/verify/scripts/verify.mjs'),
};

function writeFiles(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}

function makeRepo(t, baseFiles) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vera-verify-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: dir });
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@vera.local');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  writeFiles(dir, baseFiles);
  git('add', '-A');
  git('commit', '-q', '-m', 'init');
  git('checkout', '-q', '-b', 'feat/test');
  return dir;
}

function runVerify(kind, dir) {
  try {
    const stdout = execFileSync(process.execPath, [SCRIPTS[kind], '--json'], { cwd: dir, encoding: 'utf8' });
    return { status: 0, report: JSON.parse(stdout) };
  } catch (err) {
    return { status: err.status, report: JSON.parse(err.stdout) };
  }
}

const has = (list, text) => list.some((item) => item.includes(text));

describe('backend verify.mjs', () => {
  it('passes a normal module edit without a path-based tier verdict', (t) => {
    const dir = makeRepo(t, { 'src/modules/goals/goals.errors.ts': 'export const msg = "old";\n' });
    writeFiles(dir, { 'src/modules/goals/goals.errors.ts': 'export const msg = "new";\n' });
    const { status, report } = runVerify('api', dir);
    assert.equal(status, 0);
    assert.equal(report.repo, 'vera-api');
    assert.deepEqual(report.failures, []);
    assert.equal('tier' in report, false);
    assert.ok(has(report.notChecked, 'real seam'));
    assert.ok(has(report.notChecked, 'LLM_DRIVER=mock AI_GATEWAY_API_KEY='));
  });

  it('fails when a migration already on the base is edited or deleted', (t) => {
    const dir = makeRepo(t, {
      'migrations/20260101000000_init.ts': 'export async function up() {}\n',
      'migrations/20260102000000_second.ts': 'export async function up() {}\n',
    });
    writeFiles(dir, { 'migrations/20260101000000_init.ts': 'export async function up() { return 1; }\n' });
    fs.rmSync(path.join(dir, 'migrations/20260102000000_second.ts'));
    const { status, report } = runVerify('api', dir);
    assert.equal(status, 1);
    const failure = report.failures.find((f) => f.rule === 'applied migrations are immutable');
    assert.deepEqual(failure.files, ['migrations/20260101000000_init.ts', 'migrations/20260102000000_second.ts']);
  });

  it('allows a new migration and reminds check:migrations, codegen and the cascade spec', (t) => {
    const dir = makeRepo(t, { 'migrations/20260101000000_init.ts': 'export async function up() {}\n' });
    writeFiles(dir, { 'migrations/20261201120000_add-col.ts': 'export async function up() {}\n' });
    const { status, report } = runVerify('api', dir);
    assert.equal(status, 0);
    assert.ok(has(report.notChecked, 'check:migrations'));
    assert.ok(has(report.notChecked, 'src/core/database/generated/database.types.ts'));
    assert.ok(has(report.notChecked, 'account-deletion-cascade.int-spec.ts'));
  });

  it('reminds the boot spec, the API contract and the evals for module, controller and prompt changes', (t) => {
    const dir = makeRepo(t, { 'README.md': 'ok\n' });
    writeFiles(dir, {
      'src/modules/goals/goals.module.ts': 'export class GoalsModule {}\n',
      'src/modules/goals/access/http/goals.controller.ts': 'export class GoalsController {}\n',
      'src/core/llm/catalog/llm-task.catalog.ts': 'export const catalog = {};\n',
    });
    const { status, report } = runVerify('api', dir);
    assert.equal(status, 0);
    assert.ok(has(report.notChecked, 'app-bootstrap.int-spec.ts'));
    assert.ok(has(report.notChecked, 'openapi:dump'));
    assert.ok(has(report.notChecked, 'LLM_DRIVER=claude-code'));
  });

  it('reminds the help catalog for plan changes and the sign-off for identity changes', (t) => {
    const dir = makeRepo(t, { 'README.md': 'ok\n' });
    writeFiles(dir, {
      'src/modules/plans/domain/plan-catalog.domain.ts': 'export const plans = [];\n',
      'src/modules/identity/services/roles.guard.ts': 'export class RolesGuard {}\n',
    });
    const { report } = runVerify('api', dir);
    assert.ok(has(report.notChecked, 'src/modules/ai-assistant/domain/help/'));
    assert.ok(has(report.notChecked, 'maintainer sign-off'));
  });

  it('does not ask for the docs/regras/en pair, which Vera does not have', (t) => {
    const dir = makeRepo(t, { 'docs/regras/metas.md': '# Metas\n' });
    writeFiles(dir, { 'docs/regras/metas.md': '# Metas\n\nNova regra.\n' });
    const { status } = runVerify('api', dir);
    assert.equal(status, 0);
  });

  it('fails on direct edits to .claude/skills/', (t) => {
    const dir = makeRepo(t, { 'README.md': 'ok\n' });
    writeFiles(dir, { '.claude/skills/verify/SKILL.md': 'tampered\n' });
    const { status, report } = runVerify('api', dir);
    assert.equal(status, 1);
    assert.ok(report.failures.some((f) => f.rule === 'no direct edits to .claude/skills/'));
  });
});

describe('frontend verify.mjs', () => {
  it('fails when a new route is added without updating src/routeTree.gen.ts', (t) => {
    const dir = makeRepo(t, { 'src/routeTree.gen.ts': '// gen\n' });
    writeFiles(dir, { 'src/routes/_auth/_app/budget.tsx': 'export const Route = null;\n' });
    const { status, report } = runVerify('fe', dir);
    assert.equal(status, 1);
    assert.equal(report.repo, 'vera-fe');
    assert.ok(report.failures.some((f) => f.rule === 'routeTree.gen.ts out of sync'));
  });

  it('passes when routeTree.gen.ts changes with the new screen and reminds browser, nav and help catalog', (t) => {
    const dir = makeRepo(t, { 'src/routeTree.gen.ts': '// gen\n' });
    writeFiles(dir, {
      'src/routes/_auth/_app/budget.tsx': 'export const Route = null;\n',
      'src/routeTree.gen.ts': '// gen v2\n',
    });
    const { status, report } = runVerify('fe', dir);
    assert.equal(status, 0);
    assert.ok(has(report.notChecked, 'Mailpit (localhost:8027)'));
    assert.ok(has(report.notChecked, 'APP_NAV_AREAS'));
    assert.ok(has(report.notChecked, 'interface-review'));
  });

  it('ignores files the router skips: specs and names starting with "-"', (t) => {
    const dir = makeRepo(t, { 'src/routeTree.gen.ts': '// gen\n' });
    writeFiles(dir, {
      'src/routes/-specs/budget.spec.tsx': 'test("x", () => {});\n',
      'src/routes/_dev/-budget-showcase.tsx': 'export function BudgetShowcase() { return null; }\n',
    });
    const { status, report } = runVerify('fe', dir);
    assert.equal(status, 0);
    assert.deepEqual(report.failures, []);
  });

  it('reminds api:types when the generated API schema changes', (t) => {
    const dir = makeRepo(t, { 'src/shared/lib/api/schema.d.ts': 'export interface paths {}\n' });
    writeFiles(dir, { 'src/shared/lib/api/schema.d.ts': 'export interface paths { a: 1 }\n' });
    const { report } = runVerify('fe', dir);
    assert.ok(has(report.notChecked, 'npm run api:types'));
  });

  it('fails on direct edits to .claude/skills/', (t) => {
    const dir = makeRepo(t, { 'README.md': 'ok\n' });
    writeFiles(dir, { '.claude/skills/verify/SKILL.md': 'tampered\n' });
    const { status, report } = runVerify('fe', dir);
    assert.equal(status, 1);
    assert.ok(report.failures.some((f) => f.rule === 'no direct edits to .claude/skills/'));
  });
});

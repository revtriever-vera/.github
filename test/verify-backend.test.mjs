import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'skills/backend/verify/scripts/verify.mjs');
const TYPES = 'src/core/database/generated/database.types.ts';
const dirs = [];

function writeFiles(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}

function makeRepo(baseFiles) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vera-verify-backend-'));
  dirs.push(dir);
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' });
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  writeFiles(dir, { [TYPES]: 'export interface DB {}\n', ...baseFiles });
  git('add', '-A');
  git('commit', '-q', '-m', 'init');
  git('checkout', '-q', '-b', 'feat/test');
  return dir;
}

function run(dir, args = ['--json']) {
  try {
    const stdout = execFileSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: 'utf8' });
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

const migration = (up, down = '') =>
  `import { Kysely, sql } from 'kysely';\nexport async function up(db: Kysely<unknown>): Promise<void> {\n${up}\n}\nexport async function down(db: Kysely<unknown>): Promise<void> {\n${down}\n}\n`;

afterEach(() => {
  while (dirs.length) fs.rmSync(dirs.pop(), { recursive: true, force: true });
});

describe('backend verify.mjs', () => {
  it('passes a plain module edit and prints the not-checked section', () => {
    const dir = makeRepo({ 'src/modules/goals/goals.ts': 'export const a = 1;\n' });
    writeFiles(dir, { 'src/modules/goals/goals.ts': 'export const a = 2;\n' });
    const text = run(dir, []);
    assert.equal(text.status, 0);
    assert.match(text.stdout, /mechanical checks: ok/);
    assert.match(text.stdout, /not checked here:/);
    const result = report(dir);
    assert.equal(result.report.failures.length, 0);
    assert.equal('tier' in result.report, false);
  });

  it('fails when a skill synced into .claude/skills/ is edited by hand', () => {
    const dir = makeRepo({ '.claude/skills/testing/SKILL.md': 'a\n' });
    writeFiles(dir, { '.claude/skills/testing/SKILL.md': 'b\n' });
    const result = report(dir);
    assert.equal(result.status, 1);
    assert.deepEqual(rules(result), ['no direct edits to .claude/skills/']);
  });

  it('fails when a migration already on the base is edited', () => {
    const dir = makeRepo({ 'migrations/20260101000000_create-goals.ts': migration('') });
    writeFiles(dir, { 'migrations/20260101000000_create-goals.ts': migration('    await sql`SELECT 1`.execute(db);') });
    const result = report(dir);
    assert.equal(result.status, 1);
    assert.deepEqual(rules(result), ['applied migrations are immutable']);
  });

  it('fails when a new migration adds a column by raw SQL and the generated types did not change', () => {
    const dir = makeRepo({ 'README.md': 'ok\n' });
    writeFiles(dir, {
      'migrations/20261201120000_add-note-to-goals.ts': migration('    await sql`ALTER TABLE "Goals" ADD COLUMN "note" text NULL`.execute(db);'),
    });
    const result = report(dir);
    assert.equal(result.status, 1);
    assert.deepEqual(rules(result), ['generated database types out of date']);
  });

  it('fails when a new migration creates a table with the builder and the generated types did not change', () => {
    const dir = makeRepo({ 'README.md': 'ok\n' });
    writeFiles(dir, {
      'migrations/20261201120000_create-notes.ts': migration("    await db.schema.createTable('Notes').addColumn('id', 'uuid').execute();"),
    });
    assert.deepEqual(rules(report(dir)), ['generated database types out of date']);
  });

  it('passes a new schema migration committed with the regenerated types', () => {
    const dir = makeRepo({ 'README.md': 'ok\n' });
    writeFiles(dir, {
      'migrations/20261201120000_add-note-to-goals.ts': migration('    await sql`ALTER TABLE "Goals" ADD COLUMN "note" text NULL`.execute(db);'),
      [TYPES]: 'export interface DB { Goals: { note: string | null } }\n',
    });
    const result = report(dir);
    assert.equal(result.status, 0);
    assert.ok(result.report.notChecked.some((item) => item.includes('npm run check:migrations')));
  });

  it('passes a new migration that only adds an index or a constraint, even when down drops a column', () => {
    const dir = makeRepo({ 'README.md': 'ok\n' });
    writeFiles(dir, {
      'migrations/20261201120000_index-goals.ts': migration(
        '    await sql`CREATE INDEX "Goals_companyId_idx" ON "Goals" ("companyId")`.execute(db);\n    await sql`ALTER TABLE "Goals" ADD CONSTRAINT "c" CHECK (true)`.execute(db);',
        '    await sql`ALTER TABLE "Goals" DROP COLUMN "x"`.execute(db);',
      ),
    });
    assert.equal(report(dir).status, 0);
  });

  it('names the follow-up proof for module wiring, the language model and infrastructure', () => {
    const dir = makeRepo({ 'README.md': 'ok\n' });
    writeFiles(dir, {
      'src/modules/goals/goals.module.ts': 'export class GoalsModule {}\n',
      'src/core/llm/prompt.ts': 'export const p = 1;\n',
      'infra/lib/app.stack.ts': 'export const s = 1;\n',
    });
    const { status, report: r } = report(dir);
    assert.equal(status, 0);
    const notChecked = r.notChecked.join('\n');
    assert.match(notChecked, /app-bootstrap\.int-spec\.ts/);
    assert.match(notChecked, /npm run eval/);
    assert.match(notChecked, /cdk diff/);
  });

  it('honours an explicit --base and rejects an empty one', () => {
    const dir = makeRepo({ 'README.md': 'ok\n' });
    assert.equal(run(dir, ['--base', 'main', '--json']).status, 0);
    assert.equal(run(dir, ['--base', '', '--json']).status, 2);
  });
});

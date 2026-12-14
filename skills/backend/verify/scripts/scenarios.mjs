import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const scenarios = new Map([
  ['access', ['tenant-scoping', 'route-roles', 'identity/roles', 'identity/members', 'account-deletion-cascade']],
  ['integrations', ['bank-connections-items', 'bank-connections-sync', 'whatsapp', 'whatsapp-link', 'spending-inbox']],
]);

const names = process.argv.slice(2);
if (!names.length || names.some(name => !scenarios.has(name))) {
  console.error(`From vera-api: node .claude/skills/verify/scripts/scenarios.mjs ${[...scenarios.keys()].join(' | ')} (or both)`);
  process.exit(2);
}

const specs = [...new Set(names.flatMap(name => scenarios.get(name)))].map(name => `test/integration/${name}.int-spec.ts`);
for (const path of ['vitest.integration.config.mts', 'node_modules/.bin/vitest', ...specs]) {
  if (!existsSync(path)) throw new Error(`Missing ${path}. Check the checkout, the dependencies or a renamed scenario.`);
}

const result = spawnSync('npm', ['run', 'test:int', '--', '--no-passWithNoTests', ...specs], {
  stdio: 'inherit', env: { ...process.env, LLM_DRIVER: 'mock', AI_GATEWAY_API_KEY: '' },
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

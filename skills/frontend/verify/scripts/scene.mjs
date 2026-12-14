import { readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scenesDir = fileURLToPath(new URL('../scenes/', import.meta.url));
const known = readdirSync(scenesDir).filter(name => name.endsWith('.jsx')).map(name => name.slice(0, -'.jsx'.length));
const scene = process.argv[2];
if (!known.includes(scene)) {
  console.error(`From vera-fe: node .claude/skills/verify/scripts/scene.mjs ${known.join(' | ')}`);
  process.exit(2);
}

const fromApp = createRequire(resolve('package.json'));
const { build } = await import(fromApp.resolve('vite'));
const { default: tailwind } = await import(fromApp.resolve('@tailwindcss/vite'));
const bundle = await build({
  configFile: false, envDir: false, publicDir: false, logLevel: 'warn',
  resolve: {
    alias: [{ find: '@', replacement: resolve('src') }],
    dedupe: ['react', 'react-dom'],
  },
  plugins: [tailwind()],
  build: {
    write: false, assetsInlineLimit: Infinity, cssCodeSplit: false,
    rolldownOptions: { input: resolve(scenesDir, `${scene}.jsx`), output: { entryFileNames: 'scene.js' } },
  },
});

const output = (Array.isArray(bundle) ? bundle[0] : bundle).output;
const files = new Map(output.map(file => [`/${file.fileName}`, file]));
const style = output.find(file => file.fileName.endsWith('.css'));
if (!files.has('/scene.js') || !style) throw new Error('Missing scene assets');
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src data:; img-src data:");
  if (path === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width"><title>${scene}</title>
      <link rel="stylesheet" href="/${style.fileName}"><div id="root"></div><script type="module" src="/scene.js"></script></html>`);
  }
  const file = files.get(path);
  if (!file) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': file.type === 'chunk' ? 'text/javascript' : 'text/css' });
  res.end(file.code ?? file.source);
});
server.listen(0, '127.0.0.1', () => console.log(`http://127.0.0.1:${server.address().port}/`));

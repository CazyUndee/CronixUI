// Run via `npm run test:package` after building. Check npm's packlist, not
// the checkout: ignored dist files and nested package scopes matter here.
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const manifest = require('../package.json');
const [pack] = JSON.parse(execFileSync(process.execPath, [process.env.npm_execpath,
  'pack', '--dry-run', '--ignore-scripts', '--json'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }));
const files = new Set(pack.files.map(({ path }) => path));
function check(target) {
  if (typeof target === 'object') return Object.values(target).forEach(check);
  assert(files.has(target.replace(/^\.\//, '')), `Missing from npm package: ${target}`);
}
check(manifest.exports);
for (const pkg of ['typescript', 'react', 'solid', 'svelte', 'vue']) check(`packages/${pkg}/package.json`);
check('packages/react/dist/cjs/package.json');
check('packages/react/dist/styles.css');
assert(require('cronixui/react').Button);
Promise.all([import('cronixui/react'), import('cronixui/typescript'), import('cronixui/tokens')])
  .then(([react, ts, tokens]) => { assert(react.Button); assert(ts.COLORS); assert.equal(ts.COLORS, tokens.COLORS); })
  .catch(error => { console.error(error); process.exitCode = 1; });

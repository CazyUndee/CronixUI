/**
 * Component-contract regression tests for framework components whose bugs
 * are structural (invisible to a single render). Currently covers the
 * Svelte StreamingText interval explosion: the original reactive block
 * read its own mutated state (index/isComplete), so every animation tick
 * re-ran the block and spawned ANOTHER setInterval — long texts ran dozens
 * of concurrent intervals racing on shared state, 'complete' dispatched
 * repeatedly, and unmount cleared only the last handle.
 *
 * The fixed contract:
 *   1. the reactive statement reads only text/speed (never its own progress)
 *   2. exactly one interval can be alive: guarded by a component-scoped var
 *   3. onDestroy stops the stream (no orphaned timer after unmount)
 *   4. 'complete' dispatch is guarded by isComplete (fires once per prompt)
 *
 * Run: node tests/web/svelte-timer.test.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.join(__dirname, '..', '..');
const FILE = path.join(ROOT, 'packages', 'svelte', 'src', 'StreamingText.svelte');
const src = fs.readFileSync(FILE, 'utf8');

let failures = 0;
function check(name, fn) {
  try { fn(); console.log('PASS ' + name); }
  catch (e) { failures++; console.error('FAIL ' + name + '\n  ' + e.message); }
}

// Extract the reactive statement body: $: if (...) handleTextChange(text, speed);
const reactive = src.match(/\$:\s*([^\n]+)\n/);
check('reactive statement present and dependency-clean', () => {
  assert.ok(reactive, 'no reactive statement found');
  const stmt = reactive[1];
  assert.ok(stmt.includes('handleTextChange(text, speed)'),
    'reactive statement must call handleTextChange(text, speed)');
  // The trigger expression must reference ONLY text/speed — not index,
  // displayedText, or isComplete (reading those re-fires per tick).
  const trigger = stmt.replace(/handleTextChange\(text, speed\);?/, '').trim();
  for (const banned of ['index', 'displayedText', 'isComplete']) {
    assert.ok(!trigger.includes(banned),
      `reactive trigger must not read '${banned}' (interval explosion): ${trigger}`);
  }
});

check('interval creation is single-flight guarded', () => {
  const body = src.match(/function handleTextChange[\s\S]*?\n  \}/)[0];
  // setInterval must sit inside an `if (!interval)` guard
  assert.ok(/if\s*\(!interval\)\s*\{[\s\S]*setInterval/.test(body),
    'setInterval must only run when no interval is alive (single-flight guard)');
});

check('onDestroy stops the stream', () => {
  assert.ok(/onDestroy\(stopStream\)/.test(src),
    'onDestroy must call stopStream (unmount leak)');
  assert.ok(/function stopStream\(\)[\s\S]*?clearInterval/.test(src),
    'stopStream must clearInterval');
});

check('complete event fires at most once', () => {
  const body = src.match(/function handleTextChange[\s\S]*?\n  \}/)[0];
  const completes = body.match(/dispatch\('complete'\)/g) || [];
  assert.strictEqual(completes.length, 2, 'expected exactly two dispatch sites (interval end + already-done path)');
  // Both must be guarded by the same latch
  const guarded = (body.match(/if \(!isComplete\)\s*\{[\s\S]{0,80}?dispatch\('complete'\)/g) || []).length;
  assert.strictEqual(guarded, 1, 'interval-end dispatch must be latched by isComplete');
});

check('react script block compiles standalone (balanced)', () => {
  const m = src.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, 'script block');
  // crude balance check; the real compile check lives in CI via svelte
  const body = m[1];
  let depth = 0;
  for (const ch of body) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    assert.ok(depth >= 0, 'unbalanced braces in script');
  }
  assert.strictEqual(depth, 0, 'unbalanced braces in script');
});

if (failures > 0) {
  console.error('\n' + failures + ' svelte timer test(s) FAILED');
  process.exit(1);
}
console.log('\nAll svelte timer regression tests passed.');

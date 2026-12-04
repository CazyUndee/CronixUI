// Exercise the shipped fallback without granting access to the host clipboard.
const assert = require('node:assert/strict');
const { copyToClipboard } = require('../../packages/web/dist/cronixui.js');

async function run() {
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
    get clipboard() { throw new Error('permission denied'); },
  } });
  assert.equal(await copyToClipboard('hello'), false); // SSR: no document

  let attached;
  let selected;
  globalThis.document = {
    createElement: () => ({ style: {}, setAttribute() {},
      select() { selected = this; }, remove() { attached = undefined; },
    }),
    body: { appendChild(el) { attached = el; } },
    execCommand(command) {
      assert.equal(command, 'copy');
      return attached === selected && attached.value === 'hello';
    },
  };
  assert.equal(await copyToClipboard('hello'), true);
  assert.equal(attached, undefined);
  document.execCommand = () => { throw new Error('copy refused'); };
  assert.equal(await copyToClipboard('hello'), false);
  assert.equal(attached, undefined);
}
run().catch(error => { console.error(error); process.exitCode = 1; });

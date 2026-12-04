<script>
  /** @type {string} */
  export let code = '';
  /** @type {string} */
  export let language = 'text';
  /** @type {boolean} */
  export let showLineNumbers = false;

  let copied = false;
  let copyFailed = false;

  /** Copy text to the clipboard, falling back to the deprecated
   *  execCommand path when the async Clipboard API is unavailable
   *  (insecure context, permission denied, old browsers). Never throws. */
  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fall through to the legacy path
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      try {
        textarea.select();
        return document.execCommand('copy');
      } finally {
        textarea.remove();
      }
    } catch {
      return false;
    }
  }

  async function handleCopy() {
    const ok = await copyToClipboard(code);
    if (ok) {
      copyFailed = false;
      copied = true;
      setTimeout(() => { copied = false; }, 2000);
    } else {
      copied = false;
      copyFailed = true;
      setTimeout(() => { copyFailed = false; }, 2000);
    }
  }

  $: lines = code.split('\n');
</script>

<div class="cn-code-block">
  <div class="cn-code-header">
    <span class="cn-code-language">{language}</span>
    <button
      type="button"
      class="cn-code-copy"
      on:click={handleCopy}
      aria-label={copied ? 'Copied' : copyFailed ? 'Copy failed' : 'Copy code'}
    >
      {copied ? '✓ Copied' : copyFailed ? '✕ Copy failed' : '📋 Copy'}
    </button>
  </div>
  <pre class="cn-code-pre">
    <code class="cn-code-content">
      {#if showLineNumbers}
        {#each lines as line, i}
          <div class="cn-code-line">
            <span class="cn-code-line-number">{i + 1}</span>
            <span class="cn-code-line-text">{line}</span>
          </div>
        {/each}
      {:else}
        {code}
      {/if}
    </code>
  </pre>
</div>

<style>
  .cn-code-block { background: var(--cn-code-bg, #1e1e1e); border-radius: var(--cn-radius); overflow: hidden; }
  .cn-code-header { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: rgba(255,255,255,0.05); border-bottom: rgba(255,255,255,0.1); }
  .cn-code-copy { background: none; border: 1px solid rgba(255,255,255,0.1); color: var(--cn-text); padding: 4px 8px; border-radius: var(--cn-radius); cursor: pointer; font-size: 12px; }
  .cn-code-pre { margin: 0; padding: 16px; overflow-x: auto; font-family: 'Monaco', monospace; font-size: 13px; line-height: 1.5; color: #d4d4d4; }
  .cn-code-line { display: flex; }
  .cn-code-line-number { width: 40px; text-align: right; padding-right: 16px; user-select: none; opacity: 0.4; }
</style>

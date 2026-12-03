<script>
  import { onDestroy, createEventDispatcher } from 'svelte';

  /** @type {string} */
  export let text = '';
  /** @type {number} */
  export let speed = 20;
  /** @type {boolean} */
  export let showCursor = true;

  const dispatch = createEventDispatcher();

  let displayedText = '';
  let isComplete = false;
  // interval is component-scoped so exactly one can ever be alive, and
  // onDestroy can always reach it.
  let interval = null;
  let index = 0;
  let lastText = '';
  let lastSpeed = 0;

  function stopStream() {
    if (interval != null) {
      clearInterval(interval);
      interval = null;
    }
  }

  onDestroy(stopStream);

  function handleTextChange() {
    const isNewPrompt = text !== lastText && text.length < lastText.length;
    const speedChanged = speed !== lastSpeed;

    if (isNewPrompt || speedChanged) {
      lastText = text;
      lastSpeed = speed;
      stopStream();
      index = 0;
      displayedText = '';
      isComplete = false;
    } else if (text !== lastText) {
      // Text grew (live append): continue from the current index seamlesly.
      lastText = text;
    }

    if (!interval) {
      if (index < text.length) {
        const chunkSize = Math.max(1, Math.floor(speed / 10));
        interval = setInterval(() => {
          if (index < text.length) {
            index = Math.min(index + chunkSize, text.length);
            displayedText = text.slice(0, index);
          } else {
            stopStream();
            if (!isComplete) {
              isComplete = true;
              dispatch('complete');
            }
          }
        }, speed);
      } else if (!isComplete && text.length > 0) {
        isComplete = true;
        dispatch('complete');
      }
    }
  }

  // Reactive ONLY on text/speed. Internal progress variables (index,
  // displayedText, isComplete) must not be read here, or every animation
  // tick would re-run this block and spawn additional intervals.
  $: if (text.length > 0 || lastText.length > 0) handleTextChange(text, speed);
</script>

<div class="cn-streaming-text">
  <span class="cn-streaming-content">{displayedText}</span>
  {#if showCursor && !isComplete}
    <span class="cn-cursor-blink">|</span>
  {/if}
</div>

<style>
  .cn-streaming-text { line-height: 1.6; }
  .cn-streaming-content { white-space: pre-wrap; }
  .cn-cursor-blink { animation: cn-blink 1s step-end infinite; font-weight: 300; }
  @keyframes cn-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
</style>

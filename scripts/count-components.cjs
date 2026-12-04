#!/usr/bin/env node
/**
 * Counts the real component surface exported by packages/react and checks
 * that README.md's headline numbers match.
 *
 * Why: the README advertised "53 components" for months after the AI
 * component family (14 more) shipped — a hand-maintained number in prose
 * that nothing verified. This script makes the claim checkable: run it in
 * CI (or before release) and the count either matches or the build fails.
 *
 * "Component" here means a React component exported from the package entry
 * point — excluding type-only exports (FooProps), demo wrappers (FooDemo),
 * non-component values (tokens, Context objects) and type enums.
 *
 * Usage: node scripts/count-components.cjs [--write]
 *   --write   update README.md in place with the counted total
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const INDEX = path.join(ROOT, 'packages', 'react', 'src', 'index.ts');
const README = path.join(ROOT, 'README.md');

// Explicit AI component list: everything else named in the ai export block is
// a re-export of a core component (Divider, HStack, Text...) or a type.
const AI_COMPONENTS = new Set([
  'AIStatus', 'ChatInterface', 'CodeBlock', 'ConversationHistory', 'CopyButton',
  'FeedbackButtons', 'MarkdownRenderer', 'MessageBubble', 'ModelSelector',
  'PromptInput', 'RAGReference', 'StreamingText', 'TokenCounter', 'TypingIndicator',
]);

// Values that are exported alongside components but are not components.
const NON_COMPONENTS = new Set(['tokens']);

function countComponents() {
  const src = fs.readFileSync(INDEX, 'utf8');

  // `export { default as Button } from './components/Button'`
  const ui = new Set();
  for (const m of src.matchAll(/^export \{ default as ([A-Za-z0-9_]+)/gm)) {
    ui.add(m[1]);
  }

  return new Set([...ui, ...AI_COMPONENTS].filter((n) => !NON_COMPONENTS.has(n)));
}

function main() {
  const write = process.argv.includes('--write');
  const components = countComponents();
  const total = components.size;

  const readme = fs.readFileSync(README, 'utf8');
  const headline = /(\d+) components ·/;
  const totalLine = /Total: (\d+) components across/;
  const match = readme.match(headline);

  console.log(`counted components: ${total}`);
  if (!match) {
    console.error('README: could not find the "<N> components ·" headline');
    process.exit(1);
  }
  console.log(`README headline says: ${match[1]}`);

  if (write) {
    let updated = readme
      .replace(headline, `${total} components ·`)
      .replace(totalLine, `Total: ${total} components across`);
    // The Java coverage note repeats the ratio.
    updated = updated.replace(/Java \((\d+)\/(\d+)\)/g, (whole, have, had) =>
      Number(had) === Number(match[1]) ? `Java (${have}/${total})` : whole
    );
    fs.writeFileSync(README, updated);
    console.log('README updated.');
    return;
  }

  const declared = Number(match[1]);
  if (declared !== total) {
    console.error(
      `MISMATCH: README advertises ${declared} components but ${total} are exported.` +
      `\nRun: node scripts/count-components.cjs --write`
    );
    process.exit(1);
  }
  const totalMatch = readme.match(totalLine);
  if (totalMatch && Number(totalMatch[1]) !== total) {
    console.error(`MISMATCH: "Total:" line says ${totalMatch[1]}, exported ${total}.`);
    process.exit(1);
  }
  console.log('README component counts match the exported surface.');
}

main();

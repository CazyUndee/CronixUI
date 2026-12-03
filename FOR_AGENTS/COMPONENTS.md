# COMPONENTS.md

Component APIs documented per package. The vanilla-web entries are verified
against `packages/web/src/cronixui.d.ts` (which is drift-checked in CI by
`tests/web/dts-drift.test.js`); the React entries against
`packages/react/src/index.ts`. When you change a public API, update this
file in the same cycle — stale API docs teach newcomers the wrong calls.

## Web/React Components

`Accordion`, `Alert`, `Avatar`, `Badge`, `Breadcrumb`, `Button`, `Card`,
`Checkbox`, `CommandPalette`, `Dropdown`, `FileInput`, `Input`, `List`,
`Modal`, `Nav`, `Pagination`, `Progress`, `Radio`, `Rating`, `Search`,
`Select`, `Skeleton`, `Slider`, `Spinner`, `Stat`, `Table`, `Tabs`, `Tag`,
`Textarea`, `Toast`, `Toggle`, `Tooltip` — plus the AI family
(`MarkdownRenderer`, `ChatInterface`, `CopyButton`, `CodeBlock`,
`ModelSelector`, `PromptInput`, `RAGReference`, `StreamingText`,
`TokenCounter`, `TypingIndicator`, `AIStatus`, `FeedbackButtons`,
`ConversationHistory`) and `Validator`.

## Vanilla web core (`CronixUI.*`)

All classes throw actionable `TypeError`s on null/undefined elements and
name missing inner parts (`requireElement`/`requirePart` guards).

**init() family isolation:** scanning imperfect real-world markup never aborts page-wide — one malformed component logs a named error and every other family still initializes. Direct construction still throws (fail-loud for programmatic misuse, fail-safe for the page scan).

### Toast
`show(options {title?, message, type?, duration?, closable?, maxVisible?, position?}) / success / error / warning / info / hide(toast) / setPosition(corner)`
- `position`: top-left|top-right|top-center|bottom-left|bottom-right|bottom-center (whitelist-clamped; default containers keep the plain class)
- `type` whitelist: success/error/warning/info — unknown values clamp to `info`
- `duration <= 0` or non-finite: sticky (no auto-dismiss)
- `maxVisible` (default 4): oldest toast beyond the cap is removed instantly

### Search (keyboard: ArrowDown/Up move, Enter selects, Escape closes)
`setItems(items {title, subtitle?, action?}[]) / filter() reads the input / select(item) / open() / close()`
`new CronixUI.Search(el, { maxResults })` — default 50 rendered per
keystroke with a "+N more" hint (perf guard, cycle 43).

### CommandPalette
`open() / close() / setItems(items [{title, subtitle?, kbd?, icon?, action?}]) / onKeydown-driven arrows+Enter+Escape / select(item)`
Same `maxResults` option as Search.

### TreeView (cycle 113)
`new CronixUI.TreeView(root)` → `isExpanded(node) / toggleNode(node, opts?) /
expandNode / collapseNode / selectNode(content, opts?) / selectedNode()` — events
`cn-node-expand {id, node, expanded, source}` and `cn-node-select {id, content,
source}` with `{notify:false}` opt-in silence; node ids from DOM `id` else content
text. Fresh nodes read EXPANDED (CSS default; only `display:none` = collapsed).
Auto-adopted from `.cn-treeview` roots; fragments without a root keep legacy wiring.
ARIA: root `role=tree`; nodes `role=treeitem` with `aria-expanded`/`aria-selected` tracking; children `role=group`; glyphs hidden.

### Stepper (cycle 101)
`new CronixUI.Stepper(el)` → `currentStep() / stepCount() / setStep(i, {notify?}) /
next(opts?) / previous(opts?)` — bounds-checked state gate; `cn-stepper-change`
event carries `{ step, previous, source: 'api'|'click' }`; renders
`cn-stepper-step-completed|active|pending` classes and `aria-current`.
Auto-adopted by `init()` (elements with `.cn-stepper-step` children).

### Toggle
`toggle() / isOn() / setOn(value, {notify?})` — setOn is the single state
gate: syncs the underlying checkbox input and fires 'change' on every actual
transition (pass `{notify:false}` for silent batches); a no-op setOn(same)
fires nothing.

### Modal / Drawer / CommandPalette (shared scroll lock)
Reference-counted body lock: stacked overlays never release the page
scroll while a lower overlay is still open. `open()/close()` are
idempotent. `Modal.close()` cancels the pending focus timer (cycle 44/55).
SPA teardown (cycle 136): overlays REMOVED from the DOM while open are
force-closed by the next `init()` call — the scroll lock and keydown
listener of a route-away never leak (vanilla has no unmount hook;
`init()` after a route change doubles as one).

### Drawer (cycle 131)
`new CronixUI.Drawer(overlayEl)` → `open() / close() / isOpen()` — full
parity with the React sibling: non-destructive (the overlay is hidden,
never removed — re-openable), Escape closes, Tab is trapped while open,
focus restores to the pre-open element on close, `role=dialog` +
`aria-modal` + `aria-label` (from `.cn-drawer-title`) are set, and the
close button gets `aria-label="Close"`. Events: `cn-drawer-open` /
`cn-drawer-close` with `{ drawer }`. Auto-adopted from `.cn-drawer-overlay`
by `init()`; bare `.cn-drawer` elements manage themselves.

### Popover (cycle 137)
`new CronixUI.Popover(el)` → `open() / close() / toggle() / isOpen()` —
accepts the `.cn-popover-wrapper`, its `.cn-popover-content`, or a bare
`.cn-popover-trigger`. Parity with the React sibling: Escape closes,
outside mousedown closes but clicks INSIDE the content are protected
(the legacy global closer swallowed them), the trigger gets
`role=button` + `aria-expanded` + `aria-haspopup=dialog`, and events
`cn-popover-open` / `cn-popover-close` fire (pass `{notify:false}` to
suppress). `init()` adopts wrapper markup as real instances;
wrapper-less legacy triggers keep the pre-class toggle behavior, and
the global document-click closer now skips instance-owned content.
Removed-while-open instances are released by the next `init()` sweep.

### Dropdown menu keyboard (cycle 143)
`CronixUI.Dropdown` now carries full menu semantics (React-sibling parity,
gap-filled per the ownership contract): menu `role=menu`, items
`role=menuitem` + `tabindex=-1` focus stops (dividers excluded); trigger
`role=button` + `aria-haspopup` + Cronix-owned `aria-expanded`. open()
f focuses the first item; ArrowUp/Down move focus wrapping modulo the item
count; Home/End jump; Escape closes (topmost-only in a stack). Escort-
registered: the cycle-136 teardown sweep and cycle-142 stacking
discipline cover dropdowns by construction.

### Escape stacking (cycle 142)
One Escape press closes only the TOPMOST open overlay (Modal, Drawer,
Popover, CommandPalette, Dropdown share the registry); successive presses
peel successive layers. Focus traps remain per-dialog.

### Theme (cycle 161)
`CronixUI.Theme` — programmatic theming, parity with the React
ThemeProvider (the CSS always resolved both themes; no JS could switch
them). `setMode('light'|'dark'|'system', {notify?})` (unknown modes clamp
to 'system' with a warn; a no-op setMode fires nothing), `toggle()` flips
the RESOLVED theme, `mode()` is the configured mode ('system' allowed),
`resolvedTheme()` never returns 'system' (prefers-color-scheme resolves,
defaulting dark), `setStorageKey(key)` re-hydrates a stored preference.
Persistence via localStorage ('cronixui-theme'); unavailable storage
degrades session-only. system clears `data-theme` (the CSS media query
decides); light/dark write it. Events: `cn-theme-change { mode, resolved }`
on documentElement.

### Tokens (cycle 173) — runtime design-token overrides
`CronixUI.Tokens` — re-brand the whole library at runtime (the ROADMAP
Phase-5 "custom: user-defined tokens" item). Every framework package
styles through the same `var(--cn-*)` custom properties, so one override
at the document root re-skins React/Vue/Svelte/Solid/web simultaneously.
`setToken(name, value, {notify?})` — name is the token exactly as CSS
defines it minus the leading `--` ('cn-accent', 'cn-bg', 'cn-radius-lg');
only the 68 tokens actually defined in variables.css are accepted
(cn-font/cn-font-mono are CSS-authored by policy — font stacks need
quotes, which the value grammar refuses). Values must be a strict
hex/rgb()/rgba()/number+known-unit literal; quotes, url(), calc(), var()
and every other expression are refused with a warn and nothing is
written (fail-safe). Returns true when applied; fires
`cn-tokens-change { name, value }` on documentElement. `getToken(name)`
reads the current value ('' when unknown/SSR), `names()` lists the
overridable tokens, `reset(name?)` removes only what Tokens itself set
(caller-authored inline styles on the root survive), `isKnown(name)`
pre-checks a name. The whitelist is drift-checked against variables.css
and the value grammar is battery-tested (23 hostile vectors) in
tests/web/cronixui.test.js [tokens].

### FileUpload (cycle 155)
`new CronixUI.FileUpload(zoneEl, { onFiles })` → `openDialog()` — dropzone
parity with the React sibling (the vanilla core previously shipped the CSS
with zero JS). Click / Enter / Space open the file dialog; drag states use
an enter/leave counter so nested elements cannot flicker
`.cn-fileupload-dragging`; drop and dialog-change both emit
`cn-file-select { files }` on the root and call `onFiles(files)`; markup
without an `input[type=file]` gets one created; `role=button` +
`tabindex` are gap-filled (caller-set values win). Auto-adopted from
`.cn-fileupload` by `init()`.

### Table
`sort(header th[data-sort])` — toggles asc/desc per call; survives ragged
rows and missing `tbody` (cycle 21).

### Rating
`getValue() / setValue(value) / clear()` — clamps to `0..max_value`,
rejects non-numeric/NaN/bool with actionable errors (cycle 46).

### FileInput
`reset()` — clears the file and restores the label.

### CopyButton (cycle 83)
`new CronixUI.CopyButton(el, {text?, label?, copiedLabel?, timeout?}) / setText(text)` — payload from
options OR `data-copy-text` markup; auto-adopted by `init()`; copied state via `.cn-copy-button-copied`.
Exported `CronixUI.copyToClipboard(text)` (async Clipboard w/ execCommand fallback; success only on
actual acceptance). TS types in `cronixui.d.ts`.

### Validator (cycle 65)
`validateFormGroup(form, rules {name: (value, allValues) => message|undefined}) /
clear(form)` — rules + built-ins `required(msg?)`, `minLength(len, msg?)`,
`email(msg?)`; sets `aria-invalid` + `.cn-input-invalid` and renders
per-field `.cn-form-error` text (never HTML).
See `packages/web/src/cronixui.d.ts` for the typed surface.

## React package (`@cronixui/react`)

### Toast system
- `useToast(): { toasts, toast, removeToast }` — standalone per-component queue
- `useAppToast(): ToastContextValue` — app-global queue (no-op surface
  outside a provider, never crashes)
- `<CronixUIToastProvider maxVisible?>` — one shared surface, stack cap
  parity with the vanilla core (default 4, oldest culled, cycle 71)
- `<Toast toasts onRemove>` — the render component both queues feed

### Theme (ThemeProvider)
`<ThemeProvider> / useTheme() / useMediaQuery / useBreakpoint / useClickOutside / useEscapeKey` hooks also exported.

### Markdown security
All four framework packages (`react`, `vue`, `svelte`, `solid`) ship the
same escape-first MarkdownRenderer (code blocks escape; image/link URLs
scheme-checked: only http/https/mailto + relative) and the single-pass
syntax highlighter (no multi-pass re-scanning; cycle 56/62).

### URL scheme policy (safeHref / safe_href)
Every anchor surface enforces the same href scheme policy: http(s),
mailto, and relative/hash paths pass through; every other scheme
(javascript:, vbscript:, data:, …) renders as an inert `#`.
- JS: `packages/{react,vue,svelte,solid}/src/utils/safeHref` (pinned by
  `tests/web/safe-href.test.js`)
- Python: `cronixui.html_escape.safe_href`, applied inside `Breadcrumb`,
  `Header`/`Sidebar` NavItems, and `Footer` links — after the scheme check
  the surviving value is ALSO attribute-escaped (the policy kills schemes;
  escaping kills quote-breakout; both are needed; pentest cycle 168).
  Pinned by `tests/test_html_escape.py` (`TestSafeHrefSchemePolicy`).

## Svelte / Solid / Vue

Feature-parity port policy: when a security or capability change lands in
one framework package, the same change must land in its siblings THE SAME
CYCLE (verified lesson of cycles 56→62 and 68's queued href work) — and the
same holds for the Python/Go/Rust ports where the component exists.

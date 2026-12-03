# Changelog

All notable changes to CronixUI will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security
- Web core: all untrusted-string `innerHTML` sinks now render as text (Toast, CommandPalette, Search, FileInput) — closes document-XSS vectors
- All four framework packages (React, Solid, Svelte, Vue): MarkdownRenderer rewritten escape-first; only http/https/mailto/relative image+link URLs survive scheme checks (javascript:/data: dropped)
- Vue: CnTimeline icons render as text (was raw v-html on caller data); CnCodeBlock shares the hardened single-pass highlighter
- Python: single-source HTML escaper (`cronixui.html_escape`) — every `\*Element.render_html()` renders attributes/text safely (closes attribute break-outs in Avatar/Skeleton/badge/list/sidebar/breadcrumb)
- React/Vue anchor components (Breadcrumb, Footer, Sidebar, Nav, RAGReference): caller hrefs pass a scheme allow-list; hostile schemes render as inert `#` (`safeHref`)
- Python: same scheme policy ported to generated HTML — `cronixui.html_escape.safe_href` wired into Breadcrumb, Header/Sidebar NavItems, and Footer links (hostile `javascript:`/`vbscript:`/`data:` hrefs render as inert `#`, surviving values still attribute-escaped)
- CI/CD: publish workflows gated to release/tags — PyPI auto-publish on push-to-main, arbitrary-branch workflow_dispatch publishes, and the broken NuGet release step all closed; `persist-credentials: false` everywhere
- Dependency audit: registry-advisory scan wired as weekly CI (`scripts/audit-deps.cjs` + Dependabot across npm/pip/go/cargo/pub/actions); 18 dev-tree advisories (2 CRITICAL) fixed via overrides
- Website: strict Content-Security-Policy; full git-history secret sweep verified clean

### Added
- Vanilla web `CronixUI.Tokens` — runtime design-token overrides (ROADMAP Phase 5 "custom: user-defined tokens"): `setToken(name, value, {notify?})` re-brands every framework package at once (all style through the same `var(--cn-*)` properties); names whitelisted to the 68 non-font tokens in variables.css (drift-checked), values gated to a structural hex/rgb()/number+unit grammar so CSS injection through the custom-property slot is unrepresentable, `reset()` removes only what Tokens set; `cn-tokens-change` event; typed in `cronixui.d.ts`
- Vanilla web `CronixUI.Stepper` — a real component (previously just a click listener with zero state): `currentStep()/stepCount()/setStep(i, {notify?})/next()/previous()`, bounds-checked, `cn-stepper-change` event on transition with `previous`+`source`, visual completed/active/pending classes, `aria-current` (typed in `cronixui.d.ts`)
- Vanilla web `CronixUI.TreeView` ARIA semantics: role=tree/treeitem/group, aria-expanded tracking expansion, aria-selected tracking selection, decorative glyph hiding — screen-reader parity with the React TreeView
- Vanilla web `CronixUI.TreeView` — expand/collapse/select state API (previously raw listeners): `isExpanded/toggleNode/expandNode/collapseNode/selectNode/selectedNode`, `cn-node-expand`/`cn-node-select` events with `{id, source}` payloads, `{notify:false}` silent mode; fixes the legacy toggle bug where fresh trees could only expand once (CSS-default `display:''` was misread as collapsed)
- Vanilla web `CronixUI.Toast` positioning: `show({ position })` per-call corners plus `Toast.setPosition()` default (top/bottom × left/right/center; whitelist-clamped with a warn on unknown values; default containers keep the plain `.cn-toast-container` class for back-compat)
- Vanilla web `CronixUI.CopyButton` + exported `copyToClipboard()` — React-parity clipboard affordance with the cycle-6 hardening semantics (typed in `cronixui.d.ts`)
- Vanilla web `CronixUI.Validator`: declarative `validateFormGroup(form, rules)` with `aria-invalid`, per-field `.cn-form-error` messages, and composable `required/minLength/email` built-ins (typed in `cronixui.d.ts`)
- Search keyboard navigation parity with CommandPalette (arrows/Enter/Escape)
- Search + CommandPalette `maxResults` cap (default 50) with "+N more" hints
- Toast `maxVisible` stack cap (vanilla + React); `CronixUIToastProvider` + `useAppToast()` app-global toast surface for React
- `python -m cronixui.selfcheck` verifying the 131-export lazy-import map in CI
- Vanilla web `CronixUI.Drawer` — full React-parity overlay (previously a click-away that REMOVED the overlay, so a drawer could never re-open): `open()/close()/isOpen()`, idempotent, Escape to close, Tab focus trap while open (with escaped-focus recapture), focus restore to the pre-open element on close, `role=dialog`/`aria-modal`/`aria-label` from `.cn-drawer-title`, `cn-drawer-open/close` events, auto-adopted from `.cn-drawer-overlay` (typed in `cronixui.d.ts`)
- Vanilla web `CronixUI.Popover` — real class replacing the display-toggle hack: `open()/close()/toggle()` (`{notify:false}` silent mode), Escape close, outside-mousedown close with INSIDE-content click protection (the legacy global closer had swallowed in-popover clicks), trigger `role=button`/`aria-haspopup`/`aria-expanded`, `cn-popover-open/close` events; `init()` adopts wrapper markup, legacy wrapper-less triggers keep toggling, single-instance guard returns the existing instance per markup (typed in `cronixui.d.ts`)
- Vanilla web `CronixUI.Dropdown` full menu keyboard + ARIA (React parity): menu `role=menu` + `role=menuitem` focus stops, open() focuses the first item, ArrowUp/Down wrap, Home/End jump, trigger `aria-haspopup` + lifecycle `aria-expanded`
- Overlay teardown sweep: overlays removed from the DOM while open (SPA route changes) release their scroll lock + document listeners on the next `init()` — the post-route init() call doubles as the unmount hook
- Escape stacking discipline across all overlays (Modal, Drawer, Popover, CommandPalette, Dropdown): one Escape press closes only the TOPMOST overlay; successive presses peel successive layers
- Cold-start budget check in the minifier suite: gzipped `cronixui.min.js` pinned against an 18KB budget (raise-or-trim requires an explicit decision)
- Vanilla web `CronixUI.Theme` — programmatic theme switching, parity with the React ThemeProvider (both themes always lived in the CSS; no JS could switch them): `setMode('light'|'dark'|'system')` clamps unknown values with a warn, `toggle()` flips the resolved theme, `resolvedTheme()` resolves system via prefers-color-scheme, localStorage persistence with configurable key, `cn-theme-change { mode, resolved }` events on documentElement (typed in `cronixui.d.ts`)
- Vanilla web `CronixUI.FileUpload` — dropzone parity with the React sibling (previously CSS-only, zero JS): click/Enter/Space open the dialog, counter-based drag states (`.cn-fileupload-dragging`), drop + dialog-change both emit `cn-file-select { files }` + `onFiles(files)`, input auto-created when markup lacks one, ARIA gap-filled (typed in `cronixui.d.ts`)

### Changed
- Python package imports are lazy (PEP 562): `import cronixui` 741ms -> ~5ms
- Website: route-level code splitting + vendor chunking (repeat-visit re-download after content deploys cut ~72%)
- Web core fonts inlined as @font-face (removes render-blocking @import chains)
- React test suite: ~10x less compile work (ts-jest isolatedModules); pytest helper suite -80% wall time

### Fixed
- `CronixUI.Tokens` SSR/oversize hardening (cycle 173b): `setToken`/`getToken`/`reset` in a no-DOM environment (SSR, some workers) threw a raw `ReferenceError: document is not defined` — they now warn once and fail safe (`false`/`''`/`0`) while `names()`/`isKnown()` keep working as pure data; and unbounded numeric literals (a 1MB digit string passed the grammar and was stored as a megabyte custom-property value) are now capped at 120 chars with a warn
- React `StreamingText` starvation: the effect depended on `[text, speed, onComplete, isComplete]`, so any parent re-render passing a new inline `onComplete` re-created the streaming interval — a parent re-rendering faster than the stream tick froze the typewriter at zero characters forever (the `ChatInterface` live-message pattern). The callback now lives in a ref; completion fires exactly once, from the tick that reaches the end (`streaming-text-reliability.test.tsx`, cycle 170)
- `CronixUI.init()` no longer aborts page-wide on one malformed component: a `.cn-modal-backdrop` without its panel (or any broken fragment) used to silently disable every component family after it; init now isolates, logs the named error, and keeps the rest working (direct construction still throws actionable TypeErrors)
- Vanilla `Toggle.setOn()` was silent: no change event, no underlying checkbox sync — programmatic state (the documented API) never notified listeners; now a single state gate with `{notify:false}` opt-in silence
- Dropdown (vanilla + Solid) lacked Escape-close while React/Vue/Svelte had it
- `.cn-tag-remove` shipped dead (styled button, no handler anywhere)
- `CronixUI.Validator` / CommandPalette select-path: Enter after narrowing now fires the visible row (test-harness `.click()`/dataset/dispatch-listener gaps fixed to cover it)
- Rating/Stat/Stack/H1-H6 Python widgets were unconstructible (raw token objects and 8-digit hex colors passed to Tk); CnChatInterface.add_message had never rendered (Tk-invalid color)
- Modal/Drawer/CommandPalette scroll-lock interference, delayed-focus races, double-close duplicate events — reference-counted lock + idempotent open/close + tracked timers
- Overlay scroll-lock/keydown-listener leaks on SPA teardown (overlay removed while open) closed via the init() sweep; a leaked lock left the page un-scrollable
- One Escape press no longer closes the whole overlay stack (it acted on every open overlay's document listener)
- Popover double-construction no longer orphans document listeners (single-instance guard)
- Drawer/Popover ARIA adoption respects caller-set attributes (role/aria-haspopup/aria-label gap-filled, never clobbered)
- TreeView cross-tree selection theft, detached-node reads as selected, stale aria-selected — selection semantics read live-DOM truth
- TreeView steady-state re-init cost cut ~69% across a measurement arc (44ms → 13-18ms on a 30-tree page) with listener-count stability pinned
- React overlays: shared scroll lock, onClose-identity churn, stacked-close leaks; AI components survive any omitted/typo'd prop (JS consumers)
- Web table sort survives ragged rows/missing tbody; all 13 constructors fail actionable (named component/argument) on bad elements
- Minifier no longer corrupts strings containing `//` (URLs); dist rebuilds are syntax-gated and atomic

## [1.1.5] - 2026-08-26

### Added
- Java (Swing): New CronixUI package with 12 native components (Button, TextField, Card, Badge, Toggle, Alert, Progress, Spinner, Tabs, Modal, Toast, theme system) — 50+ component slots
- React, Svelte, Solid, Vue, TypeScript, Rust, Python, Flutter: 7 new AI components (MarkdownRenderer, ConversationHistory, RAGReference, CopyButton, FeedbackButtons, StreamingText, AIStatus)
- WinUI: 8 new controls (AvatarGroup, ButtonGroup, Divider, HStack, FormGroup, MarkdownRenderer, ModelSelector, CopyButton)
- React: Interactive demo page showing all 50+ components with live examples
- React: TypeScript type tests for AI components
- Svelte: 7 missing AI components for parity with React/Solid/Vue
- Solid: 3 missing AI components (MarkdownRenderer, ConversationHistory, RAGReference)
- Vue: 3 missing AI components (MarkdownRenderer, ConversationHistory, RAGReference)
- Go: 25+ new components (Alert, Avatar, Badge, Breadcrumb, Chip, ColorPicker, DatePicker, Divider, Drawer, EmptyState, FileInput, FileUpload, FormGroup, HStack, Header, Footer, Navigation, Popover, Skeleton, Spinner, Stepper, Tag, Timeline, Tooltip, TreeView, Typography)
- Python: Exported 17 missing modules and 37 comprehensive tests
- React: Accessibility improvements (Tabs arrow keys, Modal focus trap, ARIA on TreeView, ColorPicker, Popover, Toggle, Slider)
- Website: Editorial homepage redesign with code wall showing all 11 languages
- Website: GitHub Pages deploy workflow

### Changed
- Version bumped to 1.1.5 across all packages
- Demo page renders all 9 sections on one scrollable page
- Replaced fixed-position sidebar in LayoutDemo with CSS-contained mock

### Fixed
- Sidebar component fixed-position overlay covering demo page content
- Go duplicate switch cases in theme Size method
- Rust Frame::new → Frame::default compatibility
- Python Stepper tests now work without display
- PyPI publish workflow now uses PYPI_API_TOKEN secret
- Website uses HashRouter for static hosting compatibility

## [Unreleased]

### Distribution & Marketing
- **npm**: `cronixui@1.1.5` published via OIDC Trusted Publisher (no token needed)
- **PyPI**: `cronixui@1.1.5` published (PYPI_API_TOKEN)
- **crates.io**: publish workflow added (`crates-publish.yml`); first publish blocked until the crates.io account email is verified
- **pub.dev**: publish workflow added (`pubdev-publish.yml`, needs PUB_CREDENTIALS)
- **NuGet**: WinUI csproj now has full packaging metadata; publish step in release workflow (needs NUGET_API_KEY)
- **Release orchestration**: new `release.yml` publishes to npm + PyPI + crates.io + pub.dev + NuGet on `v*` tags, with independent jobs so a missing secret never blocks the rest
- **Website**: full Open Graph + Twitter + SEO meta tags, `og:image` social preview (1200×630), `og.png` generator script
- **README**: shield badges (npm, PyPI, crates, license, stars, downloads, contributors); accurate 11-platform component matrix incl. Java
- **Repo**: GitHub topics added (ui-components, design-system, dark-mode, react, vue, svelte, solid, typescript, python, rust, go, flutter)

### Added
- **Go**: 25 new components (Alert, Avatar, Badge, Breadcrumb, Chip, ColorPicker, DatePicker, Divider, Drawer, EmptyState, FileInput, FileUpload, FormGroup, HStack, Header, Footer, Navigation, Popover, Skeleton, Spinner, Stepper, Tag, Timeline, Tooltip, TreeView, Typography H1-H6)
- **Python**: Exported 17 missing modules (Accordion, Alert, Avatar, Badge, Breadcrumb, CommandPalette, Dropdown, List, Spinner, Skeleton, Nav, Pagination, Progress, Search, Table, Tabs, Toast, Tooltip)
- **Python**: 46 comprehensive import and integration tests
- **React**: 27 new test files, 214 tests across 40 suites (was 13 suites)
- **React**: Accessibility improvements (Tabs arrow keys, Modal focus trap, Drawer focus trap, TreeView ARIA, ColorPicker ARIA, Popover click-outside, Toggle ARIA, Slider ARIA)
- **React**: Button loading state with aria-busy
- **Rust**: Expanded test suite from 3 to 16 tests
- **Svelte**: Fixed 5 missing exports (TreeView, ColorPicker, EmptyState, Notification, FileUpload)
- **Vue**: 4 new components (CnHStack, CnDivider, CnAvatarGroup, CnButtonGroup)
- **Solid**: 2 new components (AvatarGroup, ButtonGroup)
- **Flutter**: FormGroup widget for form field wrapping
- **WinUI**: 13 missing XAML styles (Avatar, Badge, CheckBox, ComboBox, Dropdown, Modal, Navigation, RadioButton, Rating, Spinner, Tabs, Textarea, Tooltip)
- **Web**: Missing CSS classes (Tooltip, Notification, EmptyState, TreeView, Dropdown, Popover, Toggle, FileInput states)
- **TypeScript**: Component prop type definitions for all components

### Fixed
- Go duplicate switch cases in theme Size method
- Go deprecated container.NewMax usage
- Rust Frame::new → Frame::default compatibility
- Rust colors::* constants vs methods mismatch
- WinUI namespace mismatches in XAML
- WinUI missing `using System;` in controls
- Flutter format strict mode compliance
- Flutter WidgetState/MaterialState compatibility
- Svelte missing component exports
- React TypeScript strict unused import errors

## [1.1.2] - 2026-04-09

### Fixed
- **BREAKING**: Removed all browser DOM API references (`classList`, `textContent`, `addEventListener`, etc.)
- Refactored all components to use pure Python HTML string generation
- Added proper dataclasses for component rendering (`ButtonElement`, `CardElement`, etc.)
- Added comprehensive type hints across all modules
- Added validation in component constructors with proper error messages

### Added
- Comprehensive test suite with pytest (50+ tests)
- Design tokens module with immutable dataclasses
- Example demo script (`examples/demo.py`)
- Python package README with usage examples
- Development dependencies in `pyproject.toml`
- MANIFEST.in for proper package distribution
- GitHub Actions CI/CD workflows
- Pytest, Black, Ruff, and MyPy configurations

### Changed
- Updated version from 1.0.6 to 1.1.2 to match other packages
- Components now use `render()` and `render_html()` methods
- Improved documentation with examples in all modules

## [1.0.6] - 2024-XX-XX

### Added
- Initial Python package implementation
- Core components (Button, Card, Toast, Badge, etc.)
- Design tokens
- Basic component structure

[1.1.2]: https://github.com/CazyUndee/CronixUI/compare/v1.0.6...v1.1.2

# Contributing to CronixUI

Thanks for contributing! CronixUI is a cross-platform UI toolkit that ships the **same component set across 12 languages**. Every component should behave identically everywhere, which means most serious contributions touch more than one package.

## Ground rules

- **One design system.** Components must match the shared design tokens (dark theme, crimson accents, Outfit typography) defined in `DESIGN_SYSTEM.md` and `packages/web/src/variables.css`.
- **Same API everywhere.** When you add a component to one framework, port it to the others (or at least document the gap). Parity is the product.
- **Native, not HTML wrappers.** Desktop/mobile packages (Flutter, WinUI, Java, Go, Rust, Python) must use real native widgets — no webviews, no "emit HTML and call it native."
- **Accessibility first.** Add ARIA roles/labels, keyboard navigation, and focus management for web frameworks.

## How to add a component

1. Add the component to the web package (CSS + JS) — it's the reference implementation and the shared tokens source.
2. Implement it in each framework package under `packages/`:
   - `react/`, `svelte/`, `solid/`, `vue/` — component + export from the package `index`.
   - `python/`, `go/`, `rust/`, `flutter/`, `win/`, `java/` — native widget equivalents.
3. Add or update the component matrix in `README.md`.
4. Add tests in each package that has a test harness.
5. Export it from the package entry point.

## Running checks

```bash
# Web / JS frameworks
node packages/web/scripts/build.js            # build dist/ from src/
npm run test:web                               # web core, XSS, demo, timer, minifier,
                                               # dts-drift, safe-href, highlight suites
                                               # (equivalently: node tests/web/run.js)
node scripts/audit-deps.cjs                     # registry advisory scan of locked deps
node scripts/count-components.cjs              # README count vs exported components parity
cd website && npm ci && npm run build          # build the marketing site
cd packages/react && npm test                   # React unit tests

# Python (run from the REPO ROOT — `cd packages/python && pytest` collects 0 tests)
python -m pytest                               # full suite
python -m pytest tests/test_html_escape.py     # one file

# Verify the Python lazy-import export map (131 exports):
cd packages/python && python -m cronixui.selfcheck  # after any export changes

# Tk widget tests need a display. Findings from the CI/Xvfb setup:
#  - Linux CI: Xvfb is started automatically when available.
#  - Windows/macOS: widget tests SKIP by default because the Python 3.14 +
#    Windows Tcl packaging can error under mass Tk-root creation
#    ("Tcl wasn't installed properly", order-dependent). Set
#    CRONIXUI_TK_TESTS=1 to run them on an interpreter where Tk is healthy;
#    run individual files rather than the whole suite if you hit that error.

# Rust
cd packages/rust/cronixui && cargo test

# Java
mvn -f packages/java/pom.xml test

# Build the root npm package from a fresh checkout (run from repo root)
npm ci --prefix packages/react --workspaces=false --legacy-peer-deps
npm run build

# Run Go widget tests without a display or OpenGL driver
(cd packages/go/cronixui && go test -tags ci ./...)
```

## CI

For a root npm build without a local toolchain, open **Actions → Build npm package → Run workflow**. Download `npm-package` from the run summary for the installable `.tgz`. The same build runs on pushes and pull requests targeting `main` or `develop`; these builds never publish. The tag release and manual npm publish workflows call the build and publish its tarball without rebuilding.

Every platform has its own workflow under `.github/workflows/` (`*-ci.yml`). A component added to `packages/<x>/**` automatically runs that platform's CI on your PR. Keep all of them green.

## Commit & branch strategy

- `main` is stable and production-ready.
- `develop` is the active development branch for day-to-day and agent-driven changes.
- Open a PR from `develop` (or a feature branch) into `main`, then review and merge.

## Releasing

Releases are tag-driven. Pushing a `vX.Y.Z` tag triggers `.github/workflows/release.yml`, which publishes to npm, PyPI, crates.io, pub.dev, and NuGet automatically (a job that lacks its secret fails on its own without blocking others).

## License

By contributing you agree that your contributions are licensed under the [GPL-3.0](LICENSE) license.
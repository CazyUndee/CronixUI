# STRUCTURE.md

## Overview

CronixUI is a multi-platform, multi-language UI toolkit with a dark theme, crimson accents, and Outfit typography. The project supports JavaScript/TypeScript, Python, Go, Rust, Java, and C#/WinUI plus framework wrappers (React, Vue, Svelte, Solid, Flutter) with shared design tokens and component APIs.

## Project Structure

```text
CronixUI/
├── packages/
│   ├── web/                    # JavaScript/CSS core (cronixui.js + CSS)
│   ├── react/                  # React components (ts-jest test suite)
│   ├── vue/                    # Vue components
│   ├── svelte/                 # Svelte components
│   ├── solid/                  # SolidJS components
│   ├── typescript/             # TS tokens/types package
│   ├── python/                 # Python/tkinter package
│   ├── go/                     # Go package
│   ├── rust/                   # Rust crate
│   ├── java/                    # Java Swing package
│   ├── flutter/                # Flutter package
│   ├── win/                    # WinUI 3 (C#)
│   └── spec/                   # Design-token/component specs + generator
├── tests/                      # Python pytest suites + tests/web (node suites)
├── website/                    # Marketing/docs site
├── .github/workflows/           # Per-package CI (react-ci, web-ci, python-ci, ...)
├── package.json                # pnpm/npm workspace root
├── pyproject.toml
├── README.md
├── LICENSE
└── FOR_AGENTS/
    ├── AGENTS.md
    ├── MEMORY.md
    ├── STRUCTURE.md
    ├── DESIGN.md
    ├── COMPONENTS.md
    └── WORKFLOW.md
```

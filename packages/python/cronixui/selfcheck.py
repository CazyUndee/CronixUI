"""Self-check: every name in cronixui's export map is importable.

Run: python -m cronixui.selfcheck
Exits non-zero if any exported name is missing from its mapped module —
guards the lazy-import table in __init__.py against renames and typos.
"""

import importlib
import sys


def main() -> int:
    from cronixui import _EXPORTS

    failures = []
    for name, module in sorted(_EXPORTS.items()):
        mod = importlib.import_module(f"cronixui.{module}")
        if not hasattr(mod, name):
            failures.append(f"{name}: not found in cronixui.{module}")

    if failures:
        for f in failures:
            print(f"FAIL {f}")
        print(f"{len(failures)} broken export(s).")
        return 1
    print(f"All {len(_EXPORTS)} exports resolve. Lazy import map OK.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

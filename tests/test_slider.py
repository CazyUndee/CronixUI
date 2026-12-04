"""Input-hardening tests for the native Slider widget.

Probed before the fix (cycle 46): Slider had no configuration validation at
all, so incoherent setups reached tk.Scale and either rendered a broken
control or silently snapped to a surprising value:

  * Slider(min_value=100, max_value=0) — inverted range, accepted silently
  * Slider(min_value=50, max_value=50) — empty range, accepted silently
  * Slider(initial=float('nan'))       — handle silently jumped to 0
  * Slider(min_value=float('nan'))     — accepted silently

Slider now rejects non-real/incoherent bounds with actionable messages and
clamps an out-of-range initial value into the track instead of placing the
handle outside it.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "packages" / "python"))

import pytest


@pytest.fixture
def root(xdisplay):
    import tkinter as tk

    r = tk.Tk()
    r.withdraw()
    yield r
    r.destroy()


class TestSliderConfigValidation:
    def test_rejects_inverted_range(self, root):
        from cronixui.form import Slider

        with pytest.raises(ValueError, match="min_value"):
            Slider(root, min_value=100, max_value=0)

    def test_rejects_empty_range(self, root):
        from cronixui.form import Slider

        with pytest.raises(ValueError):
            Slider(root, min_value=50, max_value=50)

    def test_rejects_nan_bounds(self, root):
        from cronixui.form import Slider

        with pytest.raises(ValueError):
            Slider(root, min_value=float("nan"))
        with pytest.raises(ValueError):
            Slider(root, max_value=float("nan"))

    def test_rejects_non_numeric_initial(self, root):
        from cronixui.form import Slider

        with pytest.raises(ValueError):
            Slider(root, initial="5")
        with pytest.raises(ValueError):
            Slider(root, initial=float("nan"))

    def test_clamps_out_of_range_initial(self, root):
        from cronixui.form import Slider

        assert Slider(root, 0, 100, 999).initial == 100
        assert Slider(root, 0, 100, -50).initial == 0

    def test_valid_config_untouched(self, root):
        from cronixui.form import Slider

        s = Slider(root, 0, 100, 40)
        assert s.min_value == 0
        assert s.max_value == 100
        assert s.initial == 40
        assert s.get_value() == 40

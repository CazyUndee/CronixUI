"""Input-hardening tests for the Progress component.

Probed before the fix (cycle 41): the value guard checked only ``value < 0``,
so:

  * ``Progress(5000)`` rendered a bar at **5000%** — a visual break and a
    nonsense ``width`` in the generated HTML.
  * ``Progress(float('nan'))`` slipped through entirely (every comparison
    with NaN is False) and rendered ``NaN%``.
  * ``Progress("abc")`` raised a raw TypeError from a comparison instead of a
    clear validation error.

``Progress`` now rejects non-real/NaN values up front and clamps values above
``max`` so the rendered output can never exceed 100% or contain NaN.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "packages" / "python"))

import pytest
from cronixui.progress import Progress


class TestProgressValueValidation:
    def test_rejects_nan(self):
        with pytest.raises(ValueError):
            Progress(float("nan"))

    def test_rejects_non_numeric(self):
        with pytest.raises(ValueError):
            Progress("abc")  # was a raw TypeError before

    def test_rejects_bool(self):
        # bool is an int subclass; accepting True as 1 is a foot-gun.
        with pytest.raises(ValueError):
            Progress(True)

    def test_rejects_negative(self):
        with pytest.raises(ValueError):
            Progress(-1)

    def test_rejects_non_positive_max(self):
        with pytest.raises(ValueError):
            Progress(0, max=0)


class TestProgressClamping:
    def test_value_above_max_is_clamped(self):
        p = Progress(5000)
        assert p.value == 100

    def test_rendered_width_never_exceeds_100_percent(self):
        html = Progress(5000).render_html()
        assert "width: 100.0%" in html
        assert "5000" not in html

    def test_clamp_respects_custom_max(self):
        p = Progress(999, max=250)
        assert p.value == 250
        assert "width: 100.0%" in p.render_html()

    def test_normal_values_are_untouched(self):
        p = Progress(50)
        assert p.value == 50
        assert "width: 50.0%" in p.render_html()

    def test_proportional_value_with_custom_max(self):
        assert "width: 40.0%" in Progress(200, max=500).render_html()

    def test_rendered_output_contains_no_nan(self):
        # Belt-and-braces: whatever we accept must render real numbers.
        for value, maximum in ((0, 100), (99.5, 100), (3, 7)):
            html = Progress(value, max=maximum).render_html()
            assert "nan" not in html.lower()

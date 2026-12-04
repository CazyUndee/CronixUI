"""Tests for CronixUI native tkinter rating component."""

import sys

import pytest

sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent.parent / "packages" / "python"))


class TestRatingImports:
    """Test that Rating can be imported."""

    def test_import_rating(self):
        from cronixui.rating import Rating

        assert Rating is not None

    def test_import_from_package(self):
        import cronixui

        assert cronixui.Rating is not None


class TestRatingCreation:
    """Test Rating creation and value handling."""

    def test_rating_creation(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()

        rating = Rating(root, value=3, max_value=5)
        assert rating is not None
        assert rating.get_value() == 3
        assert len(rating.stars) == 5

        root.destroy()

    def test_rating_default_value(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()

        rating = Rating(root)
        assert rating.get_value() == 0

        root.destroy()

    def test_set_value(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()

        rating = Rating(root, max_value=5)
        rating.set_value(4)
        assert rating.get_value() == 4

        rating.set_value(10)  # clamps to max
        assert rating.get_value() == 5

        rating.set_value(-1)  # clamps to min
        assert rating.get_value() == 0

        root.destroy()

    def test_on_change_callback(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()

        received = []
        rating = Rating(root, max_value=5, on_change=lambda v: received.append(v))
        rating.set_value(2)
        assert received == [2]

        root.destroy()

    def test_clear(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()

        rating = Rating(root, value=4)
        rating.clear()
        assert rating.get_value() == 0

        root.destroy()


class TestRatingConstructionNoDisplay:
    """Construction must not depend on a display even when one exists.

    Regression: Rating.__init__ injected a 'font' option into its tk.Frame
    container kwargs -> TclError 'unknown option "-font"' on EVERY
    construction. The creation tests above skip on machines without a
    display, which is why this shipped bug went unnoticed; this test has
    the same guard so it runs in exactly the same environments, but sits
    near the fix to keep the contract discoverable.
    """

    def test_rating_constructs_and_accepts_font_override(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()
        try:
            rating = Rating(root, value=3, max_value=5)  # crashed before fix
            assert rating.get_value() == 3
            assert len(rating.stars) == 5

            custom = Rating(root, value=2, font=("Arial", 24))
            assert custom.get_value() == 2
        finally:
            root.destroy()


class TestRatingConfigValidation:
    """Regression: cryptic errors and silent coercion on bad config.

    Before the fix: Rating(max_value=0) silently became a 1-star rating
    (max(1, x) coercion), set_value('abc') raised a raw 'invalid literal for
    int()' traceback naming neither the component nor the argument, and
    set_value(nan) raised 'cannot convert float NaN to integer'.
    """

    def test_rejects_zero_max(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()
        try:
            with pytest.raises(ValueError):
                Rating(root, max_value=0)
            with pytest.raises(ValueError):
                Rating(root, max_value=-3)
            with pytest.raises(ValueError):
                Rating(root, max_value="5")
        finally:
            root.destroy()

    def test_value_type_errors_are_actionable(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()
        try:
            with pytest.raises(ValueError, match="Rating value"):
                Rating(root, value="abc")
            with pytest.raises(ValueError, match="Rating value"):
                Rating(root, value=float("nan"))
            with pytest.raises(ValueError, match="Rating value"):
                Rating(root, value=True)
        finally:
            root.destroy()

    def test_valid_config_still_works_and_clamps(self, xdisplay):
        import tkinter as tk

        from cronixui.rating import Rating

        root = tk.Tk()
        root.withdraw()
        try:
            assert Rating(root, value=3).get_value() == 3
            assert Rating(root, value=999, max_value=5).get_value() == 5
            assert Rating(root, value=-5).get_value() == 0
            assert len(Rating(root, max_value=10).stars) == 10
        finally:
            root.destroy()

"""Shared pytest fixtures for CronixUI tests."""

import os
import sys
from pathlib import Path

import pytest

# Session-level caches for the display probe (see xdisplay fixture).
_xvfb_probe = None  # None = not probed yet; True/False = result
_xvfb_proc = None  # running Xvfb process, if we started one


def _xvfb_probe_set(available):
    global _xvfb_probe
    _xvfb_probe = bool(available)


# Add the python package to the path so we can import cronixui
PYTHON_PACKAGE_PATH = Path(__file__).parent.parent / "packages" / "python"
sys.path.insert(0, str(PYTHON_PACKAGE_PATH))


@pytest.fixture
def xdisplay():
    """Provide a display for tkinter tests.

    On CI (GitHub Actions) a display is already configured.
    On Windows/macOS Tk is always available.
    On headless Linux, start Xvfb when present, else skip.

    The availability probe is cached for the session: the previous
    implementation ran a ``which Xvfb`` subprocess for EVERY widget test
    (~0.9s each on Windows, where it always fails), which by itself cost
    roughly a minute of suite time.
    """
    global _xvfb_probe

    # An already-configured X display: nothing to do. (Do not assume one
    # merely because CI is set: not every workflow installs Xvfb, and a
    # missing display must skip, not crash Tk.)
    if os.environ.get("DISPLAY"):
        yield
        return

    # Windows/macOS: Tk is present, but this project's known Python 3.14 +
    # Windows Tcl packaging defect (documented cycle 25) makes mass Tk root
    # creation unreliable — tests error with "Tcl wasn't installed properly".
    # Opt in via CRONIXUI_TK_TESTS=1 on a healthy interpreter; otherwise skip
    # cleanly rather than trading skips for environment errors.
    if sys.platform in ("win32", "darwin"):
        if os.environ.get("CRONIXUI_TK_TESTS") == "1":
            yield
            return
        pytest.skip(
            "Tk widget tests disabled on this platform "
            "(set CRONIXUI_TK_TESTS=1 to force; see cycle 25 notes)"
        )

    # Headless Linux: probe for Xvfb once, then reuse the result.
    if _xvfb_probe is None:
        import shutil

        _xvfb_probe = shutil.which("Xvfb") is not None

    if _xvfb_probe:
        import subprocess
        import time

        proc = subprocess.Popen(
            ["Xvfb", ":99", "-screen", "0", "1024x768x24"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        os.environ["DISPLAY"] = ":99"
        time.sleep(0.5)
        try:
            yield
        finally:
            proc.terminate()
        return

    pytest.skip("No display available for tkinter tests")


@pytest.fixture
def sample_html_content():
    """Provide sample HTML content for testing."""
    return "<div class='container'><p>Hello World</p></div>"


@pytest.fixture
def sample_component_data():
    """Provide sample component data for testing."""
    return {
        "title": "Test Component",
        "body": "Test content",
        "variant": "primary",
        "size": "md",
    }

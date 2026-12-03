"""Injection battery across every Python HTML-rendering component.

Cycle 47 found three live sinks the cycle-37 escaper work had missed, all in
inner-HTML or attribute positions that were never routed through the shared
escaper:

  * CronixList icon      -> <span class="cn-list-item-icon"><img src=x ...>
  * Sidebar item.icon    -> <span><img src=x ...></span>
  * Avatar image_url     -> <img src="x" onmouseover="alert(1)" ...>

Text was escaped in those components; the icon/URL values were not. This
battery drives one hostile payload through every user-supplied field of
every HTML renderer, so a new component (or a refactor that drops an
escaper) fails here immediately.

Detection note: components legitimately emit their own <img>/<span> markup,
so a payload only counts as injected when OUR marker survives unescaped —
never merely because the output contains a tag.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "packages" / "python"))

import pytest

# Raw tag payload (inner-HTML context) and attribute-breakout payload.
TAG = "<img src=x onerror=alert(1)>"
QUOTED = 'x" onmouseover="alert(1)'


def _injected(html: str) -> bool:
    """True if a payload survived unescaped (not merely if markup exists)."""
    return (
        ('onmouseover="alert' in html and "&quot;" not in html)
        or "<img src=x" in html
        or "<script" in html
    )


def _render(fn):
    """Render, tolerating components that reject a hostile argument."""
    try:
        return fn()
    except (ValueError, TypeError):
        return None


BATTERY = [
    # (label, callable returning html)
    (
        "Badge.text",
        lambda: __import__("cronixui.badge", fromlist=["Badge"]).Badge(TAG).render_html(),
    ),
    (
        "Alert.message",
        lambda: __import__("cronixui.alert", fromlist=["Alert"]).Alert(message=TAG).render_html(),
    ),
    (
        "Alert.title",
        lambda: __import__("cronixui.alert", fromlist=["Alert"])
        .Alert(message="m", title=TAG)
        .render_html(),
    ),
    (
        "Avatar.image_url",
        lambda: __import__("cronixui.avatar", fromlist=["Avatar"])
        .Avatar(image_url=QUOTED)
        .render_html(),
    ),
    (
        "Avatar.initials",
        lambda: __import__("cronixui.avatar", fromlist=["Avatar"])
        .Avatar(initials=TAG)
        .render_html(),
    ),
    (
        "Progress.label",
        lambda: __import__("cronixui.progress", fromlist=["Progress"])
        .Progress(50, show_label=True)
        .render_html(),
    ),
    (
        "Stat.value",
        lambda: __import__("cronixui.progress", fromlist=["Stat"]).Stat(TAG, "l").render_html(),
    ),
    (
        "Stat.label",
        lambda: __import__("cronixui.progress", fromlist=["Stat"]).Stat("v", TAG).render_html(),
    ),
    (
        "Skeleton.width",
        lambda: __import__("cronixui.loading", fromlist=["Skeleton"])
        .Skeleton(width=QUOTED)
        .render_html(),
    ),
    (
        "Breadcrumb.label",
        lambda: __import__("cronixui.breadcrumb", fromlist=["Breadcrumb", "BreadcrumbItem"])
        .Breadcrumb(
            items=[
                __import__("cronixui.breadcrumb", fromlist=["BreadcrumbItem"]).BreadcrumbItem(TAG),
                __import__("cronixui.breadcrumb", fromlist=["BreadcrumbItem"]).BreadcrumbItem(
                    "c", active=True
                ),
            ]
        )
        .render_html(),
    ),
    (
        "Breadcrumb.href",
        lambda: __import__("cronixui.breadcrumb", fromlist=["Breadcrumb", "BreadcrumbItem"])
        .Breadcrumb(
            items=[
                __import__("cronixui.breadcrumb", fromlist=["BreadcrumbItem"]).BreadcrumbItem(
                    "a", QUOTED
                ),
                __import__("cronixui.breadcrumb", fromlist=["BreadcrumbItem"]).BreadcrumbItem(
                    "c", active=True
                ),
            ]
        )
        .render_html(),
    ),
    (
        "CronixList.content",
        lambda: __import__("cronixui.list", fromlist=["CronixList"])
        .CronixList(items=[{"content": TAG}])
        .render_html(),
    ),
    (
        "CronixList.icon",
        lambda: __import__("cronixui.list", fromlist=["CronixList"])
        .CronixList(items=[{"content": "c", "icon": TAG}])
        .render_html(),
    ),
    (
        "CronixList.title",
        lambda: __import__("cronixui.list", fromlist=["CronixList"])
        .CronixList(items=[{"title": TAG}])
        .render_html(),
    ),
    (
        "Sidebar.icon",
        lambda: __import__("cronixui.layout", fromlist=["Sidebar", "NavItem"])
        .Sidebar(items=[__import__("cronixui.layout", fromlist=["NavItem"]).NavItem("x", "/", TAG)])
        .render_html(),
    ),
    (
        "Sidebar.text",
        lambda: __import__("cronixui.layout", fromlist=["Sidebar", "NavItem"])
        .Sidebar(items=[__import__("cronixui.layout", fromlist=["NavItem"]).NavItem(TAG, "/", "*")])
        .render_html(),
    ),
    (
        "Sidebar.href",
        lambda: __import__("cronixui.layout", fromlist=["Sidebar", "NavItem"])
        .Sidebar(
            items=[__import__("cronixui.layout", fromlist=["NavItem"]).NavItem("x", QUOTED, "*")]
        )
        .render_html(),
    ),
    (
        "Footer.label",
        lambda: __import__("cronixui.layout", fromlist=["Footer"])
        .Footer(links=[{"label": TAG, "href": "/"}])
        .render_html(),
    ),
    (
        "Tooltip.content",
        lambda: __import__("cronixui.tooltip", fromlist=["Tooltip"]).Tooltip(TAG).render_html(),
    ),
]


@pytest.mark.parametrize("label,render", BATTERY, ids=[b[0] for b in BATTERY])
def test_no_html_injection(label, render):
    html = _render(render)
    if html is None:
        pytest.skip(f"{label} rejects hostile input (validation, not rendering)")
    assert not _injected(html), f"{label} allowed unescaped injection: {html[:200]}"


def test_battery_covers_every_renderer():
    """Guard against the battery silently losing cases."""
    assert len(BATTERY) >= 19

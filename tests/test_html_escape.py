"""Regression tests for HTML attribute injection in the Element renderers.

Probed before the fix (cycle 37): every ``*Element.render_html`` base class
interpolated ``attributes`` into the tag without escaping, so caller data
could break out of the attribute and inject a new one:

    Skeleton(width='100px" onmouseover="alert(1)')
    -> <div ... style="width: 100px" onmouseover="alert(1);">

    Badge(...).render().attributes['title'] = 'x" onmouseover="alert(1)'
    -> <span ... title="x" onmouseover="alert(1)">

Text content was escaped in nine modules (each with its own `_esc` copy);
the loading module escaped nothing at all. Escaping now lives in one place
(``cronixui.html_escape``) and both text and attribute positions use it.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "packages" / "python"))

import pytest
from cronixui.html_escape import escape_attr, escape_text, render_tag


class TestEscapeHelpers:
    def test_escape_text_handles_markup(self):
        assert escape_text("<b>x</b>") == "&lt;b&gt;x&lt;/b&gt;"

    def test_escape_attr_handles_quotes(self):
        assert escape_attr('a" onmouseover="x') == "a&quot; onmouseover=&quot;x"
        assert escape_attr("a' b") == "a&#x27; b"

    def test_escape_handles_none_and_non_strings(self):
        assert escape_text(None) == ""
        assert escape_attr(None) == ""
        assert escape_text(42) == "42"

    def test_render_tag_escapes_attributes_and_classes(self):
        html = render_tag("div", ["a b"], {"title": 'x" onclick="y'}, "body")
        assert 'onclick="y"' not in html
        assert "&quot;" in html
        assert html.startswith("<div")

    def test_render_tag_drops_invalid_attribute_names(self):
        html = render_tag("div", [], {'x" onclick="y': "v"})
        assert "onclick" not in html

    def test_render_tag_falls_back_for_invalid_tag(self):
        html = render_tag("script><script", [], {}, "")
        assert "<script" not in html


class TestElementRenderersDoNotInject:
    """Every Element renderer must neutralize attribute break-outs."""

    def test_skeleton_width_cannot_break_out_of_style(self):
        from cronixui.loading import Skeleton

        html = Skeleton(width='100px" onmouseover="alert(1)').render_html()
        assert 'onmouseover="alert(1)"' not in html
        assert "&quot;" in html

    def test_badge_attributes_are_escaped(self):
        from cronixui.badge import Badge

        element = Badge("safe").render()
        element.attributes["title"] = 'x" onmouseover="alert(1)'
        html = element.render_html()
        assert 'onmouseover="alert(1)"' not in html
        assert "&quot;" in html

    def test_badge_text_is_escaped(self):
        from cronixui.badge import Badge

        html = Badge("<img src=x onerror=alert(1)>").render_html()
        assert "<img" not in html
        assert "&lt;img" in html

    def test_breadcrumb_href_is_attribute_escaped(self):
        from cronixui.breadcrumb import Breadcrumb, BreadcrumbItem

        # Two items: only non-last items render as links.
        html = Breadcrumb(
            items=[
                BreadcrumbItem(label="Home", href='/?a=1&b="2"'),
                BreadcrumbItem(label="Current", active=True),
            ]
        ).render_html()
        assert 'href="/?a=1&b="2""' not in html
        assert "&quot;" in html

    @pytest.mark.parametrize(
        "module,cls",
        [
            ("cronixui.alert", "Alert"),
            ("cronixui.avatar", "Avatar"),
            ("cronixui.badge", "Badge"),
            ("cronixui.progress", "Progress"),
        ],
    )
    def test_element_bases_escape_attributes(self, module, cls):
        import importlib

        mod = importlib.import_module(module)
        klass = getattr(mod, cls)
        # Build the element through render() and poison an attribute.
        renderer = klass("x") if cls in ("Badge", "Avatar") else klass(50)
        element = renderer.render()
        element.attributes["title"] = 'p" onmouseover="alert(1)'
        html = element.render_html()
        assert 'onmouseover="alert(1)"' not in html


class TestSafeHrefSchemePolicy:
    """safe_href: the Python port of the JS safeHref URL scheme policy.

    Cycle-68 closed the javascript:-href hole in the four JS framework
    packages; the Python HTML generators were left with attribute escaping
    only, which neutralizes quote-breakout but NOT a well-formed
    javascript: URL sitting legitimately inside the href (pentest cycle
    168: three live surfaces — Breadcrumb, Header/Sidebar NavItems,
    Footer links). These tests pin the same contract the JS suite pins
    (parity with tests/web/safe-href.test.js).
    """

    @pytest.mark.parametrize(
        "bad",
        [
            "javascript:alert(1)",
            "JaVaScRiPt:alert(1)",
            "  javascript:alert(1)  ",  # trimmed before the policy check
            "vbscript:msgbox(1)",
            "data:text/html,<script>alert(1)</script>",
            "file:///etc/passwd",
            "ftp://evil.example/x",
            "unknown-scheme:whatever",
        ],
    )
    def test_hostile_schemes_render_inert(self, bad):
        from cronixui.html_escape import safe_href

        assert safe_href(bad) == "#"

    @pytest.mark.parametrize(
        "good,expected",
        [
            ("https://example.com/x", "https://example.com/x"),
            ("http://example.com", "http://example.com"),
            ("HTTPS://EXAMPLE.COM", "HTTPS://EXAMPLE.COM"),  # allow-list is case-insensitive
            ("mailto:a@b.example", "mailto:a@b.example"),
            ("/absolute/path", "/absolute/path"),
            ("relative/page.html", "relative/page.html"),
            ("./sibling", "./sibling"),
            ("../parent", "../parent"),
            ("#fragment", "#fragment"),
            (None, "#"),
            ("", "#"),
            ("   ", "#"),
        ],
    )
    def test_allowed_urls_pass_through(self, good, expected):
        from cronixui.html_escape import safe_href

        assert safe_href(good) == expected

    def test_breadcrumb_hostile_href_is_inert(self):
        from cronixui.breadcrumb import Breadcrumb, BreadcrumbItem

        html = Breadcrumb(
            items=[
                BreadcrumbItem(label="Evil", href="javascript:alert(1)"),
                BreadcrumbItem(label="Home"),
            ]
        ).render_html()
        assert "javascript:" not in html
        assert 'href="#"' in html  # inert, still visible

    def test_header_and_sidebar_nav_items_hostile_href_is_inert(self):
        from cronixui.layout import Header, NavItem, Sidebar

        header = Header(
            nav_items=[
                NavItem(text="Evil", href="jAvAsCrIpT:alert(1)"),
                NavItem(text="Ok", href="/about"),
            ]
        ).render_html()
        assert "javascript:" not in header.lower()
        assert 'href="#">Evil<' in header
        assert 'href="/about"' in header

        sidebar = Sidebar(
            items=[NavItem(text="Evil", href="data:text/html,<script>x</script>")]
        ).render_html()
        assert "data:" not in sidebar

    def test_footer_hostile_link_is_inert_passes_good(self):
        from cronixui.layout import Footer

        html = Footer(
            links=[
                ("Evil", "javascript:alert(document.cookie)"),
                ("Privacy", "/privacy"),
                ("Mail", "mailto:hi@example.com"),
            ]
        ).render_html()
        assert "javascript:" not in html
        assert 'href="/privacy"' in html
        assert 'href="mailto:hi@example.com"' in html

    def test_colon_in_path_is_not_a_scheme(self):
        # A colon later in the path must not trip the scheme detector —
        # only a leading scheme (letter start, then ':') is checked.
        from cronixui.html_escape import safe_href

        assert safe_href("a/b:c") == "a/b:c"

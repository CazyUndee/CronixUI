"""HTML escaping helpers shared by every CronixUI component.

Single source of truth. Previously each module carried its own copy of a
``_esc`` function (nine identical copies across the package) and the
``*Element.render_html`` base classes interpolated ``attributes`` into the
tag *without* escaping — compressing the "escape text" fix wherever it was
applied while leaving attribute values (style widths, titles, hrefs)
injectable:

    Skeleton(width='100px" onmouseover="alert(1)')

rendered a live ``onmouseover`` handler. Both classes of hole are closed
here so future components inherit correctness instead of copying it.

Escaping rules:
  * text content needs ``& < >``
  * attribute values additionally need ``"`` and ``'`` (we always emit
    double-quoted attributes, but single quotes are escaped too so the
    helper is safe in either quoting style)
"""

from __future__ import annotations

import re
from typing import Iterable, Mapping, Optional

# Replacement order matters: '&' must be first or the entities we introduce
# would themselves be double-escaped.
_TEXT_ESCAPES = (
    ("&", "&amp;"),
    ("<", "&lt;"),
    (">", "&gt;"),
)
_ATTR_ESCAPES = _TEXT_ESCAPES + (
    ('"', "&quot;"),
    ("'", "&#x27;"),
)


def escape_text(value: object) -> str:
    """Escape a value for use as HTML text content."""
    if value is None:
        return ""
    out = str(value)
    for char, entity in _TEXT_ESCAPES:
        out = out.replace(char, entity)
    return out


def escape_attr(value: object) -> str:
    """Escape a value for use inside a double- or single-quoted HTML attribute."""
    if value is None:
        return ""
    out = str(value)
    for char, entity in _ATTR_ESCAPES:
        out = out.replace(char, entity)
    return out


def escape_classes(classes: Iterable[object]) -> str:
    """Join class names into a single escaped class attribute value."""
    return escape_attr(" ".join(str(c) for c in classes if c))


def render_attributes(attributes: Optional[Mapping[str, object]]) -> str:
    """Render a mapping as escaped `` key="value"`` attribute pairs.

    Attribute *names* are also filtered to a conservative character set; a
    key containing a quote or whitespace could otherwise inject a second
    attribute just as a value could.
    """
    if not attributes:
        return ""
    parts = []
    for key, value in attributes.items():
        name = str(key)
        if not _is_safe_attr_name(name):
            # Unknown/invalid names are dropped rather than emitted: an
            # attribute we cannot vouch for is not worth shipping.
            continue
        parts.append(f' {name}="{escape_attr(value)}"')
    return "".join(parts)


def _is_safe_attr_name(name: str) -> bool:
    if not name:
        return False
    first = name[0]
    if not (first.isalpha() or first in "_:@-"):
        return False
    return all(c.isalnum() or c in "_:.-@" for c in name)


def render_tag(
    tag: str,
    classes: Iterable[object] = (),
    attributes: Optional[Mapping[str, object]] = None,
    inner_html: str = "",
    self_closing: bool = False,
) -> str:
    """Render a complete element with escaped classes/attributes.

    ``inner_html`` is treated as already-safe markup (callers escape any
    user-provided text with :func:`escape_text` before embedding it).
    """
    safe_tag = str(tag)
    if not _is_safe_attr_name(safe_tag.replace("-", "a")):
        safe_tag = "div"
    class_str = escape_classes(classes)
    class_attr = f' class="{class_str}"' if class_str else ""
    attrs_str = render_attributes(attributes)
    if self_closing:
        return f"<{safe_tag}{class_attr}{attrs_str} />"
    return f"<{safe_tag}{class_attr}{attrs_str}>{inner_html}</{safe_tag}>"


_SAFE_URL_SCHEME = re.compile(r"^[a-zA-Z][a-zA-Z0-9+.\-]*:")
_SAFE_URL_PATTERN = re.compile(r"^(?:(?:https?|mailto):|[/#\.]|\.\./|$)", re.IGNORECASE)


def safe_href(url: object) -> str:
    """URL policy for caller-supplied hrefs (Python port of the JS policy).

    Anchors (Breadcrumbs, Footers, Sidebars, Navs) accept caller-provided
    URLs. A hostile or merely careless value — ``javascript:alert(1)``,
    ``vbscript:...``, ``data:text/html,...`` — must never reach an href
    attribute: attribute escaping neutralizes quote-injection into the
    tag, but a well-formed ``javascript:`` URL inside a legitimately quoted
    href is a live script link the moment it is clicked. The JS framework
    packages have enforced this policy since cycle 68 via per-package
    ``safeHref`` helpers; this is the same contract for generated HTML.

    ALLOWED: http:, https:, mailto:, and scheme-relative-or-plain paths
             (relative links, hash anchors, "/abs", "#frag")
    BLOCKED: every other scheme (javascript:, data:, vbscript:, file:, …)
             — rendered as a non-navigating ``#`` so the anchor stays
             visible but inert (silent navigation to attacker JS is the
             exploit; a dead link is merely a bug).

    Mirrors ``(packages/(react|vue|svelte|solid)/src/utils/safeHref)``
    byte-for-byte in behavior; tests/web/safe-href.test.js pins the JS
    side, this package's suite pins the Python side.
    """
    if url is None:
        return "#"
    value = str(url).strip()
    # Any scheme not in the allow-list falls back to '#'.
    if _SAFE_URL_SCHEME.match(value) and not _SAFE_URL_PATTERN.match(value):
        return "#"
    return value or "#"

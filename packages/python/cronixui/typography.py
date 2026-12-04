"""Typography components - headings H1-H6 and styled Text."""

from .core import Label, get_theme


class H1(Label):
    """Heading level 1 (32px bold)."""

    def __init__(self, parent, text="", **kwargs):
        super().__init__(
            parent,
            text=text,
            font=("Outfit", 32, "bold"),
            fg=get_theme().text,
            bg=kwargs.pop("bg", "#0a0a0f"),
            **kwargs,
        )


class H2(Label):
    """Heading level 2 (24px bold)."""

    def __init__(self, parent, text="", **kwargs):
        super().__init__(
            parent,
            text=text,
            font=("Outfit", 24, "bold"),
            fg=get_theme().text,
            bg=kwargs.pop("bg", "#0a0a0f"),
            **kwargs,
        )


class H3(Label):
    """Heading level 3 (20px semibold)."""

    def __init__(self, parent, text="", **kwargs):
        super().__init__(
            parent,
            text=text,
            font=("Outfit", 20, "bold"),
            fg=get_theme().text,
            bg=kwargs.pop("bg", "#0a0a0f"),
            **kwargs,
        )


class H4(Label):
    """Heading level 4 (16px semibold)."""

    def __init__(self, parent, text="", **kwargs):
        super().__init__(
            parent,
            text=text,
            font=("Outfit", 16, "bold"),
            fg=get_theme().text,
            bg=kwargs.pop("bg", "#0a0a0f"),
            **kwargs,
        )


class H5(Label):
    """Heading level 5 (14px semibold)."""

    def __init__(self, parent, text="", **kwargs):
        super().__init__(
            parent,
            text=text,
            font=("Outfit", 14, "bold"),
            fg=get_theme().text,
            bg=kwargs.pop("bg", "#0a0a0f"),
            **kwargs,
        )


class H6(Label):
    """Heading level 6 (12px semibold)."""

    def __init__(self, parent, text="", **kwargs):
        super().__init__(
            parent,
            text=text,
            font=("Outfit", 12, "bold"),
            fg=get_theme().text,
            bg=kwargs.pop("bg", "#0a0a0f"),
            **kwargs,
        )


class StyledText(Label):
    """Styled text with variant support.

    Args:
        parent: Parent widget
        text: Text content
        variant: 'default', 'muted', 'dim', 'accent', 'mono'
        font_size: Font size in points (default: 12)
    """

    # Tk needs a color *string*; Color tokens are dataclasses and the
    # muted/dim tokens are CSS rgba() that Tk cannot parse. Resolve each
    # variant to an opaque Tk color via the theme.
    VARIANT_COLORS = {
        "default": get_theme().text,
        "muted": get_theme().text_muted,
        "dim": get_theme().text_dim,
        "accent": get_theme().accent_text,
        "mono": get_theme().text,
    }

    VARIANT_FONTS = {
        "mono": ("Courier",),
        "default": ("Outfit",),
        "muted": ("Outfit",),
        "dim": ("Outfit",),
        "accent": ("Outfit",),
    }

    def __init__(self, parent, text="", variant="default", font_size=12, **kwargs):
        color = self.VARIANT_COLORS.get(variant, get_theme().text)
        font_family = self.VARIANT_FONTS.get(variant, ("Outfit",))
        super().__init__(
            parent,
            text=text,
            font=(*font_family, font_size),
            fg=color,
            bg=kwargs.pop("bg", "#0a0a0f"),
            **kwargs,
        )

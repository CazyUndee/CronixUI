"""Stat component - displays a numeric value with label and optional delta."""

from .core import Frame, Label
from .tokens import (
    BG,
    ERROR_TEXT,
    SUCCESS_TEXT,
    TEXT,
)


class Stat(Frame):
    """Stat widget for displaying numeric metrics.

    Args:
        parent: Parent tkinter widget
        value: The stat value to display
        label: Label text below the value
        delta: Optional delta/change indicator (e.g. "+12%")
        delta_type: Type of delta - 'positive', 'negative', 'neutral' (default: neutral)

    Example:
        >>> stat = Stat(root, value="1,234", label="Active Users", delta="+12%")
        >>> stat.pack(padx=10, pady=5)
    """

    def __init__(
        self, parent, value: str = "", label: str = "", delta: str = "", delta_type: str = "neutral"
    ):
        super().__init__(
            parent, bg=BG.hex, highlightthickness=1, highlightbackground="#262626"
        )  # BORDER token is rgba(); Tk needs a solid hex

        self.config(padx=16, pady=12)

        # Value
        self.value_label = Label(
            self, text=value, bg=BG.hex, fg=TEXT.hex, font=("Outfit", 28, "bold")
        )
        self.value_label.pack(anchor="w")

        # Label
        if label:
            self.label_label = Label(
                self,
                text=label,
                bg=BG.hex,
                fg="#8a8880",  # muted (TEXT_MUTED is rgba(); Tk needs solid hex)
                font=("Outfit", 12),
            )
            self.label_label.pack(anchor="w", pady=(4, 0))

        # Delta
        if delta:
            delta_colors = {
                "positive": SUCCESS_TEXT.hex,
                "negative": ERROR_TEXT.hex,
                "neutral": "#8a8880",
            }  # TEXT_MUTED is rgba(); Tk needs solid hex
            delta_color = delta_colors.get(delta_type, "#8a8880")
            self.delta_label = Label(
                self, text=delta, bg=BG.hex, fg=delta_color, font=("Outfit", 11)
            )
            self.delta_label.pack(anchor="w", pady=(2, 0))

    def set_value(self, value: str):
        """Update the displayed value."""
        self.value_label.config(text=value)

    def set_delta(self, delta: str, delta_type: str = "neutral"):
        """Update the delta indicator."""
        delta_colors = {
            "positive": SUCCESS_TEXT.hex,
            "negative": ERROR_TEXT.hex,
            "neutral": "#8a8880",
        }  # TEXT_MUTED is rgba(); Tk needs solid hex
        delta_color = delta_colors.get(delta_type, "#8a8880")
        if hasattr(self, "delta_label"):
            self.delta_label.config(text=delta, fg=delta_color)

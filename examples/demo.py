#!/usr/bin/env python3
"""
CronixUI Python Package - Complete Example

Run:  python examples/demo.py

Demonstrates the NATIVE tkinter widgets shipped by the `cronixui` package
using the documented public API (`from cronixui import ...`). Imports are
lazy (PEP 562): cold start only loads the widget modules actually used.

Widgets shown: Button (variants + click handling), Form controls
(Input/Checkbox/Slider), Toggle, Rating, Stat, Card, and Notification
(the native toast equivalent).
"""

import tkinter as tk

from cronixui import Button, Input, Checkbox, Slider, Toggle, Rating, Stat, Card, Notification
from cronixui.tokens import BG


def build_demo(root: tk.Tk) -> None:
    root.title("CronixUI Demo")
    root.configure(bg=BG.hex)
    root.geometry("560x520")

    status = tk.Label(root, text="Ready.", bg=BG.hex, fg="#f0ede8")
    status.pack(pady=(8, 0))

    # Buttons: variants, disabled state, click handler
    buttons = tk.Frame(root, bg=BG.hex)
    buttons.pack(pady=12)

    def report(text):
        return lambda: status.config(text=text)

    for text, variant, kwargs in (
        ("Primary", "primary", {}),
        ("Default", "default", {}),
        ("Danger", "danger", {}),
        ("Disabled", "default", {"disabled": True}),
    ):
        Button(buttons, text, variant=variant, **kwargs).pack(side=tk.LEFT, padx=4)
    Button(
        buttons, "Click me", variant="success", command=report("Button clicked!")
    ).pack(side=tk.LEFT, padx=4)

    # Form controls
    form = tk.Frame(root, bg=BG.hex)
    form.pack(pady=12)
    entry = Input(form, placeholder="Type something, then press Enter")
    entry.pack(pady=4)
    entry.bind(
        "<Return>", lambda e: status.config(text=f"You typed: {entry.get()}")
    )
    Checkbox(form, label="Subscribe to updates").pack(pady=4)
    Slider(form, min_value=0, max_value=100, initial=40).pack(pady=4)

    toggle = Toggle(form, initial_state=True)
    toggle.pack(pady=4)
    tk.Label(form, text="Dark mode (decorative)", bg=BG.hex, fg="#f0ede8").pack(pady=(0, 4))

    # Rating
    Rating(root, value=3, on_change=lambda v: status.config(text=f"Rated {v}/5")).pack(pady=8)

    # Stats row
    stats = tk.Frame(root, bg=BG.hex)
    stats.pack(pady=8)
    Stat(stats, value="42", label="Components").pack(side=tk.LEFT, padx=8)
    Stat(stats, value="11", label="Languages").pack(side=tk.LEFT, padx=8)

    # Card
    card = Card(root, title="About CronixUI", body="One design system, many native toolkits.")
    card.pack(pady=8, padx=16, fill=tk.X)

    # Native toast
    toasts = tk.Frame(root, bg=BG.hex)
    toasts.pack(pady=8)

    def toast(msg, variant):
        def show():
            Notification(root, message=msg, variant=variant)
            status.config(text=f"Notification: {msg}")
        return show

    Button(toasts, "Success toast", variant="primary", command=toast("Saved successfully!", "success")).pack(side=tk.LEFT, padx=4)
    Button(
        toasts, "Error toast", variant="danger", command=toast("Something went wrong.", "error")
    ).pack(side=tk.LEFT, padx=4)


def main() -> None:
    root = tk.Tk()
    root.withdraw()  # build before showing to avoid a flash of unstyled window
    try:
        build_demo(root)
    except Exception:
        root.destroy()
        raise
    root.deiconify()
    root.mainloop()


if __name__ == "__main__":
    main()

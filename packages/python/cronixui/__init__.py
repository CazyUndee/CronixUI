"""
CronixUI - A dark-themed UI toolkit with crimson accents and Outfit typography.

Native tkinter implementation for cross-platform desktop applications.

Imports are LAZY (PEP 562): `import cronixui` costs a few milliseconds —
each widget module (and its tkinter dependency) loads on first attribute
access, e.g. `cronixui.Button` or `from cronixui import Button`. This keeps
application cold-start fast even though the package ships 40+ widget
modules.

Backwards compatibility: every name that was previously importable from
this package still is; `from cronixui import *` works via __all__ (which
may trigger several submodule loads — that is expected for a star import).
"""

import importlib

__version__ = "1.1.5"

# name -> module that provides it. Kept explicit so a renamed export cannot
# silently vanish; `python -m cronixui.selfcheck` verifies every entry.
_EXPORTS = {
    # Widgets
    "Button": "button",
    "ButtonGroup": "button",
    "Card": "card",
    "CardIcon": "card",
    "Modal": "modal",
    "Toggle": "toggle",
    "Rating": "rating",
    "Input": "form",
    "Textarea": "form",
    "Checkbox": "form",
    "Radio": "form",
    "Select": "form",
    "Slider": "form",
    "FileInput": "form",
    "FormGroup": "form",
    "Stat": "stat",
    "Tag": "tag",
    "Stack": "stack",
    "HStack": "stack",
    "H1": "typography",
    "H2": "typography",
    "H3": "typography",
    "H4": "typography",
    "H5": "typography",
    "H6": "typography",
    "StyledText": "typography",
    "Stepper": "stepper",
    "DatePicker": "datepicker",
    "Chip": "chip",
    "Timeline": "timeline",
    "Drawer": "drawer",
    "Popover": "popover",
    "TreeView": "treeview",
    "ColorPicker": "colorpicker",
    "EmptyState": "empty_state",
    "Notification": "notification",
    "FileUpload": "file_upload",
    "Accordion": "accordion",
    "Alert": "alert",
    "Avatar": "avatar",
    "AvatarGroup": "avatar",
    "Badge": "badge",
    "Breadcrumb": "breadcrumb",
    "BreadcrumbItem": "breadcrumb",
    "CommandPalette": "command_palette",
    "CommandPaletteItem": "command_palette",
    "Dropdown": "dropdown",
    "CronixList": "list",
    "Spinner": "loading",
    "Skeleton": "loading",
    "Nav": "nav",
    "Pagination": "pagination",
    "Progress": "progress",
    "Search": "search",
    "SearchItem": "search",
    "Table": "table",
    "Tabs": "tabs",
    "Toast": "toast",
    "ToastType": "toast",
    "Tooltip": "tooltip",
    "Header": "layout",
    "Sidebar": "layout",
    "Footer": "layout",
    "Container": "layout",
    "Divider": "layout",
    "Section": "layout",
    "NavItem": "layout",
    # Core
    "Frame": "core",
    "Label": "core",
    "Entry": "core",
    "Text": "core",
    "Scrollbar": "core",
    "Theme": "core",
    "get_theme": "core",
    "set_theme": "core",
    "CronixWidget": "core",
    "hex_to_rgb": "core",
    "rgb_to_hex": "core",
    "blend_colors": "core",
    # AI Components
    "MessageRole": "ai",
    "AIStatusType": "ai",
    "ChatMessage": "ai",
    "AIModel": "ai",
    "CnChatInterface": "ai",
    "CnTokenCounter": "ai",
    "CnCodeBlock": "ai",
    "CnModelSelector": "ai",
    "CnAIStatus": "ai",
    # Tokens
    "BG": "tokens",
    "SURFACE": "tokens",
    "SURFACE_2": "tokens",
    "SURFACE_3": "tokens",
    "SURFACE_4": "tokens",
    "TEXT": "tokens",
    "TEXT_MUTED": "tokens",
    "TEXT_DIM": "tokens",
    "ACCENT": "tokens",
    "ACCENT_HOVER": "tokens",
    "ACCENT_LIGHT": "tokens",
    "ACCENT_GLOW": "tokens",
    "ACCENT_TEXT": "tokens",
    "SUCCESS": "tokens",
    "SUCCESS_BORDER": "tokens",
    "SUCCESS_TEXT": "tokens",
    "WARNING": "tokens",
    "WARNING_BORDER": "tokens",
    "WARNING_TEXT": "tokens",
    "ERROR": "tokens",
    "ERROR_BORDER": "tokens",
    "ERROR_TEXT": "tokens",
    "INFO": "tokens",
    "INFO_BORDER": "tokens",
    "INFO_TEXT": "tokens",
    "BORDER": "tokens",
    "BORDER_HOVER": "tokens",
    "BORDER_FOCUS": "tokens",
    "Color": "tokens",
    "Typography": "tokens",
    "Spacing": "tokens",
    "Radius": "tokens",
    "Shadow": "tokens",
    "Transition": "tokens",
    "ZIndex": "tokens",
    "Layout": "tokens",
    "typography": "tokens",
    "spacing": "tokens",
    "radius": "tokens",
    "shadow": "tokens",
    "transition": "tokens",
    "z_index": "tokens",
    "layout": "tokens",
}

__all__ = list(_EXPORTS)


def __getattr__(name):
    """PEP 562: load the providing submodule on first attribute access."""
    try:
        module = _EXPORTS[name]
    except KeyError:
        raise AttributeError(f"module 'cronixui' has no attribute {name!r}") from None
    value = getattr(importlib.import_module(f".{module}", __name__), name)
    # Cache on the package so repeated access skips __getattr__ entirely.
    globals()[name] = value
    return value


def __dir__():
    return sorted(__all__)

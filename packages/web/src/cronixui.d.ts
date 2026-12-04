declare namespace CronixUI {
  interface ToastOptions {
    title?: string;
    message: string;
    /** Clamped whitelist: unknown values fall back to 'info'. */
    type?: 'success' | 'error' | 'warning' | 'info';
    /** Auto-dismiss delay in ms. <= 0 or non-finite means the toast stays until closed. */
    duration?: number;
    /** Whether the close button is rendered (default true). */
    closable?: boolean;
    /** Max simultaneously visible toasts (default 4). Oldest beyond the cap is removed instantly. */
    maxVisible?: number;
    /** Corner for this toast group: top-left/top-right/top-center/bottom-left/bottom-right/bottom-center. Default bottom-right. */
    position?: 'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'bottom-center';
  }

  interface PaginationOptions {
    total: number;
    current: number;
    onChange?: (page: number) => void;
  }

  /** Cap how many results render per keystroke (default 50); a '+N more' hint is shown when capped. */
  interface SearchOptions {
    maxResults?: number;
  }

  interface CommandPaletteOptions {
    maxResults?: number;
  }

  interface SearchItem {
    title: string;
    subtitle?: string;
    action?: () => void;
  }

  interface CommandPaletteItem {
    title: string;
    kbd?: string;
    subtitle?: string;
    icon?: string;
    action?: () => void;
  }

  interface ModalInstance {
    open(): void;
    close(): void;
  }

  /** Non-destructive drawer: the overlay is hidden/shown, never removed.
   *  Escape closes, Tab is trapped inside while open, focus returns to the
   *  previously focused element on close, and role=dialog/aria-modal are set. */
  interface DrawerInstance {
    open(): void;
    close(): void;
    /** Whether the drawer is currently shown (overlay display:flex). */
    isOpen(): boolean;
  }

  /** Click-triggered popover with React-sibling parity: Escape closes,
   *  outside mousedown closes but inside-content clicks stay, open/close
   *  events fire, and the trigger carries aria-expanded/aria-haspopup. */
  interface PopoverInstance {
    open(opts?: { notify?: boolean }): void;
    close(opts?: { notify?: boolean }): void;
    toggle(opts?: { notify?: boolean }): void;
    /** Whether the popover content is currently displayed. */
    isOpen(): boolean;
  }

  interface FileUploadOptions {
    /** Called with the selected files on drop or dialog selection. */
    onFiles?: (files: File[]) => void;
  }

  interface FileUploadInstance {
    /** Opens the platform file dialog (same as clicking the zone). */
    openDialog(): void;
  }

  interface DropdownInstance {
    open(): void;
    close(): void;
    toggle(): void;
  }

  interface ToggleInstance {
    toggle(): void;
    isOn(): boolean;
    /** Sets state, syncs the underlying checkbox, and fires 'change' on
     *  every actual transition (pass {notify:false} for silent updates). */
    setOn(value: boolean, opts?: { notify?: boolean }): void;
  }

  interface TabsInstance {
    setActive(index: number): void;
  }

  interface AccordionInstance {
    toggle(item: HTMLElement): void;
    openAll(): void;
    closeAll(): void;
  }

  interface PaginationInstance {
    goTo(page: number): void;
    render(): void;
  }

  interface CommandPaletteInstance {
    open(): void;
    close(): void;
    setItems(items: CommandPaletteItem[]): void;
  }

  interface SearchInstance {
    setItems(items: SearchItem[]): void;
    /** Re-filters from the input's current value (no arguments). */
    filter(): void;
    open(): void;
    close(): void;
  }

  interface TableInstance {
    /** Sorts by the given `th[data-sort]` header, flipping asc/desc per call. */
    sort(header: HTMLElement): void;
  }

  interface RatingInstance {
    getValue(): number;
    setValue(value: number): void;
    clear(): void;
  }

  interface FileInputInstance {
    /** Clears the selected file and restores the original label text. */
    reset(): void;
  }

  interface AlertInstance {
    close(): void;
  }

  interface NavInstance {
    setActive(activeItem: HTMLElement): void;
  }

  interface CopyButtonOptions {
    /** Text to copy (or set later via setText). Static markup may instead
     *  carry data-copy-text. */
    text?: string;
    /** Idle label (default: existing textContent or 'Copy'). */
    label?: string;
    /** Label shown after a successful copy (default 'Copied!'). */
    copiedLabel?: string;
    /** Milliseconds to show copiedLabel (default 2000). */
    timeout?: number;
  }

  interface CopyButtonInstance {
    /** Update the payload text without re-rendering. */
    setText(text: string): void;
  }

  interface StepperInstance {
    /** Currently selected step (0-based). */
    currentStep(): number;
    /** Total steps in the stepper. */
    stepCount(): number;
    /** Set the step (clamped). Fires 'cn-stepper-change' on transition;
     *  pass {notify:false} for silent updates. Returns the clamped value. */
    setStep(index: number, opts?: { notify?: boolean }): number;
    /** Move one step forward (clamped at the end). */
    next(opts?: { notify?: boolean }): number;
    /** Move one step backward (clamped at 0). */
    previous(opts?: { notify?: boolean }): number;
  }

  /**
   * Accessible tree: the root gets role=tree; nodes get role=treeitem,
   * aria-expanded follows expansion, aria-selected tracks the selection,
   * and toggle glyphs are aria-hidden decorations.
   */
  interface TreeViewInstance {
    /** Whether a node's children are displayed (display:none = collapsed;
     *  CSS default visible = expanded). */
    isExpanded(node: HTMLElement): boolean;
    /** Toggle a node's children; fires 'cn-node-expand' with
     *  { id, node, expanded, source } unless {notify:false}. */
    toggleNode(node: HTMLElement, opts?: { notify?: boolean; toggle?: HTMLElement }): boolean | null;
    expandNode(node: HTMLElement, opts?: { notify?: boolean }): boolean | null;
    collapseNode(node: HTMLElement, opts?: { notify?: boolean }): boolean | null;
    /** Select one node content element per tree; fires 'cn-node-select'
     *  with { id, content, source } unless {notify:false}. */
    selectNode(content: HTMLElement, opts?: { notify?: boolean }): HTMLElement | null;
    /** The currently selected content element (or null). */
    selectedNode(): HTMLElement | null;
  }

  /** Rule: (value, allValues) => string | undefined; undefined passes. */
  type ValidationRule = (value: string, values: Record<string, string>) => string | undefined | null;
  interface ThemeStatic {
    /** Set the theme mode: 'light' | 'dark' | 'system' (the CSS media
     *  query resolves system). Unknown values clamp to 'system' with a
     *  warn. Returns false when the mode was already set (no-op). */
    setMode(mode: 'light' | 'dark' | 'system', opts?: { notify?: boolean }): boolean;
    /** Toggle between the resolved light/dark themes. */
    toggle(opts?: { notify?: boolean }): boolean;
    /** The configured mode (possibly 'system'); never changes it in response
     *  to media changes. */
    mode(): 'light' | 'dark' | 'system';
    /** The RESOLVED theme ('light' | 'dark'; system resolves via
     *  prefers-color-scheme, defaulting dark). */
    resolvedTheme(): 'light' | 'dark';
    /** Override the persistence key ('cronixui-theme' by default) and
     *  re-hydrate from it when a valid value is stored. */
    setStorageKey(key: string): void;
  }

  interface TokensStatic {
    /** Overlay one design token at runtime — re-brands every component in
     *  every framework package (all style through the same var(--cn-*)
     *  custom properties). `name` is the token exactly as CSS defines it
     *  minus the leading `--` ('cn-accent', 'cn-bg', 'cn-radius-lg'…);
     *  only tokens actually defined in
     *  variables.css are accepted (font-family tokens excluded — they
     *  stay CSS-authored). Values must be a strict hex/rgb()/rgba()/number
     *  + known-unit literal: quotes, url(), calc(), var() and other
     *  expressions are refused with a warn and nothing is written
     *  (fail-safe). Returns true when applied. Fires 'cn-tokens-change'
     *  on documentElement with { name, value } unless {notify:false}. */
    setToken(name: string, value: string, opts?: { notify?: boolean }): boolean;
    /** The current value of a token ('' when unknown or when computed
     *  styles are unavailable, e.g. SSR). */
    getToken(name: string): string;
    /** The full list of overridable token names, exactly as CSS defines
     *  them minus the leading `--` ('cn-accent', 'cn-bg', ...). */
    names(): string[];
    /** Remove overrides Tokens applied. With no argument resets all; a
     *  name resets one. Only properties set through THIS surface are
     *  removed — caller-authored inline styles on the root survive.
     *  Returns how many were removed. */
    reset(name?: string): number;
    /** True when `name` is one of the known overridable tokens. */
    isKnown(name: string): boolean;
  }

  interface ValidatorStatic {
    /**
     * Validate a form against name-keyed rules. Sets aria-invalid and the
     * cn-input-invalid class on failures, renders per-field .cn-form-error
     * text (XSS-safe), returns { valid, errors }.
     */
    validateFormGroup(form: HTMLElement, rules: Record<string, ValidationRule>): { valid: boolean; errors: Record<string, string> };
    /** Remove rendered error messages and input error state. */
    clear(form: HTMLElement): void;
    /** Built-in composable rules; all accept a custom message. */
    required(message?: string): ValidationRule;
    minLength(len: number, message?: string): ValidationRule;
    email(message?: string): ValidationRule;
  }

  interface ToastStatic {
    /** Shows a toast; returns the toast element (hidden auto-dismiss: duration <= 0). */
    show(options: ToastOptions): HTMLElement;
    success(message: string, title?: string): HTMLElement;
    error(message: string, title?: string): HTMLElement;
    warning(message: string, title?: string): HTMLElement;
    info(message: string, title?: string): HTMLElement;
    /** Begins the leave transition; safe to call multiple times. */
    hide(toast: HTMLElement): void;
    /** Set the default corner for subsequent toasts (whitelist-clamped;
     *  returns false and warns on unknown positions). */
    setPosition(position: 'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'bottom-center'): boolean;
  }

  interface CronixUIStatic {
    init(): void;
    $(selector: string): HTMLElement | null;
    $$(selector: string): NodeListOf<HTMLElement>;
    createEl(tag: string, className?: string, attrs?: Record<string, string>): HTMLElement;
    Theme: ThemeStatic;
    Tokens: TokensStatic;
    Toast: ToastStatic;
    CopyButton: new (element: HTMLElement, options?: CopyButtonOptions) => CopyButtonInstance;
    Stepper: new (element: HTMLElement) => StepperInstance;
    TreeView: new (element: HTMLElement) => TreeViewInstance;
    /** Copy text via the async Clipboard API with an execCommand fallback.
     *  Resolves true only when the clipboard accepted the write. */
    copyToClipboard(text: string): Promise<boolean>;
    Validator: ValidatorStatic;
    Toggle: new (element: HTMLElement) => ToggleInstance;
    Nav: new (element: HTMLElement) => NavInstance;
    Tabs: new (element: HTMLElement) => TabsInstance;
    Accordion: new (element: HTMLElement) => AccordionInstance;
    Modal: new (element: HTMLElement) => ModalInstance;
    Drawer: new (element: HTMLElement) => DrawerInstance;
    /** Accepts a .cn-popover-wrapper, its .cn-popover-content, or a bare
     *  .cn-popover-trigger. open/close/toggle are idempotent. */
    Popover: new (element: HTMLElement) => PopoverInstance;
    Dropdown: new (element: HTMLElement) => DropdownInstance;
    CommandPalette: new (element: HTMLElement, options?: CommandPaletteOptions) => CommandPaletteInstance;
    Search: new (element: HTMLElement, options?: SearchOptions) => SearchInstance;
    Alert: new (element: HTMLElement) => AlertInstance;
    Table: new (element: HTMLElement) => TableInstance;
    Pagination: new (element: HTMLElement, options: PaginationOptions) => PaginationInstance;
    Rating: new (element: HTMLElement) => RatingInstance;
    FileInput: new (element: HTMLElement) => FileInputInstance;

    /** Dropzone file upload (React-sibling parity): click/Enter/Space open
     *  the dialog, drag states toggle .cn-fileupload-dragging, and selected
     *  files (drop or dialog) fire cn-file-select { files } on the root plus
     *  the onFiles callback. When markup has no input[type=file], one is
     *  created; accept/multiple attributes on the markup's input apply
     *  unchanged (the class never alters them). */
    FileUpload: new (element: HTMLElement, options?: FileUploadOptions) => FileUploadInstance;
  }
}

declare const CronixUI: CronixUI.CronixUIStatic;
export default CronixUI;

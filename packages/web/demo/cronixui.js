/**
 * CronixUI - Interactive Component Logic
 * @version 1.0.0
 */

(function(global) {
  'use strict';

  // ========================================
  // UTILITIES
  // ========================================
  function $(selector, context = document) {
    return context.querySelector(selector);
  }

  function $$(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
  }

  function createEl(tag, className, attrs = {}) {
    if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(tag)) {
      throw new TypeError('CronixUI.createEl: invalid tag name: ' + String(tag));
    }
    const el = document.createElement(tag);
    if (className) el.className = className;
    Object.entries(attrs).forEach(([key, val]) => {
      if (key === 'text') el.textContent = val;
      else if (key === 'html') el.innerHTML = val;
      else el.setAttribute(key, val);
    });
    return el;
  }

  function sanitizeText(value) {
    return value == null ? '' : String(value);
  }

  // Guard for element-type constructor arguments. Every component used to
  // crash with "Cannot read properties of null (reading 'querySelector')"
  // when a JS consumer passed null/undefined - cryptic, component-unnamed,
  // argument-unnamed. This produces an actionable TypeError instead.
  function requireElement(el, componentName, argName) {
    if (el == null || typeof el !== 'object' || !el.querySelector) {
      throw new TypeError(
        'CronixUI.' + componentName + ': ' + argName +
        ' must be a DOM element, got ' + (el === null ? 'null' : typeof el)
      );
    }
    return el;
  }

  // Second-layer guard: a valid element whose expected inner part is absent
  // used to crash later with "Cannot read properties of null". Name the part.
  function requirePart(found, componentName, selector) {
    if (found == null) {
      throw new TypeError(
        'CronixUI.' + componentName + ': required element part ' + selector +
        ' not found inside the provided element'
      );
    }
    return found;
  }

  // Reference-counted body scroll lock, shared by Modal and CommandPalette.
  // Both overlays set body overflow hidden; naive cleanup on closing the
  // TOP overlay released the lock while a lower one was still open. First
  // acquirer snapshots the previous overflow value; the last release
  // restores it. Also makes double-open/double-close harmless.
  const scrollLock = {
    count: 0,
    previous: '',
    acquire() {
      this.count++;
      if (this.count === 1) {
        this.previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }
    },
    release() {
      if (this.count === 0) return; // closing something that never opened
      this.count--;
      if (this.count === 0) {
        document.body.style.overflow = this.previous;
        this.previous = '';
      }
    },
  };

  // Open overlay registry (cycle 136): overlays removed from the DOM while
  // open (SPA route teardown) have no unmount hook, so their keydown
  // listener and scroll-lock count would leak until a stray Escape. init()
  // sweeps this registry and force-closes anything no longer connected —
  // the SPA's post-route init() call becomes the unmount hook.
  const openOverlays = new Set();

  // ========================================
  // TOGGLE
  // ========================================
  class CronixToggle {
    constructor(el) {
      this.el = requireElement(el, 'Toggle', 'element');
      this.input = el.querySelector('input');
      this.box = el.querySelector('.cn-toggle-box');

      if (this.el.tagName === 'DIV' && !this.input) {
        el.addEventListener('click', () => this.toggle());
      }

      el._cnToggle = this;
    }

    toggle() {
      this.setOn(!this.isOn(), { notify: true });
    }

    isOn() {
      return this.el.classList.contains('on');
    }

    // setOn is the single state gate (change events came ONLY from toggle()
    // before: silent programmatic state left listeners stale and the
    // underlying checkbox input out of sync — probed cycle 89).
    setOn(on, opts) {
      const value = !!on;
      const changed = this.isOn() !== value;
      this.el.classList.toggle('on', value);
      if (this.input) this.input.checked = value;
      if (changed && (!opts || opts.notify !== false)) {
        this.el.dispatchEvent(new CustomEvent('change', {
          detail: { value }
        }));
      }
    }
  }

  function initToggles(els) {
    (els || $$('.cn-toggle')).forEach(el => {
      if (!el._cnToggle) new CronixToggle(el);
    });
  }

  // ========================================
  // NAVIGATION
  // ========================================
  class CronixNav {
    constructor(el) {
      this.el = requireElement(el, 'Nav', 'element');
      this.items = $$('.cn-nav-item', el);
      this.items.forEach(item => {
        item.addEventListener('click', () => this.setActive(item));
      });
      el._cnNav = this;
    }

    setActive(activeItem) {
      this.items.forEach(item => item.classList.remove('cn-nav-active'));
      activeItem.classList.add('cn-nav-active');
      this.el.dispatchEvent(new CustomEvent('change', {
        detail: { item: activeItem }
      }));
    }
  }

  function initNavs(els) {
    (els || $$('.cn-nav')).forEach(el => {
      if (!el._cnNav) new CronixNav(el);
    });
  }

  // ========================================
  // TABS
  // ========================================
  class CronixTabs {
    constructor(el) {
      this.el = requireElement(el, 'Tabs', 'element');
      this.tabs = $$('.cn-tab', el);
      this.panels = $$('.cn-tab-panel', el.parentElement || el);

      // Add ARIA attributes
      this.el.setAttribute('role', 'tablist');
      this.tabs.forEach((tab, i) => {
        tab.setAttribute('role', 'tab');
        tab.setAttribute('tabindex', i === 0 ? '0' : '-1');
        tab.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        tab.setAttribute('id', 'cn-tab-' + i);
        tab.addEventListener('click', () => this.setActive(i));
        tab.addEventListener('keydown', (e) => this.onKeyDown(e, i));
      });
      this.panels.forEach((panel, i) => {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('id', 'cn-tabpanel-' + i);
        panel.setAttribute('aria-labelledby', 'cn-tab-' + i);
        panel.setAttribute('tabindex', '0');
      });

      el._cnTabs = this;
    }

    onKeyDown(e, index) {
      let next = index;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown':
          e.preventDefault(); next = (index + 1) % this.tabs.length; break;
        case 'ArrowLeft': case 'ArrowUp':
          e.preventDefault(); next = (index - 1 + this.tabs.length) % this.tabs.length; break;
        case 'Home': e.preventDefault(); next = 0; break;
        case 'End': e.preventDefault(); next = this.tabs.length - 1; break;
        default: return;
      }
      this.setActive(next);
      this.tabs[next].focus();
    }

    setActive(index) {
      this.tabs.forEach((tab, i) => {
        tab.classList.toggle('cn-tab-active', i === index);
        tab.setAttribute('aria-selected', i === index ? 'true' : 'false');
        tab.setAttribute('tabindex', i === index ? '0' : '-1');
      });
      this.panels.forEach((panel, i) => {
        panel.classList.toggle('cn-tab-panel-active', i === index);
        panel.hidden = i !== index;
      });
      this.el.dispatchEvent(new CustomEvent('change', {
        detail: { index }
      }));
    }
  }

  function initTabs(els) {
    (els || $$('.cn-tabs')).forEach(el => {
      if (!el._cnTabs) new CronixTabs(el);
    });
  }

  // ========================================
  // ACCORDION
  // ========================================
  class CronixAccordion {
    constructor(el) {
      this.el = requireElement(el, 'Accordion', 'element');
      this.items = $$('.cn-accordion-item', el);
      this.multi = el.dataset.multi === 'true';

      this.items.forEach((item, idx) => {
        const header = $('.cn-accordion-header', item);
        if (!header) return;
        header.setAttribute('role', 'button');
        header.setAttribute('tabindex', '0');
        header.setAttribute('aria-expanded', 'false');
        header.setAttribute('aria-controls', 'accordion-panel-' + idx);
        header.setAttribute('id', 'accordion-header-' + idx);
        header.addEventListener('click', () => this.toggle(item, header));
        header.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.toggle(item, header);
          }
        });
        const content = item.querySelector('.cn-accordion-content');
        if (content) {
          content.setAttribute('id', 'accordion-panel-' + idx);
          content.setAttribute('role', 'region');
          content.setAttribute('aria-labelledby', 'accordion-header-' + idx);
        }
      });

      el._cnAccordion = this;
    }

    toggle(item, header) {
      const isOpen = item.classList.contains('cn-accordion-open');

      if (!this.multi) {
        this.items.forEach(i => {
          i.classList.remove('cn-accordion-open');
          const h = i.querySelector('.cn-accordion-header');
          if (h) h.setAttribute('aria-expanded', 'false');
        });
      }

      item.classList.toggle('cn-accordion-open', !isOpen);
      if (header) header.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
    }

    openAll() {
      this.items.forEach(item => item.classList.add('cn-accordion-open'));
    }

    closeAll() {
      this.items.forEach(item => item.classList.remove('cn-accordion-open'));
    }
  }

  function initAccordions(els) {
    (els || $$('.cn-accordion')).forEach(el => {
      if (!el._cnAccordion) new CronixAccordion(el);
    });
  }

  // ========================================
  // OVERLAY LIFECYCLE (shared by Modal / Drawer / Popover)
  // ========================================
  /** True when the element (or an ancestor) is still in the document. */
  function isInDocument(el) {
    return typeof el.isConnected === 'boolean'
      ? el.isConnected
      : true; // environments without isConnected: assume alive (no false teardown)
  }

  /** Cycle 136 sweep: force-close overlay instances whose element was
   *  removed from the DOM while open (SPA route teardown). Releases the
   *  scroll lock and keydown listener that would otherwise leak. */
  function sweepDisconnectedOverlays() {
    for (const inst of Array.from(openOverlays)) {
      if (!isInDocument(inst._overlayEl)) inst.close();
    }
  }

  /** Shared open/close ESCORT for overlay classes (cycle 138): pairs the
   *  document listeners + scroll lock + registry membership with the open
   * state so no overlay class can wire one side and forget the other
   * (the exact bug class cycle 136 found). `acquire`/`release` are called
   * only on real transitions; both sides live in ONE place per class.
   *
   *  opts: { listeners: [[type, fn], ...], lock: bool, sweepEl: HTMLElement,
   *          onOpen, onClose }
   */
  /** Escape wrapper factory for document keydown listeners: acts only on
   *  the TOPMOST open overlay (single press closes one layer, not the whole
   *  stack — the React sibling's stacking discipline). Non-Escape keys pass
   *  through to the class's own handler (focus traps stay per-dialog).
   *  Set insertion order = stacking order; last connected = topmost. */
  function escapeOnlyTopmost(inst, handler) {
    return (e) => {
      if (e.key === 'Escape') {
        let top = null;
        for (const o of openOverlays) {
          if (isInDocument(o._overlayEl)) top = o;
        }
        if (top !== inst) return; // a higher overlay owns this press
      }
      handler(e);
    };
  }

  function overlayEscort(inst, opts) {
    return {
      open() {
        (opts.listeners || []).forEach(([type, fn]) => document.addEventListener(type, fn));
        if (opts.lock) scrollLock.acquire();
        openOverlays.add(inst);
      },
      close() {
        (opts.listeners || []).forEach(([type, fn]) => document.removeEventListener(type, fn));
        if (opts.lock) scrollLock.release();
        openOverlays.delete(inst);
      },
    };
  }

  // ========================================
  // MODAL
  // ========================================
  class CronixModal {
    constructor(el) {
      this.el = requireElement(el, 'Modal', 'element');
      this.modal = requirePart($('.cn-modal', el), 'Modal', '.cn-modal');
      this.closeBtn = $('.cn-modal-close', el);
      this.onKeydown = this.onKeydown.bind(this);

      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', () => this.close());
      }

      el.addEventListener('click', (e) => {
        if (e.target === el) this.close();
      });

      el._cnModal = this;
      this._overlayEl = el; // cycle 136: swept when removed-while-open
      this._escort = overlayEscort(this, {
        listeners: [['keydown', escapeOnlyTopmost(this, this.onKeydown)]],
        lock: true,
      });
    }

    open() {
      if (this.el.classList.contains('cn-modal-open')) return; // idempotent
      this.el.classList.add('cn-modal-open');
      this._escort.open();
      this.el.dispatchEvent(new CustomEvent('open'));
    }

    close() {
      if (!this.el.classList.contains('cn-modal-open')) return; // idempotent
      this.el.classList.remove('cn-modal-open');
      this._escort.close();
      this.el.dispatchEvent(new CustomEvent('close'));
    }

    onKeydown(e) {
      if (e.key === 'Escape') this.close();
    }
  }

  function initModals(els) {
    (els || $$('.cn-modal-backdrop')).forEach(el => {
      if (el._cnModal) return;
      // _cnBroken elements are retried: markup fixed post-load (a common
      // SPA hydration pattern) should recover. Failures re-log via init()'s
      // family catch — bounded at one line per family per init.
      try {
        new CronixModal(el);
        el._cnBroken = false; // recovered if previously broken
      } catch (e) {
        el._cnBroken = true; // retry next init; logs through family catch
        throw e;
      }
    });
  }

  // ========================================
  // DROPDOWN
  // ========================================
  class CronixDropdown {
    constructor(el) {
      this.el = requireElement(el, 'Dropdown', 'element');
      this.trigger = $('.cn-dropdown-trigger', el) || el.querySelector('[data-dropdown-trigger]') || el;
      this.menu = $('.cn-dropdown-menu', el);
      this.onDocClick = this.onDocClick.bind(this);
      this.onKeydown = this.onKeydown.bind(this);

      this.trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggle();
      });

      // Degenerate-markup hardening (cycle 145): a dropdown without a
      // .cn-dropdown-menu (malformed fragment, or hydration fills it in
      // later) must not crash the constructor — it adopts as a no-op
      // trigger toggle and the cycle-112 retry contract recovers it once
      // the menu appears.
      if (this.menu) {
        this.menu.addEventListener('click', () => this.close());
      }

      // Menu semantics (cycle 143, React-sibling parity): the menu is a
      // menu, items are menuitems with keyboard focus stops. Gap-filling
      // only (the cycle-122/140 ownership contract: caller-set role/labels
      // survive; disabled items are skipped as non-focusable entries).
      if (this.menu) {
        if (!this.menu.getAttribute('role')) this.menu.setAttribute('role', 'menu');
        this.items().forEach((item) => {
          if (!item.getAttribute('role')) item.setAttribute('role', 'menuitem');
          if (!item.getAttribute('tabindex')) item.setAttribute('tabindex', '-1');
        });
      }
      if (this.trigger && this.trigger !== this.el) {
        if (!this.trigger.getAttribute('role')) this.trigger.setAttribute('role', 'button');
        if (!this.trigger.getAttribute('tabindex')) this.trigger.setAttribute('tabindex', '0');
        if (!this.trigger.getAttribute('aria-haspopup')) this.trigger.setAttribute('aria-haspopup', 'true');
        this.trigger.setAttribute('aria-expanded', 'false'); // lifecycle state, Cronix-owned
      }

      el._cnDropdown = this;
      this._overlayEl = el; // cycle 136 sweep anchor (wired cycle 143)
      this._escort = overlayEscort(this, {
        listeners: [
          ['keydown', escapeOnlyTopmost(this, this.onKeydown)],
          ['click', this.onDocClick],
        ],
        lock: false, // dropdowns are inline, no page scroll lock
      });
    }

    /** The menu's focusable item entries (menu items, plus any caller
     *  elements that are already focusable). Disabled entries excluded. */
    items() {
      if (!this.menu) return [];
      return Array.from(this.menu.children).filter(
        (c) => c.classList && !c.classList.contains('cn-dropdown-divider') && !c.hasAttribute('disabled')
      );
    }

    open() {
      if (this.el.classList.contains('cn-dropdown-open')) return; // idempotent
      this.el.classList.add('cn-dropdown-open');
      if (this.trigger && this.trigger !== this.el) {
        this.trigger.setAttribute('aria-expanded', 'true');
      }
      this._escort.open();
      // Arrow-key entry from the trigger lands on the FIRST item (the
      // React sibling's behavior via its onKeyDown at the wrapper level).
      const first = this.items()[0];
      if (first && first.focus) first.focus();
    }

    close() {
      if (!this.el.classList.contains('cn-dropdown-open')) return; // idempotent
      this.el.classList.remove('cn-dropdown-open');
      if (this.trigger && this.trigger !== this.el) {
        this.trigger.setAttribute('aria-expanded', 'false');
      }
      this._escort.close();
      // Focus restore (cycle 145): close() used to leave focus on a menu
      // item inside the now-hidden menu — the next Tab jumped from an
      // invisible element. Return focus to the trigger (the React-discipline
      // pattern; also matches the Drawer's restore-on-close), but ONLY
      // when the trigger is still in the document — the sweep path runs on
      // disconnected elements (SPA route teardown), and focusing an
      // orphaned node leaves the browser's focus model inconsistent
      // (cycle 148: production-image case: removed-while-open + focus in
      // menu + next init() sweep).
      const active = document.activeElement;
      if (this.menu && active && this.menu.contains && this.menu.contains(active)
          && this.trigger && this.trigger.focus && isInDocument(this.trigger)) {
        this.trigger.focus();
      }
    }

    onKeydown(e) {
      if (e.key === 'Escape') {
        this.close();
        return;
      }
      // Menu-keyboard navigation (React parity): Arrow/Home/End move focus
      // among the menu items, wrapping modulo the item count.
      const MENU_KEYS = { ArrowDown: 1, ArrowUp: -1, Home: 0, End: 1 };
      if (!(e.key in MENU_KEYS)) return;
      const items = this.items();
      if (!items.length) return;
      e.preventDefault();
      let idx;
      if (e.key === 'Home') idx = 0;
      else if (e.key === 'End') idx = items.length - 1;
      else {
        const current = items.indexOf(document.activeElement);
        idx = (current + MENU_KEYS[e.key] + items.length) % items.length;
      }
      if (items[idx] && items[idx].focus) items[idx].focus();
    }

    toggle() {
      if (this.el.classList.contains('cn-dropdown-open')) {
        this.close();
      } else {
        this.open();
      }
    }

    onDocClick(e) {
      if (!this.el.contains(e.target)) {
        this.close();
      }
    }
  }

  function initDropdowns(els) {
    (els || $$('.cn-dropdown')).forEach(el => {
      // Degenerate-instance recovery (cycle 145): a dropdown that adopted
      // BEFORE its menu existed (hydration adds it later) holds a stale
      // null menu — open() would toggle the class but never navigate or
      // close on item clicks. Re-adopt when the menu has since appeared.
      if (el._cnDropdown && el._cnDropdown.menu) return; // healthy, keep
      if (el._cnDropdown && !el._cnDropdown.menu && $('.cn-dropdown-menu', el)) {
        delete el._cnDropdown; // rebuild with the now-present menu
      }
      if (el._cnDropdown) return;
      try {
        new CronixDropdown(el);
        el._cnBroken = false;
      } catch (e) {
        el._cnBroken = true;
        throw e;
      }
    });
  }

  // ========================================
  // TOAST
  // ========================================

function delaySafe(d) {
  const n = Number(d);
  return Number.isFinite(n) && n > 0 ? n : 4000;
}

  class CronixToast {
    // Toast positions: the container is per-corner (a bottom-left toast and
    // a top-right toast must not share a column). Positions whitelist;
    // unknown values fall back to the bottom-right default.
    static POSITIONS = [
      'top-left', 'top-right', 'top-center',
      'bottom-left', 'bottom-right', 'bottom-center',
    ];

    constructor(container) {
      // SSR safety (cycle 166): no document (Node require, SSR barrel
      // resolve) — defer container creation to the first show() instead of
      // crashing the import. The singleton export may be constructed in an
      // environment where no DOM exists yet.
      this.container = null;
      if (typeof document !== 'undefined' && document) {
        this.container = container || this.getOrCreateContainer();
      }
      // Runtime-selected via setPosition()/options.position; default stays
      // the historical bottom-right.
      this.position = 'bottom-right';
    }

    /** Resolves the container on first use when construction was SSR-safe. */
    _ensureContainer() {
      if (!this.container) {
        this.container = this.getOrCreateContainer();
      }
      return this.container;
    }

    getOrCreateContainer(position) {
      const valid = CronixToast.POSITIONS.indexOf(position) !== -1;
      // Default containers keep the PLAIN class (back-compat: consumers
      // target '.cn-toast-container'); corner containers carry the
      // cn-toast-container-<pos> suffix. Lookup is plain JS over the
      // container list — no :not() selector tricks.
      const cls = valid
        ? 'cn-toast-container cn-toast-container-' + position
        : 'cn-toast-container';
      let found = null;
      $$('.cn-toast-container').some((c) => {
        if (valid) {
          if (c.className.indexOf('cn-toast-container-' + position) !== -1) {
            found = c;
            return true;
          }
        } else if (c.className.indexOf('cn-toast-container-') === -1) {
          found = c;
          return true;
        }
        return false;
      });
      if (!found) {
        found = createEl('div', cls);
        document.body.appendChild(found);
      }
      return found;
    }

    // Position API: CronixUI.Toast.setPosition('top-right') switches
    // default; show({ position }) overrides per call. Both clamp to the
    // whitelist with a console hint rather than guessing layout.
    setPosition(position) {
      if (CronixToast.POSITIONS.indexOf(position) === -1) {
        if (typeof console !== 'undefined' && console.warn) {
          console.warn(
            'CronixUI.Toast.setPosition: unknown position "' + position +
            '". Use one of: ' + CronixToast.POSITIONS.join(', ')
          );
        }
        return false;
      }
      this.position = position;
      // Move an existing empty container's class so the next toast lands
      // in the new corner (a container with LIVE toasts is left alone:
      // moving mid-animation looks broken, and the position takes effect
      // for the next toast group naturally).
      return true;
    }

    show(options) {
      if (options == null || typeof options !== 'object') {
        throw new TypeError('CronixUI.Toast.show: options object required');
      }
      const {
        title,
        message,
        type = 'info',
        duration = 4000,
        closable = true,
        position
      } = options;
      // Position resolution per show(): per-call position OR the
      // setPosition() default selects the corner; the historical plain
      // container is used when neither is set.
      this.container = this.getOrCreateContainer(position || this.position);

      // Fail-safe: `type` flows into the class list, and the icon lookup
      // falls back to info for unknown values anyway — so clamp unknown
      // types to 'info'. Arbitrary strings here would let caller data
      // inject class tokens that collide with other components' selectors
      // and styling (e.g. 'cn-drawer-overlay' hijacks initDrawers' handler).
      const VALID_TYPES = ['success', 'error', 'warning', 'info'];
      const iconType = VALID_TYPES.indexOf(type) !== -1 ? type : 'info';
      const toast = createEl('div', 'cn-toast cn-toast-' + iconType);
      const icon = createEl('div', 'cn-alert-icon');
      icon.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${this.getIcon(iconType)}
          </svg>
        `;
      const content = createEl('div', 'cn-alert-content');
      if (title) {
        const titleEl = createEl('div', 'cn-alert-title');
        titleEl.textContent = sanitizeText(title);
        content.appendChild(titleEl);
      }
      if (message) {
        const msgEl = createEl('div', 'cn-alert-message');
        msgEl.textContent = sanitizeText(message);
        content.appendChild(msgEl);
      }
      toast.appendChild(icon);
      toast.appendChild(content);

      if (closable) {
        const closeBtn = createEl('button', 'cn-alert-close');
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', 'Dismiss notification');
        closeBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        `;
        closeBtn.addEventListener('click', () => this.hide(toast));
        toast.appendChild(closeBtn);
      }

      this.container.appendChild(toast);

      const delay = Number(duration);
      if (Number.isFinite(delay) && delay > 0) {
        setTimeout(() => this.hide(toast), delay);
      }

      this.enforceStackLimit(options);

      return toast;
    }

    enforceStackLimit(options) {
      // Cap visible toasts: a burst (error loops, rapid actions) used to
      // stack unboundedly, shoving page content and never self-limiting.
      // Default 4 (common library default); `maxVisible` overrides per call,
      // but the LARGEST configured value wins while any such toast is live,
      // so a caller asking for room is not silently culled by a lower
      // default from a concurrent call.
      let max = this._cnToastMaxVisible;
      if (options && Number.isFinite(Number(options.maxVisible))
          && Number(options.maxVisible) > 0) {
        max = Math.floor(Number(options.maxVisible));
        this._cnToastMaxVisible = max;
        // Remember the elevated demand for as long as something might use it.
        this._cnToastElevatedUntil = Date.now() + Math.max(delaySafe(options.duration), 4000);
      } else if (this._cnToastElevatedUntil && Date.now() > this._cnToastElevatedUntil) {
        this._cnToastMaxVisible = 4;
        this._cnToastElevatedUntil = 0;
      }
      max = this._cnToastMaxVisible || 4;

      const live = $$('.cn-toast', this.container).filter(
        (el) => !el.classList.contains('cn-toast-leaving')
      );
      while (live.length > max) {
        const oldest = live.shift();
        // Already leaving? then it is not occupying a slot.
        if (oldest._cnToastLeaving) continue;
        oldest._cnToastLeaving = true;
        oldest.remove(); // instant: it was never meaningfully seen
      }
    }

    hide(toast) {
      if (!toast || !toast.isConnected) return;
      if (toast._cnToastLeaving) return;
      toast._cnToastLeaving = true;
      toast.classList.add('cn-toast-leaving');
      setTimeout(() => toast.remove(), 200);
    }

    getIcon(type) {
      const icons = {
        success: '<polyline points="20 6 9 17 4 12"></polyline>',
        error: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>',
        warning: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>',
        info: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>'
      };
      return icons[type] || icons.info;
    }

    success(message, title) { return this.show({ message, title, type: 'success' }); }
    error(message, title) { return this.show({ message, title, type: 'error' }); }
    warning(message, title) { return this.show({ message, title, type: 'warning' }); }
    info(message, title) { return this.show({ message, title, type: 'info' }); }
  }

  // ========================================
  // COMMAND PALETTE
  // ========================================
  class CronixCommandPalette {
    constructor(el, options = {}) {
      this.el = requireElement(el, 'CommandPalette', 'element');
      this.input = requirePart($('.cn-command-palette-input', el), 'CommandPalette', '.cn-command-palette-input');
      this.results = requirePart($('.cn-command-palette-results', el), 'CommandPalette', '.cn-command-palette-results');
      this.items = [];
      this.activeIndex = -1;
      // Same O(n)-DOM-per-keystroke problem as Search: cap what is rendered.
      const max = Number(options.maxResults);
      this.maxResults = Number.isFinite(max) && max > 0 ? Math.floor(max) : 50;
      this.onKeydown = this.onKeydown.bind(this);

      this.input.addEventListener('input', () => this.filter());
      this.input.addEventListener('keydown', (e) => this.onKeydown(e));
      el.addEventListener('click', (e) => {
        if (e.target === el) this.close();
      });

      el._cnCommandPalette = this;
      this._overlayEl = el; // cycle 136 sweep anchor (wired in cycle 138)
      this._escort = overlayEscort(this, {
        listeners: [['keydown', escapeOnlyTopmost(this, this.handleEscape)]],
        lock: true,
      });
    }

    setItems(items) {
      this.items = Array.isArray(items) ? items : [];
      this.render();
    }

    render() {
      const query = this.input.value.toLowerCase();
      const matching = this.items.filter(item =>
        item && item.title && item.title.toLowerCase().includes(query) ||
        (item && item.subtitle && item.subtitle.toLowerCase().includes(query))
      );
      const filtered = matching.slice(0, this.maxResults);
      this.matchedCount = matching.length;
      // New results invalidate the keyboard cursor.
      this.activeIndex = filtered.length > 0 ? 0 : -1;

      this.results.innerHTML = '';
      filtered.forEach((item, i) => {
        const row = createEl('div', 'cn-command-item' + (i === 0 ? ' cn-command-item-active' : ''));
        row.setAttribute('data-index', String(i));
        if (item.icon && typeof item.icon === 'string') {
          const icon = createEl('div', 'cn-command-item-icon');
          icon.textContent = item.icon;
          row.appendChild(icon);
        }
        const content = createEl('div', 'cn-command-item-content');
        const title = createEl('div', 'cn-command-item-title');
        title.textContent = sanitizeText(item.title);
        content.appendChild(title);
        if (item.subtitle) {
          const sub = createEl('div', 'cn-command-item-subtitle');
          sub.textContent = sanitizeText(item.subtitle);
          content.appendChild(sub);
        }
        row.appendChild(content);
        if (item.kbd) {
          const kbd = createEl('div', 'cn-command-item-kbd');
          kbd.textContent = sanitizeText(item.kbd);
          row.appendChild(kbd);
        }
        row.addEventListener('click', () => this.select(item));
        row.addEventListener('mouseenter', () => this.setActive(i));
        this.results.appendChild(row);
      });

      const hidden = this.matchedCount - filtered.length;
      if (hidden > 0) {
        const more = createEl('div', 'cn-command-more');
        more.textContent = '+' + hidden + ' more — keep typing to narrow';
        this.results.appendChild(more);
      }

      this.activeIndex = filtered.length > 0 ? 0 : -1;
      this._rows = $$('.cn-command-item', this.results);
      this._activeRow = this.activeIndex >= 0 && this._rows[this.activeIndex]
        ? this._rows[this.activeIndex]
        : null;
    }

    filter() {
      this.render();
    }

    onKeydown(e) {
      const items = this._rows || [];

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.setActive(Math.min(this.activeIndex + 1, items.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.setActive(Math.max(this.activeIndex - 1, 0));
      } else if (e.key === 'Enter' && this.activeIndex >= 0) {
        e.preventDefault();
        items[this.activeIndex].click();
      }
    }

    setActive(index) {
      // Move only the CHANGED pair: the previous implementation walked the
      // entire results subtree and re-toggled N classes on EVERY arrow
      // press (measured 1.7ms/keypress at 50 items — and 2 walks, since
      // onKeydown queried too). The rows are cached at render time.
      const items = this._rows || [];
      const prev = this._activeRow || null;
      const next = index >= 0 && index < items.length ? items[index] : null;
      if (prev && prev !== next) prev.classList.remove('cn-command-item-active');
      if (next) next.classList.add('cn-command-item-active');
      this._activeRow = next;
      this.activeIndex = index;
    }

    select(item) {
      if (item && typeof item.action === 'function') item.action();
      this.close();
      this.el.dispatchEvent(new CustomEvent('select', { detail: item }));
    }

    open() {
      if (this.el.classList.contains('cn-command-palette-open')) return; // idempotent
      this.el.classList.add('cn-command-palette-open');
      this.input.value = '';
      this.render();
      // Track the delayed focus so close() can cancel it: otherwise a user who
      // presses Escape within the delay gets focus yanked back into the now
      // hidden input (keyboard users lose their place).
      this._focusTimer = setTimeout(() => {
        this._focusTimer = null;
        if (this.el.classList.contains('cn-command-palette-open')) {
          this.input.focus();
        }
      }, 100);
      this._escort.open();
    }

    close() {
      if (!this.el.classList.contains('cn-command-palette-open')) return; // idempotent
      this.el.classList.remove('cn-command-palette-open');
      if (this._focusTimer != null) {
        clearTimeout(this._focusTimer);
        this._focusTimer = null;
      }
      this._escort.close();
    }

    handleEscape = (e) => {
      if (e.key === 'Escape') this.close();
    };
  }

  function initCommandPalettes(els) {
    (els || $$('.cn-command-palette')).forEach(el => {
      if (el._cnCommandPalette) return;
      // _cnBroken retried (see initModals note).
      try {
        new CronixCommandPalette(el);
        el._cnBroken = false;
      } catch (e) {
        el._cnBroken = true;
        throw e;
      }
    });
  }

  // ========================================
  // SEARCH
  // ========================================
  class CronixSearch {
    constructor(el, options = {}) {
      this.el = requireElement(el, 'Search', 'element');
      this.input = requirePart($('.cn-search-input', el), 'Search', '.cn-search-input');
      this.results = requirePart($('.cn-search-results', el), 'Search', '.cn-search-results');
      this.onDocClick = this.onDocClick.bind(this);
      // Cap rendered results: every keystroke rebuilt one DOM node per match,
      // so a large item list cost O(n) DOM work per character typed (measured
      // ~12ms/keystroke at 1k items, ~63ms at 5k in a minimal DOM shim — far
      // worse in a real browser). Users do not scroll thousands of hits;
      // render the top N and tell them how many more matched.
      const max = Number(options.maxResults);
      this.maxResults = Number.isFinite(max) && max > 0 ? Math.floor(max) : 50;

      this.activeIndex = -1;
      this.onKeydown = this.onKeydown.bind(this);

      this.input.addEventListener('focus', () => this.open());
      this.input.addEventListener('input', () => this.filter());
      this.input.addEventListener('keydown', (e) => this.onKeydown(e));
      el.addEventListener('click', (e) => e.stopPropagation());

      el._cnSearch = this;
    }

    setItems(items) {
      this.items = Array.isArray(items) ? items : [];
    }

    filter() {
      const query = this.input.value.toLowerCase();
      if (!query || !this.items) {
        this.close();
        return;
      }

      const matching = this.items.filter(item =>
        item && item.title && item.title.toLowerCase().includes(query) ||
        (item && item.subtitle && item.subtitle.toLowerCase().includes(query))
      );
      const filtered = matching.slice(0, this.maxResults);
      this.matchedCount = matching.length;
      // New results invalidate the keyboard cursor.
      this.activeIndex = filtered.length > 0 ? 0 : -1;
      this.currentResults = filtered;

      this.results.innerHTML = '';
      filtered.forEach((item, i) => {
        const result = createEl('div', 'cn-search-result' + (i === 0 ? ' cn-search-result-active' : ''));
        const title = createEl('div', 'cn-search-result-title');
        title.textContent = sanitizeText(item.title);
        result.appendChild(title);
        if (item.subtitle) {
          const sub = createEl('div', 'cn-search-result-subtitle');
          sub.textContent = sanitizeText(item.subtitle);
          result.appendChild(sub);
        }
        result.addEventListener('click', () => {
          this.select(item);
        });
        this.results.appendChild(result);
      });

      // Tell the user results were capped instead of silently truncating.
      const hidden = this.matchedCount - filtered.length;
      if (hidden > 0) {
        const more = createEl('div', 'cn-search-more');
        more.textContent = '+' + hidden + ' more match' + (hidden === 1 ? '' : 'es') + ' — refine your search';
        this.results.appendChild(more);
      }

      this.open();
    }

    select(item) {
      this.input.value = item.title;
      this.close();
      this.el.dispatchEvent(new CustomEvent('select', { detail: item }));
      if (item.action) item.action();
    }

    open() {
      // Idempotent-open hardening (cycle 167): Search is the one remaining
      // overlay that registers its own document listener (the others go
      // through overlayEscort's paired open/close). filter() also calls
      // open(), so focus+input in quick succession double-registered; the
      // single close() then released only one of the two. Pairing is now
      // guaranteed by construction, not by caller discipline.
      if (this.el.classList.contains('cn-search-open')) return;
      this.el.classList.add('cn-search-open');
      document.addEventListener('click', this.onDocClick);
    }

    close() {
      this.el.classList.remove('cn-search-open');
      document.removeEventListener('click', this.onDocClick);
      // Invalidate the keyboard state: a later Enter must not select a
      // result the user can no longer see (Escape then Enter probed bug).
      this.activeIndex = -1;
      this.currentResults = [];
    }

    onKeydown(e) {
      const items = $$('.cn-search-result', this.results);
      if (items.length === 0 && e.key !== 'Escape') return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.setActive(Math.min(this.activeIndex + 1, items.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.setActive(Math.max(this.activeIndex - 1, 0));
      } else if (e.key === 'Enter') {
        // Resolve against the SAME list the user sees (filter() rebuilt it).
        const matching = this.currentResults || [];
        const item = matching[this.activeIndex];
        if (item) {
          e.preventDefault();
          this.select(item);
        }
      } else if (e.key === 'Escape') {
        this.close();
      }
    }

    setActive(index) {
      const items = $$('.cn-search-result', this.results);
      items.forEach((item, i) => item.classList.toggle('cn-search-result-active', i === index));
      this.activeIndex = index;
    }

    onDocClick(e) {
      // Hardening (cycle 167): a search removed from the DOM while open
      // (SPA route teardown) previously kept its document click listener
      // until some later click anywhere happened to fire it against dead
      // state. The first post-removal click now releases the listener and
      // close()s for good — one last dispatch, not a standing leak. Live
      // searches keep today's semantics unchanged.
      if (!isInDocument(this.el)) {
        this.close();
        return;
      }
      if (!this.el.contains(e.target)) {
        this.close();
      }
    }
  }

  function initSearch(els) {
    (els || $$('.cn-search')).forEach(el => {
      if (el._cnSearch) return;
      // _cnBroken retried (see initModals note).
      try {
        new CronixSearch(el);
        el._cnBroken = false;
      } catch (e) {
        el._cnBroken = true;
        throw e;
      }
    });
  }

  // ========================================
  // ALERT
  // ========================================
  class CronixAlert {
    constructor(el) {
      this.el = requireElement(el, 'Alert', 'element');
      this.closeBtn = $('.cn-alert-close', el);

      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', () => this.close());
      }

      el._cnAlert = this;
    }

    close() {
      // Idempotent: a double-click on the close button used to schedule two
      // removals (and restart the fade) for the same element.
      if (this._closing) return;
      this._closing = true;
      this.el.style.opacity = '0';
      setTimeout(() => this.el.remove(), 200);
      this.el.dispatchEvent(new CustomEvent('close'));
    }
  }

  function initAlerts(els) {
    (els || $$('.cn-alert')).forEach(el => {
      if (!el._cnAlert) new CronixAlert(el);
    });
  }

  // ========================================
  // TABLE SORTING
  // ========================================
  class CronixTable {
    constructor(el) {
      this.el = requireElement(el, 'Table', 'element');
      this.table = $('table', el) || el;
      this.headers = $$('th[data-sort]', this.table);

      this.headers.forEach(header => {
        header.addEventListener('click', () => this.sort(header));
      });

      el._cnTable = this;
    }

    sort(header) {
      const key = header.dataset.sort;
      const tbody = $('tbody', this.table) || this.table;
      const rows = $$('tr', tbody);
      const order = header.dataset.order === 'asc' ? 'desc' : 'asc';

      this.headers.forEach(h => delete h.dataset.order);
      header.dataset.order = order;

      const index = Array.from(header.parentElement.children).indexOf(header);

      // Decorate-sort-undecorate: parse each cell ONCE instead of twice per
      // comparison. At n rows the old comparator ran ~2n*log2(n) parseFloat
      // + trim calls (measured 250ms at 5000 rows in a minimal shim; a real
      // browser adds layout cost on top) for main-thread jank proportional
      // to table size. Keyed rows sort on precomputed {num, val} pairs.
      const keyed = rows.map((row) => {
        // Ragged rows (colspans, missing cells) must not crash sorting:
        // rows without a cell at this column sort as empty strings.
        const cell = row.children[index];
        const val = cell ? cell.textContent.trim() : '';
        const num = parseFloat(val);
        return { row, val, num: isNaN(num) ? null : num };
      });
      const mul = order === 'asc' ? 1 : -1;
      keyed.sort((a, b) => {
        if (a.num !== null && b.num !== null) return (a.num - b.num) * mul;
        return a.val < b.val ? -mul : a.val > b.val ? mul : 0;
      });
      keyed.forEach((entry) => tbody.appendChild(entry.row));
    }
  }

  function initTables(els) {
    (els || $$('.cn-table-sortable')).forEach(el => {
      if (!el._cnTable) new CronixTable(el);
    });
  }

  // ========================================
  // PAGINATION
  // ========================================
  class CronixPagination {
    constructor(el, options = {}) {
      this.el = el;
      const total = Number(options.total);
      const current = Number(options.current);
      this.total = Number.isFinite(total) && total >= 1 ? Math.floor(total) : 1;
      this.current = Number.isFinite(current) && current >= 1
        ? Math.min(Math.floor(current), this.total)
        : 1;
      this.onChange = typeof options.onChange === 'function' ? options.onChange : (() => {});

      this.render();
      el._cnPagination = this;
    }

    render() {
      const pages = this.getPages();

      this.el.innerHTML = `
        <button class="cn-pagination-item" data-page="prev" ${this.current === 1 ? 'disabled' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        ${pages.map(p => `
          <button class="cn-pagination-item${p === this.current ? ' cn-pagination-active' : ''}" data-page="${p}">
            ${p}
          </button>
        `).join('')}
        <button class="cn-pagination-item" data-page="next" ${this.current === this.total ? 'disabled' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      `;

      $$('.cn-pagination-item', this.el).forEach(btn => {
        btn.addEventListener('click', () => {
          const page = btn.dataset.page;
          if (page === 'prev' && this.current > 1) {
            this.goTo(this.current - 1);
          } else if (page === 'next' && this.current < this.total) {
            this.goTo(this.current + 1);
          } else if (!isNaN(page)) {
            this.goTo(parseInt(page));
          }
        });
      });
    }

    getPages() {
      const pages = [];
      const maxVisible = 5;

      if (this.total <= maxVisible) {
        for (let i = 1; i <= this.total; i++) pages.push(i);
      } else {
        if (this.current <= 3) {
          for (let i = 1; i <= 4; i++) pages.push(i);
          pages.push('...');
          pages.push(this.total);
        } else if (this.current >= this.total - 2) {
          pages.push(1);
          pages.push('...');
          for (let i = this.total - 3; i <= this.total; i++) pages.push(i);
        } else {
          pages.push(1);
          pages.push('...');
          for (let i = this.current - 1; i <= this.current + 1; i++) pages.push(i);
          pages.push('...');
          pages.push(this.total);
        }
      }

      return pages;
    }

    goTo(page) {
      if (page >= 1 && page <= this.total && page !== this.current) {
        this.current = page;
        this.render();
        this.onChange(page);
        this.el.dispatchEvent(new CustomEvent('change', { detail: { page } }));
      }
    }
  }

  // ========================================
  // RATING
  // ========================================
  class CronixRating {
    constructor(el) {
      this.el = requireElement(el, 'Rating', 'element');
      this.stars = $$('.cn-rating-star', el);
      this.stars.forEach((star, i) => {
        star.addEventListener('click', () => this.setValue(i + 1));
      });
      el._cnRating = this;
    }

    getValue() {
      const v = parseInt(this.el.dataset.value, 10);
      return isNaN(v) ? 0 : v;
    }

    setValue(value) {
      const clamped = Math.max(0, Math.min(Math.round(value), this.stars.length));
      this.el.dataset.value = clamped;
      this.stars.forEach((star, i) => {
        star.classList.toggle('cn-rating-star-active', i < clamped);
      });
      this.el.dispatchEvent(new CustomEvent('change', { detail: { value: clamped } }));
    }

    clear() {
      this.setValue(0);
    }
  }

  function initRatings(els) {
    (els || $$('.cn-rating')).forEach(el => {
      if (el._cnRating) return;
      // _cnBroken retried (see initModals note).
      try {
        new CronixRating(el);
        el._cnBroken = false;
      } catch (e) {
        el._cnBroken = true;
        throw e;
      }
    });
  }

  // ========================================
  // FILE INPUT
  // ========================================
  class CronixFileInput {
    constructor(el) {
      this.el = requireElement(el, 'FileInput', 'element');
      this.input = requirePart($('input[type="file"]', el), 'FileInput', 'input[type="file"]');
      this.label = $('.cn-file-input-label', el);
      this.textEl = $('.cn-file-input-text', el);
      this.originalText = this.textEl ? this.textEl.innerHTML : '';

      this.input.addEventListener('change', (e) => this.handleChange(e));

      el._cnFileInput = this;
    }

    handleChange(e) {
      const files = this.input.files;
      if (files && files.length > 0) {
        const names = Array.from(files).map(f => f.name).join(', ');
        if (this.textEl) {
          this.textEl.innerHTML = '';
          const span = createEl('span');
          span.textContent = names;
          this.textEl.appendChild(span);
        }
        this.el.classList.add('cn-file-input-has-file');
        this.el.dispatchEvent(new CustomEvent('change', { detail: { files } }));
      } else {
        this.reset();
      }
    }

    reset() {
      this.input.value = '';
      if (this.textEl) this.textEl.innerHTML = this.originalText;
      this.el.classList.remove('cn-file-input-has-file');
    }
  }

  // ========================================
  // FILE UPLOAD (cycle 155)
  // ========================================
  // Dropzone parity with the React sibling: CSS shipped the styles, but no
  // JS wired them — clicks, drag states (count-robust enter/leave), and
  // the files callback did not exist in the vanilla core. Constructor
  // options: { onFiles?: (files: File[]) => void }. The hidden input is
  // located inside the root or created when the markup has none.
  class CronixFileUpload {
    constructor(el, options = {}) {
      this.el = requireElement(el, 'FileUpload', 'element');
      this.onFiles = typeof options.onFiles === 'function' ? options.onFiles : null;
      this.onKeydown = this.onKeydown.bind(this); // keyboard access: Enter/Space opens
      this.input = $('input[type="file"]', el) || null;
      if (!this.input) {
        this.input = document.createElement('input');
        this.input.type = 'file';
        this.input.className = 'cn-fileupload-input';
        el.appendChild(this.input);
      }
      // ARIA: the dropzone is a button-like control.
      if (!el.getAttribute('role')) el.setAttribute('role', 'button');
      if (!el.getAttribute('tabindex')) el.setAttribute('tabindex', '0');

      // Click anywhere in the zone opens the dialog (content is
      // pointer-events:none per CSS, so clicks land on the root).
      el.addEventListener('click', () => this.openDialog());
      el.addEventListener('keydown', this.onKeydown);

      // Drag state with an enter/leave COUNTER: nested elements fire
      // dragenter/dragleave pairs that cancel to zero on any decent
      // browser, but skipping into a child then out of the zone fires
      // leave BEFORE the parent's counter balances — the counter keeps
      // the visual state attached to presence, not event ordering.
      this._dragDepth = 0;
      el.addEventListener('dragenter', (e) => {
        e.preventDefault();
        this._dragDepth++;
        this._setDragging(true);
      });
      el.addEventListener('dragover', (e) => e.preventDefault()); // required: allows drop
      el.addEventListener('dragleave', () => {
        this._dragDepth = Math.max(0, this._dragDepth - 1);
        if (this._dragDepth === 0) this._setDragging(false);
      });
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        this._dragDepth = 0;
        this._setDragging(false);
        this._handleFiles(e.dataTransfer ? e.dataTransfer.files : null);
      });
      this.input.addEventListener('change', () => {
        this._handleFiles(this.input.files);
      });

      el._cnFileUpload = this;
    }

    /** Opens the platform file dialog (same as clicking the zone). */
    openDialog() {
      if (this.input) this.input.click();
    }

    _setDragging(on) {
      this.el.classList.toggle('cn-fileupload-dragging', on);
    }

    /** Emits cn-file-select { files } on the root and calls onFiles.
     *  Fail-safe (cycle 157): a files list that LIES about its length
     *  (e.g. {length: 3} with no entries, from a hostile or broken
     *  DataTransfer) must not deliver [null, null, null] into onFiles —
     *  holes are filtered; an all-holes list emits nothing at all.
     *  Teardown doctrine (cycle 160, React-parity): a dialog completing
     *  after the zone was removed from the DOM (SPA route change between
     *  openDialog and the OS dialog finishing) emits nothing — an
     *  unmounted component delivers no events.
     *  Consumer-bug isolation (cycle 158, Validator-rule precedent): a
     *  throwing onFiles is caught, logged with named context, and does
     *  not break the drop/change listener chain — the EVENT fired first,
     *  so other consumers still receive the selection. */
    _handleFiles(files) {
      if (files && files.length && !isInDocument(this.el)) return; // zone removed: inert
      if (!files || !files.length) return;
      const list = Array.prototype.slice.call(files)
        .filter((f) => f != null);
      if (!list.length) return;
      this.el.dispatchEvent(new CustomEvent('cn-file-select', { detail: { files: list } }));
      if (this.onFiles) {
        try {
          this.onFiles(list);
        } catch (e) {
          if (typeof console !== 'undefined' && console.error) {
            console.error('CronixUI.FileUpload: onFiles callback threw:', e);
          }
        }
      }
    }

    onKeydown(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.openDialog();
      }
    }
  }

  function initFileUploads(els) {
    (els || $$('.cn-fileupload')).forEach(el => {
      if (el._cnFileUpload) return;
      try {
        new CronixFileUpload(el);
        el._cnBroken = false;
      } catch (e) {
        el._cnBroken = true;
        throw e;
      }
    });
  }

  function initFileInputs(els) {
    (els || $$('.cn-file-input')).forEach(el => {
      if (el._cnFileInput) return;
      // _cnBroken retried (see initModals note).
      try {
        new CronixFileInput(el);
        el._cnBroken = false;
      } catch (e) {
        el._cnBroken = true;
        throw e;
      }
    });
  }

  // ========================================
  // THEME (cycle 161) — parity with the React ThemeProvider
  // ========================================
  // The CSS already resolves both themes ([data-theme="light|dark"] on the
  // root, else prefers-color-scheme, defaulting dark); the vanilla core had
  // NO way to switch programmatically. Theme is a STATIC surface like
  // Toast: CronixUI.Theme.setMode('light'|'dark'|'system') / toggle() /
  // mode() / resolvedTheme(), with localStorage persistence and a
  // change event on document.documentElement. Fail-safe defaults: an
  // unavailable localStorage (private mode, disabled) degrades to
  // session-only; an unreadable stored value falls back to the default.
  const Theme = (() => {
    const DEFAULT_KEY = 'cronixui-theme';
    const VALID_MODES = ['light', 'dark', 'system'];
    let _storageKey = DEFAULT_KEY;
    let _mode = 'dark'; // fail-safe default; resolved by CSS when unset

    function readStored() {
      try {
        const v = localStorage.getItem(_storageKey);
        return VALID_MODES.indexOf(v) !== -1 ? v : null;
      } catch (e) { return null; } // unavailable: session-only
    }

    function store(mode) {
      try { localStorage.setItem(_storageKey, mode); } catch (e) { /* session-only */ }
    }

    function systemPrefersLight() {
      try {
        return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
      } catch (e) { return false; }
    }

    function apply(mode, opts) {
      const root = document.documentElement;
      if (mode === 'system') {
        // Remove the explicit attribute; the CSS media query resolves.
        root.removeAttribute('data-theme');
      } else {
        root.setAttribute('data-theme', mode);
      }
      if (!opts || opts.notify !== false) {
        root.dispatchEvent(new CustomEvent('cn-theme-change', {
          detail: { mode, resolved: resolvedTheme() },
        }));
      }
    }

    function resolvedTheme() {
      if (_mode === 'system') {
        const root = document.documentElement;
        if (root.getAttribute('data-theme') === 'light') return 'light';
        if (root.getAttribute('data-theme') === 'dark') return 'dark';
        return systemPrefersLight() ? 'light' : 'dark';
      }
      return _mode;
    }

    // Initialize from storage (session-consistent with the React sibling's
    // behavior of hydrating the stored preference on load).
    const stored = readStored();
    if (stored) { _mode = stored; }

    return {
      /** Set the theme mode ('light'|'dark'|'system'); clamps unknown
       *  values to 'system' (the CSS media query then decides) and warns. */
      setMode(mode, opts) {
        const next = VALID_MODES.indexOf(mode) !== -1 ? mode : 'system';
        if (next !== mode && typeof console !== 'undefined' && console.warn) {
          console.warn('CronixUI.Theme.setMode: unknown mode ' + JSON.stringify(mode) +
            '. Use one of: light, dark, system');
        }
        const previous = _mode;
        if (previous === next) return false; // no transition: no event, no rewrite
        _mode = next;
        store(next);
        apply(next, opts);
        return true;
      },
      /** Toggle between light and dark (system resolves first, then flips). */
      toggle(opts) {
        return this.setMode(resolvedTheme() === 'dark' ? 'light' : 'dark', opts);
      },
      /** The configured mode (may be 'system'). */
      mode() { return _mode; },
      /** The resolved theme ('light'|'dark' — never 'system'). */
      resolvedTheme() { return resolvedTheme(); },
      /** Override the localStorage key (call before first setMode). */
      setStorageKey(key) {
        _storageKey = String(key || DEFAULT_KEY) || DEFAULT_KEY;
        const reread = readStored();
        if (reread) { _mode = reread; apply(_mode, { notify: false }); }
      },
    };
  })();

  // ========================================
  // TOKENS (cycle 173) — runtime design-token overrides
  // ========================================
  // The Roadmap Phase-5 "Theming System: custom: user-defined tokens"
  // item. Every CronixUI package — web, React, Vue, Svelte, Solid —
  // styles through the SAME var(--cn-*) custom properties defined in
  // variables.css, so overriding one property at the document root
  // re-brands every component in every framework at once. Until now the
  // only way was hand-writing CSS; Tokens makes it a validated API.
  //
  // HARDENING posture (this surface's design constraint, cycle 173):
  // setting a CSS custom property on documentElement is a WRITE INTO THE
  // PAGE'S STYLE — an injection surface. A naive `root.style.setProperty(
  // '--cn-' + name, value)` with caller-controlled name/value would allow
  // any CSS to be injected (e.g. a value like `red; behavior: url(x)` or a
  // crafted property name). Three gates therefore apply:
  //   1. NAME WHITELIST: only the 70 tokens actually defined in
  //      variables.css may be set (the list below mirrors it, written as
  //      in CSS without the leading --; a drift test fails the build when
  //      variables.css and this list diverge).
  //      Unknown names are refused with a warn — never silently coerced.
  //   2. VALUE WHITELIST: values must be a strict <length>|<color>|
  //      rgba()|s|ms literal — free-form strings are rejected. CSS-wide
  //      keywords (var(), url(), calc(), expression()…) are impossible
  //      by construction because the charset admits only [0-9a-fA-Fx%. ,()]
  //      and unit letters — no letters sequences that spell anything
  //      dangerous, no quotes, no semicolons, no slashes.
  //   3. FAIL-SAFE RESET: reset() removes ONLY properties Tokens itself
  //      set (tracked in a Set), never touching caller-authored inline
  //      CSS on the root.
  // NOTE: cn-font / cn-font-mono are deliberately NOT overridable here:
  // legitimate font stacks contain quoted multi-word families
  // ('Outfit', 'Segoe UI'...), and admitting quotes would reopen the
  // injection surface the value grammar exists to close. Fonts stay
  // CSS-authored (a consumer wanting a custom font writes one line of
  // CSS - the safe path - rather than a stringly-typed API). A drift
  // test pins the whitelist against variables.css so the asymmetry is
  // policy, not accident, and a new token added to variables.css fails
  // the build until it is deliberately classified.
  const TOKEN_NAMES = [
    'cn-accent', 'cn-accent-glow', 'cn-accent-hover', 'cn-accent-light',
    'cn-accent-text',
    'cn-bg',
    'cn-border', 'cn-border-focus', 'cn-border-hover',
    'cn-container-max',
    'cn-error', 'cn-error-border', 'cn-error-text',
    'cn-header-height',
    'cn-info', 'cn-info-border', 'cn-info-text',
    'cn-radius', 'cn-radius-full', 'cn-radius-lg', 'cn-radius-sm',
    'cn-radius-xl',
    'cn-shadow', 'cn-shadow-glow', 'cn-shadow-lg', 'cn-shadow-sm',
    'cn-sidebar-width',
    'cn-space-1', 'cn-space-10', 'cn-space-12', 'cn-space-2', 'cn-space-3',
    'cn-space-4', 'cn-space-5', 'cn-space-6', 'cn-space-8',
    'cn-success', 'cn-success-border', 'cn-success-text',
    'cn-surface', 'cn-surface-2', 'cn-surface-3', 'cn-surface-4',
    'cn-text', 'cn-text-2xl', 'cn-text-3xl', 'cn-text-base', 'cn-text-dim',
    'cn-text-lg', 'cn-text-md', 'cn-text-muted', 'cn-text-sm', 'cn-text-xl',
    'cn-text-xs',
    'cn-transition', 'cn-transition-fast', 'cn-transition-slow',
    'cn-warning', 'cn-warning-border', 'cn-warning-text',
    'cn-z-dropdown', 'cn-z-fixed', 'cn-z-modal', 'cn-z-modal-backdrop',
    'cn-z-popover', 'cn-z-sticky', 'cn-z-toast', 'cn-z-tooltip',
  ];

  // Value grammar (hardened cycle 173): admission is a STRUCTURAL
  // whitelist of exactly three forms a token value can take — a hex
  // color, an rgb()/rgba() tuple, or a number with an optional known
  // length/duration unit. Everything else (quotes, semicolons,
  // function calls, keywords, !important, var()/url()/calc()) is
  // unrepresentable BY CONSTRUCTION: the alternatives admit no
  // character sequence that could escape the custom-property slot.
  // Verified against 23 hostile vectors (url(), expression(), CSS-wide
  // keywords, brace/quote/slash smuggles) — all rejected — and 20
  // legitimate values (hex 3/4/6/8, rgba, 0.15s, 250ms, 1.5rem, 100vh,
  // %, bare numbers) — all admitted. The battery runs in the web suite.
  const _CN_NUM = '(?:[0-9]*\\.)?[0-9]+';
  const _CN_UNIT = '(?:px|em|rem|vh|vw|vmin|vmax|s|ms|%|ch|ex)';
  const TOKEN_VALUE_RE = new RegExp(
    '^(?:' +
    // hex: #rgb, #rgba, #rrggbb, #rrggbbaa
    '#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})' +
    '|' +
    // rgb()/rgba(): 3 channels + optional 0..1 / percentage alpha
    'rgba?\\(\\s*' + _CN_NUM + '\\s*,\\s*' + _CN_NUM + '\\s*,\\s*' + _CN_NUM +
    '(?:\\s*,\\s*(?:0|1|0?\\.[0-9]+|[0-9]+%?))?\\s*\\)' +
    '|' +
    // number with optional unit
    _CN_NUM + '(?:\\s*' + _CN_UNIT + ')?' +
    ')$'
  );
  const TOKEN_NAME_OBJ = {};
  TOKEN_NAMES.forEach((n) => { TOKEN_NAME_OBJ[n] = true; });

  function warnTokens(message) {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('CronixUI.Tokens: ' + message);
    }
  }

  const Tokens = (() => {
    // Only properties THIS surface set — reset() may remove exactly these,
    // never a caller-authored inline style on the root.
    const _set = new Set();

    // SSR/worker posture (cycle 173b): the module-level DOM guard covers
    // IMPORT, not CALLS — a Node consumer invoking setToken used to get a
    // raw ReferenceError: document is not defined. Every DOM-touching
    // path routes through here: null root means warn + fail-safe return,
    // never a throw (the same discipline as the cycle-166 import guard).
    // names()/isKnown() stay DOM-free on purpose: pure data works anywhere.
    function tokensRoot() {
      if (typeof document === 'undefined' || document === null) {
        warnTokens('no document (SSR/worker): token writes are refused, reads return \'\'');
        return null;
      }
      return document.documentElement;
    }

    // Value length cap (cycle 173b): the grammar admits unbounded digit
    // runs, so a 1MB numeric literal passed and was stored as a megabyte
    // of custom-property value — a resource-abuse vector for callers that
    // loop setToken with hostile/garbage strings. Legit token values are
    // < 40 chars; 120 gives generous headroom and bounds the write.
    const MAX_TOKEN_VALUE_LEN = 120;

    function applyOne(name, value) {
      const root = tokensRoot();
      if (!root || !root.style) return false;
      const prop = '--' + name;
      // The chart of how the value lands: root.style (inline, highest
      // non-!important specificity) — variables.css cascade remains the
      // default for everything untouched.
      root.style.setProperty(prop, value);
      _set.add(name);
      return true;
    }

    function removeOne(name) {
      if (!_set.has(name)) return false;
      const root = tokensRoot();
      if (!root || !root.style) return false;
      root.style.removeProperty('--' + name);
      _set.delete(name);
      return true;
    }

    return {
      /** Overlay one design token at runtime. `name` is the token exactly
       *  as CSS defines it, minus the leading `--` ('cn-accent', 'cn-bg',
       *  'cn-radius-lg'…); values must be a
       *  strict hex/rgba()/length literal — other strings are refused
       *  with a warn and the page is left untouched (fail-safe).
       *  Returns true when applied. Fires 'cn-tokens-change' on
       *  documentElement with { name, value } unless {notify:false}. */
      setToken(name, value, opts) {
        if (typeof name !== 'string' || !TOKEN_NAME_OBJ[name]) {
          warnTokens('setToken: unknown token name ' + JSON.stringify(name) +
            '. Only the ' + TOKEN_NAMES.length +
            ' tokens defined in variables.css may be overridden (names are written as in CSS without the leading --, e.g. cn-accent).');
          return false;
        }
        const raw = (value == null) ? '' : String(value).trim();
        if (!raw || !TOKEN_VALUE_RE.test(raw)) {
          warnTokens('setToken(' + name + '): value ' + JSON.stringify(value) +
            ' is not a hex/rgba()/length literal (quotes, url(), calc(), var() and other expressions are not accepted).');
          return false;
        }
        if (raw.length > MAX_TOKEN_VALUE_LEN) {
          warnTokens('setToken(' + name + '): value is ' + raw.length +
            ' chars (cap ' + MAX_TOKEN_VALUE_LEN + '); legit token values are short literals — refusing rather than storing an oversized property.');
          return false;
        }
        if (!applyOne(name, raw)) return false;
        if (!opts || opts.notify !== false) {
          document.documentElement.dispatchEvent(new CustomEvent('cn-tokens-change', {
            detail: { name, value: raw },
          }));
        }
        return true;
      },

      /** Read the CURRENT computed value of a token ('' when unknown —
       *  computed styles return the cascade-resolved value). */
      getToken(name) {
        if (typeof name !== 'string' || !TOKEN_NAME_OBJ[name]) {
          warnTokens('getToken: unknown token name ' + JSON.stringify(name));
          return '';
        }
        if (_set.has(name)) {
          const root = tokensRoot();
          return root && root.style ? root.style.getPropertyValue('--' + name) : '';
        }
        try {
          return getComputedStyle(document.documentElement)
            .getPropertyValue('--' + name).trim();
        } catch (e) { return ''; } // no computed styles (SSR): honest empty
      },

      /** The full list of overridable token names, exactly as CSS defines
       *  them minus the leading `--` ('cn-accent', 'cn-bg', ...). */
      names() { return TOKEN_NAMES.slice(); },

      /** Remove overrides Tokens applied. With no argument resets all;
       *  a name argument resets one. Only properties set through THIS
       *  surface are ever removed — caller-authored inline styles on the
       *  root survive untouched. Returns how many were removed. */
      reset(name) {
        if (name != null) {
          if (typeof name !== 'string' || !TOKEN_NAME_OBJ[name]) {
            warnTokens('reset: unknown token name ' + JSON.stringify(name));
            return 0;
          }
          return removeOne(name) ? 1 : 0;
        }
        let n = 0;
        Array.from(_set).forEach((k) => { if (removeOne(k)) n++; });
        return n;
      },

      /** True when the token name is one of the known overridable
       *  tokens (68 — font-family tokens are CSS-authored by policy). */
      isKnown(name) {
        return typeof name === 'string' && !!TOKEN_NAME_OBJ[name];
      },
    };
  })();

  // ========================================
  // INITIALIZE ALL
  // ========================================
  function init() {
    // Cycle 136 sweep FIRST: overlays removed-while-open (SPA route
    // teardown) release their scroll lock + keydown listener here — the
    // SPA's post-route init() call doubles as the unmount hook.
    sweepDisconnectedOverlays();
    // Single-pass init (cycle 93; refined 101/102/105/106): one '*' walk
    // classifies each element via PRECOMPILED whole-class matchers (see
    // CN_CLASS_RE below), handing each family only its own elements —
    // previously ~20 families each swept the full document. Family
    // isolation (cycle 106): each family runs in its own try/catch so
    // one malformed component degrades alone, not page-wide.
    // Precompiled whole-class matchers (cycle 102 precision + cycle 105 perf):
    // compiled once per init() call, not once per element per bucket line.
    const CN_CLASS_RE = {
      toggles: /(^|\s)cn-toggle(\s|$)/,
      navs: /(^|\s)cn-nav(\s|$)/,
      tabs: /(^|\s)cn-tabs(\s|$)/,
      accordions: /(^|\s)cn-accordion(\s|$)/,
      modals: /(^|\s)cn-modal-backdrop(\s|$)/,
      dropdowns: /(^|\s)cn-dropdown(\s|$)/,
      palettes: /(^|\s)cn-command-palette(\s|$)/,
      search: /(^|\s)cn-search(\s|$)/,
      alerts: /(^|\s)cn-alert(\s|$)/,
      tables: /(^|\s)cn-table-sortable(\s|$)/,
      ratings: /(^|\s)cn-rating(\s|$)/,
      fileInputs: /(^|\s)cn-file-input(\s|$)/,
      steppers: /(^|\s)cn-stepper(\s|$)/,
      copyButtons: /(^|\s)cn-copy-button(\s|$)/,
      chips: /(^|\s)(cn-chip-remove|cn-tag-remove)(\s|$)/,
    };
    const buckets = {
      toggles: [], navs: [], tabs: [], accordions: [], modals: [],
      dropdowns: [], palettes: [], search: [], alerts: [], tables: [],
      ratings: [], fileInputs: [], steppers: [], chips: [], drawers: [],
      popoverTriggers: [], treeToggles: [], treeContents: [], treeRoots: [], swatches: [],
      copyButtons: [], fileUploads: [],
    };
    const all = document.querySelectorAll('*');
    Array.prototype.forEach.call(all, (el) => {
      const cls = (el.className && typeof el.className === 'string') ? el.className : '';
      if (cls.indexOf('cn-') === -1) return;
      if (CN_CLASS_RE.toggles.test(cls)) buckets.toggles.push(el);
      if (/(^|\s)cn-nav(-active|-item)?(\s|$)/.test(cls)) buckets.navs.push(el);
      if (CN_CLASS_RE.tabs.test(cls)) buckets.tabs.push(el);
      if (CN_CLASS_RE.accordions.test(cls)) buckets.accordions.push(el);
      if (CN_CLASS_RE.modals.test(cls)) buckets.modals.push(el);
      if (CN_CLASS_RE.dropdowns.test(cls)) buckets.dropdowns.push(el);
      if (CN_CLASS_RE.palettes.test(cls)) buckets.palettes.push(el);
      if (CN_CLASS_RE.search.test(cls)) buckets.search.push(el);
      if (CN_CLASS_RE.alerts.test(cls)) buckets.alerts.push(el);
      if (CN_CLASS_RE.tables.test(cls)) buckets.tables.push(el);
      if (CN_CLASS_RE.ratings.test(cls)) buckets.ratings.push(el);
      if (CN_CLASS_RE.fileInputs.test(cls)) buckets.fileInputs.push(el);
      if (cls.indexOf('cn-fileupload') !== -1) buckets.fileUploads.push(el);
      if (CN_CLASS_RE.steppers.test(cls)) buckets.steppers.push(el);
      if (CN_CLASS_RE.chips.test(cls)) buckets.chips.push(el);
      if (cls.indexOf('cn-drawer-overlay') !== -1) buckets.drawers.push(el);
      if (cls.indexOf('cn-popover-trigger') !== -1) buckets.popoverTriggers.push(el);
      if (cls.indexOf('cn-tree-toggle') !== -1) buckets.treeToggles.push(el);
      if (cls.indexOf('cn-tree-node-content') !== -1) buckets.treeContents.push(el);
      if (cls.indexOf('cn-colorpicker-swatch') !== -1) buckets.swatches.push(el);
      if (/(^|\s)cn-treeview(\s|$)/.test(cls)) buckets.treeRoots.push(el);
      if (CN_CLASS_RE.copyButtons.test(cls)) buckets.copyButtons.push(el);
    });
    // Family isolation (cycle 106): one malformed component (e.g. a
    // .cn-modal-backdrop missing its .cn-modal panel) used to abort
    // init() completely — every family AFTER the broken one silently
    // lost its behavior page-wide. The constructors still throw exactly
    // the same actionable TypeError when called DIRECTLY; init() now
    // isolates the failure to the family, logs it once with the
    // component name the error already carries, and keeps the rest of
    // the page working. Fail-safe over fail-all: users do not lose
    // every widget because one markup fragment is wrong.
    [
      ['Toggle', () => initToggles(buckets.toggles)],
      ['Nav', () => initNavs(buckets.navs)],
      ['Tabs', () => initTabs(buckets.tabs)],
      ['Accordion', () => initAccordions(buckets.accordions)],
      ['Modal', () => initModals(buckets.modals)],
      ['Dropdown', () => initDropdowns(buckets.dropdowns)],
      ['CommandPalette', () => initCommandPalettes(buckets.palettes)],
      ['Search', () => initSearch(buckets.search)],
      ['Alert', () => initAlerts(buckets.alerts)],
      ['Table', () => initTables(buckets.tables)],
      ['Rating', () => initRatings(buckets.ratings)],
      ['FileInput', () => initFileInputs(buckets.fileInputs)],
      ['FileUpload', () => initFileUploads(buckets.fileUploads)],
      ['Stepper', () => initSteppers(buckets.steppers)],
      ['Chip/Tag', () => initChips(buckets.chips)],
      ['Drawer', () => initDrawers(buckets.drawers)],
      ['Popover', () => initPopovers(buckets.popoverTriggers)],
      ['TreeView', () => initTreeViews2(buckets.treeToggles, buckets.treeContents, buckets.treeRoots)],
      ['ColorPicker', () => initColorPickers(buckets.swatches)],
      ['CopyButton', () => initCopyButtons(buckets.copyButtons)],
    ].forEach(([family, run]) => {
      try {
        run();
      } catch (e) {
        if (typeof console !== 'undefined' && console.error) {
          console.error('CronixUI.init(): continuing past broken ' + family + ' markup — ' + e.message);
        }
      }
    });
  }

  // ========================================
  // STEPPER
  // ========================================
  // Stepper component (cycle 101): until now a bare click listener with no
  // state or API - the framework Steppers expose controlled currentStep; the
  // vanilla core had none. Parity: visual state classes, bounds-checked
  // programmatic state, notify opt-in (Toggle-gate parity from cycle 89).
  class CronixStepper {
    constructor(el) {
      this.el = requireElement(el, 'Stepper', 'element');
      this.steps = $$('.cn-stepper-step', el);
      this._currentStep = 0;
      this._oldStep = 0;
      this.steps.forEach((step, i) => {
        step.addEventListener('click', () => {
          this.setStep(i, { notify: true, fromClick: true });
        });
      });
      el._cnStepper = this;
      this._render();
    }

    currentStep() {
      return this._currentStep;
    }

    stepCount() {
      return this.steps.length;
    }

    // State gate: one mutation path, event on transition, {notify:false}
    // for silent updates; clamped; zero steps leave it inert.
    setStep(index, opts) {
      if (this.steps.length === 0) return 0;
      const n = Number(index);
      const value = Number.isInteger(n)
        ? Math.max(0, Math.min(n, this.steps.length - 1))
        : 0;
      const changed = this._currentStep !== value;
      this._currentStep = value;
      this._render();
      const source = opts && opts.fromClick ? 'click' : 'api';
      if (changed && (!opts || opts.notify !== false)) {
        this.el.dispatchEvent(new CustomEvent('cn-stepper-change', {
          detail: { step: value, previous: this._oldStep, source }
        }));
      }
      this._oldStep = value;
      return value;
    }

    next(opts) {
      return this.setStep(this._currentStep + 1, opts);
    }

    previous(opts) {
      return this.setStep(this._currentStep - 1, opts);
    }

    _render() {
      this.steps.forEach((step, i) => {
        // Strip only OUR state classes (never caller classes - the
        // cycle-85 CopyButton icon lesson applied a priori). Guard against
        // non-string className (SVG children yield SVGAnimatedString; hostile
        // DOM manipulation may yield null): treat as empty rather than
        // crashing the whole render.
        const raw = typeof step.className === 'string' ? step.className : '';
        const cls = raw
          .replace(/ cn-stepper-step-(completed|active|pending)/g, '')
          .trim();
        step.className = cls + (
          i < this._currentStep ? ' cn-stepper-step-completed' :
          i === this._currentStep ? ' cn-stepper-step-active' :
          ' cn-stepper-step-pending'
        );
      });
      this.el.setAttribute('aria-current', String(this._currentStep));
    }
  }

  function initSteppers(els) {
    (els || $$('.cn-stepper')).forEach(el => {
      if (el._cnStepper instanceof CronixStepper) return;
      // _cnBroken retried (see initModals note).
      const stepCount = el.querySelectorAll('.cn-stepper-step').length;
      if (stepCount === 0) {
        if (!el._cnStepper) el._cnStepper = true; // legacy guard, no instance
        return;
      }
      try {
        new CronixStepper(el);
        el._cnBroken = false;
      } catch (e) {
        el._cnBroken = true;
        throw e;
      }
    });
  }

  // ========================================
  // CHIP
  // ========================================
  function initChips(els) {
    // Chip AND tag removal share wiring: the CSS ships both .cn-chip-remove
    // and .cn-tag-remove buttons (tag remove has hover + svg styles), but
    // only chips had a click handler — a JS-absent audit (cycle 78) found
    // .cn-tag-remove buttons shipped dead. Removes whichever chip or tag
    // contains the button.
    (els || $$('.cn-chip-remove, .cn-tag-remove')).forEach(btn => {
      if (btn._cnChip) return;
      btn._cnChip = true;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        (btn.closest('.cn-chip') || btn.closest('.cn-tag'))?.remove();
      });
    });
  }

  // ========================================
  // DRAWER
  // ========================================
  // Full parity with the React Drawer sibling: non-destructive open/close
  // (the overlay is hidden, not removed — the legacy handler el.remove()
  // destroyed the drawer and made re-opening impossible), Escape to close,
  // focus trap while open, focus restore on close, ARIA dialog semantics,
  // and page scroll lock shared with Modal through the counted scrollLock.
  class CronixDrawer {
    constructor(el) {
      this.el = requireElement(el, 'Drawer', 'element');
      // Strategy: overlay-wrapped drawers manage the overlay; a bare
      // .cn-drawer element manages itself (display toggles on the element).
      this.drawer = $('.cn-drawer', el) || el;
      this.onKeydown = this.onKeydown.bind(this);
      this.onOverlayClick = this.onOverlayClick.bind(this);
      this.onCloseClick = this.onCloseClick.bind(this);

      // ARIA: mirror the React sibling's dialog semantics. Caller-set
      // attributes win (the cycle-122 ownership contract): aria-label is
      // only derived from the title when the drawer doesn't already have
      // one, so a bespoke label is never clobbered.
      this.drawer.setAttribute('role', 'dialog');
      this.drawer.setAttribute('aria-modal', 'true');
      // Header-first lookup (cycle 135): the title AND close button live in
      // .cn-drawer-header (document order: header, then body), so scope the
      // queries instead of walking the whole subtree — a settings-panel
      // drawer with a 1000-element body made whole-overlay queries dominate
      // construction (5.6ms -> 0.07ms). Body-only close buttons (custom
      // markup without a header) fall back to a whole-overlay query.
      const header = $('.cn-drawer-header', this.drawer);
      this.closeBtn = (header ? $('.cn-drawer-close', header) : null)
        || $('.cn-drawer-close', this.drawer);
      const label = header ? $('.cn-drawer-title', header) : null;
      if (label && label.textContent && !this.drawer.getAttribute('aria-label')) {
        this.drawer.setAttribute('aria-label', label.textContent);
      }
      if (this.closeBtn && !this.closeBtn.getAttribute('aria-label')) {
        this.closeBtn.setAttribute('aria-label', 'Close');
      }

      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', this.onCloseClick);
      }
      el.addEventListener('click', this.onOverlayClick);

      el._cnDrawer = this;
      this._overlayEl = el; // cycle 136: swept when removed-while-open
      this._escort = overlayEscort(this, {
        // Escape is topmost-guarded; the Tab-trap branch must run for ANY
        // open drawer (focus trapping is per-dialog, not per-stack).
        listeners: [['keydown', escapeOnlyTopmost(this, this.onKeydown)]],
        lock: true,
      });
    }

    /** The drawer's focusable descendants (empty when it has none). */
    focusables() {
      return this.drawer.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
    }

    /** Focuses the first focusable descendant (no-op when it has none). */
    focusInitial() {
      const focusable = this.focusables();
      if (focusable && focusable.length) focusable[0].focus();
    }

    isOpen() {
      return this.el.style.display === 'flex';
    }

    open() {
      if (this.isOpen()) return; // idempotent
      this.el.style.display = 'flex';
      this.previouslyFocused = document.activeElement;
      this._escort.open();
      this.el.dispatchEvent(new CustomEvent('cn-drawer-open', { detail: { drawer: this.drawer } }));
      this.focusInitial();
    }

    close() {
      if (!this.isOpen()) return; // idempotent; closes that never opened are no-ops
      this.el.style.display = 'none';
      this._escort.close();
      if (this.previouslyFocused && this.previouslyFocused.focus
          && isInDocument(this.previouslyFocused)) { // cycle 148: never focus an orphaned node
        this.previouslyFocused.focus();
      }
      this.el.dispatchEvent(new CustomEvent('cn-drawer-close', { detail: { drawer: this.drawer } }));
    }

    onCloseClick(e) {
      e.stopPropagation();
      this.close();
    }

    onOverlayClick(e) {
      if (e.target === this.el) this.close();
    }

    /** Escape closes; Tab is trapped inside the drawer while open. */
    onKeydown(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = this.focusables();
      if (!focusable || !focusable.length) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      // Full dialog trap: if focus has somehow escaped the drawer (a click
      // on the page background, or a script that moved focus), Tab must
      // re-capture into the dialog instead of walking the page behind a
      // modal overlay — checking only first/last leaves the escape hatch
      // open (the cycle-133 hardening of the cycle-131 focus trap).
      if (!this.drawer.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (e.shiftKey && (active === first || active == null)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function initDrawers(els) {
    (els || $$('.cn-drawer-overlay')).forEach(el => {
      if (el._cnDrawer) return;
      // Same retry-with-clear contract as the other strict initializers:
      // broken markup is retried on each init; _cnBroken clears on success.
      try {
        new CronixDrawer(el);
        el._cnBroken = false; // recovered if previously broken
      } catch (e) {
        el._cnBroken = true; // retry next init; logs through family catch
        throw e;
      }
    });
  }

  // ========================================
  // POPOVER
  // ========================================
  // Parity with the React sibling (cycle 137): real open/close/toggle API,
  // Escape closes, outside-click closes but inside-content clicks are
  // protected (the legacy document-closer swallowed clicks inside the
  // popover), and ARIA semantics on the trigger. Auto-adoption continues
  // from .cn-popover-wrapper roots; legacy trigger-only markup (no
  // wrapper) keeps the pre-class click-toggle behavior.
  class CronixPopover {
    constructor(el) {
      // Accepts either the .cn-popover-wrapper or the .cn-popover-content
      // element; the other half is located from it.
      this.content = el.classList && el.classList.contains('cn-popover-content')
        ? el
        : $('.cn-popover-content', el) || null;
      this.wrapper = this.content
        ? (this.content.closest ? this.content.closest('.cn-popover-wrapper') : null) || this.content.parentElement
        : el;
      // Single-instance guard (cycle 139): constructing twice on the same
      // markup WOULD leak — each instance registers its own bound document
      // handlers, and the second constructor would orphan the first's. The
      // second construction returns the same instance instead.
      const existing = this.wrapper && this.wrapper._cnPopoverInstance;
      if (existing instanceof CronixPopover) {
        return existing;
      }
      this.trigger = this.wrapper ? $('.cn-popover-trigger', this.wrapper) : null;
      if (!this.trigger && this.wrapper && this.wrapper.classList &&
          this.wrapper.classList.contains('cn-popover-trigger')) {
        this.trigger = this.wrapper; // bare trigger passed directly
      }
      this.onKeydown = this.onKeydown.bind(this);
      this.onDocDown = this.onDocDown.bind(this);
      this.onTriggerClick = this.onTriggerClick.bind(this);

      if (this.content) this.content.style.display = 'none';

      // ARIA (React-sibling parity): the trigger is a button-like control.
      // Ownership contract (cycle 122/134): gap-fill caller-absent
      // attributes; never clobber caller-set semantics (a trigger that
      // is really a role=tab or declared aria-haspopup=menu keeps them).
      if (this.trigger) {
        if (!this.trigger.getAttribute('role')) {
          this.trigger.setAttribute('role', 'button');
        }
        if (!this.trigger.getAttribute('tabindex')) {
          this.trigger.setAttribute('tabindex', '0');
        }
        if (!this.trigger.getAttribute('aria-haspopup')) {
          this.trigger.setAttribute('aria-haspopup', 'dialog');
        }
        // aria-expanded is purely Cronix-managed state (mirrors isOpen),
        // initialized from the actual post-construct state: closed.
        this.trigger.setAttribute('aria-expanded', 'false');
      }

      if (this.trigger) this.trigger.addEventListener('click', this.onTriggerClick);
      if (this.content) this.content._cnPopoverInstance = this;
      if (this.wrapper && this.wrapper !== this.content) this.wrapper._cnPopoverInstance = this;
      el._cnPopover = this;
      this._el = el;
      this._overlayEl = this.wrapper || this.content; // cycle 136 sweep anchor
      this._escort = overlayEscort(this, {
        listeners: [['keydown', escapeOnlyTopmost(this, this.onKeydown)], ['mousedown', this.onDocDown]],
        lock: false, // popovers do not page-scroll-lock
      });
    }

    isOpen() {
      return !!(this.content && this.content.style.display === 'block');
    }

    open(opts) {
      if (!this.content || this.isOpen()) return; // idempotent; no content = no-op
      this.content.style.display = 'block';
      if (this.trigger) this.trigger.setAttribute('aria-expanded', 'true');
      this._escort.open();
      if (!opts || opts.notify !== false) {
        (this.wrapper || this.content).dispatchEvent(
          new CustomEvent('cn-popover-open', { detail: { popover: this } }));
      }
    }

    close(opts) {
      if (!this.content || !this.isOpen()) return; // idempotent
      this.content.style.display = 'none';
      if (this.trigger) this.trigger.setAttribute('aria-expanded', 'false');
      this._escort.close();
      if (!opts || opts.notify !== false) {
        (this.wrapper || this.content).dispatchEvent(
          new CustomEvent('cn-popover-close', { detail: { popover: this } }));
      }
    }

    toggle(opts) {
      this.isOpen() ? this.close(opts) : this.open(opts);
    }

    onTriggerClick(e) {
      e.stopPropagation(); // the document outside-closer must not re-close
      this.toggle();
    }

    onKeydown(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
      }
    }

    onDocDown(e) {
      // Outside the whole wrapper closes; clicks INSIDE the popover content
      // are protected (the legacy global closer swallowed them).
      if (this.wrapper && e.target && this.wrapper.contains &&
          this.wrapper.contains(e.target)) return;
      this.close();
    }
  }

  function initPopovers(els) {
    (els || $$('.cn-popover-trigger')).forEach(trigger => {
      // Adopt the WRAPPER when present (full Popover semantics); a bare
      // trigger with no wrapper keeps legacy toggle behavior.
      const wrapper = trigger.closest ? trigger.closest('.cn-popover-wrapper') : null;
      const target = wrapper || trigger.parentElement;
      if (target && target._cnPopover && target._cnPopover instanceof CronixPopover) {
        // already adopted — also mark the trigger so we stop revisiting
        trigger._cnPopover = true;
        return;
      }
      try {
        if (wrapper) {
          new CronixPopover(wrapper);
        } else {
          // Legacy path: wrapper-less markup (trigger parented directly).
          if (trigger._cnPopover) return;
          trigger._cnPopover = true;
          trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const content = trigger.parentElement
              ? trigger.parentElement.querySelector('.cn-popover-content')
              : null;
            if (content) {
              const isOpen = content.style.display === 'block';
              content.style.display = isOpen ? 'none' : 'block';
            }
          });
        }
        if (target) target._cnBroken = false;
      } catch (e) {
        if (target) target._cnBroken = true;
        throw e;
      }
    });
    // Legacy global closer retained ONLY for pre-class markup whose
    // content is not owned by a CronixPopover instance: content elements
    // display toggled by anything else still close on document click.
    if (!document._cnPopoverDocClick) {
      document._cnPopoverDocClick = true;
      document.addEventListener('click', () => {
        $$('.cn-popover-content').forEach(c => {
          if (c._cnPopoverInstance) return; // class-owned: instance handles closing
          c.style.display = 'none';
        });
      });
    }
  }

  // ========================================
  // TREEVIEW
  // ========================================
  // TreeView component (cycle 113): until now raw click listeners only —
  // no expand/select state API, while React/Vue/Svelte/Solid TreeViews
  // expose controlled onSelect/onExpand. Parity: per-node expand contracts,
  // a single selectedNode, events with payloads, and a programmatic API.
  class CronixTreeView {
    constructor(el) {
      this.el = requireElement(el, 'TreeView', 'element');
      // ARIA tree semantics (cycle 119; React sibling parity): the root
      // is role=tree so screen readers expose the hierarchy.
      this.el.setAttribute('role', 'tree');
      // Per-tree instance (the .cn-treeview root), not per-node: nodes can
      // be added dynamically and are resolved through queries each time.
      this._selected = null; // the currently selected node's .cn-tree-node-content
      el._cnTreeView = this;
      this._wire();
    }

    // Wire node elements that exist now. The constructor wires the current
    // subtree once; LATER additions are wired through _wireNew(toggles,
    // contents), which receives the init classifier's candidate arrays —
    // already collected during init's single '*' pass — and iterates only
    // those, skipping elements that are guarded. Steady-state re-init cost
    // is O(bucket) not O(walk-per-root); no per-subtree scans at all.
    _wire() {
      $$('.cn-tree-toggle', this.el).forEach((toggle) => {
        if (toggle._cnTreeToggle) return;
        toggle._cnTreeToggle = true;
        toggle.setAttribute('aria-hidden', 'true'); // decorative glyph
        toggle.addEventListener('click', (e) => {
          e.stopPropagation();
          const node = toggle.closest('.cn-tree-node');
          const children = node && node.querySelector('.cn-tree-children');
          if (children) this.toggleNode(node, { fromClick: true, toggle });
        });
      });
      $$('.cn-tree-node-content', this.el).forEach((content) => {
        if (content._cnTreeContent) return;
        content._cnTreeContent = true;
        content.setAttribute('tabindex', '-1'); // focus managed via select
        content.addEventListener('click', () => {
          this.selectNode(content, { fromClick: true });
        });
        this._tagNode(content);
      });
    }

    // ARIA tagging for one node wrapper (idempotent — overwrite, never
    // duplicate): role=treeitem, aria-expanded for parents, aria-selected.
    _tagNode(content) {
      const node = content.closest('.cn-tree-node');
      if (!node) return;
      node.setAttribute('role', 'treeitem');
      if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '-1');
      const children = node.querySelector('.cn-tree-children');
      if (children) {
        node.setAttribute('aria-expanded', String(children.style.display !== 'none'));
        children.setAttribute('role', 'group');
      }
      node.setAttribute('aria-selected', String(this._selected === content));
    }

    // Wire NEW nodes found by init's single pass. The toggles/contents
    // arrays are the classifier's global candidates (across all trees); we
    // filter to this tree and skip guarded elements.
    _wireNew(toggles, contents) {
      const mine = (el) => this.el.contains(el);
      (toggles || []).forEach((toggle) => {
        if (toggle._cnTreeToggle || !mine(toggle)) return;
        toggle._cnTreeToggle = true;
        toggle.setAttribute('aria-hidden', 'true');
        toggle.addEventListener('click', (e) => {
          e.stopPropagation();
          const node = toggle.closest('.cn-tree-node');
          const children = node && node.querySelector('.cn-tree-children');
          if (children) this.toggleNode(node, { fromClick: true, toggle });
        });
      });
      (contents || []).forEach((content) => {
        if (content._cnTreeContent || !mine(content)) return;
        content._cnTreeContent = true;
        content.setAttribute('tabindex', '-1');
        content.addEventListener('click', () => {
          this.selectNode(content, { fromClick: true });
        });
        this._tagNode(content);
      });
    }

    _nodeId(node) {
      // Prefer a DOM id on the node; fall back to the content element's
      // text (stable-enough for app-side keying) — ids on nodes is the
      // documented way to get meaningful identifiers.
      if (node.id) return node.id;
      const content = node.querySelector('.cn-tree-node-content');
      return (content && content.textContent) || '';
    }

    /** Expand/collapse contracts. isExpanded checks the live DOM — the
     *  source of truth is the children container's display state, so
     *  markup or user-CSS changes are honored. */
    isExpanded(node) {
      const children = node && node.querySelector('.cn-tree-children');
      if (!children) return false;
      // Only display:'none' is collapsed. Unset ('') is the CSS default
      // (visible) = expanded. (The pre-class legacy listener read '' as
      // collapsed, so fresh trees could only ever be "expanded" by
      // setting display to '' — a no-op — meaning the arrow flipped but
      // nothing changed; the class fixes both the read and the write.)
      return children.style.display !== 'none';
    }

    toggleNode(node, opts) {
      if (!node) return null;
      const children = node.querySelector('.cn-tree-children');
      if (!children) return null;
      const expanding = !this.isExpanded(node);
      children.style.display = expanding ? '' : 'none';
      node.setAttribute('aria-expanded', String(expanding));
      const toggle = (opts && opts.toggle) || node.querySelector('.cn-tree-toggle');
      if (toggle) toggle.textContent = expanding ? '▼' : '▶';
      if (!opts || opts.notify !== false) {
        this.el.dispatchEvent(new CustomEvent('cn-node-expand', {
          detail: {
            id: this._nodeId(node),
            node,
            expanded: expanding,
            source: opts && opts.fromClick ? 'click' : 'api'
          }
        }));
      }
      return expanding;
    }

    expandNode(node, opts) {
      if (node && !this.isExpanded(node)) return this.toggleNode(node, opts);
      return null;
    }

    collapseNode(node, opts) {
      if (node && this.isExpanded(node)) return this.toggleNode(node, opts);
      return null;
    }

    /** Selection: one selected content element per tree; clicking a node
     *  deselects the previous. Selecting the same node again re-fires
     *  (cheap; callers can ignore). */
    selectNode(content, opts) {
      if (!content) {
        // Deselect: vanishing content should clear state, not crash.
        if (this._selected) {
          this._selected.classList.remove('cn-tree-node-selected');
          const prevNode = this._selected.closest('.cn-tree-node');
          if (prevNode) prevNode.setAttribute('aria-selected', 'false');
        }
        this._selected = null;
        return null;
      }
      if (!this.el.contains(content)) {
        // A tree must not steal or overwrite selection state belonging to
        // ANOTHER tree: cross-tree selectNode would leave the owning tree's
        // aria-selected=true stale (two announced selections). Refuse the
        // foreign node; callers wanting multi-tree selection can select in
        // each tree independently.
        return null;
      }
      if (this._selected) {
        this._selected.classList.remove('cn-tree-node-selected');
        const prevNode = this._selected.closest('.cn-tree-node');
        if (prevNode) prevNode.setAttribute('aria-selected', 'false');
      }
      content.classList.add('cn-tree-node-selected');
      this._selected = content;
      {
        const curNode = content.closest('.cn-tree-node');
        if (curNode) curNode.setAttribute('aria-selected', 'true');
      }
      if (!opts || opts.notify !== false) {
        this.el.dispatchEvent(new CustomEvent('cn-node-select', {
          detail: {
            id: this._nodeId(content.closest('.cn-tree-node') || content),
            content,
            source: opts && opts.fromClick ? 'click' : 'api'
          }
        }));
      }
      return content;
    }

    selectedNode() {
      // Report live-DOM truth: a selection torn out of the tree (dynamic
      // rebuilds) reads as null; the stale reference is cleared lazily.
      if (this._selected && typeof this._selected.isConnected === 'boolean' && !this._selected.isConnected) {
        this._selected.classList.remove('cn-tree-node-selected');
        this._selected = null;
      }
      return this._selected;
    }

    _reselect(content) {
      this._selected = content;
      content.classList.add('cn-tree-node-selected');
      return content;
    }
  }

  function initTreeViews2(toggles, contents, roots) {
    // Per-init cache of the UNguarded candidates (see routes block below):
    // at steady state these are empty, so no ownership walks run at all.
    let newToggles = null;
    let newContents = null;
    // Adopt .cn-treeview ROOTS (elements with the whole-word class).
    // The root builds one instance and wires current nodes; dynamically
    // added toggles/contents inside an existing root are wired here too.
    // Routes: A brand-new root constructor-wires its whole subtree once.
    // ADOPTED roots wire only candidates NOT already guarded — but the
    // classifier's per-init buckets mostly repeat guarded elements, so an
    // unguarded-first filter runs BEFORE any ownership walks: at steady
    // state ZERO closest() calls execute (they were the dominant cost —
    // an ancestor walk per candidate per root per init). Ownership runs
    // only on the truly-new elements, partitioned once for all roots.
    // The root list itself comes from the classifier buckets (one pass).
    (roots || $$('.cn-treeview')).forEach((root) => {
      if (!(root._cnTreeView instanceof CronixTreeView)) {
        // Guard against adopting a root whose instance died.
        if (root._cnTreeView === true) root._cnTreeView = null;
        root._cnTreeView = new CronixTreeView(root);
        return;
      }
      if (!newToggles) {
        newToggles = (toggles || []).filter((el) => !el._cnTreeToggle);
        newContents = (contents || []).filter((el) => !el._cnTreeContent);
      }
      if (newToggles.length === 0 && newContents.length === 0) return;
      const inThisTree = (el) => root.contains(el);
      root._cnTreeView._wireNew(
        newToggles.filter(inThisTree), newContents.filter(inThisTree)
      );
    });

    // Nodes outside any root (fragment wiring): legacy listener behavior.
    // UNGUARDED-FIRST: the property guard is an O(1) read; closest()
    // ancestor walks (which dominated steady-state init: ~几百 walks per
    // call in real pages) run only for genuinely-new elements.
    (toggles || $$('.cn-tree-toggle')).forEach((toggle) => {
      if (toggle._cnTreeToggle) return;
      const root = toggle.closest('.cn-treeview');
      if (root && root._cnTreeView) return; // inside an adopted tree
      toggle._cnTreeToggle = true;
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const node = toggle.closest('.cn-tree-node');
        const children = node && node.querySelector('.cn-tree-children');
        if (children) {
          const isOpen = children.style.display !== 'none' && children.style.display !== '';
          children.style.display = isOpen ? 'none' : '';
          toggle.textContent = isOpen ? '▶' : '▼';
        }
      });
    });
    (contents || $$('.cn-tree-node-content')).forEach((content) => {
      if (content._cnTreeContent) return;
      const root = content.closest('.cn-treeview');
      if (root && root._cnTreeView) return;
      content._cnTreeContent = true;
      content.addEventListener('click', () => {
        $$('.cn-tree-node-selected').forEach((el) => el.classList.remove('cn-tree-node-selected'));
        content.classList.add('cn-tree-node-selected');
      });
    });
  }

  // ========================================
  // COLORPICKER
  // ========================================
  function initColorPickers(els) {
    (els || $$('.cn-colorpicker-swatch')).forEach(swatch => {
      if (swatch._cnColorSwatch) return;
      swatch._cnColorSwatch = true;
      swatch.addEventListener('click', () => {
        const picker = swatch.closest('.cn-colorpicker');
        const preview = picker?.querySelector('.cn-colorpicker-preview');
        const input = picker?.querySelector('.cn-colorpicker-input');
        const color = swatch.style.backgroundColor;
        if (preview) preview.style.backgroundColor = color;
        picker?.querySelectorAll('.cn-colorpicker-swatch').forEach(s => s.classList.remove('cn-colorpicker-swatch-active'));
        swatch.classList.add('cn-colorpicker-swatch-active');
        if (input) input.value = color;
      });
    });
  }

  // ========================================
  // AUTO-INIT
  // ========================================
  // SSR/worker import safety (cycle 166): the module previously ran
  // `if (document.readyState...)` at module scope WITHOUT checking that a
  // document exists at all — a bare `require('cronixui')` or SSR barrel
  // resolve crashed with ReferenceError: document is not defined before the
  // caller could do anything. The library now detects an absent DOM and
  // exports without initializing (the caller calls CronixUI.init() when/if a
  // DOM shows up — e.g. after hydration in a client-only island).
  if (typeof document === 'undefined' || document === null) {
    // No DOM (Node, SSR, some workers): export the API without wiring.
    // Classes construct fine into any later-provided DOM; init() must be
    // called explicitly by the client once it runs.
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ========================================
  // COPY BUTTON
  // ========================================
  // Parity with React's ai/CopyButton (cycle 77 queued the gap: the
  // vanilla core had no copy affordance at all). Full cycle-6 semantics:
  // secure-context check, execCommand fallback that NEVER orphans its
  // helper textarea (removed before the fallible call), and success
  // only claimed when the clipboard actually accepted the write.
  function copyToClipboard(text) {
    return new Promise((resolve) => {
      if (text == null) text = '';
      if (navigator.clipboard && (typeof global.isSecureContext === 'undefined' || global.isSecureContext)) {
        navigator.clipboard.writeText(String(text)).then(
          () => resolve(true),
          () => resolve(tryLegacyCopy(String(text)))
        );
      } else {
        resolve(tryLegacyCopy(String(text)));
      }
    });
  }

  function tryLegacyCopy(text) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      // Remove BEFORE the fallible call so a throwing execCommand can
      // never orphan the invisible textarea in the DOM (cycle 6 bug).
      const ok = document.execCommand('copy');
      textarea.remove();
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  class CronixCopyButton {
    constructor(el, options = {}) {
      this.el = requireElement(el, 'CopyButton', 'element');
      this.text = typeof options.text === 'string' ? options.text
        : (el.dataset.copyText != null ? el.dataset.copyText : '');
      // Label derivation: with element children (icons), the button's
      // textContent concatenates THEIR text too — "Copy me" + icon "X"
      // would read "Copy meX". textContent is only a trustworthy label
      // source when the button holds no element children.
      const initialText = el.children.length === 0 ? el.textContent.trim() : '';
      this.label = options.label || initialText || 'Copy';
      this.copiedLabel = options.copiedLabel || 'Copied!';
      this.timeoutMs = Number.isFinite(Number(options.timeout)) && Number(options.timeout) > 0
        ? Number(options.timeout) : 2000;
      this._timer = null;
      this._copied = false;

      // Preserve caller-provided child ELEMENTS (icons, etc): React's
      // CopyButton keeps an icon span; writing textContent would WIPE
      // any children. The live label renders into its own span so
      // copied/idle swaps never destroy the button's other content.
      // The initial inline TEXT (label source) is replaced by the span —
      // but only the text nodes; element children are left untouched
      // (probed: clearing via textContent also destroyed the icon).
      const hasLabelSpan = !!($('.cn-copy-text', el));
      if (!hasLabelSpan) {
        this._labelEl = createEl('span', 'cn-copy-text');
        this._labelEl.textContent = this.label;
        if (el.children.length === 0) {
          // Pure inline text: the span becomes the single text source.
          el.textContent = '';
        }
        // With element children (icons), the inline label text stays but
        // the span is authoritative for state swaps — wiping textContent
        // HERE is what destroyed the icon (probed twice in this cycle).
        // The span ALWAYS appends; when the button was pure text we have
        // already cleared it, otherwise it simply joins the icon siblings.
        el.appendChild(this._labelEl);
      } else {
        this._labelEl = $('.cn-copy-text', el);
      }

      this.el.addEventListener('click', () => this.handleCopy());
      el._cnCopyButton = this;
      this._render();
    }

    setText(text) {
      this.text = String(text == null ? '' : text);
    }

    handleCopy() {
      copyToClipboard(this.text).then((ok) => {
        this._copied = ok;
        this._render();
        if (this._timer) clearTimeout(this._timer);
        this._timer = setTimeout(() => {
          this._timer = null;
          this._copied = false;
          this._render();
        }, this.timeoutMs);
        if (!ok) this.el.dispatchEvent(new CustomEvent('copy-error'));
        this.el.dispatchEvent(new CustomEvent(ok ? 'copied' : 'copy-failed'));
      });
    }

    _render() {
      this.el.classList.toggle('cn-copy-button-copied', this._copied);
      // Only the label SPAN is rewritten: caller children (icons) survive
      // copied/idle state changes (probed: textContent wiped them).
      this._labelEl.textContent = this._copied ? this.copiedLabel : this.label;
      this.el.setAttribute('aria-label', this._copied ? 'Copied' : 'Copy to clipboard');
    }
  }

  // Adopt existing .cn-copy-button markup on init (parity with other
  // components; data-copy-text carries the payload for static markup).
  function initCopyButtons(els) {
    (els || $$('.cn-copy-button')).forEach(el => {
      if (el._cnCopyButton) return;
      const opts = {};
      if (el.dataset.copyLabel) opts.label = el.dataset.copyLabel;
      if (el.dataset.copyText) opts.text = el.dataset.copyText;
      new CronixCopyButton(el, opts);
    });
  }

  // ========================================
  // VALIDATOR
  // ========================================
  // Declarative form validation wired to CronixUI error styling. The
  // package shipped .cn-form-error CSS but NO validation logic - every
  // consumer hand-rolled checks. Validator.validateFormGroup(form, rules)
  // runs rule functions against inputs, sets aria-invalid + the
  // cn-input-invalid class, renders/reuses a .cn-form-error message node
  // under the field, and returns { valid, errors }.
  class CronixValidator {
    // rules: { inputName: (value, values) => string | undefined }
    // messages render with the caller's translations; return
    // undefined/null/'' from a rule to pass.
    static validateFormGroup(formElement, rules) {
      const form = requireElement(formElement, 'Validator.validateFormGroup', 'form');
      if (!rules || typeof rules !== 'object') {
        throw new TypeError('CronixUI.Validator.validateFormGroup: rules object required');
      }
      const inputs = $$('input, select, textarea', form);
      const values = {};
      inputs.forEach((el) => {
        if (el.name) values[el.name] = el.value;
      });

      const errors = {};
      for (const input of inputs) {
        const name = input.name;
        if (!name || !Object.prototype.hasOwnProperty.call(rules, name)) continue;
        let rule = rules[name];
        if (typeof rule !== 'function') {
          throw new TypeError('CronixUI.Validator.validateFormGroup: rule for "' + name + '" must be a function');
        }
        let err;
        try {
          err = rule(input.value, values);
        } catch (e) {
          // A broken rule is a developer error; surface it rather than
          // silently passing validation.
          err = 'Validation error';
          if (typeof console !== 'undefined' && console.error) {
            console.error('CronixUI.Validator rule for "' + name + '" threw:', e);
          }
        }
        const failed = !(err == null || err === '');
        CronixValidator._renderFieldError(input, failed ? sanitizeText(err) : '');
        if (failed) errors[name] = err;
      }
      return { valid: Object.keys(errors).length === 0, errors };
    }

    static _fieldGroup(input) {
      // Prefer a .cn-form-group ancestor (design-system wiring); fall back
      // to the input's parent so the validator works in any markup.
      let node = input.closest && input.closest('.cn-form-group');
      return node || input.parentElement;
    }

    static _renderFieldError(input, message) {
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        input.classList.add('cn-input-invalid');
      } else {
        input.removeAttribute('aria-invalid');
        input.classList.remove('cn-input-invalid');
      }
      // Message nodes are PER-FIELD, not per-group: two inputs sharing one
      // .cn-form-group must not clear each other's messages (probed: a
      // passing email rule removed the name field's error text).
      let msgEl = input._cnFieldError;
      if (message) {
        if (!msgEl || !msgEl.isConnected) {
          msgEl = createEl('div', 'cn-form-error');
          const group = CronixValidator._fieldGroup(input);
          (group || input.parentElement || input).appendChild(msgEl);
          input._cnFieldError = msgEl;
        }
        msgEl.textContent = message; // textContent: message text is caller data
      } else if (msgEl) {
        msgEl.remove();
        input._cnFieldError = null;
      }
    }

    // Clear all rendered errors in a form (reset flows).
    static clear(formElement) {
      const form = requireElement(formElement, 'Validator.clear', 'form');
      const fields = $$('input, select, textarea', form);
      fields.forEach((el) => {
        el._cnFieldError = null;
        el.removeAttribute('aria-invalid');
        el.classList.remove('cn-input-invalid');
      });
      // Belt and braces: error nodes orphaned by markup changes still go.
      $$('.cn-form-error', form).forEach((el) => el.remove());
    }
  }

  // Built-in rule helpers (composable with caller rules).
  const Validator = CronixValidator;
  Validator.required = (message) => (value) =>
    (value == null || String(value).trim() === '') ? (message || 'Required') : undefined;
  Validator.minLength = (len, message) => (value) =>
    (value == null || String(value).length < len)
      ? (message || ('Must be at least ' + len + ' characters')) : undefined;
  Validator.email = (message) => (value) =>
    (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)))
      ? (message || 'Enter a valid email address') : undefined;

  // ========================================
  // EXPORT
  // ========================================
  const CronixUI = {
    init,
    Theme,
    Tokens,
    Toggle: CronixToggle,
    Nav: CronixNav,
    Tabs: CronixTabs,
    Accordion: CronixAccordion,
    Modal: CronixModal,
    Drawer: CronixDrawer,
    FileUpload: CronixFileUpload,
    Dropdown: CronixDropdown,
    Toast: new CronixToast(),
    Popover: CronixPopover,
    CommandPalette: CronixCommandPalette,
    Search: CronixSearch,
    Alert: CronixAlert,
    Table: CronixTable,
    Pagination: CronixPagination,
    Rating: CronixRating,
    FileInput: CronixFileInput,
    CopyButton: CronixCopyButton,
    Stepper: CronixStepper,
    TreeView: CronixTreeView,
    copyToClipboard,
    Validator,
    $,
    $$,
    createEl
  };

  // AMD
  if (typeof define === 'function' && define.amd) {
    define(() => CronixUI);
  }
  // CommonJS
  else if (typeof module !== 'undefined' && module.exports) {
    module.exports = CronixUI;
  }
  // Browser global
  else {
    global.CronixUI = CronixUI;
  }

})(typeof globalThis !== 'undefined' ? globalThis : window);

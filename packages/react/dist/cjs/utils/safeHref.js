"use strict";
/**
 * URL policy for caller-supplied hrefs.
 *
 * Anchors (Breadcrumbs, Footers, Sidebars, Navs, RAG references) accept
 * caller-provided URLs. A hostile or merely careless value —
 * `javascript:alert(1)`, `vbscript:...`, `data:text/html,...` — must never
 * reach an href attribute: React blocks javascript: URLs itself, but that
 * is a React-layer protection, and the same components ship in Vue,
 * Svelte, and Solid, which have no equivalent. The library enforces its
 * own policy in every framework:
 *
 *   ALLOWED: http:, https:, mailto:, and scheme-relative-or-plain paths
 *            (relative links, hash anchors, "/abs", "#frag")
 *   BLOCKED: every other scheme (javascript:, data:, vbscript:, file:, …)
 *            — rendered as a non-navigating "#" so the anchor is inert but
 *            still visible (silent navigation to attacker JS would be the
 *            exploit; a dead link is merely a bug).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.safeHref = safeHref;
const SAFE_URL_PATTERN = /^(?:(?:https?|mailto):|[/#.]|\.\.\/|$)/i;
function safeHref(url) {
    if (url == null)
        return '#';
    const value = String(url).trim();
    // Any scheme not in the allow-list falls back to '#'.
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) && !SAFE_URL_PATTERN.test(value)) {
        return '#';
    }
    return value || '#';
}
//# sourceMappingURL=safeHref.js.map
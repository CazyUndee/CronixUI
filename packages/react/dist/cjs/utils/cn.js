"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cn = cn;
// Simple class name utility (like clsx/tailwind-merge)
function cn(...classes) {
    return classes.filter(Boolean).join(' ');
}
//# sourceMappingURL=cn.js.map
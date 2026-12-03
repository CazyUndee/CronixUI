/**
 * CronixUIToastProvider tests (cycle 71).
 *
 * useToast() was per-component: two siblings each rendered their own toast
 * list and could not see each other's toasts, and the React family lacked
 * the vanilla core's stack cap (cycle 59). CronixUIToastProvider owns one
 * app-global queue: any child raises toasts on one rendered surface, with
 * the same visible cap (default 4, oldest culled, maxVisible override).
 */
export {};
//# sourceMappingURL=toast-provider.test.d.ts.map
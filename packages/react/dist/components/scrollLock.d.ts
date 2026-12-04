declare function acquireScrollLock(): void;
declare function releaseScrollLock(): void;
/** For tests: inspect or reset the shared lock state. */
export declare const _scrollLockForTests: {
    readonly count: number;
    reset(): void;
};
export { acquireScrollLock, releaseScrollLock };
//# sourceMappingURL=scrollLock.d.ts.map
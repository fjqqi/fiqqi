"use client";

import { useSyncExternalStore } from "react";

function subscribeFinePointer(callback: () => void) {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot(): boolean {
    return (
        window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
        !("ontouchstart" in window)
    );
}

function getFinePointerServerSnapshot(): boolean {
    return false;
}

/**
 * Returns `true` only on devices with a fine mouse/trackpad pointer and no touch screen.
 * Uses `useSyncExternalStore` so it never triggers cascading `useEffect` state updates.
 */
export function useFinePointer(): boolean {
    return useSyncExternalStore(
        subscribeFinePointer,
        getFinePointerSnapshot,
        getFinePointerServerSnapshot
    );
}

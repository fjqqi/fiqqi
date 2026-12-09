"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useFinePointer } from "@/app/lib/useFinePointer";

type CursorMode = "default" | "interactive" | "label" | "hidden";

const INTERACTIVE_SELECTOR =
    'a, button, [role="button"], summary, label[for], [data-cursor-interactive]';
const NATIVE_CURSOR_SELECTOR =
    'input, textarea, select, [contenteditable="true"], [data-cursor="native"]';

/**
 * Brand-specific custom cursor pairing a 1:1 precision center dot
 * with a smoothly interpolated dual-contrast ring and contextual editorial pill.
 *
 * - Zero React state updates on pointer movement (direct transform3d + dataset DOM updates).
 * - Automatically sleeps its rAF loop when idle.
 * - Inert on touch / coarse-pointer devices and respects `prefers-reduced-motion`.
 */
export default function CustomCursor() {
    const isFinePointer = useFinePointer();
    const pathname = usePathname();
    const primaryRef = useRef<HTMLDivElement>(null);
    const ringRef = useRef<HTMLDivElement>(null);
    const pillRef = useRef<HTMLDivElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);

    // Reset stuck contextual label states when navigating between routes
    useEffect(() => {
        const primary = primaryRef.current;
        const ring = ringRef.current;
        const pill = pillRef.current;
        const labelEl = labelRef.current;
        if (!primary || !ring || !pill || !labelEl) return;

        primary.dataset.mode = "default";
        ring.dataset.mode = "default";
        pill.dataset.mode = "default";
        labelEl.textContent = "";
    }, [pathname]);

    useEffect(() => {
        if (!isFinePointer) return;

        const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let prefersReducedMotion = reducedMotionQuery.matches;

        const primary = primaryRef.current;
        const ring = ringRef.current;
        const pill = pillRef.current;
        const labelEl = labelRef.current;
        if (!primary || !ring || !pill || !labelEl) return;

        document.documentElement.classList.add("has-custom-cursor");

        let targetX = -100;
        let targetY = -100;
        let currentX = -100;
        let currentY = -100;
        let hasPosition = false;
        let isVisible = false;
        let isPressed = false;
        let mode: CursorMode = "default";
        let currentLabel = "";
        let rafId = 0;

        const syncVisualState = () => {
            const visible = isVisible && mode !== "hidden";
            const activeMode = visible ? mode : "hidden";
            const pressedStr = isPressed ? "true" : "false";

            primary.dataset.mode = activeMode;
            primary.dataset.pressed = pressedStr;

            ring.dataset.mode = activeMode;
            ring.dataset.pressed = pressedStr;

            pill.dataset.mode = activeMode;
            pill.dataset.pressed = pressedStr;

            if (activeMode === "label") {
                labelEl.textContent = currentLabel;
            }
        };

        const tick = () => {
            const lerp = prefersReducedMotion ? 1 : 0.22;
            const dx = targetX - currentX;
            const dy = targetY - currentY;

            if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
                currentX = targetX;
                currentY = targetY;
                const snap = `translate3d(${currentX}px, ${currentY}px, 0)`;
                ring.style.transform = snap;
                pill.style.transform = snap;
                rafId = 0;
                return;
            }

            currentX += dx * lerp;
            currentY += dy * lerp;
            const pos = `translate3d(${currentX}px, ${currentY}px, 0)`;
            ring.style.transform = pos;
            pill.style.transform = pos;
            rafId = requestAnimationFrame(tick);
        };

        const scheduleTick = () => {
            if (!rafId) {
                rafId = requestAnimationFrame(tick);
            }
        };

        const resolveTarget = (target: EventTarget | null) => {
            if (!(target instanceof Element)) {
                mode = "default";
                currentLabel = "";
                syncVisualState();
                return;
            }

            // Always yield to native cursor inside inputs, textareas, selects, or editable nodes
            if (target.closest(NATIVE_CURSOR_SELECTOR)) {
                mode = "hidden";
                currentLabel = "";
                syncVisualState();
                return;
            }

            // Contextual editorial pill (e.g., VIEW, DRAG, LISTEN, NEXT)
            const labeledEl = target.closest("[data-cursor]");
            const rawLabel = labeledEl?.getAttribute("data-cursor")?.trim() ?? "";
            if (rawLabel && rawLabel !== "native") {
                mode = "label";
                currentLabel = rawLabel;
                syncVisualState();
                return;
            }

            // Standard interactive controls (links, buttons)
            if (target.closest(INTERACTIVE_SELECTOR)) {
                mode = "interactive";
                currentLabel = "";
                syncVisualState();
                return;
            }

            mode = "default";
            currentLabel = "";
            syncVisualState();
        };

        const handlePointerMove = (e: PointerEvent) => {
            if (e.pointerType === "touch") {
                isVisible = false;
                syncVisualState();
                return;
            }

            targetX = e.clientX;
            targetY = e.clientY;

            // Primary asterisk tracks 1:1 with zero latency
            primary.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

            if (!hasPosition) {
                currentX = targetX;
                currentY = targetY;
                const initPos = `translate3d(${currentX}px, ${currentY}px, 0)`;
                ring.style.transform = initPos;
                pill.style.transform = initPos;
                hasPosition = true;
            }

            if (!isVisible) {
                isVisible = true;
                resolveTarget(e.target);
            }

            scheduleTick();
        };

        const handlePointerOver = (e: PointerEvent) => {
            if (e.pointerType === "touch") return;
            resolveTarget(e.target);
        };

        const handlePointerDown = (e: PointerEvent) => {
            if (e.pointerType === "touch") return;
            isPressed = true;
            syncVisualState();
        };

        const handlePointerUp = () => {
            if (!isPressed) return;
            isPressed = false;
            syncVisualState();
        };

        const handleMouseLeaveViewport = () => {
            isVisible = false;
            hasPosition = false;
            isPressed = false;
            syncVisualState();
        };

        const handleMouseEnterViewport = (e: MouseEvent) => {
            targetX = e.clientX;
            targetY = e.clientY;
            currentX = targetX;
            currentY = targetY;
            hasPosition = true;
            isVisible = true;
            const pos = `translate3d(${targetX}px, ${targetY}px, 0)`;
            primary.style.transform = pos;
            ring.style.transform = pos;
            pill.style.transform = pos;
            resolveTarget(e.target);
        };

        const handleWindowBlur = () => {
            isVisible = false;
            hasPosition = false;
            isPressed = false;
            syncVisualState();
        };

        const handleReducedMotionChange = (e: MediaQueryListEvent) => {
            prefersReducedMotion = e.matches;
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("pointerover", handlePointerOver, { passive: true });
        window.addEventListener("pointerdown", handlePointerDown, { passive: true });
        window.addEventListener("pointerup", handlePointerUp, { passive: true });
        window.addEventListener("blur", handleWindowBlur);
        document.documentElement.addEventListener("mouseleave", handleMouseLeaveViewport);
        document.documentElement.addEventListener("mouseenter", handleMouseEnterViewport);
        reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

        return () => {
            document.documentElement.classList.remove("has-custom-cursor");
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerover", handlePointerOver);
            window.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("pointerup", handlePointerUp);
            window.removeEventListener("blur", handleWindowBlur);
            document.documentElement.removeEventListener("mouseleave", handleMouseLeaveViewport);
            document.documentElement.removeEventListener("mouseenter", handleMouseEnterViewport);
            reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [isFinePointer]);

    // Render zero DOM nodes on mobile and touch devices
    if (!isFinePointer) return null;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[9999] hidden md:block overflow-hidden"
        >
            {/* 1:1 Precision Center Dot (dual-contrast rim guarantees legibility over light, green, blue, and dark surfaces) */}
            <div
                ref={primaryRef}
                data-mode="hidden"
                data-pressed="false"
                className="custom-cursor-primary fixed top-0 left-0 will-change-transform"
            >
                <div className="custom-cursor-dot w-[5px] h-[5px] rounded-full bg-neutral-900 dark:bg-white ring-1 ring-white/85 dark:ring-black/75" />
            </div>

            {/* Smooth Dual-Contrast Reticle Ring */}
            <div
                ref={ringRef}
                data-mode="hidden"
                data-pressed="false"
                className="custom-cursor-ring-wrap fixed top-0 left-0 will-change-transform"
            >
                <div className="custom-cursor-ring rounded-full" />
            </div>

            {/* Solid Editorial Contextual Pill */}
            <div
                ref={pillRef}
                data-mode="hidden"
                data-pressed="false"
                className="custom-cursor-pill-wrap fixed top-0 left-0 will-change-transform"
            >
                <div className="custom-cursor-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 border border-white/20 dark:border-black/15 shadow-[0_8px_20px_-4px_rgba(0,0,0,0.35)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-lime-400 dark:bg-primary shrink-0" />
                    <span
                        ref={labelRef}
                        className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] whitespace-nowrap leading-none select-none"
                    />
                </div>
            </div>
        </div>
    );
}

"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import {
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
} from "framer-motion";
import { ArrowUpRightIcon } from "@/app/components/Icons";
import SpotifyCard from "./SpotifyCard";

const PhysicsStickers = dynamic(() => import("./PhysicsStickers"), {
    ssr: false,
});

/** Max card tilt in degrees on each axis. */
const MAX_TILT = 11;
const SPRING = { stiffness: 170, damping: 20, mass: 0.6 };

export default function GreenCard() {
    const shouldReduceMotion = useReducedMotion();
    const containerRef = useRef<HTMLDivElement>(null);

    // Normalized pointer position inside the card, -0.5 (left/top) to 0.5 (right/bottom)
    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const hover = useMotionValue(0);

    const x = useSpring(pointerX, SPRING);
    const y = useSpring(pointerY, SPRING);
    const glareOpacity = useSpring(hover, { stiffness: 120, damping: 20 });

    // Card tilt: the edge nearest the cursor dips away from the viewer
    const rotateY = useTransform(x, [-0.5, 0.5], [-MAX_TILT, MAX_TILT]);
    const rotateX = useTransform(y, [-0.5, 0.5], [MAX_TILT, -MAX_TILT]);

    // Parallax layers: deeper layers move against the cursor, closer ones with it
    const deepX = useTransform(x, [-0.5, 0.5], [18, -18]);
    const deepY = useTransform(y, [-0.5, 0.5], [12, -12]);
    const midX = useTransform(x, [-0.5, 0.5], [-7, 7]);
    const midY = useTransform(y, [-0.5, 0.5], [-5, 5]);
    const nearX = useTransform(x, [-0.5, 0.5], [-11, 11]);
    const nearY = useTransform(y, [-0.5, 0.5], [-8, 8]);

    // Specular glare follows the cursor across the surface
    const glareX = useTransform(x, [-0.5, 0.5], [0, 100]);
    const glareY = useTransform(y, [-0.5, 0.5], [0, 100]);
    const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.2), transparent 55%)`;

    // Track the cursor across the whole viewport (not just over the card),
    // measured from the card's center so it always leans toward where you point.
    useEffect(() => {
        if (shouldReduceMotion) return;

        const clamp = (value: number) => Math.max(-1, Math.min(1, value));

        const handlePointerMove = (e: globalThis.PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const rect = containerRef.current?.getBoundingClientRect();
            if (!rect) return;

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            pointerX.set(clamp((e.clientX - centerX) / (window.innerWidth / 2)) * 0.5);
            pointerY.set(clamp((e.clientY - centerY) / (window.innerHeight / 2)) * 0.5);

            const isOverCard =
                e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom;
            hover.set(isOverCard ? 1 : 0.45);
        };

        const reset = () => {
            pointerX.set(0);
            pointerY.set(0);
            hover.set(0);
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("blur", reset);
        document.documentElement.addEventListener("mouseleave", reset);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("blur", reset);
            document.documentElement.removeEventListener("mouseleave", reset);
        };
    }, [shouldReduceMotion, pointerX, pointerY, hover]);

    return (
        <motion.div
            ref={containerRef}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.9,
                ease: [0.16, 1, 0.3, 1],
                delay: 0.2,
            }}
            style={{ perspective: 1100 }}
            className="relative w-full h-[380px] md:w-[350px] lg:w-[370px] md:h-[460px]"
        >
            {/* Tilting 3D body (no overflow clipping here, or the depth layers would flatten) */}
            <motion.div
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className="relative w-full h-full p-3.5 rounded-[4px] bg-[#2f5109] dark:bg-[#172806] border border-black/15 dark:border-white/12 shadow-[0_26px_50px_-18px_rgba(28,50,5,0.5)] dark:shadow-[0_30px_56px_-16px_rgba(0,0,0,0.8)] flex flex-col justify-between will-change-transform"
            >
                {/* Back surface: clipped to the card, holds the deepest layers */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px]"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(120%_75%_at_50%_0%,rgba(255,255,255,0.09)_0%,transparent_68%)]" />

                    {/* Brand watermark: deepest layer, drifts against the cursor */}
                    <motion.span
                        style={{ x: deepX, y: deepY }}
                        className="select-none absolute top-9 -left-2 text-[7.5rem] md:text-[8.5rem] font-bold tracking-tighter leading-none text-white/[0.07]"
                    >
                        ぴき.
                    </motion.span>

                    {/* Cursor-following glare */}
                    <motion.div
                        style={{ backgroundImage: glare, opacity: glareOpacity }}
                        className="absolute inset-0"
                    />
                </div>

                {/* Caption floats slightly above the surface */}
                <motion.div
                    style={{ x: midX, y: midY, z: 18 }}
                    className="relative flex items-baseline justify-between px-1 pt-0.5 text-white/55 select-none pointer-events-none"
                >
                    <span className="text-[13px] tracking-normal text-white/75">@FJQQI</span>
                    <span className="text-[11px] font-medium tracking-wider">序</span>
                </motion.div>

                {/* Stickers pop out in depth (no x/y offset, so dragging stays under the cursor) */}
                <div
                    className="absolute inset-0"
                    style={{ transform: "translateZ(34px)" }}
                >
                    <PhysicsStickers floorOffset={114} padding={16} />
                </div>

                {/* Dock is the closest layer */}
                <motion.div
                    style={{ x: nearX, y: nearY, z: 46 }}
                    className="relative flex items-stretch gap-2 w-full"
                >
                    <div className="flex-1 min-w-0">
                        <SpotifyCard />
                    </div>

                    <a
                        href="#projects"
                        aria-label="Jump to selected work"
                        className="w-[48px] rounded-[4px] bg-white dark:bg-zinc-900 text-gray-800 dark:text-white border border-black/5 dark:border-white/10 flex items-center justify-center shrink-0 shadow-lg hover:bg-neutral-900 hover:text-white dark:hover:bg-lime-500 dark:hover:text-neutral-950 transition-colors duration-200 group"
                    >
                        <ArrowUpRightIcon className="w-[18px] h-[18px] stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                </motion.div>
            </motion.div>
        </motion.div>
    );
}

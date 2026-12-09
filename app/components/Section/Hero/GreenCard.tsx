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
import { useFinePointer } from "@/app/lib/useFinePointer";
import SpotifyCard from "./SpotifyCard";

const PhysicsStickers = dynamic(() => import("./PhysicsStickers"), {
    ssr: false,
});

/** Max card tilt in degrees on each axis (desktop fine-pointer only). */
const MAX_TILT = 11;
const SPRING = { stiffness: 170, damping: 20, mass: 0.6 };

export default function GreenCard() {
    const shouldReduceMotion = useReducedMotion();
    const isFinePointer = useFinePointer();
    const enable3D = isFinePointer && !shouldReduceMotion;
    const containerRef = useRef<HTMLDivElement>(null);

    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const hover = useMotionValue(0);

    const x = useSpring(pointerX, SPRING);
    const y = useSpring(pointerY, SPRING);
    const glareOpacity = useSpring(hover, { stiffness: 120, damping: 20 });

    const rotateY = useTransform(x, [-0.5, 0.5], [-MAX_TILT, MAX_TILT]);
    const rotateX = useTransform(y, [-0.5, 0.5], [MAX_TILT, -MAX_TILT]);

    const deepX = useTransform(x, [-0.5, 0.5], [18, -18]);
    const deepY = useTransform(y, [-0.5, 0.5], [12, -12]);
    const midX = useTransform(x, [-0.5, 0.5], [-7, 7]);
    const midY = useTransform(y, [-0.5, 0.5], [-5, 5]);
    const nearX = useTransform(x, [-0.5, 0.5], [-11, 11]);
    const nearY = useTransform(y, [-0.5, 0.5], [-8, 8]);

    const glareX = useTransform(x, [-0.5, 0.5], [0, 100]);
    const glareY = useTransform(y, [-0.5, 0.5], [0, 100]);
    const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.2), transparent 55%)`;

    useEffect(() => {
        if (!enable3D) return;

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
    }, [enable3D, pointerX, pointerY, hover]);

    // Fast flat 2D card on mobile & touch devices (eliminates multi-plane preserve-3d GPU compositing on iOS Safari)
    if (!enable3D) {
        return (
            <motion.div
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                className="relative w-full h-[380px] md:w-[350px] lg:w-[370px] md:h-[460px] p-3.5 rounded-[4px] bg-[#2f5109] dark:bg-[#172806] border border-black/15 dark:border-white/12 shadow-[0_12px_28px_-12px_rgba(28,50,5,0.35)] dark:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.7)] flex flex-col justify-between overflow-hidden"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_75%_at_50%_0%,rgba(255,255,255,0.09)_0%,transparent_68%)]"
                />

                <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute top-9 -left-2 text-[7.5rem] md:text-[8.5rem] font-bold tracking-tighter leading-none text-white/[0.07]"
                >
                    ぴき.
                </span>

                <div className="relative z-10 flex items-baseline justify-between px-1 pt-0.5 text-white/55 select-none pointer-events-none">
                    <span className="text-[13px] tracking-normal text-white/75">@FJQQI</span>
                    <span className="text-[11px] font-medium tracking-wider">序</span>
                </div>

                <PhysicsStickers floorOffset={114} padding={16} />

                <div className="relative z-10 flex items-stretch gap-2 w-full">
                    <div className="flex-1 min-w-0">
                        <SpotifyCard />
                    </div>

                    <a
                        href="#projects"
                        aria-label="Jump to selected work"
                        className="w-[48px] rounded-[4px] bg-white dark:bg-zinc-900 text-gray-800 dark:text-white border border-black/5 dark:border-white/10 flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-transform"
                    >
                        <ArrowUpRightIcon className="w-[18px] h-[18px] stroke-[2]" />
                    </a>
                </div>
            </motion.div>
        );
    }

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
            <motion.div
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className="relative w-full h-full p-3.5 rounded-[4px] bg-[#2f5109] dark:bg-[#172806] border border-black/15 dark:border-white/12 shadow-[0_26px_50px_-18px_rgba(28,50,5,0.5)] dark:shadow-[0_30px_56px_-16px_rgba(0,0,0,0.8)] flex flex-col justify-between will-change-transform"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px]"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(120%_75%_at_50%_0%,rgba(255,255,255,0.09)_0%,transparent_68%)]" />

                    <motion.span
                        style={{ x: deepX, y: deepY }}
                        className="select-none absolute top-9 -left-2 text-[7.5rem] md:text-[8.5rem] font-bold tracking-tighter leading-none text-white/[0.07]"
                    >
                        ぴき.
                    </motion.span>

                    <motion.div
                        style={{ backgroundImage: glare, opacity: glareOpacity }}
                        className="absolute inset-0"
                    />
                </div>

                <motion.div
                    style={{ x: midX, y: midY, z: 18 }}
                    className="relative flex items-baseline justify-between px-1 pt-0.5 text-white/55 select-none pointer-events-none"
                >
                    <span className="text-[13px] tracking-normal text-white/75">@FJQQI</span>
                    <span className="text-[11px] font-medium tracking-wider">序</span>
                </motion.div>

                <div
                    className="absolute inset-0"
                    style={{ transform: "translateZ(34px)" }}
                >
                    <PhysicsStickers floorOffset={114} padding={16} />
                </div>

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

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Guwe from "@/public/guwe.webp";
import InteractiveAsterisk from "@/app/components/ui/InteractiveAsterisk";
import { motion, useInView, type Variants } from "framer-motion";

const containerVariants: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.22,
            delayChildren: 0.2,
        },
    },
};

const itemVariants: Variants = {
    hidden: {
        y: "120%",
        opacity: 0,
    },
    visible: {
        y: "0%",
        opacity: 1,
        transition: {
            duration: 1.35,
            ease: [0.16, 1, 0.3, 1],
        },
    },
};

const subtextVariants: Variants = {
    hidden: {
        y: "115%",
        opacity: 0,
    },
    visible: {
        y: "0%",
        opacity: 1,
        transition: {
            duration: 0.85,
            ease: [0.16, 1, 0.3, 1],
        },
    },
};

const DESIGN_FONT_STYLES = [
    {
        id: "serif",
        className: "italic font-serif font-normal tracking-tight",
    },
    {
        id: "blackletter",
        className: "not-italic [font-family:var(--font-blackletter)] font-normal tracking-normal text-[1.04em]",
    },
    {
        id: "script",
        className: "not-italic [font-family:var(--font-script)] font-normal tracking-normal text-[1.02em]",
    },
    {
        id: "pixel",
        className: "not-italic [font-family:var(--font-pixel)] font-bold tracking-tight text-[0.94em]",
    },
] as const;

function CyclingDesignWord() {
    const [fontIndex, setFontIndex] = useState(0);
    const wordRef = useRef<HTMLSpanElement>(null);
    const isInView = useInView(wordRef, { margin: "40px" });

    useEffect(() => {
        if (!isInView) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const interval = setInterval(() => {
            setFontIndex((prev) => (prev + 1) % DESIGN_FONT_STYLES.length);
        }, 700);

        return () => clearInterval(interval);
    }, [isInView]);

    const activeFont = DESIGN_FONT_STYLES[fontIndex];

    return (
        <span
            ref={wordRef}
            onClick={() => setFontIndex((prev) => (prev + 1) % DESIGN_FONT_STYLES.length)}
            className="relative inline-grid place-items-center px-1.5 sm:px-2 py-0.5 -rotate-[1deg] border border-[#3f6212]/70 dark:border-lime-500/75 text-[#3f6212] dark:text-lime-500 select-none cursor-pointer shrink-0"
        >
            {/* 4 Corner Selection Handles (Figma / Illustrator text-box style) */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[3px] -left-[3px] w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] bg-white dark:bg-black border border-[#3f6212] dark:border-lime-500"
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[3px] -right-[3px] w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] bg-white dark:bg-black border border-[#3f6212] dark:border-lime-500"
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[3px] -left-[3px] w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] bg-white dark:bg-black border border-[#3f6212] dark:border-lime-500"
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[3px] -right-[3px] w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] bg-white dark:bg-black border border-[#3f6212] dark:border-lime-500"
            />

            {/* Typography Baseline Guide */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-[18%] h-px bg-[#3f6212]/25 dark:bg-lime-500/25"
            />

            {/* Invisible Sizers across all 4 fonts so the box never shifts horizontally or vertically */}
            {DESIGN_FONT_STYLES.map((style) => (
                <span
                    key={style.id}
                    aria-hidden="true"
                    className={`[grid-area:1/1] invisible pointer-events-none leading-none whitespace-nowrap pr-[0.06em] ${style.className}`}
                >
                    design
                </span>
            ))}

            {/* Live Cycling Word + Blinking Text Caret */}
            <span className="[grid-area:1/1] relative z-10 inline-flex items-baseline leading-none whitespace-nowrap">
                <span className={activeFont.className}>design</span>
                <span
                    aria-hidden="true"
                    className={`inline-block w-[1.5px] h-[0.68em] ml-[0.05em] bg-current self-center motion-reduce:animate-none ${isInView ? "animate-caret-blink" : "opacity-0"}`}
                />
            </span>
        </span>
    );
}

export default function HeroText() {
    const [h1Done, setH1Done] = useState(false);

    const bioCopy = (
        <>
            Hi, I&apos;m <span className="text-primary dark:text-lime-600 font-bold">Fiqqi</span> 🧑‍💻 i love making things for screens.
            sometimes with pixels, sometimes with code
        </>
    );

    return (
        <div>
            {/* Mobile Layout (< md) */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex md:hidden flex-col items-center text-center"
            >
                <h1 className="text-[2.25rem] sm:text-[2.75rem] text-gray-800 dark:text-white tracking-tighter leading-[1.15] font-normal flex flex-col items-center">
                    {/* Line 1: text */}
                    <div className="overflow-hidden pb-1 -mb-1">
                        <motion.span variants={itemVariants} className="block">
                            I bring ideas to life
                        </motion.span>
                    </div>

                    {/* Line 2: avatar pill + through + asterisk */}
                    <div className="overflow-hidden pb-1 -mb-1 mt-2">
                        <motion.div variants={itemVariants} className="flex items-center justify-center gap-2.5">
                            <div className="border border-black dark:border-white rounded-full w-24 h-11 bg-primary overflow-hidden flex items-center justify-center shrink-0">
                                <Image src={Guwe} alt="Fiqqi" width={100} height={100} priority className="text-primary w-full h-full object-cover" />
                            </div>
                            <span>through</span>
                            <div className="border border-black dark:border-white rounded-full w-9 h-9 flex items-center justify-center shrink-0">
                                <InteractiveAsterisk className="w-5 h-5 text-primary dark:text-lime-600" />
                            </div>
                        </motion.div>
                    </div>

                    {/* Line 3: font-cycling "design" + & code. */}
                    <div className="overflow-hidden py-2 -my-1 mt-2 px-2">
                        <motion.div
                            variants={itemVariants}
                            onAnimationComplete={() => setH1Done(true)}
                            className="flex items-center justify-center gap-2"
                        >
                            <CyclingDesignWord />
                            <span>&amp; code.</span>
                        </motion.div>
                    </div>
                </h1>

                {/* Subtext: reveals after h1 animation completes */}
                <div className="overflow-hidden mt-5 pb-1 -mb-1">
                    <motion.h4
                        variants={subtextVariants}
                        initial="hidden"
                        animate={h1Done ? "visible" : "hidden"}
                        className="text-[15px] sm:text-base leading-snug text-gray-800/80 dark:text-white/80 max-w-70"
                    >
                        {bioCopy}
                    </motion.h4>
                </div>
            </motion.div>

            {/* Desktop Layout (>= md) */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="hidden md:block"
            >
                <h1 className="text-[4rem] text-gray-800 dark:text-white tracking-tighter leading-[1.1] font-normal">
                    {/* First line: text + pill */}
                    <div className="overflow-hidden pb-1.5 -mb-1.5">
                        <motion.div variants={itemVariants} className="flex items-center gap-4">
                            <span>I bring ideas to life</span>
                            <div className="border border-black dark:border-white rounded-full w-36 h-16 bg-primary overflow-hidden flex items-center justify-center">
                                <Image src={Guwe} alt="Fiqqi" width={100} height={100} priority className="text-primary w-full h-full object-cover" />
                            </div>
                        </motion.div>
                    </div>

                    {/* Second line: through + asterisk badge + font-cycling "design" + & code. */}
                    <div className="overflow-hidden py-2.5 -my-1.5 mt-2 px-1">
                        <motion.div
                            variants={itemVariants}
                            onAnimationComplete={() => setH1Done(true)}
                            className="flex items-center gap-3 whitespace-nowrap"
                        >
                            <span>through</span>
                            <div className="border border-black dark:border-white rounded-full w-12 h-12 flex items-center justify-center shrink-0">
                                <InteractiveAsterisk className="w-6 h-6 text-primary dark:text-lime-600" />
                            </div>
                            <CyclingDesignWord />
                            <span className="whitespace-nowrap">&amp; code.</span>
                        </motion.div>
                    </div>
                </h1>

                {/* Subtitle: reveals after h1 animation completes */}
                <div className="overflow-hidden mt-6 pb-1 -mb-1 w-9/10">
                    <motion.h4
                        variants={subtextVariants}
                        initial="hidden"
                        animate={h1Done ? "visible" : "hidden"}
                        className="text-lg uppercase text-gray-800/60 dark:text-white/80 tracking-wide"
                    >
                        {bioCopy}
                    </motion.h4>
                </div>
            </motion.div>
        </div>
    );
}

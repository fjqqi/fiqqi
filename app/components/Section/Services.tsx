"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import Pic1 from "@/public/services/1.webp";
import Pic2 from "@/public/services/2.webp";
import Pic3 from "@/public/services/3.webp";
import Pic4 from "@/public/services/4.webp";
import Pic5 from "@/public/services/5.webp";
import Pic6 from "@/public/services/6.webp";
import SecTitle from "../ui/SecTitle";
import { useLanguage } from "@/app/context/LanguageContext";

const SERVICES_EN = [
    {
        title: "Design",
        description:
            "Prototypes and design systems in Figma: grids, typography, component states. Design that can be built without surprises in the markup.",
        tags: ["UI / UX", "DESIGN SYSTEM", "PROTOTYPING"],
    },
    {
        title: "Build",
        description:
            "Production-ready web applications built with Next.js, TypeScript, and clean CSS. Fast, accessible, resilient, and responsive across every device.",
        tags: ["NEXT.JS", "TYPESCRIPT", "TAILWIND CSS"],
    },
    {
        title: "Grow",
        description:
            "Continuous performance audits, Core Web Vitals optimization, and conversion-focused iteration to scale traffic into lasting user engagement.",
        tags: ["SEO & PERFORMANCE", "ANALYTICS", "OPTIMIZATION"],
    },
];

const SERVICES_ID = [
    {
        title: "Design",
        description:
            "Prototipe dan sistem desain di Figma: grid, tipografi, dan status komponen. Desain yang siap diimplementasikan langsung ke kode.",
        tags: ["UI / UX", "DESIGN SYSTEM", "PROTOTYPING"],
    },
    {
        title: "Build",
        description:
            "Aplikasi web siap produksi yang dibangun dengan Next.js, TypeScript, dan CSS bersih. Cepat, tangguh, dan responsif di semua perangkat.",
        tags: ["NEXT.JS", "TYPESCRIPT", "TAILWIND CSS"],
    },
    {
        title: "Grow",
        description:
            "Audit performa berkala, optimasi Core Web Vitals, dan iterasi fokus konversi untuk mengembangkan interaksi pengguna yang berkelanjutan.",
        tags: ["SEO & PERFORMANCE", "ANALYTICS", "OPTIMIZATION"],
    },
];

function subscribeMobileQuery(cb: () => void) {
    const mq = window.matchMedia("(max-width: 767px)");
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
}

function getMobileSnapshot() {
    return window.matchMedia("(max-width: 767px)").matches;
}

function getMobileServerSnapshot() {
    return false;
}

export default function ServicesSection() {
    // =========================================================================
    // HOW THIS STICKY PARALLAX SCROLL WORKS:
    //
    // 1. Desktop Layout:
    //    - Left column (.leftsec) is sticky (`md:sticky md:top-22 md:h-screen`).
    //    - Right column (.rightsec) contains all 6 connected images (each `h-[90vh]`).
    //    - As you scroll down the page, .leftsec stays pinned while the 6 images scroll.
    //
    // 2. Mobile Layout (Sticky Screen Container):
    //    - The section has a scroll track (`h-[350vh] md:h-auto`).
    //    - Inside, a sticky container pins the viewport (`sticky top-20 h-[calc(100dvh-5rem)]`).
    //    - Top 42vh is the image aperture (.rightsec). As you scroll the page, the 6-image
    //      strip glides smoothly upward through the aperture.
    //    - Bottom 58vh is .leftsec, remaining pinned in place with title, description,
    //      tags, and progress bar matching your mobile design.
    //
    // 3. Milestone Detection:
    //    - Progress 0.00 - 0.33: Design (Images 1 & 2)
    //    - Progress 0.33 - 0.66: Build  (Images 3 & 4)
    //    - Progress 0.66 - 1.00: Grow   (Images 5 & 6)
    // =========================================================================

    const { language } = useLanguage();
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const activeIndexRef = useRef(0);
    const isMobile = useSyncExternalStore(
        subscribeMobileQuery,
        getMobileSnapshot,
        getMobileServerSnapshot
    );

    // Track scroll progress across the services section
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    // Update active service only when index actually changes to prevent constant re-renders during mobile scroll
    useMotionValueEvent(scrollYProgress, "change", (latest) => {
        let nextIndex = 0;
        if (latest >= 0.66) {
            nextIndex = 2;
        } else if (latest >= 0.33) {
            nextIndex = 1;
        }

        if (nextIndex !== activeIndexRef.current) {
            activeIndexRef.current = nextIndex;
            setActiveIndex(nextIndex);
        }
    });

    // On mobile, the 6-image reel translates up smoothly as the page scrolls
    // (5 out of 6 intervals = 5/6 = 83.333%)
    const mobileY = useTransform(scrollYProgress, [0, 1], ["0%", "-83.333%"]);

    // Smoothly scroll to the target category
    const scrollToService = (index: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const scrollTop = window.scrollY + rect.top;
        const totalScrollable = containerRef.current.offsetHeight - window.innerHeight;
        const targetScroll = scrollTop + (index / 2) * totalScrollable;
        window.scrollTo({ top: targetScroll, behavior: "smooth" });
    };

    const services = language === "id" ? SERVICES_ID : SERVICES_EN;
    const currentService = services[activeIndex];

    return (
        <div
            ref={containerRef}
            className="relative w-full bg-white dark:bg-black transition-colors h-[240vh] md:h-auto"
        >
            {/* Stable Viewport Sticky Container on mobile (100svh prevents iOS address bar resizing jitter) */}
            <div className="sticky top-20 md:static w-full h-[calc(100svh-5rem)] md:h-auto flex flex-col md:flex-row items-start overflow-hidden md:overflow-visible">
                {/* Content Section (Mobile bottom 58vh, Desktop left sticky column) */}
                <section className="leftsec order-2 md:order-1 md:sticky md:top-22 w-full md:w-1/2 h-[58vh] md:h-screen flex-1 justify-between flex flex-col max-w-7xl mx-auto px-6 sm:px-12 md:px-16 pt-5 md:pt-16 pb-6 md:pb-40 text-gray-800 dark:text-white bg-white dark:bg-black shrink-0">
                    <div className="content pl-0 md:pl-28">
                        <SecTitle
                            number="04"
                            title="What can i help with?"
                            subtitle="四"
                        />
                        <div className="top">
                            <div className="mb-4 md:mb-20">
                                <h1 className="md:text-6xl text-3xl tracking-tighter leading-snug md:leading-tight transition-opacity duration-150">
                                    {currentService.title}
                                </h1>
                                <p className="text-sm md:text-lg mt-2 md:mt-5 tracking-tight transition-opacity duration-150 text-neutral-600 dark:text-neutral-300 line-clamp-3 md:line-clamp-none">
                                    {currentService.description}
                                </p>
                            </div>

                            <ul className="flex flex-wrap gap-2">
                                {currentService.tags.map((tag) => (
                                    <li
                                        key={tag}
                                        className="py-1 px-2.5 md:py-2 md:px-3 flex items-center justify-center font-light tracking-wider gap-1.5 rounded-full border border-gray-500 dark:border-white/80 bg-white dark:bg-zinc-900  cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-xs md:text-sm"
                                    >
                                        {tag}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="footer pl-0 md:pl-28 mt-4 md:mt-0">
                        <div className="scrollProgress flex w-full">
                            <div
                                className={`h-[2px] bg-primary dark:bg-lime-600 transition-[width] duration-300 ${activeIndex === 0 ? "w-1/3" : activeIndex === 1 ? "w-2/3" : "w-full"
                                    }`}
                            ></div>
                            <div className="h-[2px] bg-gray-200 dark:bg-zinc-800 flex-1"></div>
                        </div>

                        <div className="flex justify-between tracking-tighter mt-3 text-xs md:text-base">
                            <button
                                type="button"
                                onClick={() => scrollToService(0)}
                                className={`cursor-pointer transition-colors ${activeIndex === 0
                                    ? " text-primary  dark:text-lime-600"
                                    : "text-neutral-400 hover:text-gray-800 dark:hover:text-white"
                                    }`}
                            >
                                Design
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollToService(1)}
                                className={`cursor-pointer transition-colors ${activeIndex === 1
                                    ? " text-primary  dark:text-lime-600"
                                    : "text-neutral-400 hover:text-gray-800 dark:hover:text-white"
                                    }`}
                            >
                                Build
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollToService(2)}
                                className={`cursor-pointer transition-colors ${activeIndex === 2
                                    ? "text-primary dark:text-lime-600"
                                    : "text-neutral-400 hover:text-gray-800 dark:hover:text-white"
                                    }`}
                            >
                                Grow
                            </button>
                        </div>
                    </div>
                </section>

                {/* Right Column: 6 Images (Mobile top 42vh aperture with continuous scroll, Desktop right 540vh natural scroll) */}
                <section className="rightsec order-1 md:order-2 w-full md:w-1/2 h-[42vh] md:h-auto overflow-hidden md:overflow-visible flex flex-col bg-primary  justify-between max-w-7xl mx-auto text-gray-800 border-b border-black/15 dark:border-white/15 md:border-b-0 shrink-0">
                    <motion.div
                        className="w-full flex flex-col p-4 sm:p-6 md:p-10 pb-12 md:pb-20 gap-4 sm:gap-6 md:gap-10"
                        style={{ y: isMobile ? mobileY : 0 }}
                    >
                        <div className="h-[38vh] sm:h-[40vh] md:h-[90vh] shrink-0 relative w-full rounded-2xl md:rounded-none overflow-hidden shadow-sm md:shadow-none">
                            <Image src={Pic1} alt="Design 1" className="w-full h-full object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                        </div>

                        <div className="h-[38vh] sm:h-[40vh] md:h-[90vh] shrink-0 relative w-full rounded-2xl md:rounded-none overflow-hidden shadow-sm md:shadow-none">
                            <Image src={Pic2} alt="Design 2" className="w-full h-full object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                        </div>

                        <div className="h-[38vh] sm:h-[40vh] md:h-[90vh] shrink-0 relative w-full rounded-2xl md:rounded-none overflow-hidden shadow-sm md:shadow-none">
                            <Image src={Pic3} alt="Build 1" className="w-full h-full object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                        </div>

                        <div className="h-[38vh] sm:h-[40vh] md:h-[90vh] shrink-0 relative w-full rounded-2xl md:rounded-none overflow-hidden shadow-sm md:shadow-none">
                            <Image src={Pic4} alt="Build 2" className="w-full h-full object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                        </div>

                        <div className="h-[38vh] sm:h-[40vh] md:h-[90vh] shrink-0 relative w-full rounded-2xl md:rounded-none overflow-hidden shadow-sm md:shadow-none">
                            <Image src={Pic5} alt="Grow 1" className="w-full h-full object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                        </div>

                        <div className="h-[38vh] sm:h-[40vh] md:h-[90vh] shrink-0 relative w-full rounded-2xl md:rounded-none overflow-hidden shadow-sm md:shadow-none">
                            <Image src={Pic6} alt="Grow 2" className="w-full h-full object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                        </div>
                    </motion.div>
                </section>
            </div>
        </div>
    );
}
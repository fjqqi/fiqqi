"use client";

import { useEffect, useRef } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import SecTitle from "../ui/SecTitle";
import { useLanguage } from "@/app/context/LanguageContext";

const PARAGRAPH_EN =
    "I help brands grow online through thoughtful design and seamless digital experiences that look great, feel intuitive, and put people first—turning ideas into meaningful products that connect with people and make everyday interactions feel effortless.";

const PARAGRAPH_ID =
    "Aku bantu brand berkembang di dunia digital lewat desain yang matang dan pengalaman digital yang menarik, mudah digunakan, dan mengutamakan kenyamanan pengguna—mengubah ide menjadi produk digital yang bermakna dan terasa nyaman digunakan sehari-hari.";

export default function ApproachSection() {
    const { language } = useLanguage();
    const containerRef = useRef<HTMLDivElement>(null);
    const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start 0.85", "start 0.35"],
    });

    const paragraph = language === "id" ? PARAGRAPH_ID : PARAGRAPH_EN;
    const words = paragraph.split(" ");
    const step = 1 / words.length;

    const applyProgress = (latest: number) => {
        const len = words.length;
        for (let i = 0; i < len; i++) {
            const el = wordRefs.current[i];
            if (!el) continue;
            const start = i * step;
            const end = Math.min(1, start + step * 1.5);
            const t = end > start ? Math.max(0, Math.min(1, (latest - start) / (end - start))) : 1;
            el.style.opacity = String(0.2 + t * 0.8);
        }
    };

    // Single scroll listener updates word opacities directly (replaces 42 separate useTransform hooks)
    useMotionValueEvent(scrollYProgress, "change", applyProgress);

    useEffect(() => {
        applyProgress(scrollYProgress.get());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [language]);

    return (
        <div id="approach" className="w-full bg-gray-100 dark:bg-zinc-900 transition-colors">
            <section className="w-full max-w-7xl mx-auto px-6 sm:px-12 md:px-16 py-20 text-gray-800 dark:text-white">
                <SecTitle
                    number="01"
                    title="Approach"
                    subtitle="いち"
                />

                <div
                    ref={containerRef}
                    className="md:text-5xl w-9/10 text-xl tracking-tighter font-light leading-snug md:leading-tight"
                >
                    {words.map((word, i) => (
                        <span
                            key={`${language}-${i}`}
                            ref={(el) => {
                                wordRefs.current[i] = el;
                            }}
                            style={{ opacity: 0.2 }}
                            className="inline-block mr-[0.25em] last:mr-0 text-gray-800 dark:text-white"
                        >
                            {word}
                        </span>
                    ))}
                </div>
            </section>
        </div>
    );
}

"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowUpRightIcon } from "@/app/components/Icons";
import SpotifyCard from "./SpotifyCard";

const PhysicsStickers = dynamic(() => import("./PhysicsStickers"), {
    ssr: false,
});

export default function GreenCard() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.9,
                ease: [0.16, 1, 0.3, 1],
                delay: 0.2,
            }}
            className="relative w-full h-[380px] md:w-[350px] lg:w-[370px] md:h-[460px] p-3.5 rounded-[4px] bg-[#2f5109] dark:bg-[#172806] border border-black/15 dark:border-white/12 shadow-[0_14px_34px_-14px_rgba(28,50,5,0.32)] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)] flex flex-col justify-between overflow-hidden"
        >
            {/* Soft natural top light falloff */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_75%_at_50%_0%,rgba(255,255,255,0.09)_0%,transparent_68%)] z-0"
            />

            {/* Quiet brand watermark tying into the Footer's oversized wordmark */}
            <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-9 -left-2 text-[7.5rem] md:text-[8.5rem] font-bold tracking-tighter leading-none text-white/[0.06] z-0"
            >
                ぴき.
            </span>

            {/* Minimal editorial top caption */}
            <div className="relative z-10 flex items-baseline justify-between px-1 pt-0.5 text-white/55 select-none pointer-events-none">
                <span className=" text-[13px] tracking-normal text-white/75">
                    @FJQQI
                </span >
                <span className="text-[11px] font-medium tracking-wider">
                    序
                </span>
            </div>

            {/* Interactive Physics Stickers */}
            <PhysicsStickers floorOffset={114} padding={16} />

            {/* Bottom Dock: Spotify Card + Flush-Height Action Button */}
            <div className="relative z-10 flex items-stretch gap-2 w-full">
                <div className="flex-1 min-w-0">
                    <SpotifyCard />
                </div>

                <a
                    href="#projects"
                    aria-label="Jump to selected work"
                    className="w-[48px] rounded-[4px] bg-white dark:bg-zinc-900 text-gray-800 dark:text-white border border-black/5 dark:border-white/10 flex items-center justify-center shrink-0 hover:bg-neutral-900 hover:text-white dark:hover:bg-lime-500 dark:hover:text-neutral-950 transition-colors duration-200 group"
                >
                    <ArrowUpRightIcon className="w-[18px] h-[18px] stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
            </div>
        </motion.div>
    );
}

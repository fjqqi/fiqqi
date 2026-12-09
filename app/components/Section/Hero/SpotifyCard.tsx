"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, type Variants } from "framer-motion";

interface SpotifyData {
    isPlaying: boolean;
    title?: string;
    artist?: string;
    albumImageUrl?: string;
    songUrl?: string;
    progressMs?: number;
    durationMs?: number;
}

const DEFAULT_TRACK = {
    title: "Automatic",
    artist: "Hikaru Utada",
    albumImageUrl: "/albumcover.webp",
    songUrl: "https://open.spotify.com/track/6DJ3dfsY7fOU161ZMjzWIH",
    currentTime: "3.04",
    remainingTime: "-1.42",
    progressPercent: 68,
};

const cardContainerVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.8,
            ease: [0.16, 1, 0.3, 1],
            delayChildren: 0.3,
            staggerChildren: 0.08,
        },
    },
};

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
            ease: [0.16, 1, 0.3, 1],
        },
    },
};

const albumVariants: Variants = {
    hidden: { opacity: 0, scale: 0.88 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: 0.65,
            ease: [0.16, 1, 0.3, 1],
        },
    },
};

const TOTAL_DEFAULT_SEC = 286; // 4m 46s (3.04 + 1.42)

export default function SpotifyCard() {
    const cardRef = useRef<HTMLAnchorElement>(null);
    const isInView = useInView(cardRef, { margin: "80px" });
    const [data, setData] = useState<SpotifyData | null>(null);
    const [currentSec, setCurrentSec] = useState<number>(184); // 3:04 initial for hydration match
    const [hasEntered, setHasEntered] = useState(false);

    useEffect(() => {
        // Defer random client start offset and entrance completion to async callbacks
        const randomTimer = setTimeout(() => {
            const randomPercent = Math.floor(Math.random() * 50) + 25;
            setCurrentSec(Math.floor((randomPercent / 100) * TOTAL_DEFAULT_SEC));
        }, 0);

        const enterTimer = setTimeout(() => {
            setHasEntered(true);
        }, 1700);

        return () => {
            clearTimeout(randomTimer);
            clearTimeout(enterTimer);
        };
    }, []);

    // Fetch live Spotify data only while card is visible in viewport
    useEffect(() => {
        if (!isInView) return;
        const controller = new AbortController();

        const fetchNowPlaying = async () => {
            if (document.hidden) return;
            try {
                const res = await fetch("/api/spotify", { signal: controller.signal });
                if (res.ok) {
                    const json = await res.json();
                    if (json.isPlaying) {
                        setData(json);
                        if (json.progressMs != null) {
                            setCurrentSec(Math.floor(json.progressMs / 1000));
                        }
                    }
                }
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    console.error("Failed to fetch Spotify", err);
                }
            }
        };

        fetchNowPlaying();
        const interval = setInterval(fetchNowPlaying, 15000);
        return () => {
            controller.abort();
            clearInterval(interval);
        };
    }, [isInView]);

    // Advance track time only while in view (eliminates offscreen state updates & re-renders during scroll)
    useEffect(() => {
        if (!isInView) return;

        const ticker = setInterval(() => {
            setCurrentSec((prev) => {
                const total = data?.durationMs ? Math.floor(data.durationMs / 1000) : TOTAL_DEFAULT_SEC;
                if (prev >= total - 3) {
                    return Math.floor(Math.random() * 25) + 15;
                }
                return prev + 1;
            });
        }, 1000);

        return () => clearInterval(ticker);
    }, [isInView, data?.durationMs]);

    const isLive = data?.isPlaying;
    const title = isLive && data?.title ? data.title : DEFAULT_TRACK.title;
    const artist = isLive && data?.artist ? data.artist : DEFAULT_TRACK.artist;
    const albumImageUrl = isLive && data?.albumImageUrl ? data.albumImageUrl : DEFAULT_TRACK.albumImageUrl;
    const songUrl = isLive && data?.songUrl ? data.songUrl : DEFAULT_TRACK.songUrl;

    const totalSec = isLive && data?.durationMs != null
        ? Math.floor(data.durationMs / 1000)
        : TOTAL_DEFAULT_SEC;

    const formatSec = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}.${secs < 10 ? "0" : ""}${secs}`;
    };

    const currentTime = formatSec(currentSec);
    const remainingTime = `-${formatSec(Math.max(0, totalSec - currentSec))}`;
    const progressPercent = Math.min(100, Math.max(0, (currentSec / totalSec) * 100));

    return (
        <motion.a
            ref={cardRef}
            href={songUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="LISTEN"
            variants={cardContainerVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
            className="spotifyCard group block w-full bg-white dark:bg-zinc-900 text-gray-800 dark:text-white p-2.5 rounded-xl shadow-sm border border-black/5 dark:border-white/15 hover:shadow-md transition-all duration-200"
        >
            <div className="flex items-center gap-2.5">
                {/* Album Cover */}
                <motion.div
                    variants={albumVariants}
                    className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-black/5 dark:border-white/10 bg-neutral-100 dark:bg-zinc-800"
                >
                    <Image
                        src={albumImageUrl}
                        alt={`${title} by ${artist}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="44px"
                    />
                </motion.div>

                {/* Song Details */}
                <motion.div variants={itemVariants} className="min-w-0 flex-1 pr-1">
                    <div className="text-[13.5px] font-medium tracking-tight text-neutral-900 dark:text-zinc-100 leading-tight truncate">
                        {title}
                    </div>

                    <div className="text-[12px] text-neutral-500 dark:text-zinc-400 font-light mt-0.5 truncate">
                        {artist}
                    </div>
                </motion.div>

                {/* Spotify Logo */}
                <motion.div variants={itemVariants} className="shrink-0 self-start mt-0.5">
                    <Image
                        src="/spotify.svg"
                        alt="Spotify"
                        width={18}
                        height={18}
                        className="w-[18px] h-[18px] opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                </motion.div>
            </div>

            {/* Time / Progress Bar */}
            <motion.div variants={itemVariants} className="flex items-center gap-2 mt-3 px-0.5">
                <span className="text-[10.5px] font-medium text-neutral-400 dark:text-zinc-500 tabular-nums shrink-0">
                    {currentTime}
                </span>

                <div className="flex-1 h-[3px] bg-neutral-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: progressPercent / 100 }}
                        transition={
                            !hasEntered
                                ? { duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.55 }
                                : { duration: 1, ease: "linear" }
                        }
                        className="h-full w-full origin-left bg-primary dark:bg-lime-500 rounded-full"
                    />
                </div>

                <span className="text-[10.5px] font-medium text-neutral-400 dark:text-zinc-500 tabular-nums shrink-0">
                    {remainingTime}
                </span>
            </motion.div>
        </motion.a>
    );
}

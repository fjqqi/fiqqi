"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useFinePointer } from "@/app/lib/useFinePointer";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    // Prevent iOS Safari expanding/collapsing URL bar from triggering expensive ScrollTrigger reflows mid-scroll
    ScrollTrigger.config({ ignoreMobileResize: true });
}

function LenisScrollTriggerSync() {
    const lenis = useLenis();

    useEffect(() => {
        if (!lenis) return;

        const update = () => ScrollTrigger.update();
        lenis.on("scroll", update);

        const ticker = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);

        return () => {
            lenis.off("scroll", update);
            gsap.ticker.remove(ticker);
        };
    }, [lenis]);

    return null;
}

export default function SmoothScroll({
    children,
}: {
    children: ReactNode;
}) {
    const isDesktop = useFinePointer();

    // On mobile and touch devices, never mount Lenis. Native OS momentum scroll is 100% unblocked.
    if (!isDesktop) {
        return <>{children}</>;
    }

    return (
        <ReactLenis
            root
            autoRaf={false}
            options={{
                lerp: 0.1,
                smoothWheel: true,
                syncTouch: false,
            }}
        >
            <LenisScrollTriggerSync />
            {children}
        </ReactLenis>
    );
}

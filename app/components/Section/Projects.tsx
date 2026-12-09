"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SecTitle from "../ui/SecTitle";
import Button from "../ui/Button";
import ProjectsSlider from "./Projects/ProjectsSlider";
import ProjectCard from "./Projects/ProjectCard";
import { PROJECTS } from "./Projects/projectsData";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
}

function subscribeDesktopViewport(cb: () => void) {
    const mq = window.matchMedia("(min-width: 768px)");
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
}

function getDesktopViewportSnapshot() {
    return window.matchMedia("(min-width: 768px)").matches;
}

function getDesktopViewportServerSnapshot() {
    return false;
}

export default function ProjectsSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [showAllMobile, setShowAllMobile] = useState(false);
    const isDesktopViewport = useSyncExternalStore(
        subscribeDesktopViewport,
        getDesktopViewportSnapshot,
        getDesktopViewportServerSnapshot
    );

    const mobileProjects = showAllMobile ? PROJECTS : PROJECTS.slice(0, 4);

    useEffect(() => {
        if (!isDesktopViewport) return;

        const section = sectionRef.current;
        const track = trackRef.current;
        if (!section || !track) return;

        let lastWidth = window.innerWidth;

        const getScrollAmount = () =>
            Math.max(0, track.scrollWidth - window.innerWidth + 200);

        const ctx = gsap.context(() => {
            gsap.to(track, {
                x: () => -getScrollAmount(),
                ease: "none",
                scrollTrigger: {
                    trigger: section,
                    start: "top top",
                    end: () => `+=${getScrollAmount()}`,
                    pin: true,
                    pinSpacing: true,
                    scrub: 1,
                    invalidateOnRefresh: true,
                    anticipatePin: 0.2,
                },
            });
        }, section);

        const refreshTimer = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 150);

        // Only refresh when horizontal viewport width actually changes (ignores vertical toolbar resizes)
        const handleResize = () => {
            if (window.innerWidth !== lastWidth) {
                lastWidth = window.innerWidth;
                ScrollTrigger.refresh();
            }
        };

        window.addEventListener("resize", handleResize, { passive: true });

        return () => {
            clearTimeout(refreshTimer);
            window.removeEventListener("resize", handleResize);
            ctx.revert();
        };
    }, [isDesktopViewport]);

    const handleToggleMobileProjects = () => {
        setShowAllMobile((prev) => !prev);
        requestAnimationFrame(() => {
            ScrollTrigger.refresh();
        });
    };

    return (
        <section
            id="projects"
            ref={sectionRef}
            className="relative z-20 w-full min-h-0 md:min-h-[600px] md:h-screen flex flex-col justify-start md:justify-center overflow-visible md:overflow-hidden dark:bg-zinc-950 transition-colors py-12 md:py-12"
        >
            <div className="w-full max-w-7xl mx-auto pt-4 md:pt-16 px-6 sm:px-12 md:px-16 text-gray-800 dark:text-white shrink-0 mb-6 md:mb-8">
                <SecTitle
                    number="02"
                    title="Selected Work"
                    subtitle="三"
                />
            </div>

            {/* Mobile: Vertically Scrolled Project List (only mounted on < md viewports) */}
            {!isDesktopViewport && (
                <div className="flex md:hidden flex-col gap-6 px-6 sm:px-12 w-full max-w-7xl mx-auto">
                    {mobileProjects.map((project, index) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            index={index}
                            className="w-full"
                        />
                    ))}

                    {PROJECTS.length > 4 && (
                        <div className="flex justify-center pt-2 pb-4">
                            <Button
                                variant="subtle"
                                size="md"
                                onClick={handleToggleMobileProjects}
                                icon={
                                    <svg
                                        className={`w-4 h-4 transition-transform duration-300 ${showAllMobile ? "rotate-180" : ""}`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                }
                            >
                                {showAllMobile ? "View less projects" : "View more projects"}
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* Desktop: Pinned Horizontal Slider (only mounted on >= md viewports) */}
            {isDesktopViewport && (
                <div className="hidden md:block w-full overflow-hidden pl-6 sm:pl-12 md:px-16">
                    <div ref={trackRef} className="w-max">
                        <ProjectsSlider projects={PROJECTS} />
                    </div>
                </div>
            )}
        </section>
    );
}

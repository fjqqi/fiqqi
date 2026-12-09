"use client";

import Link from "next/link";
import type { PointerEvent } from "react";
import {
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
} from "framer-motion";
import { useFinePointer } from "@/app/lib/useFinePointer";
import { Project } from "./types";
import ProjectBrowserMockup from "./ProjectBrowserMockup";

interface ProjectCardProps {
    project: Project;
    index: number;
    className?: string;
}

/** Max mockup tilt in degrees on each axis (desktop fine-pointer only). */
const MAX_TILT = 12;
const SPRING = { stiffness: 190, damping: 20, mass: 0.5 };

export default function ProjectCard({ project, index, className }: ProjectCardProps) {
    const shouldReduceMotion = useReducedMotion();
    const isFinePointer = useFinePointer();
    const enable3D = isFinePointer && !shouldReduceMotion;

    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const hover = useMotionValue(0);

    const x = useSpring(pointerX, SPRING);
    const y = useSpring(pointerY, SPRING);
    const lift = useSpring(hover, { stiffness: 140, damping: 20 });

    const rotateY = useTransform(x, [-0.5, 0.5], [-MAX_TILT, MAX_TILT]);
    const rotateX = useTransform(y, [-0.5, 0.5], [MAX_TILT, -MAX_TILT]);
    const shiftX = useTransform(x, [-0.5, 0.5], [-8, 8]);
    const shiftY = useTransform(y, [-0.5, 0.5], [-6, 6]);
    const z = useTransform(lift, [0, 1], [0, 38]);

    const glareX = useTransform(x, [-0.5, 0.5], [0, 100]);
    const glareY = useTransform(y, [-0.5, 0.5], [0, 100]);
    const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.22), transparent 55%)`;

    const handlePointerMove = (e: PointerEvent<HTMLAnchorElement>) => {
        if (!enable3D || e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
        pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
        hover.set(1);
    };

    const handlePointerLeave = () => {
        if (!enable3D) return;
        pointerX.set(0);
        pointerY.set(0);
        hover.set(0);
    };

    return (
        <Link
            href={`/work/${project.id}`}
            data-cursor="VIEW"
            aria-label={`View ${project.title} project details`}
            onPointerMove={enable3D ? handlePointerMove : undefined}
            onPointerLeave={enable3D ? handlePointerLeave : undefined}
            className={`group block shrink-0 p-6 sm:p-7 md:p-8 text-white transition-shadow duration-300 md:hover:shadow-2xl cursor-pointer relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-white/50 ${
                className ?? "w-[82vw] sm:w-[430px] md:w-[480px] lg:w-[530px]"
            }`}
            style={{ backgroundColor: project.bgColor }}
        >
            {/* Subtle Gradient Accent Overlay for depth */}
            <div
                className="pointer-events-none absolute inset-0 opacity-40 bg-gradient-to-b from-white/10 to-transparent"
                aria-hidden="true"
            />

            {/* Card Header: Title + Domain on Left, Category Pill on Right */}
            <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h3 className="text-2xl sm:text-3xl md:text-[34px] font-normal tracking-tight leading-tight text-white truncate">
                        {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/80 font-light tracking-normal mt-1 truncate group-hover:text-white transition-colors">
                        {project.link}
                    </p>
                </div>

                <span className="shrink-0 rounded-full border border-white/60 px-3.5 py-1 text-[11px] sm:text-xs uppercase tracking-wider text-white font-medium self-start select-none">
                    {project.category}
                </span>
            </div>

            {/* Browser Window Mockup Frame: flat 2D on touch devices, 3D tilt on desktop */}
            {enable3D ? (
                <div
                    style={{ perspective: 900 }}
                    className="relative z-10 mt-6 sm:mt-7 md:mt-8"
                >
                    <motion.div
                        style={{
                            rotateX,
                            rotateY,
                            x: shiftX,
                            y: shiftY,
                            z,
                            transformStyle: "preserve-3d",
                        }}
                        className="relative will-change-transform"
                    >
                        <ProjectBrowserMockup
                            image={project.image}
                            title={project.title}
                            priority={index === 0}
                        />

                        <motion.div
                            aria-hidden="true"
                            style={{ backgroundImage: glare, opacity: lift }}
                            className="pointer-events-none absolute inset-0 rounded-xl sm:rounded-2xl"
                        />
                    </motion.div>
                </div>
            ) : (
                <div className="relative z-10 mt-6 sm:mt-7 md:mt-8">
                    <ProjectBrowserMockup
                        image={project.image}
                        title={project.title}
                        priority={false}
                    />
                </div>
            )}
        </Link>
    );
}

"use client";

import { motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";
import ExperienceSection from "./components/ExperienceSection";
import SecTitle from "../components/ui/SecTitle";
import GetToKnowMe from "./components/GetToKnowMe";
import ContactSection from "../components/Section/Contact";
import EducationSection from "./components/EducationSection";
import Footer from "../components/Footer";
import { PAGE_VARIANTS, SECTION_ITEM_VARIANTS } from "@/app/lib/motion";

export default function AboutPage() {
    return (
        <>
            <Navbar />

            <main
                id="main-content"
                className="w-full min-h-screen bg-white dark:bg-black text-gray-800 dark:text-white transition-colors duration-200 overflow-x-clip"
            >
                <motion.div
                    variants={PAGE_VARIANTS}
                    initial="hidden"
                    animate="visible"
                    className="w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-16 pt-24 sm:pt-28 md:pt-40 pb-16 md:pb-24 flex flex-col"
                >
                    {/* Section 01: Header */}
                    <motion.div variants={SECTION_ITEM_VARIANTS}>
                        <SecTitle
                            number="02"
                            title="Get To Know Me"
                            subtitle="経歴"
                            mb="mb-4 sm:mb-6 md:mb-10"
                        />
                    </motion.div>

                    {/* Section 01: Content */}
                    <motion.div variants={SECTION_ITEM_VARIANTS}>
                        <GetToKnowMe />
                    </motion.div>

                    {/* Section 02: Experience */}
                    <motion.div variants={SECTION_ITEM_VARIANTS}>
                        <ExperienceSection />
                    </motion.div>

                    {/* Section 03: Education */}
                    <motion.div variants={SECTION_ITEM_VARIANTS}>
                        <EducationSection />
                    </motion.div>

                    {/* Section 04: Contact */}
                    <motion.div variants={SECTION_ITEM_VARIANTS} className="w-full pt-4 sm:pt-8 md:pt-12">
                        <ContactSection
                            className="py-4 sm:py-6 md:py-10 px-0"
                            sectionNumber="04"
                            sectionSubtitle="四"
                        />
                    </motion.div>
                </motion.div>
            </main>

            <Footer />
        </>
    );
}

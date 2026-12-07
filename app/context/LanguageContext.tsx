"use client";

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

export type Language = "en" | "id";

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    toggleLanguage: () => void;
}

const LANGUAGE_EVENT = "app-language-change";

function subscribeLanguage(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(LANGUAGE_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(LANGUAGE_EVENT, callback);
    };
}

function getLanguageSnapshot(): Language {
    try {
        const saved = localStorage.getItem("language");
        if (saved === "en" || saved === "id") return saved;
    } catch {
        // Ignore storage errors in restricted contexts
    }
    return "en";
}

function getLanguageServerSnapshot(): Language {
    return "en";
}

const LanguageContext = createContext<LanguageContextType>({
    language: "en",
    setLanguage: () => {},
    toggleLanguage: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const language = useSyncExternalStore(
        subscribeLanguage,
        getLanguageSnapshot,
        getLanguageServerSnapshot
    );

    const setLanguage = useCallback((lang: Language) => {
        try {
            localStorage.setItem("language", lang);
            window.dispatchEvent(new Event(LANGUAGE_EVENT));
        } catch {
            // Ignore storage errors in restricted contexts
        }
    }, []);

    const toggleLanguage = useCallback(() => {
        setLanguage(language === "en" ? "id" : "en");
    }, [language, setLanguage]);

    const value = useMemo(
        () => ({ language, setLanguage, toggleLanguage }),
        [language, setLanguage, toggleLanguage]
    );

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    return useContext(LanguageContext);
}

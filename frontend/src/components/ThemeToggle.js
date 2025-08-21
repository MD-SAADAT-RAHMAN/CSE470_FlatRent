// frontend/src/components/ThemeToggle.js
import React, { useEffect, useState } from "react";
import "./ThemeToggle.css";

export default function ThemeToggle() {
    const getPreferred = () => {
        const saved = localStorage.getItem("theme");
        if (saved) return saved; // 'light' | 'dark'
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    };

    const [theme, setTheme] = useState(getPreferred);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === "dark") root.classList.add("dark");
        else root.classList.remove("dark");
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggle = () => setTheme(t => (t === "dark" ? "light" : "dark"));
    const onKey = (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    };

    return (
        <div className={`theme-toggle ${theme === "dark" ? "is-dark" : ""}`}>
            <span className={`tt-label tt-light ${theme === "light" ? "is-active" : ""}`}>Light</span>

            <button
                type="button"
                className="tt-switch"
                role="switch"
                aria-checked={theme === "dark"}
                aria-label="Toggle color theme"
                onClick={toggle}
                onKeyDown={onKey}
            >
                <span className="tt-knob" />
                <span className="tt-sparkle s1" />
                <span className="tt-sparkle s2" />
            </button>

            <span className={`tt-label tt-dark ${theme === "dark" ? "is-active" : ""}`}>Dark</span>
        </div>
    );
}

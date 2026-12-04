"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const [light, setLight] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Read the theme the no-flash script already applied to <html>.
  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
    setMounted(true);
  }, []);

  function toggle() {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("theme", next ? "light" : "dark");
    } catch {
      /* ignore storage errors (private mode, etc.) */
    }
  }

  return (
    <button
      onClick={toggle}
      aria-label={light ? "Tungi rejim" : "Kunduzgi rejim"}
      title={light ? "Tungi rejim" : "Kunduzgi rejim"}
      className="flex items-center justify-center w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 text-[var(--text-primary)] transition-colors"
    >
      {/* Avoid hydration mismatch: render a neutral icon until mounted */}
      {mounted && light ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}

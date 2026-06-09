"use client";

import * as React from "react";

// Lightweight theme provider — no next-themes to avoid React 19 script-tag warnings.
// Reads/writes the "dc-theme" cookie + localStorage and toggles the "dark" class on <html>.

interface ThemeContextValue {
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
  toggle: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  toggle: () => {},
});

export function useTheme() {
  return React.useContext(ThemeContext);
}

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: "dark" | "light";
}

export function ThemeProvider({ children, defaultTheme = "dark" }: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<"dark" | "light">(defaultTheme);

  // On mount, read from localStorage so the preference persists
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem("dc-theme") as "dark" | "light" | null;
      if (stored === "dark" || stored === "light") {
        setThemeState(stored);
      }
    } catch {}
  }, []);

  // Apply / remove "dark" class on <html> whenever theme changes
  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("dc-theme", theme);
    } catch {}
  }, [theme]);

  const setTheme = React.useCallback((t: "dark" | "light") => {
    setThemeState(t);
  }, []);

  const toggle = React.useCallback(() => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

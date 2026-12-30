import { t, type Locale } from "../i18n";
import { useEffect, useState } from "react";
import { parseGarage } from "./garage";
export function useSaved(allowed: string[]) {
  const read = () => {
    try {
      return parseGarage(localStorage.getItem("motor-atlas.garage"), allowed);
    } catch {
      return [];
    }
  };
  const [saved, setSaved] = useState<string[]>(read);
  useEffect(() => {
    const listener = (e: StorageEvent) => {
      if (e.key === "motor-atlas.garage" || e.key === null) setSaved(read());
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  function toggle(id: string) {
    setSaved((current) => {
      const next = current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];
      try {
        localStorage.setItem("motor-atlas.garage", JSON.stringify(next));
      } catch {
        /* Keep this tab usable when storage is unavailable. */
      }
      return next;
    });
  }
  return { saved, toggle };
}
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("motor-atlas.theme") === "light"
        ? "light"
        : "dark";
    } catch {
      return "dark";
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("motor-atlas.theme", theme);
    } catch {
      /* Theme remains usable without storage. */
    }
  }, [theme]);
  return {
    theme,
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  };
}

export type Language = Locale;

export function useLanguage(view?: string) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("motor-atlas.language") === "ru"
        ? "ru"
        : "en";
    } catch {
      return "en";
    }
  });
  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      view === "m3"
        ? t(language, "m3.title") + " · BMW Atlas"
        : t(language, "page.title");
    try {
      localStorage.setItem("motor-atlas.language", language);
    } catch {
      /* Language remains usable without storage. */
    }
  }, [language, view]);
  return {
    language,
    toggleLanguage: () =>
      setLanguage((value) => (value === "en" ? "ru" : "en")),
  };
}

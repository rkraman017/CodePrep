"use client";
import { useCallback, useEffect, useState } from "react";

function getSystemDark() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function applyScheme(stored: string | null) {
  const isDark = stored ? stored === "dark" : getSystemDark();
  document.documentElement.classList.toggle("dark", isDark);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", stored ?? "light dark");
  return isDark;
}

export function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored =
        localStorage.getItem("color-scheme") ?? localStorage.getItem("theme");
    } catch {}
    setDark(applyScheme(stored));

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onMedia = () => {
      try {
        if (!localStorage.getItem("color-scheme")) setDark(applyScheme(null));
      } catch {}
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "color-scheme") setDark(applyScheme(e.newValue));
    };
    mq.addEventListener("change", onMedia);
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener("change", onMedia);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggle = useCallback(() => {
    const target = dark ? "light" : "dark";
    const sys = getSystemDark() ? "dark" : "light";
    const nextStored = target === sys ? null : target;
    try {
      if (nextStored) {
        localStorage.setItem("color-scheme", nextStored);
      } else {
        localStorage.removeItem("color-scheme");
      }
      localStorage.removeItem("theme");
    } catch {}
    setDark(applyScheme(nextStored));
  }, [dark]);

  return { dark, toggle };
}

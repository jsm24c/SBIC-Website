"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

// Theme state lives OUTSIDE React (the <html> class + localStorage), so the
// right hook is useSyncExternalStore: it reads external state safely during
// render and re-renders subscribers when we emit a change. An inline script
// in layout.tsx applies the saved theme before first paint (no flash).

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

// What the server renders (it has no idea what the user prefers).
function getServerSnapshot(): "light" | "dark" {
  return "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("sbic-theme", next);
    listeners.forEach((l) => l());
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-9 items-center justify-center rounded-xl border border-border text-muted transition-colors hover:border-brand-400 hover:text-foreground cursor-pointer"
    >
      {theme === "dark" ? (
        <Sun aria-hidden className="size-4" />
      ) : (
        <Moon aria-hidden className="size-4" />
      )}
    </button>
  );
}

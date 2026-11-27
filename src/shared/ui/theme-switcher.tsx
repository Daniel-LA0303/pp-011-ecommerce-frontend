
"use client";

import { useEffect, useRef, useState } from "react";
import { useAppTheme } from "@/features/contexts/theme/hook/useAppTheme";

export function ThemeSwitcher() {
  const { theme, setTheme, themes, mounted } = useAppTheme();

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        ref.current &&
        !ref.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleThemeChange = (themeName: typeof theme) => {
    setTheme(themeName);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Change theme"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        className="flex h-10 w-10 items-center justify-center rounded-full
          text-ter transition-colors duration-200 hover:bg-hover"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z" />
          <circle cx="7.5" cy="11" r="1" fill="currentColor" />
          <circle cx="11" cy="7" r="1" fill="currentColor" />
          <circle cx="16" cy="8" r="1" fill="currentColor" />
        </svg>
      </button>

      <div
        role="menu"
        aria-label="Select theme"
        aria-hidden={!open}
        inert={!open}
        className={`absolute right-0 top-12 z-50 w-56 origin-top-right
          rounded-2xl border border-border bg-primary p-2
          transition-all duration-200 ease-out
          ${
            open
              ? "scale-100 opacity-100"
              : "pointer-events-none scale-95 opacity-0"
          }`}
      >
        <p className="px-3 pb-1 pt-2 text-xs text-muted">
          Theme
        </p>

        {mounted &&
          themes.map((t) => {
            const active = theme === t.name;

            return (
              <button
                key={t.name}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => handleThemeChange(t.name)}
                className={`flex w-full items-center gap-3 rounded-xl
                  px-3 py-2 text-left text-sm text-ter
                  transition-colors duration-200
                  ${
                    active
                      ? "bg-selected"
                      : "hover:bg-hover"
                  }`}
              >
                <span className="flex -space-x-1.5">
                  {t.swatch.map((color) => (
                    <span
                      key={color}
                      className="h-4 w-4 rounded-full border border-border"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>

                <span className="flex-1">{t.label}</span>

                {active && (
                  <span aria-hidden="true">✓</span>
                )}
              </button>
            );
          })}
      </div>
    </div>
  );
}

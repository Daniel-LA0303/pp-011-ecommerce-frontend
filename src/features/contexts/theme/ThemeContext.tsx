"use client";
import { ThemeName, ThemeOption } from "@/config/themes";
import { createContext } from "react";

export interface ThemeContextValue {
    theme: ThemeName;
    setTheme: (theme: ThemeName) => void;
    themes: readonly ThemeOption[];
    mounted: boolean;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
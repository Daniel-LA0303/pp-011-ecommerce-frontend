"use client";
import { ReactNode, useMemo, useSyncExternalStore } from "react";

import {
  ThemeProvider as NextThemesProvider,
  useTheme as useNextTheme,
} from "next-themes";
import { ThemeContext, ThemeContextValue } from "./ThemeContext";
import { DEFAULT_THEME, isThemeName, THEME_STORAGE_KEY, ThemeName, THEMES } from "@/config/themes";


const subscribe = () => () => {};

const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);

function ThemeBridge( {children}: {children:ReactNode}){

    const {theme, setTheme} = useNextTheme();

    const mounted = useMounted();

    const value = useMemo<ThemeContextValue>(
        () => ({
            theme: mounted && isThemeName(theme) ? theme : DEFAULT_THEME,
            setTheme: (t: ThemeName) => setTheme(t),
            themes: THEMES,
            mounted
        }),
        [theme, setTheme, mounted]
    );

    return <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>;
}

export function ThemeProvider({children}: {children: ReactNode}){
    return (
        <NextThemesProvider
            attribute="data-theme"
            defaultTheme={DEFAULT_THEME}
            themes={THEMES.map((t) => t.name)}
            storageKey={THEME_STORAGE_KEY}
            enableSystem={false}
            enableColorScheme={false}
        >
            <ThemeBridge>{children}</ThemeBridge>
        </NextThemesProvider>
    )
}
export const THEMES = [
  { name: "light",      label: "Light",      swatch: ["#FFFFFF", "#000000", "#CCCCCC"] },
  { name: "dark",       label: "Dark",       swatch: ["#212121", "#F2F2F2", "#484848"] },
  { name: "sage",       label: "Sage",       swatch: ["#E8EEE5", "#39483B", "#C8D5C5"] },
  { name: "dusty-rose", label: "Dusty Rose", swatch: ["#F4E8EB", "#60434D", "#E4CBD3"] },
  { name: "lavender",   label: "Lavender",   swatch: ["#ECEAF3", "#464256", "#D3CEE2"] },
] as const;

export type ThemeOption = (typeof THEMES)[number];
export type ThemeName = ThemeOption["name"];

export const DEFAULT_THEME: ThemeName = "light";
export const THEME_STORAGE_KEY = "studio-shop-theme";

export const isThemeName = (value: unknown): value is ThemeName =>
  THEMES.some((t) => t.name === value);
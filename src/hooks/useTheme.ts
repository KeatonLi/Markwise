import { useEffect } from "react";
import { useSettingsStore, Theme } from "../stores/settingsStore";
import { applyTheme } from "../lib/theme";

export function useTheme() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
  };

  return { theme, toggle };
}

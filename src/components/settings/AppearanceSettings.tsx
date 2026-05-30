import { useSettingsStore } from "../../stores/settingsStore";
import { applyTheme } from "../../lib/theme";

export function AppearanceSettings() {
  const { theme, setTheme } = useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">外观设置</h3>

      <div className="flex gap-3">
        <button
          className={`flex-1 p-4 border-2 rounded-lg text-sm ${
            theme === "light"
              ? "border-[var(--color-accent)]"
              : "border-[var(--color-border)]"
          }`}
          onClick={() => { setTheme("light"); applyTheme("light"); }}
        >
          <div className="w-full h-16 bg-white border border-[#E5E5E5] rounded mb-2" />
          <span className="text-[var(--color-text-primary)]">纯白</span>
        </button>

        <button
          className={`flex-1 p-4 border-2 rounded-lg text-sm ${
            theme === "dark"
              ? "border-[var(--color-accent)]"
              : "border-[var(--color-border)]"
          }`}
          onClick={() => { setTheme("dark"); applyTheme("dark"); }}
        >
          <div className="w-full h-16 bg-[#2D2D2D] border border-[#404040] rounded mb-2" />
          <span className="text-[var(--color-text-primary)]">石墨灰</span>
        </button>
      </div>
    </div>
  );
}

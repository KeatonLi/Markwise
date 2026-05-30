import { useSettingsStore } from "../../stores/settingsStore";
import { open as tauriOpen } from "@tauri-apps/plugin-dialog";

export function GeneralSettings() {
  const { language, defaultWorkspace, openLastWorkspace, setLanguage, setDefaultWorkspace, setOpenLastWorkspace } =
    useSettingsStore();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--color-text-heading)]">通用设置</h3>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">语言</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as "zh" | "en")}
          className="w-full px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]"
        >
          <option value="zh">中文</option>
          <option value="en">English</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--color-text-secondary)]">默认工作区路径</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={defaultWorkspace || ""}
            readOnly
            placeholder="未设置"
            className="flex-1 px-3 py-1.5 text-sm border border-[var(--color-border)] rounded bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]"
          />
          <button
            className="px-3 py-1.5 text-sm border border-[var(--color-border)] rounded hover:bg-black/5 dark:hover:bg-white/5"
            onClick={async () => {
              const selected = await tauriOpen({ directory: true, multiple: false, title: "选择默认工作区" });
              if (selected && typeof selected === "string") {
                setDefaultWorkspace(selected);
              }
            }}
          >
            选择
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="text-xs text-[var(--color-text-secondary)]">启动时打开上次工作区</label>
        <button
          className={`w-9 h-5 rounded-full relative transition-colors ${
            openLastWorkspace ? "bg-[var(--color-accent)]" : "bg-[var(--color-border)]"
          }`}
          onClick={() => setOpenLastWorkspace(!openLastWorkspace)}
        >
          <div
            className={`w-4 h-4 bg-white rounded-full transition-transform ${
              openLastWorkspace ? "translate-x-[18px]" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>
    </div>
  );
}

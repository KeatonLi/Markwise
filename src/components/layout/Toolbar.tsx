import { useFileStore } from "../../stores/fileStore";
import { useTheme } from "../../hooks/useTheme";

export function Toolbar() {
  const currentFileName = useFileStore((s) => s.currentFileName);
  const workspacePath = useFileStore((s) => s.workspacePath);
  const { toggle } = useTheme();

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] select-none">
      <div className="flex items-center gap-1">
        <button className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm" title="新建">
          +
        </button>
      </div>
      <div className="flex-1 text-sm text-[var(--color-text-secondary)] truncate px-2">
        {workspacePath ? `${workspacePath}${currentFileName ? ` / ${currentFileName}` : ""}` : "Markwise"}
      </div>
      <div className="flex items-center gap-1">
        <button
          className="px-2 py-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-sm"
          title="主题切换"
          onClick={toggle}
        >
          T
        </button>
      </div>
    </div>
  );
}

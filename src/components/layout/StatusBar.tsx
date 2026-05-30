import { useEditorStore } from "../../stores/editorStore";
import { useAutoSave } from "../../hooks/useAutoSave";

function IconGear() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="2.5"/>
      <path d="M8 1.5v1M8 13.5v1M3.4 3.4l.7.7M11.9 11.9l.7.7M1.5 8h1M13.5 8h1M3.4 12.6l.7-.7M11.9 4.1l.7-.7"/>
    </svg>
  );
}

interface StatusBarProps {
  onOpenSettings: () => void;
}

export function StatusBar({ onOpenSettings }: StatusBarProps) {
  const wordCount = useEditorStore((s) => s.wordCount);
  const lineCount = useEditorStore((s) => s.lineCount);
  const { showAutoSaveIndicator } = useAutoSave();

  return (
    <div className="flex items-center justify-between px-3 py-0.5 border-t border-[var(--color-border)] bg-[var(--color-bg-statusbar)] text-xs text-[var(--color-text-secondary)] select-none">
      <div className="flex items-center gap-3">
        <button
          className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          title="AI 设置"
          onClick={onOpenSettings}
        >
          <IconGear />
        </button>
        <span>字数: {wordCount}</span>
        <span>行: {lineCount}</span>
        {showAutoSaveIndicator && (
          <span className="text-green-600 dark:text-green-400">已保存</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span>Markdown</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
